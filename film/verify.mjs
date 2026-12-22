// SPDX-License-Identifier: GPL-3.0-or-later
import { createHash } from 'node:crypto';
import { lstat, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const stem = x => typeof x === 'string' && /^[a-z0-9][a-z0-9_-]{0,39}$/.test(x)
  && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(x);
const roles = new Map([['narrador','ae-M1'],['relevo','ae-F1']]);
const require = (condition, message) => { if (!condition) throw Error(message); };

async function regular(path, cap) {
  const stat = await lstat(path);
  require(stat.isFile() && stat.size <= cap, 'No es un archivo regular dentro del límite: ' + path);
  return readFile(path);
}

function wavSeconds(w, rate) {
  require(w.length > 44 && w.toString('ascii',0,4) === 'RIFF' &&
    w.readUInt32LE(4) === w.length - 8 && w.toString('ascii',8,16) === 'WAVEfmt ' &&
    w.readUInt32LE(16) === 16 && w.readUInt16LE(20) === 1 && w.readUInt16LE(22) === 1 &&
    w.readUInt32LE(24) === rate && w.readUInt32LE(28) === rate * 2 &&
    w.readUInt16LE(32) === 2 && w.readUInt16LE(34) === 16 &&
    w.toString('ascii',36,40) === 'data' && w.readUInt32LE(40) === w.length - 44 &&
    (w.length - 44) % 2 === 0, 'WAV PCM mono inválido');
  return (w.length - 44) / (rate * 2);
}

export async function verify(folder, trustedHash) {
  const bytes = await regular(join(folder,'receipt.json'), 1024 * 1024);
  const hash = sha256(bytes);
  if (trustedHash !== undefined) require(digest(trustedHash) && trustedHash === hash, 'Huella del recibo no coincide');
  const r = JSON.parse(bytes);
  require(r?.schema === 'ae.film.voice.receipt/1' && r.status === 'rendered_not_approved' &&
    r.engine === 'tiny-voca-latam' && r.locale === 'es-419' &&
    /^[a-f0-9]{40}$/.test(r.renderer_revision ?? '') && /^[a-f0-9]{40}$/.test(r.model_revision ?? '') &&
    [r.model_sha256,r.registry_sha256,r.profile_sha256].every(digest) &&
    r.runtime?.sample_rate === 24000 && Array.isArray(r.takes) && r.takes.length > 0 &&
    r.takes.length <= 250, 'Recibo de render inválido');
  for (const [id,index] of [['ae-F1',2],['ae-M1',3]]) {
    const v = r.voices?.[id];
    require(v?.index === index && digest(v.recipe_sha256), 'Voz o receta inválida: ' + id);
  }
  const ids = new Set();
  let end = 0;
  for (const take of r.takes) {
    require(take && stem(take.id) && !ids.has(take.id) && take.wav === take.id + '.wav' &&
      roles.get(take.role) === take.voice && roles.has(take.role) &&
      digest(take.text_sha256) && digest(take.wav_sha256) && Number.isFinite(take.at) &&
      Number.isFinite(take.until) && Number.isFinite(take.seconds) && take.seconds > 0 &&
      take.at >= end && take.until > take.at && take.seconds <= take.until - take.at,
      'Toma inválida o duplicada');
    ids.add(take.id);
    end = take.until;
    const wav = await regular(join(folder,take.wav), 48 * 1024 * 1024);
    require(sha256(wav) === take.wav_sha256, 'Huella WAV no coincide: ' + take.wav);
    require(Math.abs(wavSeconds(wav,r.runtime.sample_rate) - take.seconds) < 1e-9, 'Duración no coincide: ' + take.wav);
  }
  return { takes:r.takes.length, receipt_sha256:hash, independently_pinned:trustedHash !== undefined };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  Promise.resolve().then(async () => {
    if (process.argv.length < 3 || process.argv.length > 4) throw Error('Uso: node film/verify.mjs <carpeta-tomas> [sha256-de-confianza]');
    console.log(JSON.stringify(await verify(resolve(process.argv[2]),process.argv[3])));
  }).catch(error => { console.error(error.message); process.exitCode = 1; });
}
