// 整根枝子共用的：三股枝条的大地势、云海、凤梨的叶杯和水位、土垫一层层的颜色，还有苔藓、蕨、兰花这些反复用到的画法。
// 放大五十倍：这里的一米是真的两厘米。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb } from '../engine/land.js';
import { CFG } from '../engine/cfg.js';
export { THREE, XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb };
export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .08, f: 3, ...o });
const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const tab = (T, v) => { let i = 0; while (i < T.length - 2 && v > T[i + 1][0]) i++; const [a, b] = [T[i], T[i + 1]], t = clamp((v - a[0]) / (b[0] - a[0])), e = t * t * (3 - 2 * t); return a.slice(1).map((q, j) => lerp(q, b[j + 1], e)); };

/* ---------- 三股枝条：[v, 中线在哪个 u, 半宽, 顶多高] ---------- */
const MAIN = [[-60, -5, 32, 2.5], [-35, -4, 27, 2.2], [-20, -3.5, 21.5, 2.0], [-6, -2, 18.5, 1.9], [6, -1, 15, 1.8], [14, .2, 9.6, 1.6], [21, .4, 6.6, 1.5], [30, .4, 5.4, 1.3], [40, .8, 4.4, 1.0], [52, 1.4, 3.6, .7]];
const BACK = [[2, -5, .1, 1.0], [8, -7, 6, 1.7], [18, -11, 5.6, 1.8], [28, -13.6, 5.0, 1.6], [40, -14.4, 4.3, 1.2], [52, -15.4, 3.4, .9]];
const FRONT = [[-2, 5, .1, .4], [8, 9, 6.2, 1.1], [14, 10.6, 6.0, 1.2], [21, 12.4, 5.4, 1.0], [30, 13.8, 4.8, .8], [40, 14.2, 4.2, .5], [52, 14.6, 3.4, .2]];
export const LIMBS = [MAIN, BACK, FRONT], limbAt = (i, v) => tab(LIMBS[i], v), CLOUD = -3.7;
// 切开的那道坎在哪个 u：左半边是土垫剖面；正中间拐进来，把大凤梨切成两半
export const PLANE = .8, HALFW = 5.7;
export const edge = v => { const b = sm(HALFW + .5, HALFW - .1, Math.abs(v)); return lerp(8.7 + (noise(v * .3, 1, 2) - .5) * .8 * (1 - b), PLANE, b); };
export const cutAmt = v => sm(7.6, 6.2, v), BENCH = -1.0;
const trunk = (u, v) => Math.hypot(u + 17.5, v + 52.5) + .5 * Math.sin(Math.atan2(v + 52.5, u + 17.5) * 9);

/* ---------- 凤梨：一圈圈的叶杯。rings：[里半径, 外半径, 几个杯子, 错开多少, 比中间低多少, 多深] ---------- */
const BIG = [[0, 1.15, 1, 0, 0, 1.7], [1.15, 2.65, 5, .3, .35, 1.3], [2.65, 4.15, 8, .1, .8, .9]], MIDR = [[0, 1.0, 1, 0, 0, 1.4], [1.0, 2.25, 5, .5, .3, 1.05], [2.25, 3.5, 7, .2, .7, .7]], SM = [[0, .55, 1, 0, 0, .8], [.55, 1.25, 4, .3, .2, .55]];
const GREEN = { c: [104, 176, 74], c2: [74, 142, 66], in: [196, 214, 142], tip: [150, 196, 84] };
export const ROS = {
  red: { r: 1, k: 0, u: -.6, b: .4, up: 1.5, rings: MIDR, c: [124, 190, 78], c2: [96, 164, 70], in: [206, 214, 140], tip: [214, 96, 70] },
  pond: { r: 1, k: 1, u: -.4, b: 0, up: 1.5, rings: BIG, c: [92, 172, 96], c2: [62, 136, 84], in: [198, 220, 166], tip: [140, 200, 96], band: 1 },
  frogs: { r: 1, k: 2, u: -.2, b: .2, up: 1.4, rings: MIDR, c: [132, 184, 68], c2: [100, 156, 60], in: [216, 220, 140], tip: [196, 206, 84] },
  cut: { r: 1, k: 3, u: PLANE, b: 0, up: 1.6, rings: [[0, 1.3, 1, 0, 0, 2.0], [1.3, 3.0, 5, .0, .3, 1.6], [3.0, 4.9, 8, .5, .75, 1.2]], half: 1, c: [88, 178, 88], c2: [58, 142, 76], in: [206, 226, 160], tip: [150, 206, 90] },
  broth: { r: 1, k: 4, u: .2, b: 0, up: 1.4, rings: BIG, c: [120, 164, 72], c2: [92, 134, 62], in: [190, 190, 120], tip: [196, 150, 80], old: 1 },
  b1: { r: 1, k: 5, u: -1.6, b: -2.8, up: .8, rings: SM, ...GREEN, small: 1 }, b2: { r: 1, k: 5, u: 1.8, b: .6, up: .8, rings: SM, ...GREEN, c: [150, 190, 96], tip: [220, 110, 84], small: 1 }, b3: { r: 1, k: 5, u: -1.8, b: 3.4, up: .7, rings: [[0, .5, 1, 0, 0, .7]], ...GREEN, small: 1 },
  night: { r: 2, k: 4, u: 10.8, b: .2, up: 1.3, rings: MIDR, c: [84, 158, 92], c2: [116, 72, 84], in: [198, 206, 160], tip: [96, 168, 96], band: 1 }
};
const base0 = (u, v) => { let h = -9; for (let i = 0; i < 3; i++) { const [c, w, t] = limbAt(i, v), d = Math.abs(u - c) / w; if (w < .5 || d >= 1 || (i && v < LIMBS[i][0][0])) continue; h = Math.max(h, CLOUD - .6 + (t - CLOUD + .6) * Math.pow(1 - Math.pow(d, 4), .5)); } return h; };
export const CUPS = {}; // 每个杯子一条：id 是凤梨名加第几个，0 是中间的
for (const id in ROS) { const q = ROS[id]; q.id = id; q.v = C(q.k) + q.b; q.y = base0(q.u - (q.half ? 1 : 0), q.v) + q.up; q.R = q.rings[q.rings.length - 1][1]; let i = 0; q.rings.forEach(([r0, r1, n, off, drop, d], j) => { for (let s = 0; s < n; s++, i++) { const a = (s + .5 + off) / n * 6.283, r = n === 1 ? (q.half ? .45 : 0) : (r0 + r1) / 2; CUPS[id + i] = { id: id + i, q, ring: j, i, a, r1, u: q.u + Math.cos(a) * r, v: q.v + Math.sin(a) * r, y: q.y - drop, d, w: n === 1 ? r1 : Math.min(r1 - r0, 6.283 * r / n) / 2 }; } }); q.n = i; }
// 剖面上看得见的几个杯子：从左到右。x 是离正中多远，[左边, 右边, 口多高, 底多高]
// 落在哪个杯子里：[第几个, 离叶壁多远, 杯口多高, 杯子多深]，不在凤梨上返回 null
const CE = [0, 0, 0, 0];
export function cell(q, u, v) {
  const du = u - q.u, dv = v - q.v, r = Math.hypot(du, dv); if (r >= q.R || (q.half && du > 0)) return null; let a = Math.atan2(dv, du) / 6.283, i = 0;
  for (let j = 0; j < q.rings.length; j++) { const [r0, r1, n, off, drop, d] = q.rings[j]; if (r >= r1) { i += n; continue; } let s = (a - off / n) * n; s -= Math.floor(s / n) * n; const f = s - Math.floor(s), e = n > 1 ? Math.min(f, 1 - f) * 6.283 * r / n : 9, t0 = j ? r - r0 : 9, t1 = r1 - r, w = Math.min(e, t0, t1); CE[0] = i + Math.floor(s) % n; CE[1] = w; CE[2] = q.y - (t0 === w ? q.rings[j - 1][4] : drop); CE[3] = q.y - drop - d; return CE; }
  return null;
}
const WALL = .13;
// 滑杆在 s 时，这个杯子的水面。干了是 -9。中间的最深，最后才干
export function level(id, s) { const c = CUPS[id]; if (!c) return -9; const small = c.q.small, f = c.ring === 0 ? lerp(small ? .0 : .38, .90, sm(small ? .08 : 0, .55, s)) : c.ring === 1 ? lerp(-.10, .88, sm(small ? .2 : .06, .66, s)) : lerp(-.12, .85, sm(.20, .78, s)); return f < .06 ? -9 : c.y - c.d + c.d * f; }
export const DIAL = { s: CFG.dial.start };
const zoneFill = (r, k) => { const L = Object.values(ROS).filter(q => q.r === r && q.k === k); if (!L.length) return undefined; const u0 = -21 + 14 * r, v0 = C(k) - 7, map = new Int16Array(401 * 401).fill(-1), ids = [], ix = {}; let at = -1, lev = [];
  return (u, v) => { if (at !== DIAL.s) { at = DIAL.s; lev = ids.map(i => level(i, at)); } const p = Math.floor((u - u0) / .035) * 401 + Math.floor((v - v0) / .035); let t = map[p]; if (t === undefined) return -9; if (t === -1) { t = 0; for (const q of L) { const c = cell(q, u, v); if (c) { const id = q.id + c[0]; if (!ix[id]) { ids.push(id); ix[id] = ids.length; lev.push(level(id, at)); } t = ix[id]; break; } } map[p] = t; } return t ? lev[t - 1] : -9; }; };

/* ---------- 地势 ---------- */
export function land(u, v) {
  let h = base0(u, v); const cl = CLOUD + (fbm(u * .10 + 4, 2, v * .10) - .5) * 1.9 + (fbm(u * .45, 7, v * .45) - .5) * .5; if (h < cl) h = cl; else {
    const e = edge(v), a = cutAmt(v), rough = sm(CLOUD + 1.5, CLOUD + 3.2, h); h += ((fbm(u * .22 + 9, 3, v * .22) - .5) * 1.0 + (noise(u * .9, 5, v * .9) - .5) * .16) * rough * (1 - .75 * sm(.8, 0, Math.abs(u - e)));
    if (u > e && a > 0) { const b = Math.min(h, BENCH + (fbm(u * .3, 9, v * .3) - .5) * .5 + .35 * sm(HALFW, 2, Math.abs(v)) * sm(8, 2, u) - (u - 8) * .02); h = lerp(h, b, sm(e, e + .30, u) * a); }
  }
  const t = trunk(u, v); if (t < 11.5) h = Math.max(h, lerp(h, 5.4 + .12 * Math.sin(t * 2), sm(10.4, 8.6, t)) + 1.0 * sm(11.5, 10, t) * (t > 9.6 ? 1 : 0)); return h;
}
const RL = Object.values(ROS);
export const rosAt = (u, v, k = 1.1) => { for (const q of RL) if (Math.hypot(u - q.u, v - q.v) < q.R * k && !(q.half && u > q.u + .05)) return q; return null; };
const rosette = (h, u, v) => { for (const q of RL) { const du = u - q.u, dv = v - q.v; if (Math.abs(du) > q.R + 1 || Math.abs(dv) > q.R + 1 || (q.half && du > 0)) continue; const c = cell(q, u, v); if (c) return c[1] < WALL ? c[2] + .02 : lerp(c[2] - .12, c[3], Math.pow(Math.min(1, (c[1] - WALL) / .42), .6)); const r = Math.hypot(du, dv), y = q.y - q.rings[q.rings.length - 1][4]; if (r < q.R + .7) h = Math.max(h, lerp(y, h, sm(0, .7, r - q.R))); } return h; };
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };

/* ---------- 颜色 ---------- */
export const COL = { mossA: [52, 124, 72], mossB: [84, 154, 74], mossC: [128, 180, 90], mossD: [146, 160, 104], sph: [198, 104, 84], bark: [146, 108, 78], bark2: [108, 80, 62], hum: [92, 62, 48], hum2: [66, 46, 42], dead: [176, 132, 82], cloud: [240, 246, 250], cloud2: [208, 226, 240], lich: [186, 206, 184], lich2: [230, 200, 104], wood: [206, 164, 112] };
export const dryness = v => sm(8, 44, v), lit = (c, k) => c.map(q => Math.min(255, q * k));
// 土垫的断面：最上面活苔藓，下面枯苔藓，再下面黑腐殖质，最底下是树皮。d 是离面上多深
export function strata(u, v, y, topY) { const d = topY - y + (fbm(v * .5 + u, 2, y) - .5) * .35, n = noise(v * 2.2, y * 5, u * 2), T = lerp(1, .55, sm(-20, 4, v)); if (d < .34) return n > .6 ? COL.mossC : COL.mossB; if (d < .80) return mix(COL.dead, [140, 104, 62], n > .55 ? .8 : 0); if (d < .8 + 1.35 * T) { const f = noise(v * 1.2 + 9, y * 9, 3); return f > .70 ? [198, 150, 104] : mix(COL.hum, COL.hum2, sm(.4, .6, n)); } return mix(COL.bark, COL.bark2, sm(.45, .60, noise(v * 3.5, y * .8, u * 3))); }
const TOPY = (u, v) => 1.95 - .2 * sm(-20, 4, v);
export function ground(x, y, z, ny, u, v) {
  const t = trunk(u, v), n = fbm(u * .16 + 5, 3, v * .16), n2 = noise(u * .9 + 3, 6, v * .9), dr = dryness(v);
  if (t < 10.4 && y > 2.9) { if (y > 5.0 && ny > .7) { const r = Math.sin(t * 5.2) > .55; return r ? [170, 122, 80] : mix([226, 184, 130], [206, 158, 106], sm(8.6, 3, t)); } const s = noise(Math.atan2(v + 52.5, u + 17.5) * 22, y * .5, 2); return n2 > .56 && y < 4.6 ? COL.mossA : s > .56 ? [96, 74, 62] : [142, 112, 90]; }
  const b = base0(u, v); if ((b < CLOUD && (t > 11.6 || y < CLOUD + 1.5)) || y < CLOUD + .95 + (n2 - .5) * .5) return mix(COL.cloud2, COL.cloud, sm(-4.5, -3.3, y + (n - .5)));
  const e = edge(v), a = cutAmt(v);
  if (u > e - .05 && a > .5) { if (u < e + .42 && y > BENCH + .12 || ny < .62 && u < e + .6 && y > BENCH - .1) return strata(u, v, y, TOPY(u, v)); const k = sm(.44, .60, fbm(u * .28 + 11, 8, v * .28)); let c = mix(noise(u * .8, 3, v * 2.6) > .55 ? COL.bark : COL.bark2, [122, 92, 72], .3); c = mix(c, COL.mossA, k * .85); return mix(c, COL.bark2, sm(.7, .4, ny) * .7); }
  let c = mix(COL.mossA, COL.mossB, sm(.38, .56, n)); c = mix(c, COL.mossC, sm(.56, .66, fbm(u * .3 + 20, 5, v * .3)) * .9); c = mix(c, COL.sph, sm(.66, .72, fbm(u * .22 + 40, 6, v * .22)) * (1 - dr) * .85);
  if (dr > 0) { const bk = noise(u * .7, 2, v * 2.4) > .55 ? COL.bark : [168, 132, 98], L = sm(.50, .56, fbm(u * .5 + 7, 1, v * .5)); let q = mix(bk, COL.lich, L * .95); q = mix(q, COL.lich2, sm(.62, .66, fbm(u * .55 + 30, 1, v * .55))); c = mix(c, q, sm(.25, .75, dr + (n - .5) * 1.2)); }
  if (ny < .66) c = mix(c, y < 0 ? COL.bark2 : COL.bark, sm(.66, .35, ny) * .8); return c;
}
// 凤梨身上的颜色：叶壁绿，杯子里面浅，外圈的杯底是碎叶
const rosCol = (q, u, v, y, ny) => { const c = cell(q, u, v); if (!c) { const r = Math.hypot(u - q.u, v - q.v); return r < q.R + .55 ? mix(q.c2, [120, 88, 60], sm(q.y - 1.0, q.y - 1.9, y)) : null; } const [i, w, top] = c; if (w < WALL + .02) return w < .05 ? lit(q.c, 1.14) : q.c; const ring = CUPS[q.id + i].ring, dep = clamp((top - y) / CUPS[q.id + i].d); if (ring === 0 && !q.old) return mix(q.in, lit(q.c, 1.05), sm(.5, 0, dep)); const lt = noise(u * 5, 2, v * 5); if (ring === 2 || q.old) { if (dep > .55) return lt > .62 ? [186, 128, 76] : lt > .42 ? [134, 90, 60] : [92, 62, 50]; return mix(q.in, q.c2, .4); } return dep > .8 ? mix(q.in, [150, 116, 76], lt > .5 ? .8 : .3) : mix(q.in, q.c, sm(.4, 0, dep)); };
export const grain = (o, x, z) => { o.bx = (noise(x * 5, 3, z * 5) - .5) * .20; o.bz = (noise(x * 5 + 40, 3, z * 5) - .5) * .20; o.su = o.sv = 1.06; };
export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .4 + 60, 4, z * .4) - .5) * 3.4;
export const inSpot = (S, u, v, k = 1.05) => S.some(p => p.el < .5 ? Math.abs(v - p.v) < p.h * .62 && u > p.u - .3 && u < p.u + p.h * 1.7 : Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
export const onLimb = (u, v, k = .8) => LIMBS.some((L, i) => { const [c, w] = limbAt(i, v); return (!i || v > L[0][0]) && w > .6 && Math.abs(u - c) < w * k; });
export const cupOf = (u, v) => { for (const q of RL) { const c = cell(q, u, v); if (c && c[1] > WALL) return CUPS[q.id + c[0]]; } return null; };
/* 一块地。spots 的 v 是相对这一列中线的。o.raw(h, x, z, u, v, b) 改地势，o.tint(c, x, y, z, ny, u, v, b) 改颜色（返回 hard(…) 就不往边上淡），o.dress 0 不铺苔藓 */
export function zone(id, name, r, k, o) {
  const c = C(k), R = all(k)[r], start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], fl = (o.flat || []).map(([u, v, ...q]) => [u, c + v, ...q]);
  const raw = (x, z, u, v) => { let h = flat(land(u, v), u, v, fl); if (o.raw) h = o.raw(h, x, z, u, v, v - c); return rosette(h, u, v); };
  const spots = (o.spots || []).map(p => { let q = { ru: .8, rv: 1.1, h: 2.0, el: .8, ...p }; if (p.cup) { const e = CUPS[p.cup]; q = { ...q, u: e.u + (p.du || 0), v: e.v + (p.dv || 0), ru: e.w * .8, rv: e.w * .9, rim: level(p.cup, .6), dep: 1 }; } else q.v = c + p.v; q.stand = [Math.min(R[1] - .5, q.u + 1.2), q.v]; if (q.rim === undefined) q.rim = raw(...XZ(q.u, q.v), q.u, q.v); q.rim += p.lift || 0; if (q.el < .5) q.up = 1; return q; });
  return { id, name, k, row: r, c, start, spots, lights: [], R, raw, grain, dry: 1, fill: zoneFill(r, k), lift: 1.4, soft: null, smoky: 1, sound: o.sound,
    dye: (u, v) => { const p = cupOf(u, v); return !p ? [0, 0, 0, 0] : p.ring === 2 || p.q.old ? [150, 92, 48, 120] : p.ring === 1 ? [120, 150, 90, 50] : [90, 190, 190, 30]; },
    tint: (x, y, z, ny, lv, u, v) => { const q = rosAt(u, v, 1.18); if (q) { const e = rosCol(q, u, v, y, ny); if (e) return e; } const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; const b = o.tint(a, x, y, z, ny, u, v, v - c); return b === a ? a : b.hard ? b : mix(a, b, sm(.05, 1.2, inner(R, x, z, u, v))); },
    *build(g, h, w) { for (const q of RL) if (q.r === r && q.k === k) yield* blades(h, q, o.clear && spots.filter(p => !p.dep)); if (o.dress !== 0) yield* dress(h, w, R, spots, o); if (o.build) yield* o.build(g, h, w, c, R, spots); } };
}
export const hard = c => { c = c.slice(); c.hard = 1; return c; };

/* ---------- 凤梨的叶片 ---------- */
// 一片带状叶：从 (x,y,z) 朝 a（u、v 平面里的角度，0 朝镜头）伸出去。up 抬多高，W 半宽
export function* blade(h, u, v, y, a, L, W, up, q, o = {}) {
  const sp = o.sp || .072, N = Math.ceil(L / sp), M = Math.max(2, Math.ceil(W * 2 / sp)), cu = Math.cos(a), cv = Math.sin(a), nib = o.nib ?? .22, end = o.end || 1;
  for (let i = 0; i < N * end; i++) { if (i % 6 === 0) yield; const t = (i + .5) / N, out = L * (t * .92), Y = y + L * (up * 1.75 * t * (1 - .60 * t)) - (o.droop ?? .16) * L * t * t * t, w = W * (1 - .12 * t) * Math.pow(Math.min(1, (1 - t) / nib), .6), sl = up * 1.75 * (1 - 1.2 * t); for (let j = 0; j < M; j++) { const s = (j + .5) / M * 2 - 1; if (o.bite?.(t, s)) continue; const e = s * w, U = u + cu * out - cv * e, V = v + cv * out + cu * e, [x, z] = XZ(U, V), [nx, nz] = XZ(-cu * sl, -cv * sl), [tx, tz] = XZ(cu, cv); let c = Math.abs(s) < .16 ? lit(q.c, 1.14) : Math.abs(s) > .78 ? lit(q.c2, .94) : mix(q.c, q.c2, .25 + .2 * Math.sin(t * 9 + a * 5)); if (q.band && noise(t * L * 2.2 + a * 9, s * .8, 2) > .56) c = mix(c, [58, 88, 66], .7); c = mix(c, q.tip, sm(.62, 1, t + (hash(i * 9 + j) - .5) * .12)); if (q.old && o.old) c = mix(c, [176, 122, 72], sm(.2, .8, t + noise(t * 9, s * 2, a) * .4)); const k = .95 + .1 * hash(i * 7 + j * 3); h.push(x, Y + w * .38 * s * s, z, nx, 1, nz, tx, sl, tz, sp * .62, sp * .62, c[0] * k, c[1] * k, c[2] * k, 0, K.BODY, 0); } }
}
// 一棵凤梨的叶片：每个杯子外壁长出一片，靠镜头的压低，后面的翘高
export function* blades(h, q, S) {
  const fr = a => (Math.cos(a) + 1) / 2; for (let i = 0; i < q.n; i++) { const c = CUPS[q.id + i]; if (c.ring === 0) continue; const a = c.a; if (q.half && Math.cos(a) > .12) continue; let L = (q.small ? 2.1 : q.half ? 6.0 : c.ring === 1 ? 4.9 : 4.4) * (.9 + .2 * hash(i * 3 + q.v)); if (S) for (let t = 1; t < L; t += .15) if (inSpot(S, q.u + Math.cos(a) * (c.r1 + t), q.v + Math.sin(a) * (c.r1 + t), 1.25)) L = Math.max(1.3, t - .1); const W = Math.min(q.small ? .34 : q.half ? 1.0 : .84, c.w * 1.02), up = lerp(q.small ? .8 : c.ring === 1 ? .74 : .46, q.small ? .3 : .10, fr(a)); yield* blade(h, q.u + Math.cos(a) * (c.r1 - .1), q.v + Math.sin(a) * (c.r1 - .1), c.y - .05, a, L, W, up, q, { old: c.ring === 2 }); }
  // 中间还没张开的几片，只长在后面
  const n = q.small ? 5 : 5; for (let i = 0; i < n; i++) { const a = 3.14 + (i - (n - 1) / 2) * .62, r = q.rings[0][1] - .08; yield* blade(h, q.u + Math.cos(a) * r, q.v + Math.sin(a) * r, q.y - .05, a, q.small ? 1.7 : q.half ? 5.2 : 3.9, q.small ? .24 : q.half ? .7 : .54, q.small ? 1.1 : 1.0, q, {}); }
}

/* ---------- 反复用到的画法 ---------- */
export const P3 = (u, v, up = 0) => { const [x, z] = XZ(u, v); return [x, height(x, z) + up, z]; };
export const plant = (R, S, n, max, ok, f, gap = 1.1) => scatter(R, n, max, (x, z, y, u, v) => { if (inSpot(S, u, v, gap) || rosAt(u, v, 1.12) || y < CLOUD + 1.4 || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
// 苔藓：放大了看是一棵棵小树。H 多高
export function moss(w, x, y, z, H, c = COL.mossB, fat = .30) { const n = Math.max(3, Math.round(H / .072)), t = rr(.92, 1.12), a0 = rr(0, 6); for (let i = 0; i < n; i++) { const f = i / n, r = H * fat * (1 - f * .75) * (f < .15 ? .7 : 1); for (let j = 0; j < 5; j++) { const a = a0 + j * 1.257 + i * .8, X = Math.cos(a), Z = Math.sin(a), k = t * (.74 + .46 * f) * rr(.94, 1.06); w.push(x + X * r * .55, y + H * f + .04, z + Z * r * .55, X * .4, .85, Z * .4, X, .35, Z, r * .56, Math.max(.03, r * .24), c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .02); } } }
// 羽毛一样的蕨叶：a 往哪边伸。roll 1 是卷起来的
export function frond(w, x, y, z, L, a, c = [92, 176, 78], o = {}) { const S = Math.round(L / .06), X = Math.cos(a), Z = Math.sin(a), roll = o.roll || 0; let px = 0, py = 0, an = 1.25; const st = L / S; for (let i = 0; i < S; i++) { const f = (i + .5) / S; an -= roll ? (f > .35 ? 8.5 * roll * (f) / S * 1.6 : .3 / S) : (o.arch ?? 1.9) / S; px += Math.cos(an) * st; py += Math.sin(an) * st; const X0 = x + X * px, Z0 = z + Z * px, Y0 = y + py, W = (roll ? .10 : 1) * L * (o.w || .26) * Math.sin(3.14 * Math.min(1, f * .86 + .16)); w.push(X0, Y0, Z0, 0, 1, 0, X, 0, Z, st * .6, .026, 112, 84, 54, 1, K.LEAF, .04); if (i % 2) continue; const n = Math.max(1, Math.round(W / .055)); for (const q of [-1, 1]) for (let j = 1; j <= n; j++) { const g = j / n * W, k = rr(.90, 1.10) * (roll ? .8 : 1); w.push(X0 - Z * q * g + X * g * .3, Y0 - g * .18, Z0 + X * q * g + Z * g * .3, 0, 1, 0, -Z, 0, X, .034, .026, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .06); } } }
// 一丛蕨：湿的张开，干的卷起
export function fernBush(w, x, z, L, n, c, a0 = 0) { const y = height(x, z); for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.28 + rr(-.2, .2), l = L * rr(.75, 1.1); w.when(.36, 0); frond(w, x, y, z, l, a, c); w.when(0, .36); frond(w, x, y, z, l * .8, a, [168, 142, 82], { roll: 1 }); w.when(); } }
// 一颗水珠
export function drop(c, x, y, z, r) { const sp = Math.max(.02, r * .16), n = Math.round(12.6 * r * r / sp / sp); for (let i = 0; i < n; i++) { const b = 1 - 1.75 * (i + .5) / n, s = Math.sqrt(1 - b * b), a = i * 2.39996, X = Math.cos(a) * s, Z = Math.sin(a) * s, l = X * -.35 + b * .75 + Z * .5, q = l > .86 ? [255, 255, 255] : mix([120, 186, 216], [212, 240, 248], sm(-.6, .9, l)); c.push(x + X * r, y + b * r, z + Z * r, X, b, Z, -Z, 0, X, sp * .72, sp * .72, ...q, 0, K.BODY, 0); } }
export const ball = (h, x, y, z, a, b, c, col, sp = .05, d = lit(col, .86)) => h.in(x, y, z).ball(a, b, c, m(col, d), sp).out();
export const twig = (h, P, r0, r1, col = COL.bark, d = COL.bark2) => limb(h, P, r0, r1, m(col, d), Math.max(.034, Math.min(.08, r0 * .5)));
// 贴着地面走的线。P 是 [u, 相对 b, 离地]
export const lineOn = (h, c, P, r0, r1, col, st = .4) => { const o = []; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / st)); for (let j = 0; j < n; j++) o.push(P3(lerp(a[0], b[0], j / n), c + lerp(a[1], b[1], j / n), lerp(a[2] || .05, b[2] || .05, j / n))); } const e = P[P.length - 1]; o.push(P3(e[0], c + e[1], e[2] || .05)); limb(h, o, r0, r1, m(col, lit(col, .86)), Math.max(.03, Math.min(.08, r0 * .55))); };
// 分叉的一片网（菌丝、细根）
export function net(h, u, v, a, len, r, col, o = {}) { const st = .32, mt = m(col, lit(col, .93)); let left = o.max || 60; const go = (u, v, a, len, r, d) => { const P = [P3(u, v, .05)]; for (let s = 0; s < len; s += st) { a += rr(-.32, .32); u += Math.cos(a) * st; v += Math.sin(a) * st; if (--left < 0 || (o.ok && !o.ok(u, v))) break; P.push(P3(u, v, .05)); if (d < 4 && rnd() < (o.fork ?? .28)) go(u, v, a + (rnd() < .5 ? .75 : -.75), (len - s) * .7, r * .72, d + 1); } if (P.length > 1) limb(h, P, r, r * .7, mt, Math.max(.024, r * .48)); }; go(u, v, a, len, r, 0); }
// 圆圆厚厚的小叶子，一对对长在茎上（草胡椒）
export function peper(w, x, z, H, c = [84, 164, 88]) { const y = height(x, z); for (let i = 0; i < 5; i++) { const Y = y + H * (i + 1) / 5; w.push(x, Y - H * .1, z, 0, .3, 1, 0, 1, 0, H * .12, .034, 186, 92, 74, 1, K.LEAF, .05); for (let j = 0; j < 3; j++) { const a = i * 1.05 + j * 2.09, X = Math.cos(a), Z = Math.sin(a), R = H * .20; for (let k = 0; k < 14; k++) { const f = Math.sqrt((k + .5) / 14), b = k * 2.4, k2 = rr(.92, 1.1); w.push(x + X * R * 1.2 + Math.cos(b) * f * R, Y + .02 * f, z + Z * R * 1.2 + Math.sin(b) * f * R, 0, 1, 0, 1, 0, 0, .045, .045, c[0] * k2, c[1] * k2, c[2] * k2, 1, K.LEAF, .05); } } } }
// 兰花：几片厚叶子，一根细梗，上头几朵。S 花多大
export function orchid(w, u, v, o = {}) { const [x, y, z] = P3(u, v), { c = [214, 92, 168], lip = [250, 214, 96], S = .22, H = 1.1, n = 3, leaf = [96, 168, 84] } = o; for (let i = 0; i < 5; i++) { const a = i * 1.257 + u * 3, X = Math.cos(a), Z = Math.sin(a), L = H * .7; for (let j = 0; j < 12; j++) { const f = (j + .5) / 12, W = H * .11 * Math.sin(3.1 * Math.min(1, f + .12)); for (const s of [-1, 0, 1]) w.push(x + X * L * f - Z * s * W, y + L * (.8 * f - .5 * f * f) + .05, z + Z * L * f + X * s * W, 0, 1, 0, X, 0, Z, L / 22, .045, ...lit(leaf, s ? .94 : 1.12), 1, K.LEAF, .05); } } const a = o.a ?? .8, X = Math.cos(a), Z = Math.sin(a); for (let i = 0; i < H * 20; i++) { const f = i / (H * 20); w.push(x + X * H * .5 * f * f, y + H * f, z + Z * H * .5 * f * f, 0, .3, 1, 0, 1, 0, .034, .028, 128, 152, 78, 1, K.LEAF, .1 * f); } for (let i = 0; i < n; i++) { const f = 1 - i * .20; flower(w, x + X * H * .5 * f * f, y + H * f, z + Z * H * .5 * f * f, S * (1 - i * .08), c, lip); } }
// 一朵花，朝镜头和天之间开
export function flower(w, x, y, z, S, c, lip) { const pt = (a, l, W, col) => { for (let j = 0; j < 7; j++) { const f = (j + .6) / 7, e = W * Math.sin(3.1 * Math.min(1, f + .1)); for (const s of [-1, 0, 1]) { const p = Math.cos(a) * l * f - Math.sin(a) * s * e, q = Math.sin(a) * l * f + Math.cos(a) * s * e; w.push(x + p * .707 - q * .35, y + q * .87, z - p * .707 - q * .35 + .02, .35, .5, .35, 1, 0, -.7, l * .09 + .012, l * .09 + .012, ...lit(col, s ? .95 : 1.1), 1, K.LEAF, .06); } } }; for (const a of [1.57, 3.3, -.16, 4.05, 5.37]) pt(a, S, S * .24, c); pt(4.71, S * .7, S * .3, lip); w.push(x + .03, y, z + .03, 0, .5, .8, 1, 0, 0, .04, .04, 250, 240, 200, 1, K.LEAF, .06); }
// 地衣：壳状的一摊，或者一丛丛小枝杈、一条条胡子
export function crust(h, u, v, R, L = [[186, 206, 184], [150, 176, 156]]) { const N = Math.round(R * R * 1500); for (let j = 0; j < N; j++) { const a = j * 2.4, f = Math.sqrt((j + .5) / N), k = R * f * (1 + .22 * Math.sin(a * 5 + u * 9) + .12 * Math.sin(a * 9)), U = u + Math.cos(a) * k, V = v + Math.sin(a) * k, [x, z] = XZ(U, V), c = f > .78 ? L[0] : L[1], b = rr(.92, 1.08); h.push(x, height(x, z) + .045 + (f > .8 ? .03 : 0), z, 0, 1, 0, 1, 0, 0, .040, .040, c[0] * b, c[1] * b, c[2] * b, 0, K.BODY, 0); } }
export function shrubL(h, u, v, H, c = [206, 220, 176]) { const [x, y, z] = P3(u, v); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = H * rr(.3, .7); const p = [x + Math.cos(a) * r * .5, y + H * .5, z + Math.sin(a) * r * .5]; limb(h, [[x, y, z], p, [x + Math.cos(a) * r, y + H * rr(.7, 1), z + Math.sin(a) * r]], .035, .024, m(c, lit(c, .9)), .034); limb(h, [p, [p[0] + Math.cos(a + 1) * r * .5, y + H * rr(.6, .9), p[2] + Math.sin(a + 1) * r * .5]], .026, .022, m(c, lit(c, .9)), .034); } }
// 共用的铺垫：旱天一层黄褐的干苔藓皮；湿的时候鼓起来的一棵棵；几丛小蕨和小叶子
export function* dress(h, w, R, S, o = {}) {
  let n = 0; const s = .098, ok = (u, v, y, ny = 1) => y > CLOUD + 1.3 && !rosAt(u, v, 1.14) && !(u > edge(v) - .02 && cutAmt(v) > .3) && trunk(u, v) > 11;
  for (let v = R[2] + s / 2; v < R[3]; v += s) { if (++n % 4 === 0) yield; for (let u = R[0] + s / 2; u < R[1]; u += s) { const [x, z] = XZ(u, v), y = height(x, z); if (!ok(u, v, y) || o.bare?.(u, v)) continue; const dr = dryness(v), q = fbm(u * .3 + 2, 4, v * .3); if (dr > .15 && q < .36 + .28 * dr) continue; const g = noise(u * 2.2, 1, v * 2.2), c = g > .60 ? [200, 172, 108] : g > .40 ? [172, 152, 92] : [146, 134, 84], k = rr(.95, 1.05); w.when(0, .30); w.push(x, y + .055, z, 0, 1, 0, .7071, 0, .7071, s * .6, s * .6, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, 0); if (g > .5) { w.when(.80, 0); w.push(x, y + .075, z, 0, 1, 0, .7071, 0, .7071, s * .6, s * .6, 92 * k, 184 * k, 84 * k, 1, K.LEAF, 0); } } } w.when();
  const D = 1 - .8 * dryness((R[2] + R[3]) / 2); yield* plant(R, S, 4200 * (o.moss ?? 1), Math.round(360 * D * (o.moss ?? 1)), (x, z, y, u, v) => ok(u, v, y) && noise(u * .5, 9, v * .5) > .46, (x, z, y, u, v) => { const H = rr(.22, .55), c = [[104, 176, 82], [70, 148, 76], [150, 194, 98]][noise(u * .4, 3, v * .4) * 2.99 | 0]; w.when(.30, 0); moss(w, x, y, z, H, c); w.when(0, .30); moss(w, x, y, z, H * .55, [186, 156, 92], .20); w.when(); });
  if (o.ferns !== 0) yield* plant(R, S, 200, Math.round(1.5 * (o.ferns ?? 7) * D), (x, z, y, u, v) => ok(u, v, y), (x, z) => fernBush(w, x, z, rr(.7, 1.3), 5, [[96, 184, 82], [122, 196, 92]][rnd() * 2 | 0], rr(0, 6)));
  if (o.pep !== 0) yield* plant(R, S, 200, Math.round(1.5 * (o.pep ?? 6) * D), (x, z, y, u, v) => ok(u, v, y), (x, z) => peper(w, x, z, rr(.4, .8), [[84, 164, 88], [124, 184, 96]][rnd() * 2 | 0]));
  if (dryness(R[3]) > .3) yield* plant(R, S, 300, Math.round(30 * dryness(R[3])), (x, z, y, u, v) => ok(u, v, y), (x, z, y, u, v) => rnd() < .6 ? crust(h, u, v, rr(.25, .6), [[[196, 216, 190], [158, 186, 164]], [[240, 206, 104], [214, 172, 76]], [[226, 232, 220], [190, 204, 196]]][rnd() * 3 | 0]) : shrubL(h, u, v, rr(.3, .6)));
}
// 竖着的一面，正对镜头：线在 u0，v 从 v0-W 到 v0+W。col(x, y) 给颜色，返回空就漏掉，第四个数是往前凸多少
export function* face(h, u0, v0, W, y0, y1, col, sp = .05) { const [X, Z] = XZ(u0, v0); h.in(X, 0, Z, YAW); let n = 0; for (let x = -W + sp / 2; x < W; x += sp) { if (++n % 6 === 0) yield; for (let y = y0 + sp / 2; y < y1; y += sp) { const q = col(x, y); if (!q) continue; const k = rr(.96, 1.04); h.push(x, y, .05 + (q[3] || 0), 0, 0, 1, 1, 0, 0, sp * .56, sp * .56, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } } h.out(); }

/* ---------- 切开的那一面 ---------- */
// 杯子在剖面上往下收：越靠底越窄。x 是离正中多远，y 高度 → 落在哪个杯子、是叶壁还是里头
export const SEC = { bot: 1.15, top: 3.4 };
export const secScale = y => lerp(.40, 1, Math.pow(clamp((y - SEC.bot) / (SEC.top - SEC.bot)), .62));
export const secCell = (x, y) => { const q = ROS.cut, c = cell(q, q.u - .02, q.v + x / secScale(y)); return c && { id: q.id + c[0], w: c[1] * secScale(y), top: c[2], bot: c[3], ring: CUPS[q.id + c[0]].ring }; };
// 某个杯子在高度 y 有水，滑杆至少要到多少
export const wetFrom = (id, y) => { if (level(id, 1) < y) return 2; if (level(id, 0) >= y) return 0; let a = 0, b = 1; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (level(id, m) >= y) b = m; else a = m; } return b; };

// 枝子侧面那一溜平地上的苔藓、小蕨、小花，躲开看东西的地方
export function* bench(h, w, R, S, c, n = 1) {
  const ok = (u, v) => u > edge(v) + 1.3 && u < 18 && !S.some(p => p.el < .5 ? Math.abs(v - p.v) < 1.9 && u < p.u + 4.2 : Math.hypot(u - p.u, v - p.v) < 1.75); let k = 0;
  for (let i = 0; i < 330 * n; i++) { const u = rr(R[0], R[1]), v = c + rr(-6.7, 6.7); if (!ok(u, v)) continue; const [x, y, z] = P3(u, v); if (++k % 6 === 0) yield; if (k % 13 === 0) fernBush(w, x, z, rr(.7, 1.2), 5, [[96, 190, 84], [130, 206, 96]][k % 2], rr(0, 6)); else if (k % 11 === 0) peper(w, x, z, rr(.4, .7)); else if (k % 9 === 0) { const H = rr(.35, .6), q = [[255, 176, 72], [246, 96, 80], [255, 236, 200]][k % 3]; twig(h, [[x, y, z], [x, y + H, z]], .04, .035, [246, 230, 200], [226, 200, 166]); ball(h, x, y + H, z, .16, .09, .16, q, .045); } else if (k % 17 === 0) orchid(w, u, v, { H: rr(.7, 1.1), S: .20, n: 3, c: [[236, 104, 190], [255, 206, 84], [255, 250, 252]][k % 3], lip: [240, 90, 90] }); else { const H = rr(.25, .6), q = [[104, 184, 84], [74, 156, 80], [156, 206, 100], [206, 116, 90]][k % 4]; w.when(.30, 0); moss(w, x, y, z, H, q); w.when(0, .30); moss(w, x, y, z, H * .55, [186, 156, 92], .20); w.when(); } }
}
