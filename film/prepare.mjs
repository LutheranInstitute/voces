// SPDX-License-Identifier: GPL-3.0-or-later
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

async function prepare() {
  if (process.argv.length !== 3) throw Error('Uso: node film/prepare.mjs <carpeta-nueva-del-motor>');
  const profile = JSON.parse(await readFile(new URL('./main-latam.json', import.meta.url), 'utf8'));
  if (profile.engine !== 'tiny-voca-latam' || !/^[a-f0-9]{40}$/.test(profile.renderer_revision)) {
    throw Error('Perfil Tiny Voca LATAM inválido.');
  }
  const root = resolve(process.argv[2]);
  const git = (...args) => execFileSync('git', args, {cwd:root, stdio:'inherit'});
  const url = 'https://github.com/LutheranInstitute/tiny-voca-latam.git';
  await mkdir(root);
  try {
    git('init', '-q');
    git('config', 'core.autocrlf', 'false');
    git('fetch', '--depth=1', url, profile.renderer_revision);
    git('checkout', '--detach', profile.renderer_revision);
    const tools = join(root, 'tools');
    const lock = new URL('./tiny-voca-package-lock.json', import.meta.url);
    // This pin predates an upstream lockfile; keep the lock beside the installed tools.
    await copyFile(lock, join(tools, 'package-lock.json'), 1);
    const opts = {cwd:tools, stdio:'inherit', env:{...process.env, npm_config_cache:join(root,'.cache','npm'), ONNXRUNTIME_NODE_INSTALL_CUDA:'skip'}};
    if (process.platform === 'win32') {
      // No user text in this command line; the chosen path is passed as cwd.
      execFileSync('cmd.exe', ['/d','/c','npm ci --no-audit --no-fund'], opts);
    } else {
      execFileSync('npm', ['ci','--no-audit','--no-fund'], opts);
    }
    const { loadModelFiles } = await import(pathToFileURL(join(tools, 'model.mjs')).href);
    await loadModelFiles(join(root, '.cache'));
  } catch (error) {
    await rm(root, {recursive:true, force:true});
    throw error;
  }
  console.log('Tiny Voca LATAM preparado: ' + root);
}
prepare().catch(error => { console.error(error.message); process.exitCode = 1; });
