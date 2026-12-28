// 动手用的公共工具：量东西的读数牌、放大镜、能掀开的盖子、数推了几轮潮、数洞的框、招潮蟹、小鱼、虫子。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, sm } from '../../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix } from '../../engine/coast.js';
import { YAW } from '../../engine/props.js';
import { V, UP, G, damp, turn, m, any, big, rod, strand, meter, parts, lens, crabParts } from '../../engine/life/kit.js';
import { fish, fin } from '../../engine/life/swim.js';
export { Cloud, K, rnd, rr, noise, sm, XZ, UV, height, clamp, lerp, mix, YAW, V, UP, G, damp, turn, m, any, big, rod, strand, meter, parts, lens, crabParts, fish, fin, THREE };

const tick = (c, E) => { c.tick?.(c, E); }, tap = (c, E) => { c.tap?.(c, E); };
// 放一样会动的东西。行为写在 o.tick、o.tap 里。u v 是整张图的坐标；y 不写就贴地；一律朝着镜头：里头的 x 往右、y 往上、z 朝镜头
export function put(L, type, pid, u, v, r, o = {}) { L.U[type] ||= tick; L.POKE[type] ||= tap; const [x, z] = XZ(u, v), Y = o.y ?? height(x, z); delete o.y; const c = L.add(type, pid, x, z, r, { yaw: YAW, at: () => Y, name: '', u, v, gy: Y, ...o }); L.sit(c); return c; }
// 记下一条。自己发生的只在头一次弹出来
export const done = (c, E, k) => { (c.ok ||= {})[k] || (c.ok[k] = 1, E.see(k)); };
export const here = (c, E) => E.me.focus?.id === c.pid;
// 手指离它有多远（米，按屏幕上看的算）。u v y 是它在哪
export const aim = (p, u, v, y) => [u - (y - p.rim) / Math.tan(p.el), v];
export const near = (L, c, E, u = c.u, v = c.v, y = c.gy + (c.h || 0)) => { if (!E.pt.on || E.me.focus?.id !== c.pid) return 9; const p = L.by[c.pid], [a, b] = UV(E.pt.x, E.pt.z), [q, w] = aim({ rim: E.pt.y ?? p.rim, el: p.el }, u, v, y); return Math.hypot((a - q) * Math.sin(p.el), b - w); };
// 一步接一步：第几个条件满足够 s 秒，就轮到下一个；全走完记下来。返回走到第几步
export function seq(c, E, k, conds, s = .8) { const q = (c.sq ||= {})[k] ||= { i: 0, t: 0 }; if (q.i < conds.length) { q.t = conds[q.i] ? q.t + E.dt : Math.max(0, q.t - E.dt); if (q.t > s) { q.i++; q.t = 0; if (q.i < conds.length) E.blip(520 + q.i * 90, .05, 700, .3); else done(c, E, k); } } return q.i; }
// 数推了几轮潮：推到高处再退到低处算一轮
export const tides = (c, E) => { if (E.dial > .7) c.up = 1; else if (E.dial < .35 && c.up) { c.up = 0; c.n0 = (c.n0 || 0) + 1; E.blip(300, .12, 200, .5); return true; } return false; };
export const calm = (c, E, s = 1) => E.pt.on ? E.pt.v < .25 : true;

/* ---------- 读数牌：手指是探头 ---------- */
// o.n 几位数；dec 1 带一位小数；k 牌子多大；val(u,v,E,c) 返回数（null 就不亮）；say(T,u,v,c,E) 旁边那行字；tap(c,E)
export function probe(L, pid, o) {
  const { n = 2, k = 1, val, say = () => '', tap: hit, dec = 0, max = 999 } = o, { mesh } = L, dark = m([28, 34, 32], [38, 44, 42]), cream = m([210, 204, 180], [176, 168, 144]), g = G(), a = new Cloud(128), b = new Cloud(1024), p = L.by[pid], card = G(), Z = .34 * k, W = .06 + n * .052 + (dec ? .016 : 0);
  rod(a, [[0, 0, Z], [-.026, .062, Z], [-.052, .125, Z]], .0060, [120, 74, 46]); a.in(0, 0, Z).ball(.0085, .0095, .0085, m([238, 176, 60]), .005).out(); b.in(-.085, .120, -.004).box(W + .02, .108, .010, cream, .0115).out().in(-.085, .127, .002).box(W, .094, .010, dark, .0115).out();
  const st = mesh(big(a, k)), d = meter(mesh, n, .062 * k, [255, 176, 78]); card.add(mesh(big(b, k))); d.m.position.set(-.085 * k, .143 * k, .013 * k + .02); card.add(d.m); let dot; if (dec) { const q = new Cloud(8); q.push(0, 0, 0, 0, 0, 1, 1, 0, 0, .006 * k, .006 * k, 255, 176, 78, 2, K.GLOW, 0); dot = mesh(q); dot.position.set((-.085 + ((n - 1) / 2 - .5) * .052) * k, .144 * k, .016 * k + .02); card.add(dot); }
  card.position.z = Z; g.add(st, card); g.traverse(q => q.layers.set(2)); g.rotation.set(-p.el, YAW, 0, 'YXZ'); g.visible = false; L.scene.add(g);
  const c = L.probe(pid, (x, z, c, E) => { const [u, v] = UV(x, z), T = val(u, v, E, c), low = (u - p.u) * Math.sin(p.el) < -.20 * p.h, on = T !== null && T !== undefined; g.visible = on; g.position.set(x, E.pt.y ?? p.rim, z); st.rotation.z = low ? 2.3 : 0; card.position.set(low ? -.010 * k : 0, low ? -.330 * k : 0, Z); const t = on ? Math.min(max, Math.max(0, T)) : 0; d.set(on ? dec ? String(Math.round(t * 10)).padStart(2, '0') : Math.round(t) : ''); return on ? say(T, u, v, c, E) || '' : say(null, u, v, c, E) || ''; }, (E, c) => hit?.(c, E)); c.off = () => { g.visible = false; }; c.P = p; return c;
}

/* ---------- 放大镜 ---------- */
// 挂在 c 上，中心在 (x,y,z)。draw(cloud) 画不动的底子；n 个会动的点，each(i) 给 [r,g,b,大小]，pos(i,t,E) 给 [x,y,大小倍数]。g.on 是 1 才打开
export function glass(L, c, { x = 0, y = .3, z = .2, R = .16, col = [20, 44, 40], n = 0, each, pos, draw, tilt = -.2, stem = 1 }) {
  const g = G(), l = lens(L.mesh, R, col); g.position.set(x, y, z); g.rotation.x = tilt; g.add(l); if (stem) { const s = new Cloud(128); rod(s, [[0, -R - .012, 0], [.02, -R - .17, 0]], .0095, [112, 88, 62]); g.add(L.mesh(s)); }
  const inn = G(); inn.position.z = .010; g.add(inn); const o = { g, inn, on: 0, k: 0, R }; if (draw) { const q = new Cloud(2048); draw(q); for (let i = 0; i < q.n; i++) { const a = i * 20; if (Math.hypot(q.f[a], q.f[a + 1]) > R * .97) q.f[a + 9] = q.f[a + 10] = 0; } o.bg = L.mesh(q); inn.add(o.bg); }
  if (n) { const q = new Cloud(n); for (let i = 0; i < n; i++) { const [r, G2, b, s] = each(i); q.push(0, 0, .004 + i * .00002, 0, 0, 1, 1, 0, 0, s, s, r, G2, b, 2, K.GLOW, 0); } o.M = L.mesh(q); o.M.frustumCulled = false; o.W = parts(o.M); o.W.off(); o.W.up('aS'); inn.add(o.M); }
  g.visible = false; g.scale.setScalar(.01); c.root.add(g);
  o.tick = E => { o.k = lerp(o.k, o.on ? 1 : 0, damp(o.on ? 6 : 9, E.dt)); g.visible = o.k > .03; if (!g.visible) return; g.scale.setScalar(Math.max(.01, o.k)); if (!o.W) return; const { P, S, s0 } = o.W; for (let i = 0; i < n; i++) { const [a, b, s = 1] = pos(i, E.t, E), v = Math.hypot(a, b) < R * .95 ? s : 0; P[i * 3] = a; P[i * 3 + 1] = b; S[i * 4] = s0[i * 4] * v; S[i * 4 + 1] = s0[i * 4 + 1] * v; } o.W.up('aPos', 'aS'); };
  return o;
}
export const dot = (q, x, y, s, C, k = 1) => q.push(x, y, 0, 0, 0, 1, 1, 0, 0, s, s, C[0] * k, C[1] * k, C[2] * k, 2, K.GLOW, 0);
export const line = (q, p, w, C, st = .008) => { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), S = Math.max(1, Math.round(l / st)); for (let j = 0; j < S; j++) { const t = (j + .5) / S; q.push(lerp(a[0], b[0], t), lerp(a[1], b[1], t), .001, 0, 0, 1, (b[0] - a[0]) / l || 1, (b[1] - a[1]) / l, 0, l / S * .8, w, C[0], C[1], C[2], 2, K.GLOW, 0); } } };

/* ---------- 掀开、翻过来 ---------- */
// flap：碰一下掀开，再碰一下（或者等 back 秒）盖回去。pose(k, c) 摆成掀开几成的样子。key 在看够 wait 秒以后记；close:1 要等盖回去才记
export function flap(L, type, pid, u, v, r, o) {
  const { pose, key, wait = 1.2, close = 0, back = 0, need, words = ['', ''], tick: more, ...rest } = o, c = put(L, type, pid, u, v, r, { name: words[0], k: 0, open: 0, t: 0, ...rest });
  c.tick = (c, E) => { c.k = lerp(c.k, c.open ? 1 : 0, damp(5, E.dt)); if (Math.abs(c.k - c.open) < .004) c.k = c.open; pose(c.k, c, E); more?.(c, E); if (c.open) { c.t += E.dt; if (c.t > wait && (!need || need(E))) { c.seen = 1; if (!close && key) done(c, E, key); } if (back && c.t > back) { c.open = 0; } } else if (c.seen && close && key && c.k < .08) done(c, E, key); };
  c.tap = (c, E) => { c.open = c.open ? 0 : 1; c.t = 0; c.name = words[c.open] || ''; E.blip(c.open ? 240 : 180, .1, c.open ? 340 : 120, .4); o.hit?.(c, E); }; pose(0, c, null); return c;
}

/* ---------- 一米见方的框，数里头的洞 ---------- */
export const frameModel = (S = .5) => { const f = new Cloud(1024), w = m([214, 208, 188], [178, 170, 148]); for (const q of [-1, 1]) { f.in(0, .012, q * S).box(S * 2 + .03, .018, .024, w, .018).out(); f.in(q * S, .012, 0).box(.024, .018, S * 2 + .03, w, .018).out(); } return f; };
// n 个洞撒在框里，手指扫过的就点亮。say 每次写数到几个
export function holes(L, type, pid, u, v, n, key, o = {}) {
  const S = o.S || .5, mark = new Cloud(n), dark = new Cloud(n * 16), P = []; const [x0, z0] = XZ(u, v), y0 = height(x0, z0); let guard = 0; while (P.length < n && guard++ < 9000) { const a = rr(-S * .9, S * .9), b = rr(-S * .9, S * .9); if (P.every(q => Math.hypot(q[0] - a, q[1] - b) > (n > 35 ? .105 : .12))) P.push([a, b]); } while (P.length < n) P.push([rr(-S * .9, S * .9), rr(-S * .9, S * .9)]);
  for (const q of P) { const [x, z] = XZ(u + q[1], v + q[0]); q[2] = height(x, z) - y0; const r = rr(.014, .024), y = q[2] + .010; [[1.28, 122, 106, 84], [1.02, 66, 54, 42], [.82, 34, 28, 23], [.62, 16, 13, 11]].forEach(([s, R, G2, B], i) => dark.push(q[0], y + i * .0016, q[1] + i * r * .05, 0, 1, .1, 1, 0, 0, r * s, r * s, R, G2, B, 0, K.HARD, 0)); for (let i = 0; i < 11; i++) { const a = i * .571 + rr(-.1, .1), k = rr(.85, 1.15); dark.push(q[0] + Math.cos(a) * r * 1.42, y + .004, q[1] + Math.sin(a) * r * 1.42, Math.cos(a) * .4, .9, Math.sin(a) * .4, -Math.sin(a), 0, Math.cos(a), .0085, .0078, 146 * k, 128 * k, 102 * k, 0, K.HARD, 0); } mark.push(q[0], q[2] + .045, q[1], 0, .6, .7, 1, 0, 0, .012, .012, 255, 206, 96, 2, K.GLOW, 0); }
  const c = put(L, type, pid, u, v, .05, { weak: 1, name: '', got: new Uint8Array(n), cnt: 0, P }); c.root.add(L.mesh(frameModel(S)), L.mesh(dark)); const M = L.mesh(mark), W = parts(M); W.off(); W.up('aS'); c.root.add(M); c.h = 0;
  const claws = P.filter((q, i) => i % 6 === 0).map(q => { const k = new Cloud(128); strand(k, [[0, 0, 0], [.012, .018, .004], [.004, .026, .016]], .0062, [196, 140, 92]); const g = L.mesh(k); g.position.set(q[0], q[2], q[1]); g.rotation.y = rr(0, 6); g.q = q; g.a = 1; c.root.add(g); return g; });
  c.tick = (c, E) => { const on = E.pt.on && here(c, E); let new1 = 0; if (on) { const [a, b] = UV(E.pt.x, E.pt.z); P.forEach((q, i) => { if (!c.got[i] && Math.hypot(b - v - q[0], a - u - q[1]) < .085) { c.got[i] = 1; c.cnt++; new1 = 1; W.S[i * 4] = W.s0[i * 4]; W.S[i * 4 + 1] = W.s0[i * 4 + 1]; } }); for (const g of claws) if (Math.hypot(b - v - g.q[0], a - u - g.q[1]) < .15) g.a = -2.5; } for (const g of claws) { g.a = Math.min(1, g.a + E.dt * .5); g.position.y = lerp(g.position.y, g.q[2] + (g.a > 0 ? .004 : -.05), damp(12, E.dt)); } if (new1) { W.up('aS'); E.blip(700 + c.cnt * 12, .03, 900, .25); } c.name = c.cnt ? `数到 ${c.cnt}` : '用手指扫过去'; if (c.cnt >= n) done(c, E, key); };
  return c;
}

/* ---------- 招潮蟹、别的蟹 ---------- */
const clawM = (q, A = [198, 128, 78], P = [240, 226, 198], D = [214, 190, 156]) => { const c = new Cloud(1024); strand(c, [[0, 0, 0], [q * .012, .006, .012], [q * .008, .010, .026]], .0080, A); c.in(0, .012, .044).ball(.0095, .0165, .021, 0, .0054, (x, y, z) => z < -.4 ? m(A) : m(P, D)).out(); for (const [a, b, e] of [[.018, .030, .004], [.002, -.002, -.002]]) for (let i = 0; i < 9; i++) { const t = i / 8, y = lerp(lerp(a, b, sm(0, .5, t)), e, sm(.45, 1, t)); c.in(0, y, .060 + t * .044).ball(.0052 * (1.1 - t * .55), .0058 * (1.1 - t * .5), .0060, m(P), .0042).out(); } return c; };
// 一只蟹的模型：g 整只，walk(E, 走多快) 摆腿。male 有大螯
export function crab(L, s, { col = [122, 92, 66], dark = [84, 66, 52], claw = [186, 132, 88], male = 0, eyes = 1, k = 1, big: bc } = {}) {
  const { mesh } = L, g = G(), P = crabParts(s, col, dark, claw).map(q => k === 1 ? q : big(q, k)), [bd, l0, l1] = P, legs = [mesh(l0), mesh(l1)]; g.add(mesh(bd), ...legs); if (eyes) for (const q of [-1, 1]) { const e = new Cloud(64); strand(e, [[q * .008 * s, .026 * s, .020 * s], [q * .011 * s, .044 * s, .022 * s]], .0028, col); e.push(q * .011 * s, .047 * s, .023 * s, 0, .6, .7, 1, 0, 0, .0044, .0048, 26, 20, 20, 0, K.BODY); g.add(mesh(k === 1 ? e : big(e, k))); }
  let cl; if (male) { cl = G(); cl.position.set(male * .020 * s * k, .016 * s * k, .022 * s * k); cl.add(mesh(big(clawM(male, ...(bc || [])), k * Math.max(.6, s)))); g.add(cl); } let ph = rr(0, 6); return { g, cl, legs, walk(E, v) { ph += E.dt * v * 60; legs.forEach((l, i) => { l.position.y = v ? Math.max(0, Math.sin(ph + i * 3.14)) * .006 * s * k : 0; l.rotation.y = v ? Math.sin(ph + i * 3.14) * .16 : 0; }); } };
}
// 一群守着洞的招潮蟹。c.shy 秒内躲着；手不动才出来。list 是 [u, v, 公的吗]
export function fiddlers(L, type, pid, list, o = {}) {
  const S = o.s || .95; return list.map(([u, v, male, z1 = 1], i) => { const s = S * (male ? 1 : .84) * z1, c = put(L, type, pid, u, v, .075 * z1, { h: .03, out: 0, shy: rr(1.5, 3.5) + i * .25, w: rr(1.2, 2.6), t: rr(0, 3), name: male ? '公的，举着大螯' : '母的，两只小螯', a: rr(0, 6.28) }); c.m = crab(L, s, { male: male ? (i % 2 ? 1 : -1) : 0, ...o.look }); const h = holeM(.026 * z1, [136, 120, 96], 0, 0, c); c.root.add(L.mesh(h)); const p = G(); p.add(c.m.g); c.p = p; p.position.y = -.06; c.root.add(p);
    c.tick = (c, E) => { const wet = E.sea > c.gy - .01, d = near(L, c, E), scare = E.pt.on && here(c, E) && E.pt.v > 1.0 && d < .5; if (scare || wet) { if (c.out > .5 && scare) c.gone = 1; c.shy = wet ? 1.5 : 2.4 + (i % 4) * .5; } else c.shy -= E.dt; const o2 = c.shy <= 0 && (!E.night || o.night) ? 1 : 0; c.out = lerp(c.out, o2, damp(o2 ? 1.1 : 16, E.dt)); c.t += E.dt; const w = c.out > .9 ? .035 + .035 * Math.sin(c.t * .5 + i) : 0, x = Math.cos(c.a) * w * 1.6, z = Math.sin(c.a) * w * 1.6 + .02 * c.out; const dx = x - p.position.x, dz = z - p.position.z; p.position.set(x, lerp(-.065, .004, sm(0, .8, c.out)), z); p.rotation.y = lerp(1.2, .3 * Math.sin(c.t * .4 + i), c.out); c.m.walk(E, Math.min(1, Math.hypot(dx, dz) / Math.max(E.dt, .001) * 6)); if (c.m.cl) { const q = (c.t / c.w) % 1, up = c.out > .9 ? sm(.55, .75, q) * sm(1, .88, q) : 0; c.m.cl.rotation.x = -up * 1.35; c.wave = up; } p.visible = c.out > .03; };
    c.tap = (c, E) => { c.shy = 3.5; E.blip(420, .06, 200); }; return c; });
}
/* ---------- 小鱼 ---------- */
export const snapper = (L = .16) => fish({ L, H: L * .17, W: L * .07, col: (t, v) => Math.abs(v + .1) < .16 ? [70, 58, 52] : v < -.4 ? [214, 200, 176] : [168, 140, 104], f: [[180, 150, 92], [140, 116, 80]], fork: .3 });
export const cuda = (L = .34) => fish({ L, H: L * .060, W: L * .045, col: (t, v) => v > .3 ? [92, 104, 84] : Math.sin(t * 40) > .6 && v > -.2 ? [70, 78, 66] : [196, 204, 190], f: [[120, 128, 104], [150, 156, 130]], fork: .5, top: .3, bot: .3, sp: L * .034 });
export const grunt = (L = .12) => fish({ L, H: L * .18, W: L * .07, col: (t, v) => Math.sin(v * 9) > .2 ? [214, 186, 92] : [150, 160, 158], f: [[206, 184, 104], [168, 150, 92]], fork: .35 });
export const killi = (L = .11) => fish({ L, H: L * .10, W: L * .075, col: (t, v) => noise(t * 14, v * 5, 3) > .56 ? [74, 56, 44] : v < -.5 ? [178, 150, 116] : [128, 98, 72], f: [[134, 100, 74], [110, 82, 62]], fork: 0, top: .35, bot: .35 });
// 几条鱼在一个地方停着、慢慢晃。scare 秒内散开
export function idlers(L, c, clouds, n, spot) { return Array.from({ length: n }, (_, i) => { const g = G(); g.add(L.mesh(clouds[i % clouds.length])); const [x, y, z, a] = spot(i); g.position.set(x, y, z); g.rotation.y = a; c.root.add(g); return { g, x, y, z, a, f: rr(0, 6), dx: 0, dz: 0 }; }); }
export const hover = (F, E, away) => { for (const f of F) { const [ax, az] = away?.(f) || [0, 0], s = damp(ax || az ? 7 : 1.2, E.dt); f.dx = lerp(f.dx, ax, s); f.dz = lerp(f.dz, az, s); const q = E.t * .7 + f.f; f.g.position.set(f.x + f.dx + Math.sin(q) * .010, f.y + Math.sin(q * 1.3) * .008, f.z + f.dz + Math.cos(q * .8) * .010); f.g.rotation.y = f.a + Math.sin(E.t * 5 + f.f) * .05 + (ax || az ? Math.sin(E.t * 26 + f.f) * .2 : 0); } };
// 一条会蜷会伸的虫：n 节，pos(i, t) → [x,y,z]
export function worm(L, n, r, col, k = K.BODY) { const c = new Cloud(n * 8); for (let i = 0; i < n; i++) for (let q = 0; q < 6; q++) { const a = q * 1.047, R = typeof r === 'function' ? r(i / n) : r, e = rr(.86, 1.1); c.push(0, 0, 0, Math.cos(a), Math.sin(a), .3, 1, 0, 0, R * .9, R * .9, col[0] * e, col[1] * e, col[2] * e, 0, k, 0); } const M = L.mesh(c), W = parts(M); M.frustumCulled = false; return { M, set(pos) { for (let i = 0; i < n; i++) { const [x, y, z] = pos(i / (n - 1), i), R = typeof r === 'function' ? r(i / n) : r; for (let q = 0; q < 6; q++) { const a = q * 1.047, j = (i * 6 + q) * 3; W.P[j] = x + Math.cos(a) * R * .4; W.P[j + 1] = y + Math.sin(a) * R * .5; W.P[j + 2] = z + Math.sin(a + 1) * R * .3; } } W.up('aPos'); } }; }
// 一群小点：n 个，每帧 pos(i,t,E) → [x,y,z,大小倍数]。glow 1 自己亮
export function specks(L, c, n, each, pos, glow = 1) { const q = new Cloud(n); for (let i = 0; i < n; i++) { const [r, g, b, s] = each(i); q.push(0, 0, 0, 0, .5, .8, 1, 0, 0, s, s, r, g, b, glow ? 2 : 0, glow ? K.GLOW : K.BODY, 0); } const M = L.mesh(q); M.frustumCulled = false; const W = parts(M); W.off(); W.up('aS'); c.root.add(M); return { M, W, tick(E) { const { P, S, s0 } = W; let any1 = 0; for (let i = 0; i < n; i++) { const [x, y, z, s = 1] = pos(i, E.t, E); P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; S[i * 4] = s0[i * 4] * s; S[i * 4 + 1] = s0[i * 4 + 1] * s; if (s > .02) any1 = 1; } M.visible = !!any1; if (any1) W.up('aPos', 'aS'); } }; }
export const cl = f => { const c = new Cloud(2048); f(c); return c; };
// 做一个跟着 k 从小长到大的东西
export const grow = (o, k) => { o.visible = k > .02; o.scale.setScalar(Math.max(.02, k)); };
/* ---------- 剖开的一块板：正对镜头，里头看得见洞壁、泥色 ---------- */
const FR = m([150, 128, 96], [116, 98, 74]);
// col(x,y) 给颜色；null 就空着。x 从 -W 到 W，y 从 0 到 H
export function panel(L, c, W, H, col, { sp = .018, frame = 1 } = {}) { const q = new Cloud(4096); for (let x = -W + sp / 2; x < W; x += sp) for (let y = sp / 2; y < H; y += sp) { const C0 = col(x, y); if (!C0) continue; const k = rr(.94, 1.06); q.push(x, y, C0[3] || 0, 0, .85, .55, 1, 0, 0, sp * 1.14, sp * 1.14, C0[0] * k, C0[1] * k, C0[2] * k, 0, K.BODY, 0); } if (frame) { for (const s of [-1, 1]) q.in(s * (W + .015), 0, 0).box(.03, H + .02, .05, FR, .02).out(); q.in(0, H, 0).box(W * 2 + .06, .024, .06, FR, .02).out(); } const M = L.mesh(q); c.root.add(M); return M; }
// 手指在板子上的哪儿：[x, y]
export const onPane = (p, c, q, w, E) => [w - c.v, (E.pt.y ?? p.rim) + (c.u - q) * Math.tan(p.el) - c.gy];
// 一个圆洞：几层圆片叠出越往里越暗的内壁，口沿一圈小泥粒。给了 c 就顺着地面起伏贴
export const holeM = (r = .05, col = [112, 98, 80], x0 = 0, z0 = 0, c = null) => cl(q => pit(q, r, col, x0, z0, c ? (x, z) => Math.max(0, height(...XZ(c.u + z, c.v + x)) - c.gy) : () => 0));
export function pit(q, r, col, x0 = 0, z0 = 0, g = () => 0) {
  let b = 0; for (let i = 0; i < 16; i++) b = Math.max(b, g(x0 + Math.cos(i * .393) * r * (i % 2 ? 1 : .5), z0 + Math.sin(i * .393) * r * (i % 2 ? 1 : .5))); b += .012; const T = (f, k) => col.map(v => v * f * k);
  for (let i = 0; i < 70; i++) { const t = Math.sqrt((i + .5) / 70), a = i * 2.39996, R = r * (1.0 + 1.05 * t), k = rr(.90, 1.08), x = x0 + Math.cos(a) * R, z = z0 + Math.sin(a) * R, h = Math.max(b * sm(1, .5, t), g(x, z) + .004) + r * .30 * Math.sin(Math.min(1, t * 1.15 + .12) * 3.14) * (1 - t * .5); q.push(x, h, z, Math.cos(a) * .5, .85, Math.sin(a) * .5, -Math.sin(a), 0, Math.cos(a), r * .26, r * .22, ...T(.96, k), 0, K.HARD, 0); }
  // 内壁：远的那半边看得见一点亮，越往里越黑
  [[1.10, .66], [.98, .46], [.86, .31], [.72, .20], [.56, .12]].forEach(([s, f], i) => { const n = 26 - i * 2, R = r * s, y = b + r * .20 + i * .0016, dz = r * .055 * i; for (let j = 0; j < n; j++) { const a = j / n * 6.283; q.push(x0 + Math.cos(a) * R * .82, y, z0 + dz + Math.sin(a) * R * .82, 0, 1, .15, -Math.sin(a), 0, Math.cos(a), R * .20, R * .18, ...T(f, rr(.92, 1.08)), 0, K.HARD, 0); } q.push(x0, y, z0 + dz, 0, 1, .15, 1, 0, 0, R * .84, R * .84, ...T(f, 1), 0, K.HARD, 0); });
  // 口沿上的小泥粒
  const m1 = Math.max(12, Math.round(r * 420)), s = Math.min(.0105, .0045 + r * .07); for (let i = 0; i < m1 * 2; i++) { const a = i < m1 ? i / m1 * 6.283 + rr(-.1, .1) : rr(0, 6.28), R = r * (i < m1 ? rr(1.18, 1.38) : rr(1.4, 2.6)), x = x0 + Math.cos(a) * R, z = z0 + Math.sin(a) * R, y = i < m1 ? b + r * .30 : Math.max(b * sm(2.1, 1.3, R / r), g(x, z)) + .010, k = rr(.86, 1.14), e = s * rr(.8, 1.25); for (let j = 0; j < 5; j++) { const w = j * 2.4, d = j ? .62 : 0; q.push(x + Math.cos(w) * e * d, y + e * (j ? .3 : .75), z + Math.sin(w) * e * d, Math.cos(w) * d, 1 - d * .4, Math.sin(w) * d, 1, 0, 0, e * .78, e * .74, ...T(j ? 1.0 : 1.18, k), 0, K.HARD, 0); } }
}
// 用手指扫过去数数：P 是一串 [x,y,z]，扫到就亮一颗。全亮了调 end
export function sweep(L, type, pid, u, v, P, { r = .085, y, body, end, word = '用手指一个个指过去', up = .05, s = .012, col = [255, 206, 96] }) { const c = put(L, type, pid, u, v, .05, { weak: 1, name: '', got: new Uint8Array(P.length), cnt: 0, y }); if (body) c.root.add(body); const q = new Cloud(P.length); for (const [a, b, d] of P) q.push(a, b + up, d + .012, 0, .6, .7, 1, 0, 0, s, s, ...col, 2, K.GLOW, 0); const M = L.mesh(q), W = parts(M); W.off(); W.up('aS'); c.root.add(M); c.tick = (c, E) => { let n1 = 0; if (E.pt.on && here(c, E)) P.forEach((p, i) => { if (!c.got[i] && near(L, c, E, c.u + p[2], c.v + p[0], c.gy + p[1]) < r) { c.got[i] = 1; c.cnt++; n1 = 1; W.S[i * 4] = W.s0[i * 4]; W.S[i * 4 + 1] = W.s0[i * 4 + 1]; } }); if (n1) { W.up('aS'); E.blip(700 + c.cnt * 18, .03, 900, .25); if (c.cnt >= P.length) end(c, E); } c.name = c.cnt ? `数到 ${c.cnt}` : word; }; return c; }
// 叶子躺平的样子
export const leafFlat = (L0, col = [150, 104, 48], k = K.BODY) => cl(q => { const n = Math.round(L0 / .011); for (let i = 0; i < n; i++) { const f = (i + .5) / n, w = L0 * .25 * Math.sin(Math.PI * Math.pow(f, .85)), m1 = Math.max(1, Math.round(w * 2 / .011)); for (let j = 0; j < m1; j++) { const x = ((j + .5) / m1 * 2 - 1) * w, e = (Math.abs(x) < .006 ? 1.2 : noise(x * 60, f * 9, 2) > .56 ? .84 : 1) * rr(.95, 1.05); q.push((f - .5) * L0, .006 + x * x * 2 + .010 * Math.sin(f * 3), x, 0, 1, -x * 3, 1, 0, 0, .0122, .0112, col[0] * e, col[1] * e, col[2] * e, 0, k, 0); } } });
