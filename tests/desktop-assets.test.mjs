import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');
const html = read('index.html');
const worker = read('sw.js');

test('local scripts and styles share the service worker build version', () => {
  const build = worker.match(/const BUILD = '([^']+)'/)[1];
  const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css)(?:\?[^"]*)?)"/g)].map(m => m[1]);
  assert.ok(assets.length > 10);
  for (const asset of assets) {
    const url = new URL(asset, 'https://example.invalid/');
    assert.equal(url.origin, 'https://example.invalid');
    assert.equal(url.searchParams.get('v'), build, asset);
    assert.ok(existsSync(new URL(url.pathname.slice(1), root)), asset);
  }
});

test('Supabase is served locally and included in the offline shell', () => {
  assert.match(html, /src="vendor\/supabase\/supabase\.js\?v=/);
  assert.match(worker, /'vendor\/supabase\/supabase\.js'/);
  assert.doesNotMatch(html, /cdn\.jsdelivr\.net/);
  assert.ok(existsSync(new URL('vendor/supabase/supabase.js', root)));
});
