// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { verify } from './verify.mjs';

const h = s => createHash('sha256').update(s).digest('hex');
const fingerprint = '2'.repeat(64);
async function fixture(t) {
  const p = await mkdtemp(join(tmpdir(),'voces-recibo-'));
  t.after(() => rm(p,{recursive:true,force:true}));
  const w = Buffer.alloc(46);
  w.write('RIFF'); w.writeUInt32LE(38,4); w.write('WAVEfmt ',8);
  w.writeUInt32LE(16,16); w.writeUInt16LE(1,20); w.writeUInt16LE(1,22);
  w.writeUInt32LE(24000,24); w.writeUInt32LE(48000,28); w.writeUInt16LE(2,32);
  w.writeUInt16LE(16,34); w.write('data',36); w.writeUInt32LE(2,40); w.writeInt16LE(5000,44);
  const r = {
    schema:'ae.film.voice.receipt/1',status:'rendered_not_approved',engine:'tiny-voca-latam',locale:'es-419',
    renderer_revision:'1'.repeat(40),model_revision:'2'.repeat(40),model_sha256:fingerprint,
    registry_sha256:fingerprint,profile_sha256:fingerprint,runtime:{sample_rate:24000},
    voices:{'ae-F1':{index:2,recipe_sha256:fingerprint},'ae-M1':{index:3,recipe_sha256:fingerprint}},
    takes:[{id:'01',role:'narrador',voice:'ae-M1',wav:'01.wav',at:0,until:1,seconds:1/24000,
      text_sha256:fingerprint,wav_sha256:h(w)}]
  };
  const save = async () => { const s = JSON.stringify(r); await writeFile(join(p,'receipt.json'),s); return h(s); };
  await writeFile(join(p,'01.wav'),w);
  return {p,w,r,save,hash:await save()};
}
test('verifies WAV and optionally pins exact receipt', async t => {
  const x = await fixture(t);
  assert.deepEqual(await verify(x.p,x.hash),{takes:1,receipt_sha256:x.hash,independently_pinned:true});
  assert.equal((await verify(x.p)).independently_pinned,false);
  await assert.rejects(verify(x.p,fingerprint),/recibo no coincide/);
});
test('rejects a changed WAV', async t => {
  const x = await fixture(t);x.w[44] ^= 1;
  await writeFile(join(x.p,'01.wav'),x.w);
  await assert.rejects(verify(x.p),/WAV no coincide/);
});
test('rejects missing WAV, traversal, role mismatch and forged status', async t => {
  const x = await fixture(t); await unlink(join(x.p,'01.wav'));
  await assert.rejects(verify(x.p),/ENOENT/);
  x.r.takes[0].wav='../01.wav'; await x.save();
  await assert.rejects(verify(x.p),/Toma inválida/);
  x.r.takes[0].wav='01.wav'; x.r.takes[0].voice='ae-F1'; await x.save();
  await assert.rejects(verify(x.p),/Toma inválida/);
  x.r.takes[0].voice='ae-M1'; x.r.status='approved'; await x.save();
  await assert.rejects(verify(x.p),/Recibo de render inválido/);
});
test('rejects inconsistent PCM metadata even with matching hashes', async t => {
  const x=await fixture(t);x.w.writeUInt16LE(2,22);
  x.r.takes[0].wav_sha256=h(x.w);await x.save();
  await writeFile(join(x.p,'01.wav'),x.w);
  await assert.rejects(verify(x.p),/PCM mono inválido/);
});
