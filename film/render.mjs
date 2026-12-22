// SPDX-License-Identifier: GPL-3.0-or-later
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const readJSON = async source => JSON.parse(await readFile(source, 'utf8'));
const exact = (value, keys) => value && typeof value === 'object' && !Array.isArray(value)
  && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));

export function validate(registry, profile, cues) {
  if (registry?.format !== 'ae.voices/0.1' ||
      !exact(profile, ['schema', 'engine', 'renderer_revision', 'locale', 'roles']) ||
      profile.schema !== 'ae.film.voice/1' || profile.engine !== 'tiny-voca-latam' ||
      profile.locale !== 'es-419' || !/^[a-f0-9]{40}$/.test(profile.renderer_revision) ||
      !exact(profile.roles, ['narrador', 'relevo']) ||
      profile.roles.narrador !== 'ae-M1' || profile.roles.relevo !== 'ae-F1') {
    throw Error('Perfil main:latam inválido; no hay voz de reemplazo.');
  }
  const engines = registry.engines.filter(e => e.id === profile.engine);
  const [engine] = engines;
  if (engines.length !== 1 || !engine.lang.includes(profile.locale)) throw Error('Motor o idioma no registrado.');
  for (const id of Object.values(profile.roles)) {
    const matches = registry.voices.filter(v => v.id === id && v.engine.includes(engine.id));
    if (matches.length !== 1) throw Error('Voz no registrada o ambigua: ' + id);
  }
  if (!Array.isArray(cues) || !cues.length || cues.length > 250) throw Error('Se requieren entre 1 y 250 tomas.');
  const ids = new Set();
  let end = 0;
  for (const [i, cue] of cues.entries()) {
    if (!exact(cue, ['id', 'role', 'text', 'at', 'until']) ||
        typeof cue.id !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,39}$/.test(cue.id) ||
        /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(cue.id) || ids.has(cue.id) ||
        typeof cue.role !== 'string' || !Object.hasOwn(profile.roles, cue.role) ||
        typeof cue.text !== 'string' || !cue.text.trim() || cue.text.length > 1000 ||
        !Number.isFinite(cue.at) || !Number.isFinite(cue.until) ||
        cue.at < end || cue.until <= cue.at) throw Error('Toma inválida en posición ' + (i + 1));
    ids.add(cue.id);
    end = cue.until;
  }
  return engine;
}

async function run(argv) {
  if (argv.length !== 3) throw Error('Uso: node film/render.mjs <checkout-tiny-voca-latam> <tomas.json> <carpeta-nueva>');
  const [source, cueFile, dest] = argv;
  const out = resolve(dest);
  const registryFile = new URL('../voices.json', import.meta.url);
  const profileFile = new URL('./main-latam.json', import.meta.url);
  const [registryBytes, profileBytes, cues] = await Promise.all([readFile(registryFile), readFile(profileFile), readJSON(cueFile)]);
  const registry = JSON.parse(registryBytes);
  const profile = JSON.parse(profileBytes);
  const engine = validate(registry, profile, cues);
  const root = await realpath(source);
  const git = (...args) => execFileSync('git', ['-C', root, ...args], {encoding:'utf8'}).trim();
  const revision = git('rev-parse', 'HEAD');
  if (revision !== profile.renderer_revision || git('status', '--porcelain', '--untracked-files=no')) {
    throw Error('Usá un checkout Tiny Voca LATAM de confianza, limpio y en la revisión del perfil.');
  }
  const moduleURL = path => pathToFileURL(join(root, path)).href;
  const { MODEL } = await import(moduleURL('web/model.js'));
  if (MODEL.revision !== engine.revision ||
      engine.sha256[MODEL.files.onnx.name] !== MODEL.files.onnx.sha256) throw Error('El modelo no coincide con el registro.');
  const cache = resolve(process.env.TINY_VOCA_CACHE || join(root, '.cache'));
  for (const file of Object.values(MODEL.files)) {
    const asset = join(cache, MODEL.revision.slice(0,12) + '-' + file.name);
    if (hash(await readFile(asset)) !== file.sha256) throw Error('Huella incorrecta: ' + file.name);
  }
  // This CLI renders from verified local files only, never downloads a missing asset.
  globalThis.fetch = async () => { throw Error('El render de film no usa red. Prepará la caché primero.'); };
  process.env.TINY_VOCA_CACHE = cache;
  await mkdir(out, {recursive:false});
  try {
    const { renderer } = await import(moduleURL('tools/render.mjs'));
    const r = await renderer();
    const voices = {};
    for (const id of Object.values(profile.roles)) {
      if (!Object.hasOwn(r.voices, id)) throw Error('Voz no disponible: ' + id);
      voices[id] = { index: r.voices[id].index,
        recipe_sha256: hash(await readFile(join(root, 'voices', 'denovo', id + '.json'))) };
    }
    const takes = [];
    for (const cue of cues) {
      const id = profile.roles[cue.role];
      const { audio, bytes } = await r.render(cue.text, id, profile.locale, 1);
      const seconds = audio.length / r.config.sample_rate;
      if (!audio.length || !audio.some(v => Math.abs(v) > .01) || seconds > cue.until - cue.at) {
        throw Error('Toma silenciosa o fuera de su ventana: ' + cue.id);
      }
      const file = cue.id + '.wav';
      await writeFile(join(out, file), bytes, {flag:'wx'});
      takes.push({ id:cue.id, role:cue.role, voice:id, at:cue.at, until:cue.until,
        seconds, text_sha256:hash(cue.text), wav:file, wav_sha256:hash(bytes) });
    }
    const receipt = { schema:'ae.film.voice.receipt/1', status:'rendered_not_approved',
      engine:engine.id, locale:profile.locale, renderer_revision:revision,
      model_revision:MODEL.revision, model_sha256:MODEL.files.onnx.sha256,
      runtime:{node:process.version, platform:process.platform, arch:process.arch, sample_rate:r.config.sample_rate},
      registry_sha256:hash(registryBytes), profile_sha256:hash(profileBytes), voices, takes };
    await writeFile(join(out, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n', {flag:'wx'});
    console.log(takes.length + ' tomas WAV · ' + out);
  } catch (error) {
    await rm(out, {recursive:true, force:true});
    throw error;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  run(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
