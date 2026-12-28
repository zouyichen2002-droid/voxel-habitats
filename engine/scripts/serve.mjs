// 五个场景共用的本地服务：http://127.0.0.1:8750/<场景>/ 。网页是照着场景的 config.js 现写的，改了文件刷新就行。
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), port = Number(process.env.PORT) || 8750, SCENES = { mangrove: '红树林', bog: '泥炭沼泽', cave: '溶洞', vent: '深海热液喷口', mono: '莫诺湖', demo: '样板' };
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg' };
// config.js 改了要重新读，所以每次在另一个小进程里生成
const html = s => execFileSync(process.execPath, ['--input-type=module', '-e', `import cfg from ${JSON.stringify(pathToFileURL(path.join(root, s, 'config.js')).href)}; import { page } from ${JSON.stringify(pathToFileURL(path.join(root, 'engine/page.mjs')).href)}; process.stdout.write(page(cfg, true));`], { maxBuffer: 1 << 24 });
createServer(async (req, res) => {
  try {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname), one = rel.match(/^\/([a-z]+)\/?$/)?.[1]; let body, type;
    if (rel === '/') { const on = []; for (const k in SCENES) try { await stat(path.join(root, k, 'config.js')); on.push(k); } catch { /* 还没做 */ } body = `<meta charset=utf-8><title>五处生境</title><body style="font:20px/2 sans-serif;background:#13201f;color:#e8e2cf;padding:40px">${on.map(k => `<a style="color:#f0a860" href="/${k}/">${SCENES[k]}</a><br>`).join('')}`; type = types['.html']; }
    else if (one && SCENES[one]) { if (!rel.endsWith('/')) { res.writeHead(302, { Location: rel + '/' }).end(); return; } body = html(one); type = types['.html']; }
    else { const file = path.join(root, rel); if (!file.startsWith(root + path.sep)) throw new Error('outside'); body = await readFile(file); type = types[path.extname(file).toLowerCase()] || 'application/octet-stream'; }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(body);
  } catch (e) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('404 ' + (e.stderr || e.message)); }
}).listen(port, '127.0.0.1', () => console.log(`五处生境: http://127.0.0.1:${port}/`));
