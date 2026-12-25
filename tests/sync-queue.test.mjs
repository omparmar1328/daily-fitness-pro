import test from 'node:test';
import assert from 'node:assert/strict';
import createQueue from '../sync-queue.js';

function fixture() {
  const data = new Map(); let id = 0;
  const storage = { getItem: k => data.get(k) || null, setItem: (k,v) => data.set(k,v) };
  return createQueue(storage, () => 'id-' + (++id));
}

test('check changes coalesce and stale acknowledgements preserve the latest change', () => {
  const q = fixture(), key = '2026-12-25|workout|Squat';
  q.putCheck('a', key, true);
  const version = q.read('a').checks[key].version;
  q.putCheck('a', key, false);
  q.ackCheck('a', key, version);
  assert.equal(q.count('a'), 1);
  assert.equal(q.overlay('a', {checks:{[key]:true},sessions:[]}).checks[key], undefined);
  q.ackCheck('a', key, q.read('a').checks[key].version);
  assert.equal(q.count('a'), 0);
  assert.equal(q.count('b'), 0);
});

test('sessions retain stable set IDs across retries and overlay without duplicates', () => {
  const q = fixture(), session = {id:'session-1', exercise:'Squat', sets:[{weight:10,reps:12},{weight:10,reps:12},{weight:10,reps:12}]};
  q.putSession('a', session);
  const ids = q.read('a').sessions[0].setIds;
  q.putSession('a', session);
  assert.deepEqual(q.read('a').sessions[0].setIds, ids);
  assert.equal(new Set(ids).size, 3);
  const data = q.overlay('a', {checks:{},sessions:[{...session,source:'cloud'}]});
  assert.equal(data.sessions.length, 1);
  assert.equal(data.sessions[0].source, 'pending');
  assert.equal(q.overlay('b', {checks:{},sessions:[]}).sessions.length, 0);
  q.removeSession('a', session.id);
  assert.equal(q.count('a'), 0);
});
