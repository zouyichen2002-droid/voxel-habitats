// 倒立水母湾共用的东西：小岛到水下的高低和颜色、静水湾、运河、淡水石坑、红树、海龟草、满地的倒立水母。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb, bush } from '../engine/land.js';
import { root, hang, lumpy, pipes, sprout, SP } from '../mangrove/base.js';
export { root, hang, lumpy, pipes, sprout, SP };
export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });
const g2 = (u, v, a, b, ru, rv) => Math.exp(-(((u - a) / ru) ** 2 + ((v - b) / rv) ** 2));

/* ---------- 地势。滑杆 0 到 1 的海面是 -.30 到 .26 ---------- */
// 七列（从背风的里湾到大西洋那边）、九道横线（从岛上到水下）
const UU = [-21, -15.5, -10.5, -6.5, 0, 6.5, 10.5, 15.5, 21], HH = [
  [1.55, 1.45, 1.05, .22, -.72, -.98, -1.15, -1.28, -1.35], [1.25, 1.15, .82, .16, -.86, -1.05, -1.18, -1.30, -1.40], [.72, .62, .48, .14, -.84, -1.02, -1.15, -1.32, -1.45], [.44, .38, .28, .06, -.98, -1.06, -1.20, -1.45, -1.60],
  [1.25, 1.15, .95, .20, -1.00, -1.02, -.86, -.72, -.84], [1.35, 1.28, 1.18, -.30, -1.05, -1.15, -1.45, -1.68, -1.80], [1.60, 1.25, .75, .05, -.80, -1.35, -1.85, -2.25, -2.45]];
const col = (k, u) => { const H = HH[k]; if (u <= UU[0]) return H[0]; for (let i = 1; i < 9; i++) if (u < UU[i]) return lerp(H[i - 1], H[i], sm(0, 1, (u - UU[i - 1]) / (UU[i] - UU[i - 1]))); return H[8]; };
export const flatland = (u, v) => { const t = clamp((v + 42) / 14, 0, 5.9999), k = t | 0; return lerp(col(k, u), col(k + 1, u), sm(.12, .88, t - k)); };
// 运河：从岛里直直挖出来，两边是切开的石灰岩，通到静水湾
export const CANAL = { v: 14, w: 2.7, u1: -5.2, y: -1.75 }; export const canalD = (u, v) => Math.max(Math.abs(v - CANAL.v) - CANAL.w, (u - CANAL.u1) * .9);
// 淡水石坑：[u, v, 半长, 半宽, 水面, 深]。前三个是淡水的，第四个是咸草地里的咸水洼
export const PONDS = [[-14.2, -30.4, 1.9, 1.5, .62, .75], [-16.6, -25.2, 1.2, 1.5, .60, .55], [-10.6, -25.6, 1.0, 1.2, .50, .45], [-13.4, -12.0, 2.1, 1.7, .44, .16]].map(([u, v, ru, rv, y, d]) => ({ u, v, ru, rv, y, d }));
export const rho = (q, u, v) => { const a = (u - q.u) / q.ru, b = (v - q.v) / q.rv, r = Math.hypot(a, b); if (r > 2) return r; const A = Math.atan2(b, a); return r / (1 + .12 * Math.sin(A * 2 + q.v) + .09 * Math.sin(A * 3 + q.u * 2)); };
// 黑红树林里流出来的小潮沟，一路通到静水湾
const ARM = [[-17, -3.4, .35, .10], [-13, -1.6, .45, -.10], [-9, -.4, .6, -.38], [-5, .6, .95, -.70], [-1, .4, 1.4, -.96]];
export const dArm = (u, v) => { let d = 99, b = 0; for (let i = 1; i < ARM.length; i++) { const [a, c, w, y] = ARM[i - 1], [e, f, W, Y] = ARM[i], t = clamp(((u - a) * (e - a) + (v - c) * (f - c)) / ((e - a) ** 2 + (f - c) ** 2)), q = Math.hypot(u - lerp(a, e, t), v - lerp(c, f, t) + .5 * Math.sin(u * .9)) - lerp(w, W, t); if (q < d) { d = q; b = lerp(y, Y, t); } } return [d, b]; };
// 石灰岩岸：u = ROCK 那条线上直直落进水里
export const ROCK = -8.6; export const rockA = v => sm(21.4, 23.2, v) * sm(35.4, 33.4, v); export const rockE = (u, v) => u - ROCK + (noise(v * .55, 4, 0) - .5) * 2.0;
// 水上长着红树的小岛：[u, v, 半径]
export const ISLETS = [[11.4, -21.2, 2.3], [.4, 41.6, 3.6], [-3.0, -46.2, 3.6], [-3.0, -21.4, 2.9]]; const isl = (u, v) => { let a = 0; for (const [x, y, r] of ISLETS) a = Math.max(a, sm(1.35, .55, Math.hypot(u - x, v - y) / r + (noise(u * .6, 7, v * .6) - .5) * .4)); return a; };
// 沙多还是泥多：0 细灰泥，1 沙
export const sandy = (u, v) => { const n = (fbm(u * .16 + 4, 5, v * .16) - .5) * 10; return clamp(Math.max(sm(31, 40, v + n), .55 * sm(8, 26, v + n) * sm(3, 9, u))); };
// 海龟草长在哪儿，多密
export const meadow = (u, v) => { const n = (fbm(u * .22 + 11, 3, v * .22) - .5) * 2.2, f = sm(6.2, 9.4, u + n) * sm(-22, -17.5, v + n * 2) * sm(7.5, 3.0, v + n * 2), g = .55 * sm(.56, .68, fbm(u * .2 + 40, 6, v * .2)) * sm(5, 9, u) * sm(38, 30, v); return clamp(Math.max(f * sm(.26, .40, fbm(u * .34 + 3, 9, v * .34)), g)); };
// 水母多不多：静水湾和运河最多，越往大西洋那边越少
export const crowd = (u, v) => { const n = (fbm(u * .3 + 17, 5, v * .3) - .5) * 1.1, a = sm(-6.2, -3.6, u) * sm(13, 5.5, u) * sm(-33, -18, v) * sm(25, 11, v), b = .75 * sm(9, 11, u) * sm(-49, -44, v) * sm(-23, -26, v), c = canalD(u, v) < -.5 ? 1 : 0, d = .30 * sm(-5, -2, u) * sm(-45, -38, v) * sm(-20, -26, v); return clamp((Math.max(a, b, d) + n * .7) * (1 - meadow(u, v) * .9) * (1 - isl(u, v)) + c); };
export const land = (x, z, u, v) => {
  let h = flatland(u, v) + (fbm(u * .32 + 7, 3, v * .32) - .5) * .20; const q = rockA(v);
  if (q) { const e = rockE(u, v); h = lerp(h, e < 0 ? 1.18 + .05 * e * -.2 - .20 * sm(.56, .72, noise(u * 1.3, 5, v * 1.3)) : lerp(1.05, -.78, sm(0, .5, e)) - .30 * sm(.5, 4, e), q * sm(5.5, 2.4, e) * sm(-7.5, -4.5, e)); }
  { const a = isl(u, v); if (a) h = Math.max(h, lerp(h, .06 + (noise(u, 3, v) - .5) * .16, a)); }
  { const [d, b] = dArm(u, v); if (d < 1.1) h = Math.min(h, lerp(b, h, sm(-.2, 1.1, d))); }
  for (const p of PONDS) { if (Math.abs(u - p.u) > p.ru * 2 || Math.abs(v - p.v) > p.rv * 2) continue; const d = rho(p, u, v), salt = p.d < .3; if (d < 1.4) h = d > 1 ? lerp(p.y + (salt ? .03 : .12), h, sm(1, 1.4, d)) : p.y - p.d * (salt ? 1 - d * d : sm(1, .72, d)) + .02; }
  { const d = canalD(u, v); if (d < .3) h = d < 0 ? CANAL.y + (noise(u * .8, 2, v * .8) - .5) * .14 : lerp(CANAL.y, Math.max(h, u < -6.5 ? .82 : h), sm(0, .22, d)); else if (d < 2 && u < -7) h = Math.max(h, lerp(.92, h, sm(.8, 2, d))); }
  if (h < -.4) { const sd = sandy(u, v); if (sd > .5) h += .04 * sd * Math.sin(u * 4.4 + 2.2 * noise(u * .5, 2, v * .5) + .5 * Math.sin(v * .8)); h += .05 * sm(.62, .74, noise(u * .9 + 4, 2, v * .9)) * (1 - sd); }
  return h + (noise(u * 1.6, 5, v * 1.6) - .5) * .03;
};
const pond = (u, v) => { for (const q of PONDS) if (Math.abs(u - q.u) < q.ru * 1.3 && Math.abs(v - q.v) < q.rv * 1.3 && rho(q, u, v) < 1.03) return q.y; return -9; };
export const inPond = (u, v) => pond(u, v) > -9;
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };
// raw: pads(k, [[u, 离中线多远, 平的半径, 过渡到多远, 抬高多少（小于 -5 时是「高度 - 10」的绝对高度）]])
export const pads = (k, list) => { let L; return (h, x, z, u, v) => { L ||= list.map(([a, b, r0 = .75, r1 = 1.5, up = 0]) => [a, C(k) + b, r0, r1, up < -5 ? up + 10 : land(...XZ(a, C(k) + b), a, C(k) + b) + up]); return flat(h, u, v, L); }; };
// 切开一道竖着的剖面：线在 u0，v 从 v0-W 到 v0+W；后面垫到 top，前面挖到 bot
export const cut = (h, u, v, u0, v0, W, top, bot, back = 1.0, front = 1.3) => { const a = sm(W + .4, W, Math.abs(v - v0)); if (!a) return h; if (u <= u0) return lerp(h, top, a * sm(u0 - back - .8, u0 - back, u)); return Math.min(h, lerp(h, bot, a * sm(u0 + front + 1.1, u0 + front, u))); };

/* ---------- 颜色 ---------- */
export const COL = { marl: [208, 192, 154], marl2: [180, 162, 122], mud: [150, 132, 108], peat: [116, 88, 66], sand: [240, 226, 188], sand2: [220, 200, 156], rock: [212, 204, 184], rock2: [172, 164, 148], dark: [92, 84, 78], black: [60, 54, 56], litter: [168, 124, 80], lawn: [126, 164, 78], lawn2: [176, 194, 98], grass: [96, 146, 78], grass2: [138, 176, 92], shell: [240, 234, 218], floor: [146, 112, 78] };
export function ground(x, y, z, ny, u, v) {
  const n = noise(u * 1.9, 6, v * 1.9), f = fbm(u * .36 + 5, 2, v * .36), sd = sandy(u, v), wet = sm(.12, -.25, y);
  let c = mix(COL.marl, COL.marl2, sm(.36, .64, f * .7 + n * .3)); c = mix(c, COL.litter, wet * sm(.56, .70, fbm(u * .3 + 60, 1, v * .3)) * .42 * sm(4, -4, u) * (1 - sd));
  if (sd > .03) c = mix(c, mix(COL.sand, COL.sand2, sm(.38, .66, f * .6 + n * .4)), sm(.05, .8, sd));
  { const g = meadow(u, v); if (g > .05 && y < 0) c = mix(c, mix(COL.grass, COL.grass2, sm(.35, .65, n)), sm(.15, .6, g) * .62); }
  const mg = sm(-.45, .0, y) * sm(.75, .4, y); if (mg && sd < .9) c = mix(c, mix(COL.mud, COL.peat, sm(.35, .65, f)), mg * .85 * (1 - sd)); // 红树脚下的泥炭
  const up = sm(.52, .78, y + (f - .5) * .3); if (up) c = mix(c, v > 36.5 + (n - .5) * 3 ? mix(COL.sand, COL.sand2, n) : v > 20 + (n - .5) * 2 ? mix(mix(COL.rock, COL.rock2, sm(.35, .65, n)), COL.lawn, sm(-13, -16, u) * .7) : v < -34.5 + (n - .5) * 3 ? mix(COL.floor, COL.lawn, sm(.42, .62, f) * .8) : mix(mix(COL.lawn, COL.lawn2, sm(.35, .65, n * .5 + f * .5)), COL.rock, sm(.54, .64, fbm(u * .5 + 30, 3, v * .5))), up);
  { const k = rockA(v), e = rockE(u, v); if (k > .4 && e > -.5 && e < 1.2) { const w = y + (n - .5) * .12; c = mix(c, w > .86 ? COL.rock : w > .55 ? [128, 122, 114] : w > .24 ? [94, 88, 80] : w > -.05 ? [186, 162, 84] : w > -.4 ? [134, 124, 74] : [170, 160, 128], .94); } }
  { const d = canalD(u, v); if (d > -.35 && d < .5 && y > CANAL.y + .15 && y < .9 && u < CANAL.u1 + .3) c = y < .2 ? (n > .5 ? [142, 138, 98] : [164, 158, 124]) : Math.abs(y * 3.2 - Math.round(y * 3.2)) < .14 ? [182, 172, 150] : [222, 214, 192]; else if (d <= -.3) c = mix([190, 178, 144], [146, 136, 100], sm(.35, .65, f)); }
  { const q = PONDS.find(q => rho(q, u, v) < 1.12); if (q) c = q.d < .3 ? mix([176, 158, 124], [146, 120, 92], n) : rho(q, u, v) < 1 ? mix([176, 164, 118], [120, 116, 80], sm(.35, .65, n)) : COL.rock; } return c;
}
export const grain = (o, x, z) => { o.bx = (noise(x * 8, 3, z * 8) - .5) * .24; o.bz = (noise(x * 8 + 40, 3, z * 8) - .5) * .24; o.su = o.sv = 1.1; };

export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inSpot = (S, u, v, k = 1.15) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
// 高 H 的东西长在这儿，会不会挡住能凑近看的地方。平着看的切面，前头一大片都要空出来
export const rimOut = (u, v) => u > 19.9 || u > -6 && Math.abs(v) > 48.2; // 最外一圈水面盖不到，不摆水里的东西
export const blocks = (S, u, v, H = .5) => rimOut(u, v) || S.some(p => { const d = u - p.u, e = Math.abs(v - p.v); if (p.el < .42) { const D = Math.min(4.2, (H + .12) / Math.tan(p.el)), t = d / D; return d > -.12 && t < 1 && e < (p.rv + .75) * Math.sqrt(1 - .75 * t * t) + (noise(u * 1.4, 3, v * 1.4) - .5) * .5; } return  Math.hypot(d / p.ru, e / p.rv) < 1.12 || (e < p.rv + .25 && d > 0 && d < p.ru + H * .95 + .15); });
const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.0;
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], R = all(k)[r];
  const spots = (o.spots || []).map(p => ({ ru: .5, rv: .75, h: 1.4, el: .72, ...p, v: c + p.v, stand: p.stand ? [p.stand[0], c + p.stand[1]] : [Math.min(R[1] - .5, p.u + 1.1), c + p.v] }));
  const raw = (x, z, u, v) => { const h = land(x, z, u, v); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; };
  for (const p of spots) if (p.rim === undefined) { p.rim = Math.max(raw(...XZ(p.u, p.v), p.u, p.v), pond(p.u, p.v)); p.rim += p.lift || 0; }
  return { id, name, k, c, start, spots, lights: [], raw, tint: (x, y, z, ny, lv, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; return mix(a, o.tint(a, x, y, z, ny, u, v, v - c), o.hard ? 1 : sm(.1, 1.8, inner(R, x, z, u, v))); }, grain, fill: pond, lift: [.8, .4, .3][r], soft: null, smoky: 1, R, build: function* (g, h, w) { if (o.build) yield* o.build(g, h, w, c, R, spots); yield* flora(h, w, R, spots, o.keep || (() => 1), o.jelly ?? 1); } };
}

/* ---------- 草和树 ---------- */
export const inR = (u, v, [a, b, c, d]) => u > a && u < b && v > c && v < d;
// 一丛草：n 根杆，每根杆两边各弯出去几片叶子
export const TALL = [[72, 130, 64], [160, 196, 100]], SHORT = [[134, 152, 66], [216, 212, 112]], MIDG = [[100, 142, 68], [184, 202, 106]], RUSH = [[84, 84, 66], [166, 150, 112]], RUSHG = [[76, 104, 66], [140, 150, 98]];
export const spart = (w, x, z, H, n, [c0, c1], lie = .16, W = .018) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.68, 1.1), S = Math.max(3, Math.round(l / .09)), b = lie * rr(.4, 1.4), dx = Math.cos(a) * b, dz = Math.sin(a) * b, X = x + rr(-.07, .07), Z = z + rr(-.07, .07), t = rr(.90, 1.08);
  for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(X + dx * l * f * f, y + l * f, Z + dz * l * f * f, 0, 1, 0, dx * f, 1, dz * f, l / S * .6, W * (1.2 - .5 * f), lerp(c0[0], c1[0], f) * t, lerp(c0[1], c1[1], f) * t, lerp(c0[2], c1[2], f) * t, 1, K.LEAF, .25 * f); if (H > .28 && j > 0 && j < S - 1) { const e = a + (j % 2 ? 0 : 3.14) + j * .5, L = l * .30 * (1.1 - f), ex = Math.cos(e), ez = Math.sin(e); for (const q of [.35, .8]) w.push(X + dx * l * f * f + ex * L * q, y + l * f + L * (.75 * q - .35 * q * q), Z + dz * l * f * f + ez * L * q, 0, .8, .2, ex, .55 - .5 * q, ez, L * .32, W * .9, lerp(c0[0], c1[0], f + .15) * t, lerp(c0[1], c1[1], f + .15) * t, lerp(c0[2], c1[2], f + .15) * t, 1, K.LEAF, .3 * f); } } } };
export const glass = (w, x, z, H = .2, red = .3, n = 4) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.7, 1.1), X = x + rr(-.05, .05), Z = z + rr(-.05, .05), r = rnd() < red, S = Math.max(3, Math.round(l / .036)); for (let j = 0; j < S; j++) { const f = (j + .5) / S, k = (j % 2 ? .92 : 1.08), c = r ? [lerp(150, 220, f), lerp(120, 78, f), 84] : [lerp(98, 150, f), lerp(150, 196, f), 84]; w.push(X + Math.cos(a) * .10 * l * f, y + l * f, Z + Math.sin(a) * .10 * l * f, .2, .6, .7, 0, 1, 0, .021, .017, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .03); if (j > 0 && j < S - 1 && j % 2) for (const e of [-1, 1]) for (const q of [1, 2]) w.push(X + Math.cos(a + 1.57 * e) * .022 * q, y + l * f + .018 * q, Z + Math.sin(a + 1.57 * e) * .022 * q, .2, .6, .7, 0, 1, 0, .017, .015, c[0], c[1], c[2], 1, K.LEAF, .03); } } };
const leafc = (a, b, t) => (n, q) => mix(mix(a, b, sm(-.4, .8, n)), t, sm(.62, .82, q) * .65);
export const GREEN = { red: leafc([44, 112, 52], [104, 172, 66], [190, 206, 84]), blk: leafc([88, 128, 86], [156, 186, 122], [204, 214, 160]), but: leafc([116, 140, 108], [180, 200, 158], [214, 224, 190]), ham: leafc([50, 108, 52], [104, 166, 70], [186, 200, 92]), gum: leafc([70, 128, 54], [134, 184, 72], [206, 214, 104]), hib: leafc([66, 124, 62], [120, 176, 84], [226, 210, 104]) };
const crown = (w, x, y, z, R, H, g, s = .05, d = 1) => bush(w, x, y, z, R, H, R, Math.round(R * R * 760 * d), s, GREEN[g], .12, -.6);
export const breath = (h, x, z, H = rr(.09, .17)) => { const y = height(x, z); for (let i = 0, n = Math.ceil(H / .024); i < n; i++) h.push(x, y + H * (i + .5) / n, z, .3, .5, .8, 0, 1, 0, .016, .015, ...(i > n - 2 ? [186, 168, 140] : [140, 122, 102]), 0, K.BODY, 0); };
export function tree(h, w, u, v, H = 3.4, R = 1.5, g = 'ham', o = {}) {
  const [x, z] = XZ(u, v), y = height(x, z) - .08, bk = m(o.bark || [150, 128, 108], (o.bark || [150, 128, 108]).map(c => c * .78), { grain: .18, f: 4 }), t = [x + rr(-.15, .15), y + H * .42, z + rr(-.15, .15)], N = o.n || 6; limb(h, [[x, y, z], [x + .04, y + H * .22, z], t], .16 * R / 1.5, .12 * R / 1.5, bk, .045); for (let i = 0; i < N; i++) { const a = i / N * 6.283 + rr(-.25, .25), l = R * rr(.5, .8), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l, Y = y + H * rr(.60, .82); limb(h, [t, [lerp(x, X, .5), lerp(t[1], Y, .5), lerp(z, Z, .5)], [X, Y, Z]], .075, .03, bk, .04); const s = R * rr(.42, .52); crown(w, X, Y + .1, Z, s, s * .62, g, .065); if (o.fl) for (let j = 0; j < 5; j++) ob(w, X + rr(-.7, .7) * s, Y + .1 + s * rr(.3, .6), Z + rr(-.7, .7) * s, .055, .045, .055, o.fl, .04); } crown(w, x, y + H * .88, z, R * .62, R * .42, g, .068); SOLID.push({ x, z, r: .3 }); return y + H;
}
export const purs = (w, x, z, H = .12, red = .5, n = 4) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), X = x + rr(-.12, .12), Z = z + rr(-.12, .12); for (let j = 0; j < 5; j++) { const f = j / 4, px = X + Math.cos(a) * .16 * f, pz = Z + Math.sin(a) * .16 * f; w.push(px, y + .02 + H * .5 * f, pz, 0, 1, 0, Math.cos(a), .2, Math.sin(a), .024, .013, 196, 96, 78, 1, K.LEAF, .02); for (const e of [-1, 1]) w.push(px + Math.cos(a + e * 1.3) * .035, y + .045 + H * .5 * f, pz + Math.sin(a + e * 1.3) * .035, 0, .9, .3, Math.cos(a + e * 1.3), .5, Math.sin(a + e * 1.3), .030, .017, ...(rnd() < red * .3 ? [206, 128, 84] : [132, 178, 84]), 1, K.LEAF, .03); } if (rnd() < .3) ob(w, X + Math.cos(a) * .16, y + H * .75, Z + Math.sin(a) * .16, .022, .016, .022, [232, 132, 190], .022); } };
export const vine = (h, w, x, z, fl = .16) => { let a = rr(0, 6.28), X = x, Z = z; for (let j = 0; j < 9; j++) { a += rr(-.3, .3); X += Math.cos(a) * .07; Z += Math.sin(a) * .07; const y = height(X, Z); w.push(X, y + .025, Z, 0, 1, 0, Math.cos(a), 0, Math.sin(a), .045, .014, 158, 96, 74, 1, K.LEAF, 0); if (j % 2) { const e = a + (j % 4 === 1 ? 1.2 : -1.2), px = X + Math.cos(e) * .06, pz = Z + Math.sin(e) * .06, k = rr(.88, 1.1); for (const s of [-1, 1]) w.push(px + Math.cos(e + 1.57) * .026 * s, y + .075, pz + Math.sin(e + 1.57) * .026 * s, Math.cos(e + 1.57) * -.3 * s, .9, Math.sin(e + 1.57) * -.3 * s, Math.cos(e), .1, Math.sin(e), .046, .030, 104 * k, 170 * k, 78 * k, 1, K.LEAF, .02); } } if (rnd() < fl) { const y = height(X, Z); ob(w, X, y + .12, Z, .058, .030, .058, [226, 110, 190], .030); ob(w, X, y + .14, Z, .022, .02, .022, [164, 60, 140], .02); } };
export const oyster = (h, x, y, z, s = .1, n = 7) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + rr(-.3, .3), l = s * rr(.7, 1.2), t = rr(.15, .5), X = x + Math.cos(a) * s * .35, Z = z + Math.sin(a) * s * .35, k = rr(.88, 1.08), c = [[204, 198, 184], [160, 152, 142], [228, 222, 206], [132, 126, 122]][(i + (rnd() * 2 | 0)) % 4]; h.in(X, y + l * .45, Z, a, t, 0).ball(l * .34, l * .62, l * .16, m(c.map(v => v * k), c.map(v => v * k * .8)), .034).out(); } };
/* ---------- 倒立水母 ---------- */
// 伞、辐射纹、口腕、腕上的小叶片。一处的水母颜色大多差不多，换个地方就换个色
export const JEL = [
  { bell: [190, 154, 74], ray: [255, 244, 200], arm: [222, 192, 104], fr: [124, 128, 40], pad: [255, 252, 238] }, // 黄褐，白叶片
  { bell: [150, 168, 172], ray: [236, 244, 240], arm: [186, 204, 196], fr: [98, 132, 116], pad: [64, 122, 214] }, // 蓝
  { bell: [190, 158, 170], ray: [250, 236, 238], arm: [226, 194, 196], fr: [152, 116, 128], pad: [176, 92, 190] }, // 粉紫
  { bell: [138, 166, 104], ray: [232, 242, 206], arm: [176, 202, 128], fr: [78, 132, 62], pad: [226, 244, 200] }, // 绿
  { bell: [186, 116, 62], ray: [255, 226, 176], arm: [222, 158, 96], fr: [128, 70, 34], pad: [250, 196, 120] } // 棕
];
export const tone = (u, v) => { if (rnd() < .17) return rnd() * 5 | 0; const n = noise(u * .13 + 3, 8, v * .13) + rr(-.02, .02); return n < .42 ? 4 : n < .52 ? 0 : n < .58 ? 1 : n < .64 ? 3 : 2; };
// q 是一朵云，画在原点：伞贴着 y=0，腕朝上。k 收缩多少（0 张开，1 缩紧）。sp 粒子间隔
// 一格一格摆，不重叠
export function bell(q, R, v = 0, sp = Math.min(.03, R * .16), k = 0) {
  const c = JEL[v], n = Math.ceil(R / sp), s0 = 1 - .18 * k; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const X = i * sp, Z = j * sp, f = Math.hypot(X, Z) / (R * s0); if (f > 1.02) continue; const a = Math.atan2(Z, X), s = Math.cos(a * (R / sp > 9 ? 16 : 8)) > .1, C0 = f > .84 ? (s ? c.ray : c.bell) : f > .45 && s ? mix(c.bell, c.ray, .5) : mix(c.bell, c.fr, .25), y = R * (.14 + .40 * k) * f * f; q.push(X, Math.round(y / sp) * sp + sp * .5, Z, 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, ...C0, 0, K.BODY, 0); }
}
export function arms(q, R, v = 0, sp = Math.min(.03, R * .16)) {
  const c = JEL[v], G = new Map(), set = (x, y, z, col, w) => { const i = Math.round(x / sp), j = Math.round(y / sp), k = Math.round(z / sp), key = i + ',' + j + ',' + k, o = G.get(key); if (!o || o[4] < w) G.set(key, [i, j, k, col, w]); }, T = Math.PI * 2;
  for (let i = 0; i < 8; i++) { const a = i / 8 * T + .2, L = R * .74, ca = Math.cos(a), sa = Math.sin(a); for (let r = R * .06; r < L; r += sp * .7) { const f = r / L, y = R * (.26 + .16 * Math.sin(f * 2.9)), W = R * .16 * Math.sin(.4 + f * 2.3); for (let t = -W; t <= W; t += sp * .7) { const e = Math.abs(t) / (W + 1e-6), g = noise(ca * r * 14 / R + i, t * 16 / R, sa * r * 14 / R + v); set(ca * r - sa * t, y - .05 * R * e + (g > .56 ? sp : 0), sa * r + ca * t, e < .3 && g < .5 ? c.arm : g > .60 ? mix(c.fr, c.arm, .45) : c.fr, 1); } if (Math.floor(f * 6) % 2 === i % 2 && f > .25 && (r / sp / .7 | 0) % 3 === 0) { const e = (i % 2 ? .5 : -.5) * W; for (let t = 1; t < 3; t++) set(ca * r - sa * e, y + sp * t, sa * r + ca * e, c.pad, 2); if (f > .7) set(ca * (r + sp) - sa * e, y + sp, sa * (r + sp) + ca * e, c.pad, 2); } } }
  for (const [i, j, k, col] of G.values()) q.push(i * sp, j * sp, k * sp, 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, ...col, 0, K.BODY, 0);
}
// 不动的一只，铺满水底用
export const still = (h, x, z, R, v) => { h.in(x, height(x, z) + .01, z, rr(0, 6)); bell(h, R, v, Math.max(.026, R * .15), rnd() * .5); arms(h, R, v, Math.max(.026, R * .15)); h.out(); };

/* ---------- 红树、海龟草、棕榈 ---------- */
// 红树：离地一截的树干，拱出去的支柱根，亮绿的树冠
export function red(h, w, u, v, H = 2.6, R = 1.0, n = 10) {
  const [x, z] = XZ(u, v), y = height(x, z), Y0 = Math.max(y, -.55), lift = Math.max(.62, .55 - y), bk = m([150, 122, 102], [112, 88, 74], { grain: .16, f: 5 }), t = [x + rr(-.12, .12), Y0 + H * .62, z + rr(-.12, .12)]; limb(h, [[x, y + lift * .8, z], [x, Y0 + H * .42, z], t], .075, .05, bk, .035);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rr(-.25, .25), l = R * rr(.45, .95), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l, g = height(X, Z), q = y + lift * rr(.8, 1.1); root(h, [[x, q, z], [x + Math.cos(a) * l * .45, q + .02, z + Math.sin(a) * l * .45], [x + Math.cos(a) * l * .85, lerp(g, q, .55), z + Math.sin(a) * l * .85], [X, g - .05, Z]], .030, .021, (yy, b, f) => yy > .22 ? [156, 124, 100] : yy > -.12 ? [116, 86, 84] : [136, 108, 78], .034); }
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + rr(-.3, .3), l = R * rr(.45, .7), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l, Y = Y0 + H * rr(.66, .84); limb(h, [t, [lerp(t[0], X, .5), lerp(t[1], Y, .4), lerp(t[2], Z, .5)], [X, Y, Z]], .04, .02, bk, .034); crown(w, X, Y + .06, Z, R * .52, R * .36, 'red'); } crown(w, x, Y0 + H * .90, z, R * .64, R * .40, 'red'); SOLID.push({ x, z, r: .22 });
}
export const thal = (w, x, z, H, n, seed = 0) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.7, 1.1), S = Math.max(3, Math.round(l / .05)), b = rr(.15, .6), X = x + rr(-.09, .09), Z = z + rr(-.09, .09), t = rr(.88, 1.1); for (let j = 0; j < S; j++) { const f = (j + .5) / S, e = f > .8 && i % 3 === 0; w.push(X + Math.cos(a) * b * l * f * f, y + l * f * (1 - .15 * f), Z + Math.sin(a) * b * l * f * f, 0, 1, 0, Math.cos(a) * b * f, 1, Math.sin(a) * b * f, l / S * .6, .018, ...(e ? [196, 184, 132] : [lerp(66, 128, f) * t, lerp(116, 180, f) * t, lerp(58, 82, f) * t]), 1, K.LEAF, .22 * f); } } };
// 棕榈：细高的干，顶上一把大叶
export function palm(h, w, u, v, H = 3.6, L = 1.15, n = 11) { const [x, z] = XZ(u, v), y = height(x, z) - .05, a0 = rr(0, 6), tx = x + Math.cos(a0) * H * .12, tz = z + Math.sin(a0) * H * .12; limb(h, [[x, y, z], [x + (tx - x) * .3, y + H * .5, z + (tz - z) * .3], [tx, y + H, tz]], .095, .07, m([186, 170, 146], [150, 134, 112], { grain: .2, f: 8 }), .045); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rr(-.15, .15), up = rr(.25, .75); for (let s = .06; s < L; s += .05) { const f = s / L, Y = y + H + L * (up * f - 1.05 * f * f), r = s * (1 - .16 * f), X = tx + Math.cos(a) * r, Z = tz + Math.sin(a) * r, W = .20 * Math.sin(.35 + f * 2.7); for (let e = -W; e <= W; e += .05) w.push(X - Math.sin(a) * e, Y - Math.abs(e) * .55, Z + Math.cos(a) * e, 0, .9, .2, Math.cos(a), 0, Math.sin(a), .042, .034, ...(Math.abs(e) < .03 ? [176, 196, 96] : mix([74, 136, 62], [146, 188, 84], f)), 1, K.LEAF, .05); } } SOLID.push({ x, z, r: .2 }); }
/* 铺满整片地的草、树和水母。keep(u, v) 小于 1 的地方少长；jel 是这块地里水母的多少倍 */
const TREES = [[-19.4, -46.4, 3.0, 1.5, 'ham'], [-19.8, -42.4, 3.4, 1.6, 'gum', 1], [-19.2, -38.2, 2.9, 1.4, 'ham'], [-15.8, -44.6, 2.8, 1.4, 'gum', 1], [-15.4, -39.8, 2.6, 1.3, 'ham'], [-12.4, -46.8, 2.4, 1.2, 'ham'], [-11.8, -37.2, 2.2, 1.1, 'gum', 1], [-19.8, -33.4, 3.0, 1.5, 'gum', 1], [-19.6, -28.4, 2.7, 1.3, 'ham'], [-19.8, -23.2, 2.7, 1.4, 'ham']];
const PALMS = [[-18.6, 9.4, 3.6], [-14.2, 8.8, 3.2], [-19.6, 18.6, 3.8], [-15.6, 19.2, 3.3], [-19.6, 37.8, 3.6], [-18.6, 42.6, 3.2], [-19.8, 46.8, 3.8]];
export const fringe = (u, v) => { const n = (noise(u * .3, 4, v * .3) - .5) * 2.4, f = sm(-9.6, -7.8, u + n * .4) * sm(-2.2, -4.0, u + n) * sm(20.6, 18.8, v) * (canalD(u, v) < 1.5 || dArm(u, v)[0] < .9 ? 0 : 1); return Math.max(f, isl(u, v) > .75 ? 1 : 0); };
export function* flora(h, w, R, S, keep, jel = 1) {
  let q = 0; const tryAt = function* (gap, f) { for (let v = R[2] + gap / 2; v < R[3]; v += gap) { if (++q % 3 === 0) yield; for (let u = R[0] + gap / 2; u < R[1]; u += gap) { const U = u + rr(-.45, .45) * gap, V = v + rr(-.45, .45) * gap; if (U < -20.8 || U > 20.8 || V < -48.8 || V > 48.8) continue; if (rnd() > keep(U, V)) continue; const [x, z] = XZ(U, V); f(x, height(x, z), z, U, V); } } };
  for (const [u, v, H, r, g, bark] of TREES) if (inR(u, v, R) && keep(u, v) >= 1) { tree(h, w, u, v, H, r, g, bark ? { bark: [206, 118, 76] } : {}); yield; } for (const [u, v, H] of PALMS) if (inR(u, v, R) && keep(u, v) >= 1) { palm(h, w, u, v, H); yield; }
  if (R[0] < 10) yield* tryAt(1.5, (x, y, z, u, v) => { if (fringe(u, v) < .6 || y < -.95 || y > .5) return; const H = rr(2.1, 2.9); if (blocks(S, u, v, H) || blocks(S, u + .8, v, H)) return; red(h, w, u, v, H, rr(.85, 1.1), 8); });
  if (R[0] > 0) for (const [a, b, r] of ISLETS) if (inR(a, b, R)) for (let i = 0; i < 6; i++) { const e = i * 1.05, u = a + Math.cos(e) * r * .55 * (i ? 1 : 0), v = b + Math.sin(e) * r * .55 * (i ? 1 : 0); if (!blocks(S, u, v, 2.4)) red(h, w, u, v, rr(2.0, 2.7), .95, 9); yield; }
  if (R[0] < -8) yield* tryAt(1.7, (x, y, z, u, v) => { if (inPond(u, v) || dArm(u, v)[0] < .5 || canalD(u, v) < 1.6 || u > -8.6) return; if (v > -21 && v < -6.5 && y > .34 && rnd() < .55) { const H = rr(1.1, 1.6); if (!blocks(S, u, v, H)) { tree(h, w, u, v, H, rr(.6, .8), 'but', { n: 4, bark: [150, 134, 118] }); } } else if (v > -7.5 && v < 6.6 && y < .62 && rnd() < .8) { const H = rr(1.5, 2.2); if (!blocks(S, u, v, H)) { tree(h, w, u, v, H, rr(.7, .95), 'blk', { n: 5, bark: [104, 90, 80] }); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .4 + 1.0 * Math.sqrt(i / 46); breath(h, x + Math.cos(a) * r + rr(-.05, .05), z + Math.sin(a) * r + rr(-.05, .05)); } } } });

  yield* tryAt(.34, (x, y, z, u, v) => { if (y > -.45 || rimOut(u, v)) return; const g = meadow(u, v); if (g > .3 && rnd() < g && !blocks(S, u, v, .3)) thal(w, x, z, rr(.22, .36), 5); });
  if (R[0] < 0) yield* tryAt(.36, (x, y, z, u, v) => { if (inPond(u, v) || canalD(u, v) < .4 || dArm(u, v)[0] < .1 || y < .34 || blocks(S, u, v, .3)) return; const n = noise(u * .5 + 20, 3, v * .5); if (v > -21 && v < -6 && y < .74) { if (n > .36 && rnd() < .85) (n > .56 ? glass : purs)(w, x, z, rr(.09, .17), .4, 4); return; } if (v > 36.5) { if (n > .5 && u < -13 && u > -18) vine(h, w, x, z); return; } if (v > 21.5 && u > -13) return; if (rnd() < (v < -34.5 ? .22 : .5)) spart(w, x, z, rr(.14, .30), 6, [[104, 146, 66], [186, 204, 108]], .45, .017); });
  if (jel) { const P = []; yield* tryAt(.56, (x, y, z, u, v) => { if (y > -.62 || rimOut(u, v) || rnd() > crowd(u, v) * jel) return; const big = canalD(u, v) < 0 ? 1.15 : 1, r = big * (rnd() < .24 ? rr(.36, .46) : rnd() < .66 ? rr(.23, .32) : rr(.13, .18)); if (inSpot(S, u, v, 1.05 + r)) return; for (const [a, b, c] of P) if (Math.hypot(a - u, b - v) < (r + c) * .98) return; P.push([u, v, r]); still(h, x, z, r, tone(u, v)); }); }
}

/* ---------- 摆东西的帮手 ---------- */
export function* face(h, u0, v0, W, y0, y1, col, sp = .024, cap = 0, capc = COL.mud) { const [X, Z] = XZ(u0, v0); h.in(X, 0, Z, YAW); let n = 0; for (let x = -W + sp / 2; x < W; x += sp) { if (++n % 8 === 0) yield; for (let y = y0 + sp / 2; y < y1; y += sp) { const q = col(x, y); if (!q) continue; const k = rr(.96, 1.04); h.push(x, y, .03 + (q[3] || 0), 0, 0, 1, 1, 0, 0, sp * .85, sp * .85, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } for (let z = 0; z > -cap; z -= sp) { const k = rr(.95, 1.05); h.push(x, y1 + .004, z, 0, 1, 0, 1, 0, 0, sp * .85, sp * .85, capc[0] * k, capc[1] * k, capc[2] * k, 0, K.BODY, 0); } } h.out(); }
export const plant = (R, S, n, max, ok, f, H = .3) => scatter(R, n, max, (x, z, y, u, v) => { if (blocks(S, u, v, H) || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
export const bx = (q, x, y, z, w, h, d, c, sp = .024, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).box(w, h, d, m(c, c.map(v => v * .90)), sp).out();
export const ob = (q, x, y, z, a, b, c, col, sp = .022, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).ball(a, b, c, m(col, col.map(v => v * .88)), sp).out();
// 蟹洞：一圈泥，中间一个黑口
export const hole = (h, x, z, r = .05, c = COL.mud, up = .03) => { const y = height(x, z); for (let i = 0; i < 9; i++) { const a = i * .7; ob(h, x + Math.cos(a) * r * 1.5, y + up * .5, z + Math.sin(a) * r * 1.5, r * .55, up, r * .55, c.map(v => v * rr(.92, 1.1)), .026); } h.push(x, y + .028, z, 0, 1, 0, 1, 0, 0, r * .95, r * .95, 26, 22, 26, 0, K.BODY, 0); };
export function* holes(h, S, R, n, ok, r = [.03, .06], c = COL.mud) { yield* plant(R, S, n * 6, n, ok, (x, z) => hole(h, x, z, rr(...r), c), .1); }
export const shrub = (h, w, u, v, H, R, leaf, wood = [142, 122, 104], n = 1) => { const [x, z] = XZ(u, v), y = height(x, z) - .03; for (let i = 0; i < 7; i++) { const a = i * .9 + rr(-.2, .2), l = R * rr(.5, .95); limb(h, [[x, y, z], [x + Math.cos(a) * l * .5, y + H * .5, z + Math.sin(a) * l * .5], [x + Math.cos(a) * l, y + H * rr(.7, 1), z + Math.sin(a) * l]], .026, .014, m(wood), .032); } bush(w, x, y + H * .66, z, R, H * .42, R, Math.round(R * R * 700 * n), .046, (b, q) => leaf.map(c => Math.min(255, c * (.80 + .36 * q + .12 * b))), .12, -.6); };
export { XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb, bush, THREE };
