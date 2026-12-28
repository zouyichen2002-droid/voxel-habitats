// 打成单个网页，三维库和字体都内嵌，双击就能打开：node scripts/build.mjs [场景]  →  cubes/dist/<场景>.html
import { writeFile, mkdir, readFile } from 'node:fs/promises'; import { fileURLToPath, pathToFileURL } from 'node:url'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { bundle } from './bundle.mjs'; import { page } from '../page.mjs';
// 各个场景共用一份设置（engine/cfg.js），放在一个进程里会互相盖掉，所以一处一个进程
if (!process.argv[2]) { const c = await Promise.all(['mangrove', 'bog', 'cave', 'vent', 'mono', 'fens'].map(s => new Promise(r => spawn(process.execPath, [fileURLToPath(import.meta.url), s], { stdio: 'inherit' }).on('close', r)))); process.exit(c.some(Boolean) ? 1 : 0); }
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..'), F = path.join(root, 'node_modules/@fontsource/fusion-pixel-10px-proportional-sc'), all = [process.argv[2]]; await mkdir(path.join(here, '../dist'), { recursive: true });
const lic = await readFile(path.join(root, 'node_modules/three/LICENSE'), 'utf8'), ofl = await readFile(path.join(F, 'LICENSE'), 'utf8'), font = 'data:font/woff2;base64,' + (await readFile(path.join(F, 'files/fusion-pixel-10px-proportional-sc-latin-400-normal.woff2'))).toString('base64');
await Promise.all(all.map(async s => {
  const cfg = (await import(pathToFileURL(path.join(root, s, 'config.js')).href)).default; let html = page(cfg, false, font); const js = (await bundle(s, true)).replace(/<\/script/gi, '<\\/script');
  const swap = (re, to) => { if (!re.test(html)) throw new Error('网页里找不到 ' + re); html = html.replace(re, () => to); };
  swap(/<script type="module" src="main\.js"[^>]*><\/script>/, `<script type="module">\n${js}</script>`); swap(/<\/body>/, `<script type="text/plain" id="licenses">\nthree.js r170\n${lic}\n\nFusion Pixel Font\n${ofl}\n\n</script>\n</body>`);
  if (/cdn\.jsdelivr|<script[^>]+src=|url\(\/font/.test(html)) throw new Error('还有没内嵌的外部文件'); await writeFile(path.join(here, '../dist', s + '.html'), html); console.log(`cubes/dist/${s}.html  ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
}));
