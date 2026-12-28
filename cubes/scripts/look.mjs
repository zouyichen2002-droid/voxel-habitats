// 无界面浏览器里看一眼。先要有本地服务（端口 8753）。拼成一张大图，省得一张张看。
//   node engine/scripts/look.mjs <场景> <地块,地块> [选项…]
//   选项：spots=1（把每处能凑近看的地方也照一张，默认 1）  dial=.8  mood=night  h=9（站着时镜头高度）  at=u,v;u,v（另外站到这些坐标照）
//         ui=1（把按钮和字也拍进去）  run=2（每张前先走几秒）  js="…"（照完以后跑的脚本，可以用 ev shot sleep mouse log；shot('x.jpg') 存到场景的 shots/ 里）
//         far=1 full=1（只看全景，不等近处铺完，十几秒）
//         full=1（铺全部二十一块，量帧时间）  size=960x640  out=名字  igpu=1（用核显）
import { spawn, execFileSync } from 'node:child_process'; import { writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import os from 'node:os'; import { slot } from '../../engine/scripts/slot.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [scene, zs, ...rest] = process.argv.slice(2), o = Object.fromEntries(rest.map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)])), zones = (zs || '').split(',').filter(Boolean), [w, h] = (o.size || '960x640').split('x').map(Number);
const lock = await slot('browser'), port = 9960 + lock.i * 7 + (process.pid % 7), sleep = m => new Promise(r => setTimeout(r, m)), dir = path.join(os.tmpdir(), 'h5edge' + process.pid), out = path.join(root, 'cubes/shots', scene); mkdirSync(dir, { recursive: true }); mkdirSync(out, { recursive: true });
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const kid = spawn(exe, ['--headless=new', '--no-first-run', '--disable-extensions', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--mute-audio', o.igpu ? '--force_low_power_gpu' : '--force_high_performance_gpu', '--remote-debugging-port=' + port, '--user-data-dir=' + dir, `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore' });
const end = c => { try { kid.kill(); } catch { /* 已经关了 */ } setTimeout(() => { try { rmSync(dir, { recursive: true, force: true }); } catch { /* 还占着 */ } process.exit(c); }, 500); }; setTimeout(() => { console.log('超过五分钟，停下'); end(1); }, 3e5).unref();
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page' && !/^(chrome-extension|devtools|https?):/.test(x.url)); } catch { /* 还没起来 */ } }
if (!t) { console.log('浏览器没起来'); end(1); }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; }); let id = 0; const wait = {}, log = [];
ws.onmessage = m => { const d = JSON.parse(m.data), p = d.params; if (d.id) wait[d.id](d.result ?? d.error); else if (d.method === 'Runtime.exceptionThrown') log.push('出错 ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text)); else if (d.method === 'Runtime.consoleAPICalled') log.push(p.type + ' ' + p.args.map(a => a.value ?? a.description).join(' ').slice(0, 2500)); else if (d.method === 'Log.entryAdded') log.push('LOG ' + p.entry.text + ' ' + (p.entry.url || '')); };
const s = (method, params = {}) => new Promise(r => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const ev = async e => { const r = await s('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) { log.push('脚本 ' + r.exceptionDetails.exception?.description); return 'ERR ' + r.exceptionDetails.exception?.description; } return r.result?.value; };
const snap = async n => writeFileSync(path.join(out, n), Buffer.from((await s('Page.captureScreenshot', { format: 'jpeg', quality: 88 })).data, 'base64')), shot = async n => { await ev('__G.sim(1)'); await snap(n); };
const mouse = (type, x, y, q = {}) => s('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !q.down ? 'none' : 'left', buttons: type === 'mouseReleased' || !(q.down || type === 'mousePressed') ? 0 : 1, clickCount: 1 });
await s('Runtime.enable'); await s('Log.enable'); await s('Page.enable'); await s('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
await s('Page.navigate', { url: o.file ? 'file:///' + path.join(root, 'cubes/dist', scene + '.html').replaceAll('\\', '/') : `http://127.0.0.1:${process.env.PORT || 8753}/${scene}/${o.full ? '' : '?only=' + zones.join(',') + (o.q ? '&' + o.q : '')}#${zones[0] || ''}` }); let ok; const t0 = Date.now(); for (let i = 0; i < 600 && !ok; i++) { await sleep(200); ok = await ev('!!window.__ready'); if (log.some(l => /^出错|没能启动|main\.js/.test(l))) break; }
const tag = o.out || zones[0] || 'full', list = [];
try {
  if (ok) {
    await ev('__G.auto=false; '+(o.far?'':'__G.finish();')+' 1'); if (!o.ui) await ev("document.head.insertAdjacentHTML('beforeend','<style>.sl,.mk,#place,#act,#tip,#load,#intro{display:none!important}</style>');1"); console.log(`铺好用了 ${((Date.now() - t0) / 1000).toFixed(1)} 秒，${await ev('(__G.total/1e4).toFixed(0)')} 万块`);
    if (o.dial !== undefined) await ev(`__G.dial(${o.dial})`); if (o.mood) await ev(`__G.setMood(${JSON.stringify(o.mood)})`);
    const run = Math.round((+o.run || 1.2) * 60), pic = async (label, js) => { const e = await ev(js); if (typeof e === 'string' && e.startsWith('ERR')) { console.log(label, e); return; } const n = `_${tag}_${list.length}.jpg`; await snap(n); list.push([n, label]); };
    await ev('for (const z of __G.ZONES) if (z.ready) { z.mat.uniforms.uGrow.value = 1; z.shown = true; } __G.U.uIntro.value = 1; __G.sim(200); 1');
    for (const z of zones) {
      await pic(z, `{ const z=__G.ZONES.find(z=>z.id==='${z}'); if(!z) throw '没有这块地'; if(__G.focus) __G.leave(); __G.look(...z.start, ${o.h || 7.4}); __G.sim(${run}); 1 }`);
      if (!o.at) await pic(z + ' 高处', `{ const z=__G.ZONES.find(z=>z.id==='${z}'); if(__G.focus) __G.leave(); __G.look(z.cu, z.c, 11); __G.sim(${run}); const q=__G.C.h; __G.look(z.cu, z.c, ${o.h || 7.4}); __G.C.h=11; 1 }`);
      if (o.spots !== '0') for (const p of await ev(`__G.POOLS.filter(p=>p.zone.id==='${z}').map(p=>[p.id,p.name])`) || []) await pic(p[0] + ' ' + p[1], `{ __G.snap(__G.POOLS.find(p=>p.id==='${p[0]}')); __G.sim(${run + 60}); 1 }`);
    }
    if (o.at) for (const p of o.at.split(';')) await pic(p, `{ if(__G.focus) __G.leave(); __G.look(${p}, ${o.h || 7.4}); __G.sim(${run}); 1 }`);
    if (o.full && !o.noperf) console.log('一帧', await ev('(()=>{ __G.leave?.(); const r=[]; for (const z of __G.ZONES) { __G.look(...z.start, 7.4); __G.sim(80); r.push(z.name+" "+__G.perf(20).toFixed(1)); } return r.join("，") + " 毫秒"; })()'));
    if (o.js) await (new Function('ev', 'shot', 'sleep', 'mouse', 'log', 's', 'return (async()=>{' + o.js + '})()'))(ev, shot, sleep, mouse, log, s);
  } else console.log('没有启动起来');
} catch (e) { console.log('脚本出错', e); }
if (list.length) { try { execFileSync('python', ['-I', path.join(root, 'engine/scripts/sheet.py'), out, tag + '.jpg', ...list.flat()], { stdio: 'inherit' }); for (const [n] of list) rmSync(path.join(out, n), { force: true }); } catch (e) { console.log('拼图没成', e.message); } }
console.log('页面消息：', [...new Set(log)].slice(0, 8).join('\n---\n') || '没有'); await Promise.race([s('Browser.close'), sleep(800)]); end(ok ? 0 : 1);
