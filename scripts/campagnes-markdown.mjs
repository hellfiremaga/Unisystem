import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep, extname } from 'node:path';
import { mdxHandler } from '../src/campaign/fiche.mjs';
const admonitionTypes = new Map([
  ['note', 'note'], ['tip', 'tip'], ['info', 'info'],
  ['warning', 'warning'], ['caution', 'warning'], ['danger', 'danger'],
]);

// Only Docusaurus admonitions become special nodes. Preserve other colon syntax as text.
function campaignDirectives() {
  return (tree, file) => {
    const source = String(file);
    function visit(node) {
      if (!Array.isArray(node.children)) return;
      node.children = node.children.map(child => {
        if (['textDirective', 'leafDirective', 'containerDirective'].includes(child.type) &&
            !(child.type === 'containerDirective' && admonitionTypes.has(child.name))) {
          const value = source.slice(child.position.start.offset, child.position.end.offset);
          const text = { type: 'text', value };
          return child.type === 'textDirective' ? text : { type: 'paragraph', children: [text] };
        }
        visit(child);
        return child;
      });
    }
    visit(tree);
  };
}

function admonitionHandler(state, node) {
  const [first, ...rest] = node.children;
  const hasLabel = first?.data?.directiveLabel === true;
  return {
    type: 'campaignAdmonition',
    kind: admonitionTypes.get(node.name),
    title: hasLabel ? state.all(first) : [],
    children: state.all({ ...node, children: hasLabel ? rest : node.children }),
  };
}

const images = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp' };

// Use the Markdown parser already installed by the locked Docusaurus 3.10 toolchain.
// No MDX code, imports, raw HTML or scripts are compiled or executed.
export async function bundle(dir, onFile = () => {}) {
  const [{ unified }, { default: remarkParse }, { default: remarkGfm }, { default: remarkRehype }, { default: remarkDirective }] =
    await Promise.all([import('unified'), import('remark-parse'), import('remark-gfm'), import('remark-rehype'), import('remark-directive')]);
  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkDirective).use(campaignDirectives)
    .use(remarkRehype, { handlers: { containerDirective: admonitionHandler } });
  const { default: remarkMdx } = await import('remark-mdx');
  const rejectExpression = (_state, node) => {
    if (/^\s*\/\*[\s\S]*\*\/\s*$/.test(node.value || '') && !node.data?.estree?.body?.length) return undefined;
    throw new Error('Expression MDX non prise en charge dans un coffre.');
  };
  const ficheProcessor = unified().use(remarkParse).use(remarkGfm).use(remarkMdx).use(remarkDirective).use(campaignDirectives).use(remarkRehype, {
    handlers: {
      containerDirective: admonitionHandler,
      mdxJsxFlowElement: mdxHandler,
      mdxJsxTextElement: mdxHandler,
      mdxjsEsm: () => undefined,
      mdxFlowExpression: rejectExpression,
      mdxTextExpression: rejectExpression,
    },
  });
  const documents = [], assets = {};
  let total = 0;
  async function walk(folder) {
    for (const entry of (await readdir(folder, { withFileTypes: true })).sort((a,b) => a.name.localeCompare(b.name, 'fr'))) {
      if (entry.name.startsWith('.')) continue;
      const full = join(folder, entry.name);
      if (entry.isSymbolicLink()) throw new Error('Les liens symboliques ne sont pas pris en charge : ' + entry.name);
      if (entry.isDirectory()) { await walk(full); continue; }
      if (!entry.isFile()) continue;
      const path = relative(dir, full).split(sep).join('/');
      if (/^_category_\.(?:ya?ml|json)$/i.test(entry.name)) continue;
      const ext = extname(path).toLowerCase();
      if (ext !== '.md' && ext !== '.mdx' && !images[ext]) {
        throw new Error('Format non pris en charge : ' + path + ' (Markdown .md/.mdx ou image PNG/JPG/GIF/WebP).');
      }
      onFile(path);
      const bytes = await readFile(full);
      total += bytes.length;
      if (total > 20 * 1024 * 1024) throw new Error('Coffre trop volumineux (limite : 20 Mo de sources).');
      if (images[ext]) { assets[path] = { mime: images[ext], base64: bytes.toString('base64') }; continue; }
      const source = bytes.toString('utf8').replace(/^\uFEFF/, '');
      const match = source.match(/^---[ \t]*\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)/m);
      const header = match?.index === 0 ? match : null;
      const markdown = header ? source.slice(header[0].length) : source;
      const metadataTitle = header?.[1].match(/^title:[ \t]*(.+)$/m)?.[1]?.trim().replace(/^(['"])(.*)\1$/, '$2');
      const selected = ext === '.mdx' ? ficheProcessor : processor;
      let tree;
      try { tree = await selected.run(selected.parse(markdown), markdown); }
      catch (e) { throw new Error(path + ' : ' + e.message); }
      const title = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim() || metadataTitle || path.split('/').pop().replace(/\.mdx?$/i, '');
      documents.push({ path, title, tree });
    }
  }
  await walk(dir);
  if (!documents.length) throw new Error('Ajoute au moins un fichier .md ou .mdx au coffre.');
  return { version: 1, documents, assets };
}

