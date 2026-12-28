// 鲸落共用的东西：泥底的地势和颜色、会跟着年份变黑又变回来的泥皮、一整副骨架、骨架上的肉、各个时候的住户。
import * as THREE from 'three';
import { Cloud, K, S as ST, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { D } from './life/cast.js';
export { XZ, UV, height, lerp, mix, clamp, scatter, rnd, rr, noise, fbm, sm, K, Cloud, THREE, D };
export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });
// 几个时候的分界：吃肉的到 A，暴发的到 B，靠硫的到 R，后面只剩礁石
export const A = 2 / 15, B = 5 / 15, R = 12 / 15;

/* ---------- 地势和泥 ---------- */
export const land = (x, z, u, v) => .30 + 2.5 * sm(-8.5, -20, u) - .55 * sm(6, 17, u) + (fbm(u * .14 + 5, 2, v * .14) - .5) * .9 + (fbm(u * .8 + 2, 5, v * .8) - .5) * .10 + .16 * Math.max(0, noise(u * .9 + 4, 7, v * .9) - .66) * 6 * sm(4, 9, Math.abs(u));
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };
export const pads = (k, list) => { let L; return (h, u, v) => { L ||= list.map(([a, b, r0 = .75, r1 = 1.5]) => [a, C(k) + b, r0, r1, land(...XZ(a, C(k) + b), a, C(k) + b)]); return flat(h, u, v, L); }; };
// 切开一道竖着的剖面：线在 u0，v 从 v0-W 到 v0+W；后面垫到 top，前面挖到 bot
export const cut = (h, u, v, u0, v0, W, top, bot, back = 1.6) => { const a = sm(W + .5, W, Math.abs(v - v0)); if (!a) return h; if (u <= u0) return lerp(h, top, a * sm(u0 - back - .8, u0 - back, u)); h = lerp(h, bot, a * sm(u0 + 2.1, u0 + 1.2, u)); return Math.min(h, lerp(h, bot + .15 * (u - u0), a * sm(u0 + 5.6, u0 + 3.6, u))); };
export const COL = { mud: [134, 134, 116], deep: [104, 108, 98], pale: [164, 160, 136], black: [40, 38, 44], grey: [84, 82, 76], mat: [222, 198, 118], matw: [232, 222, 188], bone: [228, 219, 198], old: [150, 128, 102], fat: [238, 214, 196], meat: [182, 110, 98], soap: [238, 206, 200] };
export function ground(x, y, z, ny, u, v) { const n = noise(u * 2.3, 6, v * 2.3), f = fbm(u * .3 + 9, 3, v * .3); let c = mix(COL.deep, COL.mud, sm(.30, .62, f)); c = mix(c, COL.pale, sm(.60, .80, n) * .55); if (noise(u * 7, 2, v * 7) > .74) c = mix(c, [92, 90, 78], .5); return ny < .8 ? mix(c, COL.deep, .5) : c; }
export const grain = (o, x, z) => { const k = .35; o.bx = (noise(x * 15, 3, z * 15) - .5) * k; o.bz = (noise(x * 15 + 40, 3, z * 15) - .5) * k; o.su = o.sv = 1.06; };
// 离骨架多近，泥就多黑：头那边宽，往尾巴收窄
export const span = v => lerp(6.6, 1.9, sm(-34, 40, v)) * sm(-49.5, -45, v) * sm(47, 42, v);
export const dark = (u, v) => { const d = Math.abs(u - .6) - span(v); return clamp(sm(3.6, -.6, d + (fbm(u * .42 + 3, 6, v * .42) - .5) * 6.5)); };
export const matt = (u, v) => { const k = dark(u, v); if (k < .35) return 0; const n = fbm(u * .55 + 17, 8, v * .55) + .10 * sm(-10, -40, v) - .05 * sm(0, 30, v); return sm(.52, .60, n) * sm(.35, .7, k); };
export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inSpot = (S, u, v, k = 1.15) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.0;
const cellOf = (S, u, v) => { let d = .05; for (const p of S) if (((u - p.u) / (p.ru + .15)) ** 2 + ((v - p.v) / (p.rv + .15)) ** 2 < 1.3) d = Math.min(d, p.h < 1.5 ? .0125 : .025); return d; };
// 盖在泥上的一层皮，正好贴着地面往上一格。f(u, v) 给颜色，不给就不盖
export function* skin(h, R, S, f, [a = 0, b = 0] = []) {
  h.when(a, b); let i = 0; for (let v = R[2] + .025; v < R[3]; v += .05) { if (++i % 4 === 0) yield; for (let u = R[0] + .025; u < R[1]; u += .05) { const c = f(u, v); if (!c) continue; const [x, z] = XZ(u, v), s = cellOf(S, u, v), t = height(x, z), y = (Math.floor((t + 4) / s) + 1.8) * s - 4, k = rr(.93, 1.05); h.push(x, y, z, 0, 1, 0, .70711, 0, .70711, .031, .031, c[0] * k, c[1] * k, c[2] * k, 0, K.BODY, 0); if (c[3] && s > .02) h.push(x, y + s * c[3], z, 0, 1, 0, .70711, 0, .70711, .031, .031, c[0] * k, c[1] * k, c[2] * k, 0, K.BODY, 0); } } h.when();
}
const blackc = (u, v, k) => { const n = noise(u * 1.9 + 3, 4, v * 1.9); let c = mix(COL.black, COL.grey, sm(.45, .75, n) * .6); c = mix([92, 90, 78], c, sm(.25, .75, k)); return noise(u * 4 + 7, 1, v * 4) > .84 && k > .7 ? mix(c, COL.soap, .55) : c; };
const matc = (u, v, w) => { const n = noise(u * 3.1 + 9, 2, v * 3.1), c = mix(COL.mat, COL.matw, sm(.40, .62, n)); return [...mix([206, 182, 116], c, sm(.2, .8, w)), n > .56 && w > .6 ? 1 : 0]; };
function* mud(h, R0, S, o) {
  const off = (u, v) => o.clean?.(u, v), mt = (u, v) => inSpot(S, u, v, 1.75) ? 0 : matt(u, v);
  yield* skin(h, R0, S, (u, v) => { if (off(u, v)) return null; const k = dark(u, v), n = noise(u * 2.6, 3, v * 2.6); return k > .5 + (n - .5) * .5 ? blackc(u, v, k * .8) : null; }, [.08, B]);
  yield* skin(h, R0, S, (u, v) => { if (off(u, v)) return null; const w = mt(u, v), k = dark(u, v); if (w > .4) return null; return k > .16 + (noise(u * 2.6, 3, v * 2.6) - .5) * .28 ? blackc(u, v, k) : null; }, [B - .02, R]);
  // 菌毯：一半一直铺着，另一半第七年前后就缩回去，露出底下的黑泥
  yield* skin(h, R0, S, (u, v) => { if (off(u, v)) return null; const w = mt(u, v); return w > .4 && noise(u * .5, 1, v * .5) < .56 ? matc(u, v, w) : null; }, [.28, R]);
  yield* skin(h, R0, S, (u, v) => { if (off(u, v)) return null; const w = mt(u, v); return w > .4 && noise(u * .5, 1, v * .5) >= .56 ? matc(u, v, w) : null; }, [.28, 9 / 15]);
  yield* skin(h, R0, S, (u, v) => { if (off(u, v)) return null; const w = mt(u, v), k = dark(u, v); return w > .4 && noise(u * .5, 1, v * .5) >= .56 ? blackc(u, v, k) : null; }, [9 / 15, R]);
  // 几十年以后：黑泥褪成灰褐，只在骨头跟前剩几摊
  yield* skin(h, R0, S, (u, v) => { if (off(u, v)) return null; const k = dark(u, v), n = noise(u * 1.4 + 2, 3, v * 1.4); return k > .75 && n > .58 ? mix([104, 98, 82], COL.deep, .4) : null; }, [R]);
}
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], R0 = all(k)[r];
  const spots = o.spots.map(p => ({ ru: .5, rv: .75, h: 1.4, el: .72, ...p, v: c + p.v, stand: [Math.min(R0[1] - .5, p.u + 1.1), c + p.v] }));
  const own = pads(k, o.spots.filter(p => p.el === undefined).map(p => [p.u, p.v, (p.ru || .5) + .35, (p.ru || .5) + 1.2])), raw = (x, z, u, v) => { const h = own(land(x, z, u, v), u, v); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; };
  for (const p of spots) if (p.rim === undefined) p.rim = raw(...XZ(p.u, p.v), p.u, p.v) + (p.lift ?? .12);
  return { id, name, k, c, start, spots, lights: [], raw, tint: (x, y, z, ny, lv, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; return mix(a, o.tint(a, x, y, z, ny, u, v, v - c), sm(.1, 1.8, inner(R0, x, z, u, v))); }, grain, dry: 1, fill: () => -9, lift: [.8, .55, .4][r], soft: null, smoky: 1, R: R0,
    build: function* (g, h, w) { yield* mud(h, R0, spots, o); if (r === 1) { yield* bones(h, k, spots, o); yield* flesh(h, k); } yield* folk(h, w, R0, spots, r, k, o); if (o.build) yield* o.build(g, h, w, c, R0, spots); snow(w, R0); } };
}
const snow = (w, R0, n = 260) => { for (let i = 0; i < n; i++) { const [x, z] = XZ(rr(R0[0] + .3, R0[1] - .3), rr(R0[2] + .3, R0[3] - .3)); w.push(x, height(x, z) + rr(.2, 3.4), z, 0, 1, 0, 1, 0, 0, rr(.005, .009), rr(.005, .009), 206, 214, 214, 0, K.MOTE, 0); } };

/* ---------- 摆东西的帮手 ---------- */
export const bx = (q, x, y, z, w, h, d, c, sp = .024, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).box(w, h, d, m(c, c.map(v => v * .90)), sp).out();
export const ob = (q, x, y, z, a, b, c, col, sp = .022, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).ball(a, b, c, m(col, col.map(v => v * .88)), sp).out();
// 放在 (u, v) 的地上，f(q) 用舞台坐标画：x 朝右，z 朝镜头，再转 yaw
export const put = (h, u, v, f, yaw = 0, dy = 0, y) => { const [x, z] = XZ(u, v); h.in(x, (y ?? height(x, z) + .03) + dy, z, YAW + yaw); f(h); h.out(); };
export const plant = (R0, S, n, max, ok, f, gap = 1.1) => scatter(R0, n, max, (x, z, y, u, v) => { if (inSpot(S, u, v, gap) || !ok(u, v, y)) return 0; f(u, v, y, x, z); return 1; });
// 竖着的一面，正对镜头：线在 u0，v 从 v0-W 到 v0+W，高从 y0 到 y1。col(x, y) 给颜色
export function* face(h, u0, v0, W, y0, y1, col, sp = .024, cap = 0, capc = COL.mud) { const [X, Z] = XZ(u0, v0); h.in(X, 0, Z, YAW); let n = 0; for (let x = -W + sp / 2; x < W; x += sp) { if (++n % 8 === 0) yield; for (let y = y0 + sp / 2; y < y1; y += sp) { const q = col(x, y); if (!q) continue; const k = rr(.95, 1.05); h.push(x, y, .03 + (q[3] || 0), 0, 0, 1, 1, 0, 0, sp * .85, sp * .85, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } for (let z = 0; z > -cap; z -= sp) { const k = rr(.95, 1.05), q = typeof capc === 'function' ? capc(x, z) : capc; h.push(x, y1 + .004, z, 0, 1, 0, 1, 0, 0, sp * .85, sp * .85, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } } h.out(); }

/* ---------- 骨架：左边是头，右边是尾巴，肚皮朝下趴着 ---------- */
// 一节节脊椎骨：v 位置，R 粗细，L 长短，t 哪一段（0 颈 1 胸 2 腰 3 尾），i 第几节
export const VERT = []; { let v = -27.6; const add = (n, t, r, p, pr) => { for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) : 0, P = lerp(p[0], p[1], f); VERT.push({ v: v + P / 2, R: lerp(r[0], r[1], f), L: P * .80, t, i, n, pr: lerp(pr[0], pr[1], f) }); v += P; } }; add(6, 0, [.52, .50], [.66, .66], [.5, .5]); add(14, 1, [.50, .58], [1.56, 1.60], [.55, .9]); add(11, 2, [.60, .68], [1.54, 1.56], [1.35, 1.45]); add(23, 3, [.68, .15], [1.62, .74], [1.0, 0]); }
export const mid = v => .45 * Math.sin(v * .10 + .5); // 脊梁不是一条直线
const gy = (u, v) => height(...XZ(u, v));
const BONE = m(COL.bone, [212, 200, 174], { f: 2.4, grain: .08 }), SP = .052;
export function vertebra(q, x, y, z, V, o = {}) { const { R: r, L, t, pr } = V; q.in(x, y, z, o.yaw || 0, o.rx || 0, o.rz || 0); q.in(L / 2, 0, 0, 0, 0, Math.PI / 2); q.cyl(r, r * .84, L / 2, BONE, SP, 1).in(0, L / 2, 0).cyl(r * .84, r, L / 2, BONE, SP, 2).out(); q.out();
  if (pr > .06) { const H = t === 0 ? .30 : (t === 3 ? r * 1.35 : r * 1.65); q.in(L * .08, r * .85, 0, 0, 0, -.22).box(L * .52, H, .15 + r * .1, BONE, SP).out(); q.in(L * .08 + H * .22, r * .85 + H, 0).ball(L * .30, .11, .13, BONE, SP).out(); for (const e of [-1, 1]) { q.in(0, r * .12, e * (r + pr / 2 - .06), 0, 0, 0).box(L * .50, .13, pr, BONE, SP, '+').out(); q.in(0, r * .12 + .06, e * (r + pr - .06)).ball(L * .34, .09, .15, BONE, SP).out(); } } q.out(); }
const ribP = (V, e, S) => { const f = V.i / 13, W = lerp(3.6, 5.5, Math.sin(Math.min(1, f * 1.4 + .15) * 1.57)) * (f > .72 ? lerp(1, .74, (f - .72) / .28) : 1), u0 = mid(V.v), v = V.v, y0 = gy(u0, v) + 1.35, up = 2.15, dv = lerp(-.3, 1.6, f), P = [[v, y0 + .25, u0 + e * .55], [v + dv * .12, y0 + .72, u0 + e * W * .38], [v + dv * .34, y0 + .52, u0 + e * W * .74]], g = gy(u0 + e * W, v + dv); return [...P, [v + dv * .66, lerp(g, y0 + .4, .55), u0 + e * W * .98], [v + dv, g + .10, u0 + e * W * .93]]; };
const SKW = [[0, .16, .14, .30], [.08, .42, .24, .42], [.30, .86, .40, .70], [.55, 1.32, .58, .98], [.72, 1.85, .80, 1.12], [.86, 2.55, 1.02, 1.12], [.95, 2.25, 1.02, 1.05], [1, 1.35, .80, 1.0]];
const prof = (P, t) => { for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const [a, b] = [P[i - 1], P[i]], f = (t - a[0]) / (b[0] - a[0]), s = f * f * (3 - 2 * f); return [1, 2, 3].map(j => lerp(a[j], b[j], s)); } return P[P.length - 1].slice(1); };
export const HEAD = [-45.8, -28.2]; // 头骨从哪到哪
export function* skull(q, k) { // 从吻尖到后脑勺，一圈一圈
  const [a, b] = HEAD, c = C(k), g0 = .34; let n = 0; for (let v = Math.max(a, c - 7); v < Math.min(b, c + 7); v += SP) { if (++n % 10 === 0) yield; const t = (v - a) / (b - a), [w, h, y] = prof(SKW, t), N = Math.round(Math.PI * (w + h) / SP); for (let i = 0; i < N; i++) { const A1 = (i + rnd() * .3) / N * 6.283, X = Math.cos(A1), Y = Math.sin(A1), P = Math.sign(X) * Math.abs(X) ** .8; if (Y > .3 && t > .58 && t < .74 && Math.abs(P * w) < .42) continue; const seam = Y > 0 && t < .72 && (Math.abs(Math.abs(P) - .34) < .035 || Math.abs(P) < .03), arch = Y > 0 ? .16 * Math.sin(t * 3.14) : 0, dip = Y > 0 && t < .8 ? -.10 * (1 - Math.abs(P)) * sm(.8, .5, t) : 0, kk = rr(.95, 1.04) * (seam ? .62 : 1), cc = mix(COL.bone, [226, 212, 184], sm(.4, .7, noise(v * 1.4, Y, X * 2))); q.push(v, g0 + y + (Y > 0 ? Y ** .8 : Y) * h * .86 + arch + dip, P * w, 0, Y, X, 1, 0, 0, SP * .6, SP * .6, cc[0] * kk, cc[1] * kk, cc[2] * kk, 0, K.BODY, 0); } }
  if (c < -30 && c > -40) { // 鼻孔凹进去的地方、眼眶上面伸出去的两片、颧骨、后头的圆骨节
    for (let i = 0; i < 700; i++) { const v = lerp(-35.6, -32.8, rnd()), u = rr(-.44, .44); q.push(v, g0 + 1.02 + rr(0, .14), u, 0, 1, 0, 1, 0, 0, .04, .04, 118, 98, 82, 0, K.BODY, 0); }
    for (const e of [-1, 1]) { q.in(-32.4, g0 + 1.18, e * 2.35, e * .30, 0, 0).box(1.05, .28, 1.9, BONE, SP, '+').out(); q.in(-32.5, g0 + 1.32, e * 3.25, 0).ball(.62, .22, .34, BONE, SP).out(); q.in(-30.9, g0 + .72, e * 2.75, e * -.5).ball(1.25, .34, .42, BONE, SP).out(); q.in(-28.35, g0 + .92, e * .52).ball(.34, .46, .40, BONE, SP).out(); }
    q.in(-29.4, g0 + 1.75, 0).ball(1.1, .42, 1.5, BONE, SP).out(); }
}
const jawP = e => [[-28.6, 1.0, e * 3.15], [-29.6, 1.05, e * 3.45], [-33, .72, e * 4.25], [-38, .50, e * 4.15], [-42.6, .46, e * 2.9], [-45.6, .44, e * 1.35], [-47.2, .42, e * .42]];
export const near1 = (S, u, v) => S.some(p => v > p.v - 1.35 && v < p.v + 1.35 && u > p.u - .5 && u < p.u + 3.4);
// 先在一张草稿上摆好骨头，再抄成好几份：年轻时白，老了发褐、坑坑洼洼；还有长在上面的东西
export function* bones(h, k, S, o) {
  const q = new Cloud(1 << 17), c = C(k), a = c - 7, b = c + 7; q.in(0, 0, 0, YAW); if (a < HEAD[1] && b > HEAD[0]) { yield* skull(q, k); const t = new Cloud(4096); for (const e of [-1, 1]) { const P = jawP(e).map(([v, y, u]) => [v, y + .05, u]); t.n = 0; t.tube(P, .33, BONE, SP); for (let i = 0; i < t.n; i++) { const j = i * ST; if (t.f[j] < a || t.f[j] >= b) continue; q.push(...t.f.subarray(j, j + 9), .038, .05, ...t.f.subarray(j + 11, j + 14), 0, K.BODY, 0); } } }
  for (const V of VERT) { if (V.v < a || V.v >= b || o.skip?.(V)) continue; yield; const u = mid(V.v) + (V.t === 3 && V.i > 9 ? rr(-.35, .35) : 0), g = gy(u, V.v), y = V.t < 2 ? g + 1.35 : g + Math.max(V.R + .06, lerp(1.30, .1, V.t === 2 ? V.i / 40 : .3 + V.i / 20)); vertebra(q, V.v, y, u, V, V.t === 3 ? { yaw: rr(-.12, .12) * (1 + V.i * .12), rx: V.i > 6 ? rr(-.4, .4) : 0 } : { yaw: rr(-.04, .04) });
    if (V.t === 1) for (const e of [-1, 1]) { const P = ribP(V, e), [v1, , u1] = P[3]; if (o.norib?.(V, e) || (e > 0 && near1(S, u1, v1)) || (e > 0 && near1(S, P[2][2], P[2][0]))) { if (!o.nofall?.(V, e)) { const u = u0(e, V), v = V.v + .3, L = 2.0; if (!inSpot(S, u, v, 2.6)) q.tube([[v - L, gy(u + .5, v - L) + .14, u + .5], [v, gy(u, v) + .18, u - .25], [v + L, gy(u + .4, v + L) + .14, u + .5]], .17, BONE, SP); } continue; } q.tube(P, .17, BONE, SP); } }
  // 肩胛骨像一把扇子，前面连着鳍肢的骨头
  if (k === 1) for (const e of [-1, 1]) { const v = -23.6, u = e * 5.9, g = gy(u, v); if (inSpot(S, u, v, 2.2)) continue; for (let i = 0; i < 5200; i++) { const r = Math.sqrt(rnd()) * 1.75, t = rr(-1.05, 1.05), V = v + Math.sin(t) * r, U = u + e * (-.9 + Math.cos(t) * r), kk = (r > 1.6 || Math.abs(t) > .98 ? .88 : 1) * rr(.94, 1.04); q.push(V, gy(U, V) + .10 + .10 * Math.cos(t * 1.5), U, 0, 1, 0, 1, 0, 0, .040, .040, 226 * kk, 217 * kk, 196 * kk, 0, K.BODY, 0); } }
  q.out(); yield* wear(h, q, S, k); o.bones?.(h, S);
}
const u0 = (e, V) => e * (5.4 + .8 * noise(V.i * 3.3, 1, 2));
export function* wear(h, q, S, k = 0) {
  const f = q.f, W = [.62, .80, .66, .62, .52, .40, .30][k], blot = (x, y, z) => fbm(x * .9 + 3, y * .9 + 8, z * .9);
  for (const old of [0, 1]) { h.when(old ? R : 0, old ? 0 : R); for (let i = 0; i < q.n; i++) { if (i % 20000 === 0) yield; const j = i * ST, [x, y, z] = [f[j], f[j + 1], f[j + 2]]; let c = [f[j + 11], f[j + 12], f[j + 13]]; if (old) { const n = noise(x * 2.6 + 4, y * 2.6, z * 2.6); if (n > .70) continue; c = mix(mix(c, COL.old, .62 + .3 * sm(.4, .65, n)), [84, 74, 66], sm(.60, .70, n) * .8); if (noise(x * 1.3, y, z * 1.3 + 9) > .66) c = mix(c, [168, 96, 62], .35); } else if (y < height(x, z) + .35) c = mix(c, [196, 180, 144], .35); h.push(x, y, z, f[j + 3], f[j + 4], f[j + 5], f[j + 6], f[j + 7], f[j + 8], f[j + 9], f[j + 10], ...c, 0, K.BODY, 0); } }
  // 菌毯顺着骨头爬上去，下半截最厚
  h.when(.28, R); for (let i = 0; i < q.n; i++) { if (i % 20000 === 0) yield; const j = i * ST, [x, y, z] = [f[j], f[j + 1], f[j + 2]], g = height(x, z), n = blot(x, y, z) - .10 * clamp((y - g) / 1.8) + .16 * (W - .6); if (n < .53 || (n < .56 && rnd() < .5)) continue; const [u, v] = UV(x, z); if (inSpot(S, u, v, .8)) continue; const c = mix(COL.mat, COL.matw, sm(.4, .6, noise(x * 4, y * 4, z * 4))); h.push(x + f[j + 3] * .045, y + f[j + 4] * .045, z + f[j + 5] * .045, f[j + 3], f[j + 4], f[j + 5], f[j + 6], f[j + 7], f[j + 8], .030, .030, ...c, 0, K.BODY, 0); }
  // 骨头朝上的地方：第一两年是密密的小虫，后来是一丛丛红的食骨虫，再后来是海葵和海绵
  const at = (n, ny, ok, g) => { for (let t = 0; t < n; t++) { const j = (rnd() * q.n | 0) * ST, x = f[j], y = f[j + 1], z = f[j + 2]; if (f[j + 4] < ny) continue; const [u, v] = UV(x, z); if (inSpot(S, u, v, 1.05) || !ok(x, y, z)) continue; g(x, y, z, f[j + 3], f[j + 4], f[j + 5]); } }, N = Math.min(1, q.n / 60000);
  h.when(.12, B); at(5200 * N, .1, (x, y, z) => blot(x, y, z) > .47, (x, y, z, a, b, c) => { const l = rr(.05, .12), t = rr(.85, 1.1); for (let i = 0; i < 3; i++) h.push(x + a * l * i / 2 + rr(-.03, .03), y + b * l * i / 2, z + c * l * i / 2, 0, 1, 0, 1, 0, 0, .022, .022, 232 * t, 176 * t, 150 * t, 0, K.BODY, 0); });
  h.when(.18, R); yield; at(2600 * N, .25, (x, y, z) => blot(x + 20, y, z + 5) > .50, (x, y, z, a, b, c) => osed(h, x, y, z, a, b, c, rr(.8, 1.25)));
  h.when(R); yield; at(170 * N, .5, () => 1, (x, y, z) => { const t = rnd(); h.in(x, y, z, rr(0, 6)); if (t < .5) D.anem(h, rr(.16, .30), [[232, 214, 190], [206, 120, 92], [214, 150, 164]][rnd() * 3 | 0]); else if (t < .8) D.sponge(h, rr(.25, .5)); else D.hydroid(h, rr(.25, .45)); h.out(); }); h.when();
}
// 一条食骨虫露在骨头外面的一截：半透明的管子、红羽冠
export const osed = (h, x, y, z, a, b, c, s = 1) => { for (let i = 0; i < 2; i++) h.push(x + a * .06 * i * s, y + (b * .06 * i + .02) * s, z + c * .06 * i * s, 0, 1, 0, 1, 0, 0, .0262, .0262, 246, 206, 190, 0, K.BODY, 0); for (let i = 0; i < 5; i++) { const t = i * 1.257 + x * 9, r = i ? .05 * s : 0, k = rr(.88, 1.1); h.push(x + a * .14 * s + Math.cos(t) * r, y + (b * .14 + .05) * s + (i ? 0 : .03), z + c * .14 * s + Math.sin(t) * r, 0, 1, 0, 1, 0, 0, .0262, .0262, 228 * k, 44 * k, 40 * k, 0, K.BODY, 0); } };

/* ---------- 肉：整头的一份，啃掉一半的一份 ---------- */
const BODYP = [[0, .5, .5, .9], [.05, 3.1, 1.2, 1.35], [.14, 4.7, 1.9, 1.9], [.24, 5.1, 2.35, 2.2], [.38, 5.5, 2.6, 2.3], [.55, 5.0, 2.4, 2.2], [.72, 3.1, 1.8, 1.75], [.88, 1.35, 1.15, 1.2], [.97, .75, .55, .8], [1, .6, .35, .7]];
export function* flesh(h, k) {
  const c = C(k), a = -48, b = 45, s = .085; let n = 0; const F = [];
  for (let v = Math.max(a, c - 7); v < Math.min(b, c + 7); v += s) { if (++n % 6 === 0) yield; const t = (v - a) / (b - a), [w, hh, y] = prof(BODYP, t), N = Math.round(Math.PI * (w + hh) / s); for (let i = 0; i < N; i++) { const q = (i + rnd() * .4) / N * 6.283, X = Math.cos(q), Y = Math.sin(q), u = mid(v) * .6 + X * w, g = gy(u, v); let yy = y + .25 + Y * hh; if (yy < g - .1) { if (Y < -.75) continue; yy = g + .04; } const l = Math.hypot(X / w, Y / hh), nx = X / w / l, ny = Y / hh / l; let cc = mix([92, 100, 112], [122, 130, 140], sm(.35, .65, fbm(v * .4, Y * 2, X * 2 + 4))); const b1 = noise(v * .9 + 5, Y * 2.2, X * 2.2); if (b1 > .66) cc = mix(cc, [214, 210, 196], sm(.66, .74, b1) * .9); if (t < .22) { const line = -.18 - .5 * (.22 - t); if (Math.abs(Y - line) < .055) cc = [44, 44, 50]; } if (Y < -.35) cc = mix(cc, [156, 156, 156], .5); if (t > .20 && t < .222 && Y > -.02 && Y < .16) cc = [26, 24, 28]; if (t > .66 && Y > .93) { yy += .22 * (Math.sin(t * 90) > 0 ? 1 : .3); } F.push([v, yy, u, ny, nx, cc, b1, Y]); } }
  // 尾鳍和两只胸鳍
  const sheet = (n, f) => { for (let i = 0; i < n; i++) { const [v, u, d] = f(rnd(), rnd()); if (v < c - 7 || v >= c + 7) continue; F.push([v, gy(u, v) + .22 + d, u, 1, 0, noise(v, 1, u) > .62 ? [170, 168, 160] : [98, 106, 118], noise(v * .9, 3, u * .9), 1]); } };
  sheet(5200, (p, q) => { const e = p < .5 ? -1 : 1, t = Math.sqrt(q), g = rnd(); return [44.0 + 1.7 * t + (g - .35) * 2.6 * (1 - t * .8), e * t * 5.0, .35 * (1 - t)]; });
  for (const e of [-1, 1]) sheet(3800, (p, q) => { const t = q; return [-26.5 + 4.6 * t + (p - .5) * 1.7 * Math.sin((t * .85 + .15) * 3.14) ** .6, e * (4.4 + 2.4 * t), .1]; });
  const emit = (v, y, u, ny, nx, c, r = .056) => { const [x, z] = XZ(u, v), k = rr(.95, 1.05); h.push(x, y, z, nx * .707, ny, nx * .707, .70711, 0, -.70711, r, r, c[0] * k, c[1] * k, c[2] * k, 0, K.HARD, 0); };
  h.when(0, 1 / 15); for (const [v, y, u, ny, nx, c] of F) emit(v, y, u, ny, nx, c); yield;
  h.when(.06, A); for (const [v, y, u, ny, nx, c, b1, Y] of F) { const n1 = fbm(v * .55 + 9, Y * 1.6, nx * 2 + 3); if (n1 > .53 - .16 * Math.max(0, Y)) continue; emit(v, y - .12, u, ny, nx, n1 > .47 - .16 * Math.max(0, Y) ? COL.meat : n1 > .42 - .16 * Math.max(0, Y) ? COL.fat : c); }
  h.when();
}

/* ---------- 各个时候的住户，撒在泥上 ---------- */
function* folk(h, w, R0, S, r, k, o) {
  const c = C(k), P = (n, max, ok, f, gap) => plant([R0[0] + .3, R0[1] - .3, c - 6.8, c + 6.8], S, n, max, ok, f, gap), clear = (u, v) => r !== 1 || Math.abs(u) > 1.3, near = (u, v, e = .3) => dark(u, v) > e && clear(u, v) && !o.clean?.(u, v);
  // 一直都有的：小土堆、洞口、海参、海蛇尾、海鳃。离鲸越远越多
  const far = (u, v) => dark(u, v) < .12;
  yield* P(500, 9, far, (u, v) => put(h, u, v, q => D.cuke(q, rr(.45, .75)), rr(0, 6))); yield* P(600, 26, far, (u, v) => put(h, u, v, q => D.bstar(q, rr(.28, .46)), rr(0, 6))); yield* P(400, 6, far, (u, v) => put(h, u, v, q => D.pen(q, rr(.5, .9)), rr(-.6, .6)));
  yield* P(1400, 150, far, (u, v, y, x, z) => { const s = rr(.05, .12); ob(h, x, y, z, s, s * .7, s, [128, 126, 106], .04); if (s > .09) ob(h, x, y + s * .7, z, .03, .02, .03, [60, 54, 46], .02); });
  // 吃肉的那几个月：盲鳗、端足类，还有睡鲨
  h.when(0, A); if (dark(-14 + 14 * r, c) >= 0) { yield* P(700, r === 1 ? 26 : 20, (u, v) => near(u, v, .15), (u, v) => put(h, u, v, q => D.hagS(q, rr(.8, 1.4)), rr(0, 6))); yield* P(1500, 170, (u, v) => near(u, v, .2), (u, v) => put(h, u, v, q => D.ampS(q, rr(.10, .16)), rr(0, 6))); }
  // 趁机暴发的：密密一片立着的小白虫，还有一地幼螺幼蚌
  h.when(.10, B); yield* P(9000, 1500, (u, v) => near(u, v, .28) && noise(u * .8, 4, v * .8) > .40, (u, v, y, x, z) => { const n = 2 + rnd() * 3 | 0, t = rr(.88, 1.06), a = rr(-.3, .3); for (let i = 0; i < n; i++) h.push(x + a * i * .03, y + .07 + i * .045, z, 0, 1, 0, 0, 1, 0, .0262, .0262, 250 * t, (i === n - 1 ? 190 : 232) * t, (i === n - 1 ? 170 : 212) * t, 0, K.BODY, 0); });
  yield* P(4000, 520, (u, v) => near(u, v, .2), (u, v, y, x, z) => { const a = rnd() < .5; ob(h, x, y + .05, z, .035, .03, .04, a ? [246, 240, 226] : [214, 168, 120], .022); });
  // 靠硫的：菌丝、囊螂蛤、小螺、泥管虫
  h.when(.30, R); yield* P(9000, 1300, (u, v) => matt(u, v) > .5 && clear(u, v) && !inSpot(S, u, v, 1.75), (u, v, y, x, z) => { const t = rr(.94, 1.03), n = 1 + rnd() * 3 | 0; for (let i = 0; i < n; i++) h.push(x + rr(-.02, .02) * i, y + .11 + i * .045, z, 0, 1, 0, 1, 0, 0, .0262, .0262, 234 * t, 220 * t, 178 * t, 0, K.BODY, 0); });
  yield* P(900, r === 2 ? 46 : 20, (u, v) => near(u, v, .3) && noise(u * .6 + 8, 2, v * .6) > .52, (u, v) => put(h, u, v, q => D.clamS(q, rr(.16, .30)), rr(0, 6), .02)); yield* P(700, 90, (u, v) => near(u, v, .1) && dark(u, v) < .55, (u, v) => put(h, u, v, q => D.tubeS(q, rr(.12, .26)), rr(0, 6)));
  // 往后：空壳、海葵、海绵慢慢占了地方
  h.when(R); yield* P(900, r === 2 ? 40 : 14, (u, v) => near(u, v, .3), (u, v) => put(h, u, v, q => D.shell(q, rr(.14, .26)), rr(0, 6))); if (r) yield* P(500, 12, (u, v) => near(u, v, .2), (u, v) => put(h, u, v, q => D.bstar(q, rr(.3, .5), [214, 132, 96]), rr(0, 6))); h.when();
}
// 静静停着的大睡鲨（只在有肉的时候）
export const bigShark = (h, u, v, s, yaw, up = 1.6) => { h.when(0, A); const [x, z] = XZ(u, v); h.in(x, height(x, z) + up, z, YAW + yaw); D.sharkS(h, s); h.out(); h.when(); };
