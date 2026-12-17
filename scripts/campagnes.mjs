import { mkdir, readFile, readdir, writeFile, rename, lstat } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { webcrypto, randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readShares, vaultIds, mergeShares } from './campagnes-partages.mjs';
import { bundle } from './campagnes-markdown.mjs';
import { encryptVault, decryptVault, validVaultId } from '../src/campaign/crypto.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const privateRoot = join(root, 'campagnes-privees');
const publicRoot = join(root, 'static', 'campagne-data');


async function passwordPrompt(message) {
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('Lance cette commande dans un terminal interactif.');
  // Suppress readline echo, including on Windows, but preserve normal line editing.
  const sink = new Writable({ write(_chunk, _encoding, done) { done(); } });
  const rl = createInterface({ input: process.stdin, output: sink, terminal: true, historySize: 0 });
  process.stdout.write(message);
  try {
    return await new Promise((resolve, reject) => {
      rl.once('SIGINT', () => reject(new Error('Annulé.')));
      rl.once('close', () => reject(new Error('Saisie interrompue.')));
      rl.question('', resolve);
    });
  } finally { rl.close(); process.stdout.write('\n'); }
}

async function ensurePrivate() {
  // Refuse to operate if plaintext has already been staged or tracked.
  const tracked = execFileSync('git', ['ls-files', '--', 'campagnes-privees'], { cwd: root, encoding: 'utf8' });
  if (tracked.trim()) throw new Error('Des fichiers privés sont suivis par Git. Arrêt : vérifie leur historique avant de continuer.');
  execFileSync('git', ['check-ignore', '-q', '--', 'campagnes-privees/test.md'], { cwd: root });
  await mkdir(privateRoot, { recursive: true });
  if (!(await lstat(privateRoot)).isDirectory() || (await lstat(privateRoot)).isSymbolicLink()) throw new Error('Dossier privé invalide.');
}

async function init(id) {
  const dir = join(privateRoot, id);
  await mkdir(dir, { recursive: true });
  const info = await lstat(dir);
  if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('Dossier de coffre invalide.');
  for (const name of ['personnages', 'scenarios', 'notes']) await mkdir(join(dir, name), { recursive: true });
  try {
    await writeFile(join(dir, 'Accueil.md'), '# Ma campagne\n\nBienvenue dans cet espace privé.\n\nAjoute tes fiches et scénarios dans les dossiers correspondants.\n', { flag: 'wx' });
  } catch (e) { if (e.code !== 'EEXIST') throw e; }
  console.log('Dossier prêt : campagnes-privees/' + id + '/ (ignoré par Git).');
}

async function atomicJson(path, data) {
  const tmp = join(dirname(path), '.' + randomUUID() + '.tmp');
  await writeFile(tmp, JSON.stringify(data) + '\n', { flag: 'wx' });
  await rename(tmp, path);
}

async function prepare(id, rotate, data) {
  const dir = join(privateRoot, id);
  const info = await lstat(dir);
  if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('Dossier de coffre invalide.');
  await mkdir(publicRoot, { recursive: true });
  const output = join(publicRoot, id + '.json');
  let existing = null;
  try { existing = JSON.parse(await readFile(output, 'utf8')); }
  catch (e) { if (e.code !== 'ENOENT') throw e; }
  if (rotate && !existing) throw new Error('Aucun coffre existant à renouveler.');
  if (rotate) {
    const old = await passwordPrompt('Ancien mot de passe (' + id + ') : ');
    await decryptVault(id, existing, old, webcrypto);
  }
  const password = await passwordPrompt((rotate ? 'Nouveau mot de passe' : 'Mot de passe') + ' (' + id + ') : ');
  const criteria = [/\p{Lu}/u, /\p{Ll}/u, /\p{Nd}/u, /[^\p{L}\p{N}\s]/u].filter(rule => rule.test(password)).length;
  if ([...password].length < 8 || criteria < 3) throw new Error('Mot de passe : 8 caractères minimum et 3 critères sur 4 (majuscule, minuscule, chiffre, caractère spécial).');
  if ((!existing || rotate) && password !== await passwordPrompt('Confirme le mot de passe : ')) throw new Error('Les mots de passe ne correspondent pas.');
  if (existing && !rotate) {
    try { await decryptVault(id, existing, password, webcrypto); }
    catch { throw new Error("Ce mot de passe ne correspond pas au coffre existant. Utilise --rotate pour le changer."); }
  }
  const encrypted = await encryptVault(id, data, password, webcrypto);
  return { id, output, encrypted, count: data.documents.length };
}

async function publish(prepared) {
  for (const item of prepared) {
    await atomicJson(item.output, item.encrypted);
    console.log(item.id + ' : ' + item.count + ' document(s) chiffré(s).');
  }
  const vaults = (await readdir(publicRoot)).filter(n => n.endsWith('.json') && n !== 'index.json')
    .map(n => n.slice(0, -5)).filter(validVaultId).sort();
  await atomicJson(join(publicRoot, 'index.json'), { version: 1, vaults });
  console.log('Publie uniquement static/campagne-data/.');
}

async function main() {
  const [action, id, flag, ...rest] = process.argv.slice(2);
  if (!['init', 'encrypt'].includes(action) || !validVaultId(id) || (id === 'all' && (action !== 'encrypt' || flag)) || rest.length ||
      (flag && (action !== 'encrypt' || flag !== '--rotate'))) {
    throw new Error('Usage : npm run campagne:init -- mj | npm run campagne:chiffrer -- mj [--rotate]');
  }
  console.log('Vérification du dossier privé...');
  await ensurePrivate();
  if (action === 'init') await init(id);
  else {
    console.log('Lecture des partages...');
    const shares = await readShares(privateRoot);
    const ids = id === 'all' ? await vaultIds(privateRoot) : [id];
    if (!ids.length) throw new Error('Aucun coffre local.');
    const sources = new Map();
    const required = new Set([...ids, ...shares.filter(s => ids.includes(s.target)).map(s => s.source)]);
    for (const name of required) {
      const dir = join(privateRoot, name);
      const info = await lstat(dir);
      if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('Dossier de coffre invalide.');
      console.log('Analyse du coffre : ' + name);
      sources.set(name, await bundle(dir, path => console.log('  Lecture : ' + path)));
      console.log('  Analyse terminée.');
    }
    const prepared = [];
    for (const name of ids) {
      console.log('Préparation du coffre : ' + name);
      prepared.push(await prepare(name, flag === '--rotate', mergeShares(sources.get(name), name, shares, sources)));
    }
    await publish(prepared);
  }
}

main().catch(e => { console.error('Erreur : ' + e.message); process.exitCode = 1; });
