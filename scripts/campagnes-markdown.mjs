import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep, extname } from 'node:path';
const images = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp' };

// Use the Markdown parser already installed by the locked Docusaurus 3.10 toolchain.
// No MDX code, imports, raw HTML or scripts are compiled or executed.
export async function bundle(dir) {
  const [{ unified }, { default: remarkParse }, { default: remarkGfm }, { default: remarkRehype }] =
    await Promise.all([import('unified'), import('remark-parse'), import('remark-gfm'), import('remark-rehype')]);
  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkRehype);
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
      const ext = extname(path).toLowerCase();
      if (ext !== '.md' && !images[ext]) {
        throw new Error('Format non pris en charge : ' + path + ' (Markdown .md ou image PNG/JPG/GIF/WebP).');
      }
      const bytes = await readFile(full);
      total += bytes.length;
      if (total > 20 * 1024 * 1024) throw new Error('Coffre trop volumineux (limite : 20 Mo de sources).');
      if (images[ext]) { assets[path] = { mime: images[ext], base64: bytes.toString('base64') }; continue; }
      const markdown = bytes.toString('utf8');
      const tree = await processor.run(processor.parse(markdown));
      const title = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim() || path.split('/').pop().replace(/\.md$/i, '');
      documents.push({ path, title, tree });
    }
  }
  await walk(dir);
  if (!documents.length) throw new Error('Ajoute au moins un fichier .md au coffre.');
  return { version: 1, documents, assets };
}

