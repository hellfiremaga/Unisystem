import { readFile, lstat, readdir } from 'node:fs/promises';
import { join, posix } from 'node:path';
import { load, JSON_SCHEMA } from 'js-yaml';
import { validVaultId } from '../src/campaign/crypto.mjs';

export async function readShares(root) {
  let text;
  try {
    const file = join(root, 'partages.yml');
    const info = await lstat(file);
    if (!info.isFile() || info.isSymbolicLink()) throw new Error('partages.yml invalide');
    text = await readFile(file, 'utf8');
  } catch (e) { if (e.code === 'ENOENT') return []; throw e; }
  const config = load(text, { schema: JSON_SCHEMA });
  if (!config || !Array.isArray(config.partages)) throw new Error('partages.yml : liste partages attendue');
  const shares = [];
  for (const item of config.partages) {
    if (!item || typeof item.fichier !== 'string' || !Array.isArray(item.coffres) || !item.coffres.length)
      throw new Error('Partage invalide : fichier et coffres requis');
    const parts = item.fichier.split('/');
    const [source, ...segments] = parts;
    if (!validVaultId(source) || source === 'all' || !segments.length ||
        parts.some(p => !p || p.startsWith('.') || /[\\:\x00-\x1f]/.test(p)) ||
        !/\.mdx?$/i.test(item.fichier)) throw new Error('Chemin de partage invalide : ' + item.fichier);
    let path = root;
    for (let i = 0; i < parts.length; i++) {
      path = join(path, parts[i]);
      const info = await lstat(path);
      if (info.isSymbolicLink() || !(i === parts.length - 1 ? info.isFile() : info.isDirectory()))
        throw new Error('Source de partage invalide : ' + item.fichier);
    }
    for (const target of new Set(item.coffres)) {
      if (!validVaultId(target) || target === 'all' || target === source) throw new Error('Coffre destinataire invalide');
      const info = await lstat(join(root, target));
      if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('Coffre destinataire invalide : ' + target);
      shares.push({ source, target, path: segments.join('/') });
    }
  }
  return shares;
}

export async function vaultIds(root) {
  return (await readdir(root, { withFileTypes: true }))
    .filter(e => e.isDirectory() && validVaultId(e.name) && e.name !== 'all').map(e => e.name).sort();
}

// Only explicitly selected documents are copied. Other documents and images remain private.
export function mergeShares(data, id, shares, sources) {
  const documents = [...data.documents];
  const occupied = new Set(documents.map(d => d.path));
  for (const share of shares.filter(s => s.target === id)) {
    const doc = sources.get(share.source)?.documents.find(d => d.path === share.path);
    if (!doc) throw new Error('Document partagé introuvable : ' + share.path);
    const path = posix.join('partages', share.source, share.path);
    if (occupied.has(path)) throw new Error('Collision de partage : ' + path);
    occupied.add(path);
    documents.push({ ...doc, path });
  }
  return { ...data, documents };
}
