// 大棱镜彩泉共用的东西：泉池、一圈圈的温度、彩色菌席、流出去的热水、大喷泉坑、火洞河、硅华、松树、一年四季的雪。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb } from '../engine/land.js';
export { XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb, THREE };
export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });
// 日子：几月几号在滑杆上的哪儿
export const MD = (month, day = 1) => (month - 1 + (day - 1) / 30.5) / 12, START = .54;
export const SNOWS = [[.86, 0], [0, .285]]; // 有雪的那两段：[从什么时候起, 到什么时候止]
export const GREENS = [[.80, 0], [0, .30]]; // 席子偏绿的那两段

/* ---------- 泉池：一个椭圆，d = 1 是蓝水的边 ---------- */
export const POOL = { u: -1, v: -10, ru: 7.4, rv: 12.2 };
export const ringD = (u, v) => { const a = (u - POOL.u) / POOL.ru, b = (v - POOL.v) / POOL.rv, r = Math.hypot(a, b), A = Math.atan2(a, b); return r / (1 + .045 * Math.sin(A * 2 + .6) + .035 * Math.sin(A * 3 + 2) + .02 * Math.sin(A * 7 + 1)); };
// 往外流的热水：一条条手指。reach 是这个方向的水能流到几倍远
export const reachD = (u, v) => { const a = (u - POOL.u) / POOL.ru, b = (v - POOL.v) / POOL.rv, r = Math.hypot(a, b) || 1, w = .16 * (fbm(u * .22 + 9, 3, v * .22) - .5) * Math.min(r, 3), A = Math.atan2(a, b) + w, x = Math.cos(A), y = Math.sin(A), n = noise(x * 2.1 + 20, 1, y * 2.1), f = noise(x * 6.5 + 5, 7, y * 6.5), g = noise(x * 15 + 40, 3, y * 15), far = (q, w) => Math.exp(-((((A - q + 9.4248) % 6.2832 - 3.1416) / w) ** 2)); return 1.42 + 1.05 * sm(.32, .66, n) * .55 + 1.75 * sm(.44, .68, f) * (.45 + .55 * n) + .42 * sm(.45, .7, g) + (far(3.09, .30) * 1.5 + far(2.18, .30) * 1.3) * sm(.34, .56, .5 * f + .5 * g); };
// 水温（摄氏度）。池水 63 到 74 度，只有泉眼跟前报过 86 度（Nugent 等 2015 转引）；流出去一路凉下来。没有热水的地方给 -1
export const T = (u, v) => { const d = ringD(u, v); if (d <= 1.12) return 72 + 2 * sm(1.12, .6, d) + 12 * sm(.30, .08, d); const R = reachD(u, v); if (d > R) return -1; const t = (d - 1.12) / (R - 1.12), k = (d - 1.12) / 1.5; return 72 - 46 * Math.min(1, Math.max(Math.pow(t, 1.15), k * .85)); };
export const wetD = (u, v) => reachD(u, v) - ringD(u, v); // 正的在热水漫过的地方

// 席子上顺着水流的一道道深浅，0 到 1
export const streak = (u, v) => { const a = (u - POOL.u) / POOL.ru, b = (v - POOL.v) / POOL.rv, r = Math.hypot(a, b) || 1; return .6 * noise(a / r * 24 + 50, r * 1.1, b / r * 24) + .4 * noise(u * 1.5 + 3, 8, v * 1.5); };

/* ---------- 另外几个池子：[u, v, 半长, 半宽, 水面, 深] ---------- */
export const PITS = {
  crater: { u: -13.4, v: 28.4, ru: 5.9, rv: 6.3, y: -1.35, d: 1.9 }, turq: { u: -.4, v: 28.4, ru: 3.6, rv: 4.6, y: -.42, d: 2.0 }, opal: { u: 13.8, v: 27.6, ru: 2.6, rv: 3.5, y: -.62, d: .9 }
};
export const rho = (q, u, v) => { const a = (u - q.u) / q.ru, b = (v - q.v) / q.rv, r = Math.hypot(a, b); if (r > 2.4) return r; const A = Math.atan2(b, a); return r / (1 + .07 * Math.sin(A * 2 + q.v) + .05 * Math.sin(A * 3 + q.u * 2) + .03 * Math.sin(A * 7 + q.v)); };
/* 火洞河：从后往前流，在最右边 */
export const RIV = { y: -1.85, w: 2.7 }; export const rivV = u => 45.6 + .8 * Math.sin(u * .19 + .5) + .3 * Math.sin(u * .47 + 2); export const rivD = (u, v) => Math.abs(v - rivV(u)) - RIV.w - .3 * Math.sin(u * .7 + (v > rivV(u) ? 2 : 0));
/* 热水沟：大坑溢出来的水落进河；青绿池旁边也有一条细的。[u, v, 半宽] */
export const RUNS = [[[-11.6, 33.6, .8], [-10.6, 36.6, 1.1], [-11.2, 39.6, 1.6], [-10.6, 42.9, 2.1]], [[-14.6, 33.8, .5], [-16.2, 36.8, .8], [-16.9, 40.0, 1.2], [-16.4, 43.0, 1.5]], [[2.0, 18.6, .7], [4.6, 23.6, .6], [6.6, 31.4, .8], [6.8, 37.6, .9], [6.2, 42.6, 1.3]]];
export const runD = (u, v) => { let d = 99, s = 0, id = -1; for (let r = 0; r < RUNS.length; r++) { const P = RUNS[r]; for (let i = 1; i < P.length; i++) { const [a, c, w] = P[i - 1], [e, f, W] = P[i], t = clamp(((u - a) * (e - a) + (v - c) * (f - c)) / ((e - a) ** 2 + (f - c) ** 2)), q = Math.hypot(u - lerp(a, e, t) + .35 * Math.sin(v * .9 + r), v - lerp(c, f, t)) - lerp(w, W, t); if (q < d) { d = q; s = (i - 1 + t) / (P.length - 1); id = r; } } } return [d, s, id]; };
/* 水面有多高。每个池子一个数，相邻两块地给出来的一定一样 */
export const POOLY = 0;
export const fill = (u, v) => { if (ringD(u, v) < 1.22) return POOLY; for (const id in PITS) { const q = PITS[id]; if (Math.abs(u - q.u) < q.ru * 1.4 && Math.abs(v - q.v) < q.rv * 1.4 && rho(q, u, v) < 1.10) return q.y; } return rivD(u, v) < .7 ? RIV.y : -9; };
// 水自己的颜色：[红, 绿, 蓝, 多浓]
export const dye = (u, v) => { const d = ringD(u, v); if (d < 1.3) { const t = sm(.62, 1.02, d); return [...mix(mix([10, 62, 176], [22, 132, 206], sm(.40, .74, d)), mix(mix([52, 196, 156], [120, 204, 96], sm(.96, 1.08, d)), [158, 206, 78], sm(1.0, 1.18, d)), t), Math.round(lerp(34, 200, sm(.8, 1.08, d)))]; } if (rho(PITS.crater, u, v) < 1.2) return [40, 140, 206, 40]; if (rho(PITS.turq, u, v) < 1.2) return [30, 170, 188, 44]; if (rho(PITS.opal, u, v) < 1.2) return [150, 206, 204, 80]; return [70, 128, 120, 16]; };

/* ---------- 地势 ---------- */
export const forestM = (u, v) => { const n = (fbm(u * .24 + 2, 8, v * .24) - .5) * 5; return Math.max(sm(-16.0, -18.2, u + n * .5 + .10 * (v + 42)) * sm(8, 2, v + n), sm(-41, -45, v + n) * sm(-3.5, -7, u + n * .5), sm(-18.8, -20, u + n * .3) * sm(36, 40, v)); };
// 地里有多热：1 烫脚，0 是凉的，冬天盖雪
export const heat = (u, v) => { const n = (fbm(u * .26 + 31, 4, v * .26) - .5), w = wetD(u, v), g = Math.hypot((u + 12.5) / 6.2, (v + 27) / 8.2) + n * .7; let h = Math.max(sm(-.55, -.05, w + n * .5), sm(1.15, .8, g)); for (const id in PITS) h = Math.max(h, sm(1.7, 1.25, rho(PITS[id], u, v) + n * .5)); h = Math.max(h, sm(1.4, .2, runD(u, v)[0] + n)); return h; };
const plain = (u, v) => { const n = fbm(u * .15 + 7, 2, v * .15) - .5, F = forestM(u, v), d = ringD(u, v); let h = lerp(-.02, -.42, sm(1.2, 2.9, d)) + n * .28 * sm(1.4, 2.4, d); h += F * (.9 + 1.5 * sm(-15, -21, u) * sm(-6, -30, v)); h -= .35 * sm(8, 20, u) * sm(-30, -40, v); h = lerp(h, .16 + n * .2, sm(17, 22, v) * sm(6, -4, u)); return h; };
export const land = (x, z, u, v) => {
  const d = ringD(u, v); let h = plain(u, v);
  if (d < 1.32) h = d < .30 ? -4.2 : d < .62 ? lerp(-4.2, -1.9, sm(.30, .62, d)) : d < .92 ? lerp(-1.9, -.62, sm(.62, .92, d)) : d < 1.06 ? lerp(-.62, -.16, sm(.92, 1.06, d)) : lerp(-.16, h - .01, sm(1.06, 1.32, d));
  // 一级一级的小沿：热水漫过的地方结的硅华
  if (d > 1.2 && d < 3.2 && wetD(u, v) > -.1) { const t = d * 9 + noise(u * .8, 3, v * .8) * 2; h += .022 * (t - Math.floor(t) < .28 ? 1 : 0); }
  for (const id in PITS) { const q = PITS[id], r = rho(q, u, v); if (r > 1.5) continue; const n = noise(u * .9, 4, v * .9); if (id === 'crater') { const e = r + (n - .5) * .10; h = e > 1.02 ? h + .10 * sm(1.4, 1.05, e) : e > .94 ? lerp(-.55 + .12 * n, h, sm(.965, .99, e)) : e > .86 ? lerp(-1.15, -.55 + .12 * n, sm(.89, .905, e)) : lerp(q.y - q.d, -1.15 - .5, sm(.35, .86, e)); } else h = r > 1 ? lerp(q.y + .05, h, sm(1, 1.35, r)) : q.y + .04 - (q.d + .04) * sm(1.0, id === 'opal' ? .45 : .5, r); }
  // 河岸和河
  { const a = rivD(u, v), n = noise(u * .5, 2, v * .5), west = v < rivV(u); if (a < 6) { const B = lerp(-1.62, h, sm(.1, west ? 5.2 + n : 2.4, a)); h = a > 0 ? B : lerp(-1.95, -2.72 - .25 * n, sm(0, -1.7, a)) + .10 * (noise(u * 1.4, 6, v * 1.4) - .5); } }
  // 热水沟：浅浅一道，到了河边结成一级级的石坡
  { const [e, s, id] = runD(u, v); if (e < 1 && id >= 0) { const q = id < 2 ? lerp(-1.16, -1.62, sm(.15, .95, s)) : lerp(-.36, -1.55, sm(.55, .98, s)); const t = q + (id < 2 ? .10 : .05) * Math.sin(s * 40 + noise(u, 2, v) * 3); if (rivD(u, v) > .1 || t > -1.8) h = Math.min(Math.max(h, id < 2 && s > .6 ? t : -9), lerp(t, h, sm(-.2, .9, e))); } }
  return h + (noise(u * 1.6, 5, v * 1.6) - .5) * .03;
};
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };
// raw: pads(k, [[u, 离中线多远, 平的半径, 过渡到多远, 抬高多少（小于 -5 时是「高度 - 10」的绝对高度）]])
export const pads = (k, list) => { let L; return (h, x, z, u, v) => { L ||= list.map(([a, b, r0 = .75, r1 = 1.5, up = 0]) => [a, C(k) + b, r0, r1, up < -5 ? up + 10 : land(...XZ(a, C(k) + b), a, C(k) + b) + up]); return flat(h, u, v, L); }; };
// 切开一道竖着的剖面：线在 u0，v 从 v0-W 到 v0+W；后面垫到 top，前面挖到 bot
export const cut = (h, u, v, u0, v0, W, top, bot, back = 1.0, front = 1.3) => { const a = sm(W + .4, W, Math.abs(v - v0)); if (!a) return h; if (u <= u0) return lerp(h, top, a * sm(u0 - back - .8, u0 - back, u)); return Math.min(h, lerp(h, bot, a * sm(u0 + front + 1.1, u0 + front, u))); };

/* ---------- 颜色 ---------- */
export const COL = { sinter: [236, 228, 212], sinter2: [206, 196, 180], grey: [178, 172, 164], tan: [216, 186, 146], pink: [222, 176, 148], needle: [150, 110, 72], moss: [92, 122, 66], lawn: [150, 170, 84], lawn2: [206, 192, 108], mud: [132, 112, 92], gravel: [150, 138, 124], bed: [128, 118, 88], snow: [238, 244, 252] };
// 菌席的颜色，照水温排。g 是 0 夏天、1 冬天（叶绿素多，偏绿）
const RAMP = [[28, [128, 88, 62]], [36, [140, 74, 46]], [44, [172, 78, 38]], [52, [214, 98, 32]], [59, [240, 134, 34]], [65, [244, 160, 38]], [69, [244, 188, 56]], [72, [212, 204, 66]], [74.5, [150, 196, 96]], [80, [150, 206, 176]], [88, [196, 220, 226]]];
const RAMPG = [[28, [104, 92, 60]], [36, [104, 92, 48]], [44, [94, 92, 50]], [52, [98, 98, 50]], [59, [96, 110, 54]], [65, [98, 124, 62]], [69, [112, 146, 76]], [72, [132, 170, 92]], [75, [132, 196, 124]], [80, [176, 214, 196]], [88, [196, 220, 226]]];
const ramp = (R, t) => { for (let i = 1; i < R.length; i++) if (t <= R[i][0]) return mix(R[i - 1][1], R[i][1], clamp((t - R[i - 1][0]) / (R[i][0] - R[i - 1][0]))); return R[R.length - 1][1]; };
export const matc = (t, g = 0) => g ? mix(ramp(RAMP, t), ramp(RAMPG, t), g) : ramp(RAMP, t);
// 干的地面
const dryc = (u, v, y) => {
  const n = noise(u * 1.9, 6, v * 1.9), f = fbm(u * .3 + 5, 2, v * .3), F = forestM(u, v), H = heat(u, v); let c = mix(COL.sinter, COL.sinter2, sm(.38, .66, f * .7 + n * .3)); c = mix(c, COL.grey, sm(.60, .74, fbm(u * .5 + 40, 6, v * .5)) * .7);
  c = mix(c, mix(COL.tan, COL.pink, sm(.4, .6, n)), sm(-19.5, -23, v + (f - .5) * 6) * sm(-5.5, -8, u + (n - .5) * 2) * .7);
  const G = sm(.5, .1, H) * Math.max(sm(-33, -38, v + (f - .5) * 8) * sm(-2, 3, u), sm(37, 40, v + (f - .5) * 5) * (rivD(u, v) > -.2 ? 1 : 0), .75 * sm(9, 14, u + (f - .5) * 6) * sm(16, 21, v + (n - .5) * 3)); if (G > .02) c = mix(c, mix(COL.lawn, COL.lawn2, sm(.36, .64, f * .6 + n * .4)), G);
  if (F > .02) c = mix(c, mix(COL.needle, COL.moss, sm(.42, .62, fbm(u * .5 + 9, 3, v * .5))), F); return c;
};
export function ground(x, y, z, ny, u, v) {
  const n = noise(u * 1.9, 6, v * 1.9), d = ringD(u, v); let c;
  if (d < 1.12) c = matc(T(u, v));
  else { const w = wetD(u, v), t = T(u, v); c = dryc(u, v, y); if (w > -.16) { const st = streak(u, v); c = mix(c, t < 0 ? [186, 160, 134] : mix(matc(t + (st - .5) * 13), COL.sinter, sm(.66, .78, st) * sm(60, 42, t) * .45), sm(-.16, .07, w + (n - .5) * .08)); } }
  for (const id in PITS) { const q = PITS[id], r = rho(q, u, v); if (r > 1.5) continue; if (id === 'crater') { if (r < 1.03) c = y < -1.3 ? [196, 216, 214] : ny < .8 ? (Math.floor(y * 7 + n) & 1 ? [206, 196, 180] : [168, 154, 136]) : y < -.95 ? [214, 176, 116] : [226, 216, 198]; else c = mix(c, COL.sinter2, sm(1.35, 1.05, r) * .6); } else if (id === 'turq') c = r < 1.0 ? mix([170, 214, 206], [212, 226, 190], sm(.7, 1, r)) : mix(c, mix([226, 178, 92], [232, 220, 196], n), sm(1.3, 1.02, r)); else c = r < 1 ? [208, 218, 210] : mix(c, [222, 210, 186], sm(1.35, 1.05, r)); }
  { const [e, s, id] = runD(u, v); if (e < .5 && rho(PITS.crater, u, v) > .98 && rivD(u, v) > -1.4) { const t = id < 2 ? lerp(66, 40, s) + e * 5 : lerp(56, 34, s) + e * 6, st = noise(u * 2.6 + 3, 8, v * 2.6); c = mix(c, mix(matc(t + (st - .5) * 14), [238, 222, 184], sm(-.35, -.75, e) * sm(.62, .30, s)), sm(.4, .05, e) * sm(-1.4, -.5, rivD(u, v))); } }
  { const a = rivD(u, v); if (a < .5) c = mix(c, a < -.1 ? mix(COL.bed, n > .55 ? [160, 146, 106] : [96, 104, 66], sm(.35, .65, fbm(u * .6, 3, v * .6))) : COL.gravel, sm(.5, .1, a) * lerp(1, sm(-.3, -1.3, a), sm(.4, .05, runD(u, v)[0]))); } return c;
}
export const grain = (o, x, z) => { o.bx = (noise(x * 8, 3, z * 8) - .5) * .20; o.bz = (noise(x * 8 + 40, 3, z * 8) - .5) * .20; o.su = o.sv = 1.1; };

/* ---------- 一块地 ---------- */
export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inR = (u, v, [a, b, c, d]) => u > a && u < b && v > c && v < d;
export const inSpot = (S, u, v, k = 1.15) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
export const rimOut = (u, v) => u > 19.9 || Math.abs(v) > 48.2; // 最外一圈
export const blocks = (S, u, v, H = .5) => S.some(p => { const d = u - p.u, e = Math.abs(v - p.v); if (p.el < .42) { const D = Math.min(4.2, (H + .12) / Math.tan(p.el)), t = d / D; return d > -.12 && t < 1 && e < (p.rv + .75) * Math.sqrt(1 - .75 * t * t) + (noise(u * 1.4, 3, v * 1.4) - .5) * .5; } return Math.hypot(d / p.ru, e / p.rv) < 1.12 || (e < p.rv + .25 && d > 0 && d < p.ru + H * .95 + .15); });
const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.0;
// o：spots 能凑近看的地方，raw 改地势，tint 改颜色，build 摆东西，keep(u,v) 小于 1 就少长草木，dye2 改水色，trees 树多少倍，steam 0 不要公共的蒸汽，spotSnow 0 凑近看的地方不铺雪
// 所有地块的近景：长树长草时连隔壁的视线也让开
const EVERY = [];
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], R = all(k)[r];
  const spots = (o.spots || []).map(p => ({ ru: .5, rv: .75, h: 1.4, el: .72, ...p, v: c + p.v, stand: p.stand ? [p.stand[0], c + p.stand[1]] : [Math.min(R[1] - .5, p.u + 1.1), c + p.v] }));
  const raw = (x, z, u, v) => { const h = land(x, z, u, v); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; };
  for (const p of spots) if (p.rim === undefined) { p.rim = p.under ? raw(...XZ(p.u, p.v), p.u, p.v) : Math.max(raw(...XZ(p.u, p.v), p.u, p.v), fill(p.u, p.v)); p.rim += p.lift || 0; }
  EVERY.push(...spots);
  return { id, name, k, c, start, spots, lights: [], raw, tint: (x, y, z, ny, lv, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; return mix(a, o.tint(a, x, y, z, ny, u, v, v - c), o.hard ? 1 : sm(.1, 1.8, inner(R, x, z, u, v))); }, grain, dry: 1, fill: o.fill || fill, dye: o.dye || dye, lift: [.8, .3, .2][r], soft: null, smoky: 1, R, build: function* (g, h, w) { if (o.build) yield* o.build(g, h, w, c, R, spots); yield* skin(h, w, R, spots, o); } };
}

/* ---------- 摆东西的帮手 ---------- */
export const plant = (R, S, n, max, ok, f, H = .3) => scatter(R, n, max, (x, z, y, u, v) => { if (blocks(S, u, v, H) || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
export const bx = (q, x, y, z, w, h, d, c, sp = .024, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).box(w, h, d, m(c, c.map(v => v * .90)), sp).out();
export const ob = (q, x, y, z, a, b, c, col, sp = .022, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).ball(a, b, c, m(col, col.map(v => v * .88)), sp).out();
export const stone = (h, u, v, r, c = COL.sinter2, f = .6) => { const [x, z] = XZ(u, v), y = height(x, z); h.in(x, y + r * f * .35, z, rr(0, 3), rr(-.2, .2)).ball(r, r * f, r * rr(.7, 1.1), m(c, c.map(q => q * .86)), .036).out(); };
// 竖着的一面墙：col(x, y) 给颜色，返回空就不画。cap 是墙顶往后盖多深
export function* face(h, u0, v0, W, y0, y1, col, sp = .024, cap = 0, capc = COL.sinter) { const [X, Z] = XZ(u0, v0); h.in(X, 0, Z, YAW); let n = 0; for (let x = -W + sp / 2; x < W; x += sp) { if (++n % 8 === 0) yield; for (let y = y0 + sp / 2; y < y1; y += sp) { const q = col(x, y); if (!q) continue; const k = rr(.96, 1.04); h.push(x, y, .03 + (q[3] || 0), 0, 0, 1, 1, 0, 0, sp * .85, sp * .85, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } for (let z = 0; z > -cap; z -= sp) { const k = rr(.95, 1.05); h.push(x, y1 + .004, z, 0, 1, 0, 1, 0, 0, sp * .85, sp * .85, capc[0] * k, capc[1] * k, capc[2] * k, 0, K.BODY, 0); } } h.out(); }
// 一团热气：从 (x,y,z) 升起来，R 多粗，H 升多高，a 多浓，c 颜色
export const puff = (h, x, y, z, R = .5, H = 1.6, a = .16, c = [232, 236, 238], drift = .3) => h.push(x, y, z, a, 1, rr(.10, .20), drift * rr(.6, 1.3), 0, -drift * rr(.2, .6), R, R * .9, ...c, 0, K.STEAM, H / 3);
export const bubbles = (h, x, y, z, n, R = .05, H = 1.0) => { for (let i = 0; i < n; i++) h.push(x + rr(-R, R), y, z + rr(-R, R), 0, 1, 0, 0, 0, 1, rr(.008, .016), rr(.008, .016), 214, 236, 244, 1, K.STEAM, H * rr(.7, 1) / 3); };
// 贴着水面往低处淌的一道光：方向 (du, dv)，淌 l 米
export const flow = (h, u, v, du, dv, l = .5, w = .02, c = [250, 246, 230]) => { const [x, z] = XZ(u, v), [X, Z] = XZ(u + du, v + dv), q = Math.hypot(X - x, Z - z) || 1; h.push(x, height(x, z) + .035, z, 0, 1, 0, (X - x) / q, 0, (Z - z) / q, .05, w, ...c, 0, K.FLOW, l); };
// 有雪的日子才有的一片雪；winter(w, f) 里头画的东西只在有雪时出现
export const winter = (w, f) => { for (const [a, b] of SNOWS) { w.when(a, b); f(); w.when(); } };
export const summer = (w, f, a = .285, b = .86) => { w.when(a, b); f(); w.when(); };
export const GRASS = [[104, 146, 62], [190, 202, 100]], GOLD = [[178, 150, 84], [236, 206, 128]], SEDGE = [[84, 136, 62], [164, 194, 88]];
export const tuft = (w, x, z, H, n, [c0, c1], lie = .35, W = .014, o = {}) => { const y = (o.y ?? height(x, z)) - .02; for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.6, 1.1), S = Math.max(3, Math.round(l / .06)), b = lie * rr(.4, 1.3), X = x + Math.cos(a) * .05 * (o.r || 1), Z = z + Math.sin(a) * .05 * (o.r || 1), k = rr(.9, 1.08); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(X + Math.cos(a) * b * l * f * f, y + l * f * (1 - .25 * b * f), Z + Math.sin(a) * b * l * f * f, 0, 1, 0, Math.cos(a) * b * f, 1, Math.sin(a) * b * f, l / S * .6, W * (1.2 - .5 * f), lerp(c0[0], c1[0], f) * k, lerp(c0[1], c1[1], f) * k, lerp(c0[2], c1[2], f) * k, 1, K.LEAF, .25 * f); } } };
// 随季节换色的一丛草：夏天绿，秋天黄，冬天枯着
export const grass = (w, x, z, H, n) => { w.when(.30, .68); tuft(w, x, z, H, n, GRASS); w.when(); for (const [a, b] of [[.68, 0], [0, .30]]) { w.when(a, b); tuft(w, x, z, H * .85, Math.ceil(n * .8), GOLD, .5); w.when(); } };
const clump = (w, x, y, z, rx, ry, n0, c, o = {}) => { const n = Math.round(n0 * 1.7); for (let i = 0; i < n; i++) { const b = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - b * b), a = i * 2.4 + x, r = rr(.72, 1.05), k = (.80 + .26 * b) * rr(.88, 1.10), e = o.s || .055; if (b < (o.low ?? -.7)) continue; w.push(x + Math.cos(a) * q * rx * r, y + b * ry * r, z + Math.sin(a) * q * rx * r, Math.cos(a) * q, b + .3, Math.sin(a) * q, -Math.sin(a), 0, Math.cos(a), e, e * .92, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .05); } };
const bar = (u, v, H) => blocks(EVERY, u, v, Math.min(2.6, H)) || (H > 1.5 && EVERY.some(p => p.el < .42 && u > p.u - .1 && u < p.u + 6.5 && Math.abs(v - p.v) < p.rv + 1.0));
// 扭叶松：细高的杆，枝叶一簇簇，下半截常是光的。冬天压着雪
export function pine(h, w, u, v, H, o = {}) {
  if (bar(u, v, H)) return; const [x, z] = XZ(u, v), y = (o.y ?? height(x, z)) - .1, bk = m([158, 118, 92], [118, 88, 72], { grain: .2, f: 4 }), l = [rr(-.04, .04) * H, rr(-.04, .04) * H], at = f => [x + l[0] * f, y + H * f, z + l[1] * f]; limb(h, [at(0), at(.5), at(.97)], .045 + H * .011, .025, bk, .05); if (!o.free) SOLID.push({ x, z, r: .12 });
  const N = Math.round(H * 2.7), y0 = o.low ?? .22; for (let i = 0; i < N; i++) { const f = lerp(y0, 1, i / (N - 1)), p = at(f), q = H * .15 * (1.12 - f) + .10, a = i * 2.4 + u, k = 3; for (let j = 0; j < k; j++) { const A = a + j * 2.09, X = p[0] + Math.cos(A) * q * .62, Z = p[2] + Math.sin(A) * q * .62, s = q * .56, c = (o.c || [62, 108, 60]).map(t => t * (.84 + .28 * f)); clump(w, X, p[1], Z, s, s * .62, Math.round(s * s * 330) + 7, c); if (o.snow !== 0) winter(w, () => clump(w, X, p[1] + s * .42, Z, s * .85, s * .40, Math.round(s * s * 170) + 4, COL.snow, { low: .1 })); } }
}
// 淹死的松树：灰白的光杆，脚上一截结了白硅，像穿着白袜子
export const DEAD = m([190, 178, 164], [146, 134, 122], { grain: .16, f: 3 });
export function sock(h, u, v, H, r = .075, o = {}) { if (!o.force && bar(u, v, H)) return; const [x, z] = XZ(u, v), y = height(x, z) - .1, l = o.lean || [rr(-.06, .06), rr(-.06, .06)], at = f => [x + l[0] * H * f, y + H * f, z + l[1] * H * f], s = (o.sock ?? rr(.45, .8)) / H; limb(h, [at(0), at(s * .5), at(s)], r * 1.25, r * 1.15, m([248, 244, 234], [226, 220, 206]), .036); limb(h, [at(s * .96), at(.5), at(1)], r, r * .4, DEAD, .036); for (let i = 0; i < (o.n ?? 9); i++) { const f = lerp(s + .12, .96, i / 9), p = at(f), a = i * 2.4 + u, L = H * .13 * (1.25 - f) * rr(.5, 1.3); limb(h, [p, [p[0] + Math.cos(a) * L, p[1] + L * .08, p[2] + Math.sin(a) * L]], r * .32, r * .16, DEAD, .03); } SOLID.push({ x, z, r: .1 }); }
export const fallen = (h, a, b, r = .07, o = {}) => { const p = q => { const [x, z] = XZ(q[0], q[1]); return [x, (q[2] ?? 0) + height(x, z) + r * .8, z]; }, A = p(a), B = p(b); limb(h, [A, A.map((e, i) => (e + B[i]) / 2), B], r, r * .5, o.m || DEAD, .036); for (let i = 0; i < 7; i++) { const f = lerp(.35, .97, i / 7), q = A.map((e, k) => lerp(e, B[k], f)), s = i * 2.4, L = .45 * (1.2 - f) * rr(.6, 1.2); limb(h, [q, [q[0] + Math.cos(s) * L, q[1] + L * (.35 + .4 * Math.sin(s * 1.7)), q[2] + Math.sin(s) * L]], r * .3, r * .14, o.m || DEAD, .03); } };

/* ---------- 地皮：树、草、雪、换色的席子、蒸汽 ---------- */
function* skin(h, w, R, S, o) {
  let q = 0; const keep = o.keep || (() => 1), P = [];
  // 活的松树，靠近热地的死了
  if (R[0] < 5) for (let i = 0; i < 2600 && P.length < 44 * (o.trees ?? 1); i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .35, R[1] - .3), v = rr(R[2] + .3, R[3] - .3), F = forestM(u, v); if (F < .5 || heat(u, v) > .35 || rivD(u, v) < 1 || rnd() > keep(u, v) || P.some(([a, b]) => Math.hypot(a - u, b - v) < 1.0)) continue; const H = rr(2.5, 4.3); if (bar(u, v, 2.4)) continue; P.push([u, v]); pine(h, w, u, v, H); }
  // 草
  for (let i = 0, t = 0; i < 4200 && t < 150; i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .1, R[1] - .1), v = rr(R[2] + .1, R[3] - .1); if (rnd() > keep(u, v) || fill(u, v) > -8 || heat(u, v) > .3 || bar(u, v, .4)) continue; const g = Math.max(sm(-33, -38, v) * sm(-2, 3, u), sm(37, 40, v), .8 * sm(10, 14, u) * sm(16, 21, v), .25 * forestM(u, v)); if (rnd() > g || noise(u * .5 + 3, 9, v * .5) < .40) continue; const [x, z] = XZ(u, v); grass(w, x, z, rr(.26, .48), 7); t++; }
  // 雪：一格一格盖在凉的地上，热地和水上没有
  const B = .15; for (let u = R[0] + B / 2; u < R[1]; u += B) { if (++q % 2 === 0) yield; for (let v = R[2] + B / 2; v < R[3]; v += B) { if ((o.fill || fill)(u, v) > -8) continue; const H = heat(u, v), n = noise(u * .5 + 4, 2, v * .5) * .6 + .4 * noise(u * 1.9, 7, v * 1.9); if (H > .42 + (n - .5) * .5) continue; const near = inSpot(S, u, v, 1.15); if (near && o.spotSnow === 0) continue; const [x, z] = XZ(u, v), y = height(x, z); if (Math.abs(height(...XZ(u, v + .2)) - y) > .2 || Math.abs(height(...XZ(u + .2, v)) - y) > .2) continue; for (const [a, b] of [[.85 + .04 * n, 0], [0, .20 + .10 * (1 - H) * n + .03]]) { w.when(a, b); w.push(x, y + (near ? .014 : .055), z, 0, 1, 0, .707, 0, .707, .108, .108, ...COL.snow, 1, K.LEAF, 0); w.when(); } } }
  // 席子一年里换颜色：冷的时候盖一层偏绿的
  if (o.season !== 0) for (let u = R[0] + B / 2; u < R[1]; u += B) { if (++q % 2 === 0) yield; for (let v = R[2] + B / 2; v < R[3]; v += B) { if (fill(u, v) > -8) continue; const wd = ringD(u, v) > 5 ? -1 : wetD(u, v), [e, sr, id] = runD(u, v), run = o.runs !== 0 && e < .2 && rho(PITS.crater, u, v) > 1; if (wd < .04 && !run) continue; const [x, z] = XZ(u, v), y = height(x, z), st = streak(u, v); if (y - land(x, z, u, v) > .30) continue; const c = run ? mix(matc((id < 2 ? lerp(66, 40, sr) + e * 5 : lerp(56, 34, sr) + e * 6) + (noise(u * 2.6 + 3, 8, v * 2.6) - .5) * 14, .92), [238, 222, 184], sm(-.35, -.75, e) * sm(.62, .30, sr)) : matc(T(u, v) + (st - .5) * 13, .92); for (const [a, b] of [[.76 + .08 * st, 0], [0, .24 + .08 * st]]) { w.when(a, b); w.push(x, y + (inSpot(S, u, v, 1.1) ? .012 : .03), z, 0, 1, 0, .707, 0, .707, .108, .108, ...c, 1, K.LEAF, 0); w.when(); } } }
  // 薄薄一层热水往外淌
  for (let i = 0, t = 0; i < 1500 && t < 90; i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .2, R[1] - .2), v = rr(R[2] + .2, R[3] - .2), d = ringD(u, v); if (d > 1.24 && d < 3 && wetD(u, v) > .2 && !inSpot(S, u, v, .9)) { const a = (u - POOL.u) / POOL.ru ** 2, b = (v - POOL.v) / POOL.rv ** 2, l = Math.hypot(a, b); flow(h, u, v, a / l, b / l, rr(.4, .8), .016, matc(T(u, v)).map(q => Math.min(255, q * .5 + 128))); t++; } else { const e = runD(u, v); if (e[0] < -.15 && rivD(u, v) > .2) { const P = RUNS[e[2]], j = Math.min(P.length - 2, e[1] * (P.length - 1) | 0), a = P[j + 1][0] - P[j][0], b = P[j + 1][1] - P[j][1], l = Math.hypot(a, b); flow(h, u, v, a / l, b / l, rr(.4, .9), .018); t++; } } }
  // 蒸汽：池子上最多，沟和坑上也有
  if (o.steam !== 0) for (let i = 0, t = 0; i < 900 && t < 20; i++) { const u = rr(R[0] + .4, R[1] - .4), v = rr(R[2] + .4, R[3] - .4), y = fill(u, v), d = ringD(u, v), hot = d < 1.15 ? 1 : rho(PITS.crater, u, v) < .95 ? 1 : rho(PITS.turq, u, v) < .9 ? .35 : 0; if (!hot || rnd() > hot || inSpot(S, u, v, 1.6)) continue; const [x, z] = XZ(u, v); puff(h, x, y + .05, z, rr(.9, 1.7), rr(1.6, 2.8), rr(.02, .06), d < 1.15 ? mix([150, 192, 238], [226, 232, 214], sm(.4, 1.1, d)) : [230, 240, 242]); t++; }
}
