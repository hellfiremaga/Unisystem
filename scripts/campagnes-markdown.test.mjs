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

test('FichePerso is declarative and never executes imported code or expressions', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'unisystem-fiche-'));
  try {
    const file = join(dir, 'Maximus.mdx');
    await writeFile(file, 'import FichePerso, { Qualite, Defaut, Competence, Pouvoir } from "@site/src/components/FichePerso";\n\n# Maximus\n\n<FichePerso nom="Maximus" force={3} esprit={false}>\n  <Qualite nom="Don" point={5} />\n  <Defaut nom="Ennemi" point={-2} />\n  <Competence nom="Bagarre" niveau={3} />\n  <Pouvoir />\n</FichePerso>\n\nNotes.');
    const data = await bundle(dir);
    const tree = data.documents[0].tree;
    const fiche = tree.children.find(n => n.type === 'campaignFiche');
    assert.equal(fiche.props.nom, 'Maximus');
    assert.equal(fiche.props.force, 3);
    assert.equal(fiche.props.esprit, false);
    assert.equal(fiche.rows[1].props.point, -2);
    assert.equal(fiche.rows.length, 4);
    assert.doesNotMatch(JSON.stringify(tree), /@site/);
    await writeFile(file, '<FichePerso force={process.exit()} />');
    await assert.rejects(bundle(dir), /valeurs littérales/);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('MDX formatting preserves CSS classes without executing attributes', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'unisystem-format-'));
  try {
    const file = join(dir, 'Maximus.mdx');
    await writeFile(file, '# Maximus\n\n<span className="points-attribut">3</span>\n\n<FichePerso nom="Maximus" force={3} />');
    const data = await bundle(dir);
    const tree = JSON.stringify(data.documents[0].tree);
    assert.match(tree, /"tagName":"span"/);
    assert.match(tree, /"className":\["points-attribut"\]/);
    assert.match(tree, /"type":"campaignFiche"/);
    await writeFile(file, '<span onClick={alert(1)}>3</span>');
    await assert.rejects(bundle(dir), /Attribut HTML non pris en charge/);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('FichePerso accepts MDX comments between rows and reports unexpected children', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'unisystem-fiche-comments-'));
  try {
    const file = join(dir, 'Maximus.mdx');
    await writeFile(file, '<FichePerso nom="Maximus">\n  {/* Qualites */}\n  <Qualite nom="Don" point={5} />\n  {/* Defauts */}\n  <Defaut nom="Ennemi" point={-2} />\n</FichePerso>');
    const data = await bundle(dir);
    assert.equal(data.documents[0].tree.children.find(n => n.type === 'campaignFiche').rows.length, 2);
    await writeFile(file, '<FichePerso>\n  <Inconnu />\n</FichePerso>');
    await assert.rejects(bundle(dir), /enfant non autorisé \(Inconnu\), ligne 2/);
    await writeFile(file, '<FichePerso>\n  {process.exit()}\n</FichePerso>');
    await assert.rejects(bundle(dir), /enfant non autorisé/);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('Docusaurus admonitions preserve labels and Markdown in MD and MDX', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'unisystem-admonition-'));
  try {
    const source = ':::info[TL;DR]\n- **Maximus**\n- Une deuxième ligne\n:::\n\n:::tip\nUn conseil.\n:::\n\n::::warning[Attention]\n:::note\nUn encadré imbriqué.\n:::\n::::\n\nTexte :foo [ok].\n\n```md\n:::danger\n:::\n```';
    for (const ext of ['md', 'mdx']) await writeFile(join(dir, 'exemple.' + ext), source);
    const data = await bundle(dir);
    for (const doc of data.documents) {
      const blocks = doc.tree.children.filter(n => n.type === 'campaignAdmonition');
      assert.deepEqual(blocks.map(n => n.kind), ['info', 'tip', 'warning']);
      assert.equal(blocks[0].title[0].value, 'TL;DR');
      assert.match(JSON.stringify(blocks[0].children), /"tagName":"ul"/);
      assert.match(JSON.stringify(blocks[0].children), /"tagName":"strong"/);
      assert.deepEqual(blocks[1].title, []);
      assert.match(JSON.stringify(blocks[2].children), /"kind":"note"/);
      assert.match(JSON.stringify(doc.tree), /:foo/);
      assert.match(JSON.stringify(doc.tree), /:::danger/);
    }
    await writeFile(join(dir, 'unsafe.mdx'), ':::info\n<span onClick={alert(1)}>x</span>\n:::');
    await assert.rejects(bundle(dir), /Attribut HTML non pris en charge/);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
