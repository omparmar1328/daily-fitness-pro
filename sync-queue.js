// Durable, account-scoped queue for checklist changes and new three-set logs.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else root.createFitnessSyncQueue = factory;
})(typeof window !== 'undefined' ? window : globalThis, function (storage, makeId) {
  const key = id => 'daily-fitness-sync-v1:' + id;
  function read(id) {
    const raw = storage.getItem(key(id));
    if (!raw) return { checks: {}, sessions: [] };
    const data = JSON.parse(raw);
    return { checks: data.checks || {}, sessions: Array.isArray(data.sessions) ? data.sessions : [] };
  }
  function write(id, data) { storage.setItem(key(id), JSON.stringify(data)); }
  function putCheck(id, itemKey, completed) {
    const data = read(id);
    data.checks[itemKey] = { completed, version: makeId() };
    write(id, data);
  }
  function putSession(id, session) {
    const data = read(id);
    if (!data.sessions.some(s => s.id === session.id)) {
      data.sessions.push({ ...session, setIds: session.sets.map(() => makeId()) });
      write(id, data);
    }
  }
  function ackCheck(id, itemKey, version) {
    const data = read(id);
    if (data.checks[itemKey]?.version === version) delete data.checks[itemKey];
    write(id, data);
  }
  function removeSession(id, sessionId) {
    const data = read(id);
    data.sessions = data.sessions.filter(s => s.id !== sessionId);
    write(id, data);
  }
  function overlay(id, data) {
    const pending = read(id);
    for (const [itemKey, entry] of Object.entries(pending.checks)) {
      if (entry.completed) data.checks[itemKey] = true;
      else delete data.checks[itemKey];
    }
    for (const session of pending.sessions) {
      const existing = data.sessions.find(s => s.id === session.id);
      if (existing) existing.source = 'pending';
      else data.sessions.push({ ...session, source: 'pending' });
    }
    return data;
  }
  function count(id) { const q = read(id); return Object.keys(q.checks).length + q.sessions.length; }
  return { read, putCheck, putSession, ackCheck, removeSession, overlay, count };
});
