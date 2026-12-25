import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('the 35 frontend exercises match the SQL catalog', () => {
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const sql = readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
  const frontend = [...app.matchAll(/^    \['(?:Push|Pull|Legs) [AB]', '([^']+)'/gm)]
    .map(m => m[1] === 'Plank' ? 'Dead Bug' : m[1] === 'Side Plank' ? 'Side-Lying Crunch' : m[1]);
  const database = [...sql.matchAll(/^  \('(?:Push|Pull|Legs) [AB]', '([^']+)'/gm)].map(m => m[1]);
  assert.equal(frontend.length, 35);
  assert.deepEqual([...frontend].sort(), [...database].sort());
});

test('the manifest references the supplied PNG icons', () => {
  const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
  for (const size of [192, 512]) {
    const icon = manifest.icons.find(i => i.sizes === size + 'x' + size);
    const png = readFileSync(new URL('../' + icon.src, import.meta.url));
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
});
