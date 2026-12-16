import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { bundle } from './campagnes-markdown.mjs';

test('folder and Markdown tables/images are packed, raw HTML is not executed', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'unisystem-test-'));
  try {
    await mkdir(join(dir, 'personnages'));
    await writeFile(join(dir, 'personnages', 'exemple.md'), '# Personnage\n\n| Attribut | Valeur |\n| --- | --- |\n| Force | 3 |\n\n![Portrait](../portrait.png)\n\n<script>alert(1)</script>\n');
    await writeFile(join(dir, 'portrait.png'), Buffer.from([1, 2, 3]));
    const data = await bundle(dir);
    assert.equal(data.documents[0].path, 'personnages/exemple.md');
    assert.equal(data.documents[0].title, 'Personnage');
    const tree = JSON.stringify(data.documents[0].tree);
    assert.match(tree, /"tagName":"table"/);
    assert.match(tree, /"tagName":"img"/);
    assert.doesNotMatch(tree, /"tagName":"script"/);
    assert.equal(data.assets['portrait.png'].base64, 'AQID');
    await writeFile(join(dir, 'unsafe.pdf'), 'not supported');
    await assert.rejects(bundle(dir), /Format non pris en charge/);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('MDX as Markdown, frontmatter and category metadata', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'unisystem-test-'));
  try {
    await writeFile(join(dir, 'Maximus.mdx'), '---\ntitle: Maximus\n---\n\n# Maximus\n\nForce : 3');
    await writeFile(join(dir, '_category_.yml'), 'label: Personnages');
    await writeFile(join(dir, '_category_.json'), '{"label":"Personnages"}');
    const data = await bundle(dir);
    assert.equal(data.documents.length, 1);
    assert.equal(data.documents[0].title, 'Maximus');
    assert.doesNotMatch(JSON.stringify(data.documents[0].tree), /title: Maximus/);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
