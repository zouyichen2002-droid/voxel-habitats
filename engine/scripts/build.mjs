// 打成单个网页，三维库也内嵌，双击就能打开：node engine/scripts/build.mjs [场景]  →  dist/<场景>.html
import { build } from 'esbuild';
import { writeFile, mkdir, access, readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), all = process.argv[2] ? [process.argv[2]] : ['mangrove', 'bog', 'cave', 'vent', 'mono']; await mkdir(path.join(root, 'dist'), { recursive: true });
const lic = await readFile(path.join(root, 'node_modules/three/LICENSE'), 'utf8');
for (const s of all) {
  try { await access(path.join(root, s, 'main.js')); } catch { console.log(s, '还没有'); continue; }
  const cfg = structuredCloneish((await import(pathToFileURL(path.join(root, s, 'config.js')).href)).default), { page } = await import('../page.mjs'); let html = page(cfg);
  const out = await build({ entryPoints: [path.join(root, s, 'main.js')], bundle: true, format: 'esm', target: 'es2022', minify: true, charset: 'utf8', legalComments: 'eof', write: false, logLevel: 'warning' }), js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const swap = (re, to) => { if (!re.test(html)) throw new Error('网页里找不到 ' + re); html = html.replace(re, () => to); };
  swap(/<script type="importmap">[\s\S]*?<\/script>\s*/, ''); swap(/<script type="module" src="main\.js"[^>]*><\/script>/, `<script type="module">\n${js}</script>`); swap(/<\/body>/, `<script type="text/plain" id="licenses">\nthree.js r170\n${lic}</script>\n</body>`);
  if (/cdn\.jsdelivr|<script[^>]+src=/.test(html)) throw new Error('还有没内嵌的外部文件'); await writeFile(path.join(root, 'dist', s + '.html'), html); console.log(`dist/${s}.html  ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
}
function structuredCloneish(c) { return { ...c, ui: { ...c.ui }, dial: { ...c.dial }, words: { ...c.words }, moods: c.moods.map(m => ({ ...m })) }; }
