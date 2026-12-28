// 不开浏览器，把一个场景铺出来检查：池子存得住水、动物待在自己的地里、路走得通、每条手记都做得到，什么都不碰的时候一条也不自己冒出来。
//   node engine/scripts/test.mjs <场景>              全部（分成几个进程同时跑）
//   node engine/scripts/test.mjs <场景> a,b          只查这几块
//   SEED=7 换一串随机数；NOTES=key,key 只跑这几条手记；QUIET=1 只写没通过的
// 每条手记怎么做出来，写在场景的 do.js 里：export default { key(S) { … } }。没写的，就是走过去、碰一下。
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import * as THREE from 'three';
import { slot } from './slot.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [scene, arg] = process.argv.slice(2), url = f => pathToFileURL(path.join(root, scene, f)).href;
const CFG = (await import(url('config.js'))).default; await import(url('zones/index.js')); const { default: DO, WHERE = {} } = await import(url('do.js'));
const { ZONES, GRID, SPOTS, buildZone, relevel, height, pool, XZ, UV } = await import('../coast.js'), { route, foot, blocked, SWIM } = await import('../walk.js'), { makeLife } = await import('../life/kit.js'), { S: ST } = await import('../splat.js');

if (!arg) { // 分头跑：一列一列地分，四份
  const jobs = [[0, 1], [2, 3], [4, 5], [6]].map(c => c.flatMap(k => GRID.map(r => r[k]).filter(Boolean).map(z => z.id))).filter(l => l.length); let bad = 0, n = 0; const t0 = Date.now();
  await Promise.all(jobs.map(l => new Promise(r => { const p = spawn(process.execPath, [fileURLToPath(import.meta.url), scene, l.join(',')], { env: { ...process.env, PART: '1' } }); let o = ''; p.stdout.on('data', d => { o += d; }); p.stderr.on('data', d => { o += d; }); p.on('close', c => { const L = o.split('\n'); n += L.filter(x => x.startsWith('通过')).length; for (const x of L) if (x && !x.startsWith('通过')) console.log(x); if (c) bad++; r(); }); })));
  const cnt = ZONES.reduce((a, z) => a + z.notes.length, 0); console.log(`${ZONES.length} 块地，${SPOTS.length} 处能凑近看的地方，${cnt} 条手记，通过 ${n} 项，用了 ${((Date.now() - t0) / 1000).toFixed(0)} 秒`);
  const ids = SPOTS.map(p => p.id), two = ids.filter((k, i) => ids.indexOf(k) !== i), ns = ZONES.flatMap(z => z.notes.map(n => n[0])), dn = ns.filter((k, i) => ns.indexOf(k) !== i), em = ZONES.flatMap(z => z.notes.filter(n => n.length !== 5 || !n.every(t => typeof t === 'string' && t)).map(n => n[0])), kind = {}, same = [];
  if (two.length || dn.length || em.length) { bad++; console.log('失败 重名或空着的：', ...two, ...dn, ...em); } const dash = ZONES.flatMap(z => z.notes.filter(n => /—|–|！|!/.test(n.join(''))).map(n => n[0])); if (dash.length) { bad++; console.log('失败 手记里有破折号或感叹号：', dash.join(' ')); }
  const extra = Object.keys(DO).filter(k => !ns.includes(k) && !k.startsWith('_')); if (extra.length) console.log('提醒 do.js 里多出来的：', extra.join(' '));
  console.log(bad ? `有 ${bad} 份没通过` : '全部通过'); process.exit(bad ? 1 : 0);
}
await slot('test');
let bad = 0, seed = +process.env.SEED || 1; const check = (ok, what, more = '') => { if (!ok) bad++; if (!ok || !process.env.QUIET) console.log(ok ? '通过' : '失败', what, more); };
Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
/* 画面的替身：只留下每一片的位置，不真的画 */
const mesh = c => { const m = new THREE.Mesh(new THREE.BufferGeometry()); for (const [k, s] of [['aPos', 3], ['aN', 4], ['aT', 4], ['aS', 4], ['aC', 4]]) m.geometry.setAttribute(k, new THREE.BufferAttribute(new Float32Array(c.n * s), s)); const a = m.geometry.attributes; for (let i = 0; i < c.n; i++) { const o = i * ST; a.aPos.setXYZ(i, c.f[o], c.f[o + 1], c.f[o + 2]); a.aS.setXYZW(i, c.f[o + 9], c.f[o + 10], 1, c.f[o + 15]); a.aC.setXYZW(i, c.f[o + 11], c.f[o + 12], c.f[o + 13], c.f[o + 14]); } return m; };
const soft = c => Object.assign(mesh(c), { u: { uOpen: { value: 1 }, uBend: { value: new THREE.Vector3() }, uWag: { value: 0 } } });

const D = CFG.dial, DT = 1 / 30, nop = () => { }, M0 = CFG.moods.find(m => m.id === CFG.mood);
/* 到一块地去：人、手指、滑杆和光都由脚本来动。S 是 do.js 里拿到的东西 */
function visit(z, s0 = D.start) {
  const life = makeLife({ scene: new THREE.Scene(), mesh, soft }, {}), got = new Set(), me = { x: 0, y: 0, z: 0, u: 0, v: 0, still: 0, focus: null }, pt = { on: false, x: 0, z: 0, v: 0 }; let at = z.start; for (const _ of life.populate(z));
  const E = { t: 0, dt: DT, night: M0.night, sky: M0.id, mood: M0.id, uv: M0.uv, sea: D.sea(s0), dial: s0, rising: 0, dive: 0, me, pt, foot, now: () => E.t, note: k => got.add(k), see: k => got.add(k), lvl: (x, y) => Math.max(pool(x, y), E.sea), rip: nop, say: t => { S.said = t; }, blip: nop, splash: nop, ink: nop, puff: nop, beat: nop, refill: relevel };
  const S = {
    life, got, E, z, said: '', XZ, UV, all: k => life.all.filter(c => c.type === k && !c.hidden), all0: k => life.all.filter(c => c.type === k), one: (k, pid) => life.all.find(c => c.type === k && !c.hidden && (!pid || c.pid === pid)),
    dial(s) { E.dial = s; E.rising = 0; E.sea = D.sea(s); S.run(.5); }, slide(a, b, t) { for (let i = 0, n = t / DT; i <= n; i++) { const q = a + (b - a) * i / n, y = D.sea(q); E.rising = (y - E.sea) / DT; E.sea = y; E.dial = q; S.frame(); } E.rising = 0; }, // dial：直接拨到；slide：花 t 秒从 a 拨到 b
    mood(id) { const m = CFG.moods.find(m => m.id === id); if (!m) throw '没有这一档光'; E.night = m.night; E.uv = m.uv; E.sky = E.mood = id; S.run(.5); },
    frame() { E.t += DT; me.still += DT; life.dial?.(E); life.update(E, ...at); }, run(s) { for (let i = 0; i < s / DT; i++) S.frame(); },
    until(k, s) { for (let i = 0; i < s / DT && !got.has(k); i++) S.frame(); },
    stand(u, v) { at = [me.u, me.v] = [u, v]; [me.x, me.z] = XZ(u, v); const g = foot(me.x, me.z, z.sea); E.dive = E.sea - g > SWIM ? 1 : 0; me.y = E.dive ? Math.min(Math.max(g + CFG.hover[0], CFG.hover[1]), E.sea - .2) : g; me.still = 0; me.focus = null; S.run(1); },
    crouch(id) { const p = SPOTS.find(p => p.id === id); if (!p) throw '没有这个地方 ' + id; S.stand(...p.stand); me.focus = p; S.run(1); },
    // 和页面里一样：蹲着只碰得到眼前这一处的，站着只碰得到标了 far 的大家伙
    poke(c) { if (!c) throw '找不到它'; if (!(me.focus ? c.pid === me.focus.id || c.any : c.far)) throw '在这里碰不到它'; if (c.hidden) throw '它藏着，碰不到'; life.poke(c, E); S.run(.2); },
    point(x, y) { pt.v += ((pt.on ? Math.hypot(x - pt.x, y - pt.z) / DT : 0) - pt.v) * .35; pt.on = true; pt.x = x; pt.z = y; pt.y = me.focus?.rim; S.frame(); }, away() { pt.on = false; pt.v = 0; S.frame(); },
    hold(x, y, s) { for (let i = 0; i < s / DT; i++) S.point(x, y); }, // 手指停在一个地方
    drag(a, b, s) { const n = Math.ceil(s / DT); for (let i = 0; i <= n; i++) S.point(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n); }, // 手指从 a 拖到 b（都是世界坐标 [x, z]）
    stir(c, s, r) { for (let i = 0; i < s / DT; i++) S.point(c.x + Math.sin(i * .8) * r, c.z + Math.cos(i * .6) * r); S.away(); },
    not(k, why) { if (got.has(k)) throw why; },
    leave() { me.x = me.z = me.v = 99; me.u = -99; E.dive = 0; me.focus = null; pt.on = false; } // 人走开，镜头还留在这里
  };
  S.stand(...z.start); S.run(2); return S;
}
const simple = k => S => { const c = S.all(k)[0]; if (!c) throw '找不到它'; if (c.far) S.stand(...S.z.start); else S.crouch(c.pid); S.poke(c); };

const WANT = arg.split(',').map(id => { const z = ZONES.find(z => z.id === id); if (!z) { console.log('失败 没有这块地', id); process.exit(1); } return z; }), at = z => [z.row, z.col], near = (a, b) => Math.abs(a.row - b.row) + Math.abs(a.col - b.col) < 2;
const t0 = performance.now(), cnt = {}; for (const z of ZONES.filter(z => WANT.some(w => near(w, z)))) { let w; const it = buildZone(z); for (let r; !(r = it.next()).done || (w = r.value, 0);); cnt[z.id] = w.ground.n + w.hard.n + w.veg.n; for (const c of Object.values(w)) for (let i = 0; i < c.n * ST; i++) if (!Number.isFinite(c.f[i])) { check(false, `${z.name}有一片的数不对`, `第 ${i / ST | 0} 片第 ${i % ST} 个数`); break; } z.ready = z.shown = true; }
console.log('通过', WANT.map(z => `${z.name} ${(cnt[z.id] / 1e4).toFixed(0)} 万片`).join('，') + `；连隔壁一起铺了 ${((performance.now() - t0) / 1000).toFixed(1)} 秒`);

for (const p of WANT.flatMap(z => z.spots)) if (p.dep && !p.zone.sea) { const [x, z] = XZ(p.u, p.v), d = pool(x, z) - height(x, z); check(d > .08, `${p.name}存得住水`, `中间深 ${(d * 100).toFixed(0)} 厘米`); }
for (const z of WANT) for (const p of z.spots) { const [x, y] = XZ(p.u, p.v), g = Math.max(height(x, y), pool(x, y)); if (!p.up && !p.move && Math.abs(p.rim - g) > .9) check(false, `${p.name}的 rim 和地面差得远`, `rim ${p.rim}，地面 ${g.toFixed(2)}`); if (!(p.u > z.u0 && p.u < z.u1 && p.v > z.v0 && p.v < z.v1)) check(false, `${p.name}不在自己那块地里`); }
const KIND = {}, same = [];
for (const z of WANT) {
  const S = visit(z); for (const o of ['U', 'POKE']) for (const [k, f] of Object.entries(S.life.L[o])) { const t = KIND[o + k] ??= [z, String(f)]; if (t[1] !== String(f)) same.push(`${k}（${t[0].name}、${z.name}）`); }
  const out = S.life.all.filter(c => { const p = c.root.position, [u, v] = UV(c.x, c.z); if (![c.x, c.z, c.r, p.x, p.y, p.z].every(Number.isFinite)) return true; if (c.hidden || c.free) return false; const w = Math.max(pool(c.x, c.z), S.E.sea) - height(c.x, c.z); return u < z.u0 || u > z.u1 || v < z.v0 || v > z.v1 || c.y < height(c.x, c.z) - .4 || (WHERE[c.type] === 'wet' && w < .02) || (WHERE[c.type] === 'dry' && w > .02); });
  check(!out.length, `${z.name}的 ${S.life.all.length} 只动物都在该在的地方`, out.map(c => `${c.type}@${c.pid} 高 ${c.y.toFixed(2)}`).join(' '));
  const lost = S.life.all.filter(c => !S.life.L.U[c.type]); check(!lost.length, `${z.name}的动物都有每帧的更新`, [...new Set(lost.map(c => c.type))].join(' '));
  z.shown = false; const S2 = visit(z), vis = S2.life.all.filter(c => c.root.visible !== false || (c.extra && c.extra.visible !== false)); z.shown = true; check(!vis.length, `${z.name}还没走到的时候，什么都看不见`, [...new Set(vis.map(c => c.type))].join(' '));
}
check(!same.length, '没有哪两块地用了同一个动物名字', same.join(' '));
// 路：从落脚的地方到每一处能凑近看的地方，再到隔壁那几块地
const walk = (a, b, sea, low) => { let p = XZ(...a), end = XZ(...b); for (let k = 0; k < 4 && Math.hypot(p[0] - end[0], p[1] - end[1]) > .3; k++) for (const q of route(...p, ...end, sea, low)) p = q; return Math.hypot(p[0] - end[0], p[1] - end[1]); };
for (const z of WANT) {
  const far = [], [r, k] = at(z), T = z.walkAt || CFG.walkAt || [D.start]; for (const q of [0, .5, 1]) if (blocked(...XZ(...z.start), D.sea(q), z.sea)) far.push(`滑杆在 ${q} 时落脚点待不住`);
  for (const q of T) { const sea = D.sea(q); for (const p of z.spots) if (walk(z.start, p.stand, sea, z.sea) > .3) far.push(`滑杆在 ${q} 时到不了${p.name}`); for (const o of [GRID[r][k - 1], GRID[r][k + 1], GRID[r - 1]?.[k], GRID[r + 1]?.[k]]) if (o && walk(z.start, o.start, sea, z.sea) > .3) far.push(`滑杆在 ${q} 时到${o.name}的路断了`); }
  check(!far.length, `${z.name}的路都通`, far.join('，'));
}
const pick = process.env.NOTES?.split(',');
for (const z of WANT) for (const [k, name] of z.notes) { if (pick && !pick.includes(k)) continue; const S = visit(z); let e = ''; try { S.not(k, '还没动手就记下了'); (DO[k] || simple(k))(S); if (!S.got.has(k)) e = '没记下来'; } catch (x) { e = x.stack || x; } check(!e, `${z.name}　${name}（${k}）`, e); }
if (!pick) for (const z of WANT) { const S = visit(z); S.leave(); for (const q of [0, .5, 1]) for (const m of CFG.moods) { S.dial(q); S.mood(m.id); S.run(20); } check(!S.got.size, `${z.name}没人碰的时候，手记是空的`, [...S.got].join(' ')); }
if (!process.env.PART) console.log(bad ? `${bad} 项没通过` : '全部通过'); process.exit(bad ? 1 : 0);
