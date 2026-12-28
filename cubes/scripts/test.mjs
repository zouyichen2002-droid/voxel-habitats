// 原来的手记测试，换成这一版的镜头角度和水色再跑一遍：node cubes/scripts/test.mjs <场景> [地块]
//   不写场景就全部都跑
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { readFileSync, writeFileSync, rmSync } from 'node:fs';
if (!process.argv[2]) { const { ALL } = await import('../scenes.mjs'), bad = []; await Promise.all([0, 1, 2].map(async () => { while (ALL.length) { const s = ALL.shift(), c = await new Promise(r => spawn(process.execPath, [fileURLToPath(import.meta.url), s], { stdio: 'inherit' }).on('close', r)); console.log(s, c ? '没通过' : '通过'); if (c) bad.push(s); } })); process.exit(bad.length ? 1 : 0); }
 const u = f => new URL(f, import.meta.url), T = '_test' + process.pid + '.mjs';
let s = readFileSync(u('../../engine/scripts/test.mjs'), 'utf8').replace(/\r\n/g, '\n'); const swap = (a, b) => { if (!s.includes(a)) throw new Error('测试变了：' + a); s = s.replace(a, () => b); };
swap("await import(url('zones/index.js'));", "await import(url('zones/index.js')); await import('../cubes.js');"); for (const f of ['coast', 'walk', 'splat', 'life/kit']) swap(`'../${f}.js'`, `'../../engine/${f}.js'`); s = s.replace("'./slot.mjs'", "'../../engine/scripts/slot.mjs'");
// 小方块版没有人在走，新场景不查路通不通
swap('for (const z of WANT) {\n  const far = []', 'if (!CFG.cube) for (const z of WANT) {\n  const far = []');
process.on('exit', () => rmSync(u('./' + T), { force: true })); writeFileSync(u('./' + T), s); await import('./' + T);
