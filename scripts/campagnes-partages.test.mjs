import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readShares, mergeShares } from './campagnes-partages.mjs';

test('explicit sharing copies only the selected document', async () => {
  const root = await mkdtemp(join(tmpdir(), 'campaign-shares-'));
  try {
    await mkdir(join(root,'mj','personnages'), { recursive: true });
    await mkdir(join(root,'maximus'));
    await writeFile(join(root,'mj','personnages','Maximus.mdx'), '# Maximus');
    await writeFile(join(root,'partages.yml'), 'partages:\n  - fichier: mj/personnages/Maximus.mdx\n    coffres: [maximus]\n');
    const shares = await readShares(root);
    const source = { documents: [{path:'personnages/Maximus.mdx',title:'Maximus'}, {path:'secret.md',title:'Secret'}], assets: {'secret.png':{}} };
    const target = { documents: [{path:'Accueil.md'}], assets:{} };
    const result = mergeShares(target,'maximus',shares,new Map([['mj',source]]));
    assert.deepEqual(result.documents.map(d=>d.path),['Accueil.md','partages/mj/personnages/Maximus.mdx']);
    assert.deepEqual(result.assets,{});
    assert.equal(source.documents.length,2);
    await writeFile(join(root,'partages.yml'), 'partages:\n  - fichier: mj/../secret.md\n    coffres: [maximus]\n');
    await assert.rejects(readShares(root), /Chemin de partage invalide/);
  } finally { await rm(root,{recursive:true,force:true}); }
});
