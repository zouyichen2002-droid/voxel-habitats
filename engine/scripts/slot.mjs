// 五个场景同时在做，机器只有一台：开浏览器、跑测试前先排队领一个号，免得把内存和显存占满。
import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const dir = fileURLToPath(new URL('../../.slots/', import.meta.url)), MAX = { browser: 3, test: 10 };
const alive = p => { try { process.kill(p, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
export async function slot(kind) {
  mkdirSync(dir, { recursive: true });
  for (let n = 0; ; n++) {
    for (let i = 0; i < MAX[kind]; i++) {
      const d = `${dir}${kind}-${i}`; try { mkdirSync(d); } catch { let p = 0; try { p = +readFileSync(d + '/pid', 'utf8'); } catch { /* 刚领还没写 */ } if (p && !alive(p)) try { rmSync(d, { recursive: true, force: true }); } catch { /* 别人先收走了 */ } continue; }
      writeFileSync(d + '/pid', String(process.pid)); let off = false; const free = () => { if (!off) { off = true; try { rmSync(d, { recursive: true, force: true }); } catch { /* 下次会当成过期的收走 */ } } }; process.on('exit', free); return { i, free };
    }
    if (n === 8) console.log(`（排队等一个${kind === 'browser' ? '浏览器' : '测试'}的位置……）`); await new Promise(r => setTimeout(r, 400));
  }
}
