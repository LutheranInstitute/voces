// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validate } from './render.mjs';
const json = async p => JSON.parse(await readFile(new URL(p, import.meta.url), 'utf8'));
const registry = await json('../voices.json');
const profile = await json('./main-latam.json');
const cues = await json('./demo.json');
test('resolves main:latam through the registry', () => {
  assert.equal(validate(registry, profile, cues).id, 'tiny-voca-latam');
});
for (const [label, edit] of [
  ['missing narrator', (r,p) => delete p.roles.narrador],
  ['F2 fallback', (r,p) => p.roles.narrador = 'F2'],
  ['wrong locale', (r,p) => p.locale = 'es-ES'],
  ['missing voice from registry', r => r.voices = r.voices.filter(v => v.id !== 'ae-F1')],
  ['duplicate voice in registry', r => r.voices.push(r.voices.find(v => v.id === 'ae-F1'))],
  ['blank last line', (r,p,c) => c[1].text = '  '],
  ['duplicate stem', (r,p,c) => c[1].id = c[0].id],
  ['reserved stem', (r,p,c) => c[1].id = 'con'],
  ['path in stem', (r,p,c) => c[1].id = '../escape'],
  ['unknown role', (r,p,c) => c[1].role = 'toString'],
  ['overlap', (r,p,c) => c[1].at = 4]
]) test('rejects ' + label, () => {
  const inputs = structuredClone([registry, profile, cues]);
  edit(...inputs);
  assert.throws(() => validate(...inputs));
});
