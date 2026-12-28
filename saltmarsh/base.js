// 盐沼共用的东西：弯弯的潮沟、草面和盐滩的高低、泥的颜色、铺满整片地的草，还有树和灌木。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb, bush } from '../engine/land.js';
export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });
const g2 = (u, v, a, b, ru, rv) => Math.exp(-(((u - a) / ru) ** 2 + ((v - b) / rv) ** 2));

/* ---------- 潮沟。每条是一串 [u, v, 半宽, 沟底] ---------- */
const MAIN = [[1.2, -50, .7, -.9], [2.4, -43, .9, -1.1], [6.4, -38.6, 1.2, -1.5], [11.4, -35.4, 1.7, -1.8], [13.0, -31, 1.9, -1.95], [13.0, -26, 2.0, -2.0], [14.2, -21, 2.1, -2.0], [16.8, -15.5, 2.2, -2.05], [16.4, -10.6, 2.2, -2.1], [12.2, -5.2, 2.2, -2.1], [9.2, 0, 2.3, -2.2], [10.6, 6.2, 2.5, -2.2], [14.2, 12, 2.8, -2.15], [15.4, 20, 3.0, -2.15], [13.8, 28, 3.6, -2.25], [14.6, 36, 4.4, -2.25], [16.4, 50, 6.2, -2.25]];
const ARMS = [
  [[7.6, 1.0, .9, -1.1], [4.2, -1.6, .7, -.6], [1.0, -.8, .5, -.2], [-2.0, -3.8, .34, .12], [-4.6, -3.4, .2, .36]], [[1.0, -.8, .4, -.2], [-1.2, 2.4, .3, .12], [-4.0, 4.2, .2, .36]],
  [[11.4, 26.6, 1.3, -1.4], [7.2, 28.6, 1.0, -.8], [3.4, 26.8, .8, -.35], [.2, 28.4, .7, .10]],
  [[14.6, -15.2, .8, -1.2], [10.2, -13.0, .6, -.75], [5.6, -14.6, .5, -.3], [1.6, -12.4, .35, .08], [-2.0, -15.0, .2, .36]], [[5.6, -14.6, .4, -.3], [2.6, -18.0, .3, .08], [-.6, -18.6, .2, .34]],
  [[2.2, -42.4, .5, -.7], [-2.6, -40.6, .4, -.1], [-6.4, -42.6, .2, .35]], [[6.4, -38.6, .6, -.9], [3.2, -33.4, .4, -.2], [.2, -29.4, .3, .15], [-3.0, -30.4, .2, .38]],
  [[12.6, 11.4, 1.0, -1.3], [8.0, 12.4, .7, -.7], [4.0, 14.8, .5, -.2], [.2, 12.8, .35, .10], [-3.4, 15.4, .2, .37]],
  [[11.6, 41.0, 1.2, -1.4], [7.0, 43.0, .8, -.7], [3.0, 41.0, .6, -.2], [-1.4, 43.4, .3, .22]], [[3.0, 41.0, .4, -.2], [1.0, 37.0, .3, .10], [-2.4, 36.0, .2, .36]]];
const curve = P => { const cv = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], 0, p[1]))), wd = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[2], p[3], 0))), n = Math.ceil(cv.getLength() / .28), out = []; for (let i = 0; i <= n; i++) { const t = i / n, a = cv.getPoint(t), b = wd.getPoint(t); out.push([a.x, a.z, Math.max(.15, b.x), b.y]); } return out; };
const GS = .25, GU = 170, GV = 394, G0 = -21.3, G1 = -49.3, FD = [0, 1].map(() => new Float32Array(GU * GV).fill(99)), FB = [0, 1].map(() => new Float32Array(GU * GV).fill(-1));
{ const put = (k, P, R) => { for (const [u, v, w, b] of P) { const r = R + w, i0 = Math.max(0, Math.floor((u - r - G0) / GS)), i1 = Math.min(GU - 1, Math.ceil((u + r - G0) / GS)), j0 = Math.max(0, Math.floor((v - r - G1) / GS)), j1 = Math.min(GV - 1, Math.ceil((v + r - G1) / GS)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(G0 + i * GS - u, G1 + j * GS - v) - w, o = j * GU + i; if (d < FD[k][o]) { FD[k][o] = d; FB[k][o] = b; } } } }; put(0, curve(MAIN), 11); for (const a of ARMS) put(1, curve(a), 6); }
const look = (F, u, v) => { const a = clamp((u - G0) / GS, 0, GU - 1.001), b = clamp((v - G1) / GS, 0, GV - 1.001), i = a | 0, j = b | 0, x = a - i, y = b - j, o = j * GU + i; return (F[o] * (1 - x) + F[o + 1] * x) * (1 - y) + (F[o + GU] * (1 - x) + F[o + GU + 1] * x) * y; };
// 离大沟、小沟的水边多远（负的就是在沟里）
export const dMain = (u, v) => look(FD[0], u, v), dArm = (u, v) => look(FD[1], u, v);
// 沟岸多缓：弯的里边是缓缓的泥滩，外边是陡壁
export const bank = (u, v) => 1.0 + 5.0 * g2(u, v, 9.6, -14.5, 4.6, 6.0) + 4.0 * g2(u, v, 8.6, 15.5, 4.2, 5.2) + 2.4 * g2(u, v, 13.6, 1.0, 3.0, 4.5) + 3.0 * g2(u, v, 20, 16, 3, 6);

/* ---------- 地势 ---------- */
const UU = [-21, -15.5, -10.5, -6, 0, 6, 13, 17, 21], HH = [
  [2.30, 1.72, 1.18, .84, .66, .62, .58, .56, .56], [1.60, 1.16, 1.02, .80, .63, .60, .56, .54, .52], [1.52, 1.32, 1.04, .80, .62, .60, .50, .40, .36], [1.30, .98, .80, .76, .62, .60, .56, .55, .54],
  [1.26, .98, .83, .76, .61, .58, .40, .06, -.10], [1.36, 1.10, .92, .77, .62, .60, .30, -.70, -1.05], [2.05, 1.62, 1.10, .80, .62, .58, .10, -.90, -1.25]];
const col = (k, u) => { const H = HH[k]; if (u <= UU[0]) return H[0]; for (let i = 1; i < 9; i++) if (u < UU[i]) return lerp(H[i - 1], H[i], sm(0, 1, (u - UU[i - 1]) / (UU[i] - UU[i - 1]))); return H[8]; };
export const flatland = (u, v) => { const t = clamp((v + 42) / 14, 0, 5.9999), k = t | 0; return lerp(col(k, u), col(k + 1, u), sm(.15, .85, t - k)); };
// 草面上常年存水的小水洼
export const PONDS = [[11.2, -44.6, 1.7, 2.3, .50, .20], [16.4, -45.0, 1.5, 1.9, .47, .24], [15.0, -39.6, 1.5, 2.1, .46, .30], [19.2, -41.4, .9, 1.5, .46, .18], [-3.6, -20.6, .8, 1.2, .56, .12], [3.0, 5.4, .7, 1.1, .54, .12], [18.0, -2.4, .8, 1.3, .47, .14]].map(([u, v, ru, rv, y, d]) => ({ u, v, ru, rv, y, d }));
export const rho = (q, u, v) => { const a = (u - q.u) / q.ru, b = (v - q.v) / q.rv, r = Math.hypot(a, b); if (r > 2) return r; const A = Math.atan2(b, a); return r / (1 + .10 * Math.sin(A * 2 + q.v) + .08 * Math.sin(A * 3 + q.u * 2)); };
const REEF = [[8.6, 12.0, 1.3, 1.9, .55], [9.6, 15.6, 1.5, 2.2, .60], [11.2, 18.2, 1.1, 1.6, .55], [7.8, 18.4, .9, 1.4, .45], [19.0, 13.0, 1.4, 2.4, .60], [19.4, 18.2, 1.2, 1.8, .55], [9.9, 23.4, .8, 1.5, .45], [18.6, 25.2, 1.2, 2.0, .60], [19.2, 31.0, 1.0, 2.2, .60]];
export const reef = (u, v) => { let a = 0; for (const [x, y, ru, rv] of REEF) { const r = Math.hypot((u - x) / ru, (v - y) / rv); if (r < 1.4) a = Math.max(a, sm(1.25, .5, r + (noise(u * 1.6, 3, v * 1.6) - .5) * .5)); } return a; };
export const sandy = (u, v) => clamp(sm(33.5, 37, v + (noise(u * .3, 5, v * .3) - .5) * 4) * sm(-6.5, -9.5, u) + 1.1 * g2(u, v, 19.0, 42.5, 3.4, 6.6) + .9 * g2(u, v, 9.4, 45.5, 2.4, 3.0));
export const land = (x, z, u, v) => {
  let P = flatland(u, v) + (fbm(u * .32 + 7, 3, v * .32) - .5) * .13; const a = dMain(u, v), b = dArm(u, v), w = bank(u, v) + .5 * (noise(v * .5, 3, u * .5) - .5), lv = sm(-2, 2, u) * (1 - sm(12, 16, u) * .6);
  P += .20 * Math.exp(-(((a - w - .7) / .9) ** 2)) * lv + .08 * Math.exp(-(((b - 1.0) / .6) ** 2)) * sm(-4, 0, u); P += .30 * reef(u, v) * sm(-.6, -1.2, P);
  let h = P; if (b < 1.2) h = Math.min(h, lerp(look(FB[1], u, v), P, sm(-.12, .85, b))); if (a < w) h = Math.min(h, lerp(look(FB[0], u, v), P, w > 1.9 ? clamp((a + .4) / (w + .4)) ** .85 : sm(-.35, w, a)));
  const rf = reef(u, v); if (rf > 0) h = Math.max(h, Math.min(h + .75 * rf, .02)); // 蚝礁：堆在泥滩上，顶都差不多平
  const br = g2(u, v, 19.6, 43.2, 3.6, 5.6); if (br > .1) h = Math.max(h, lerp(-2.6, .06, sm(.08, .80, br))); // 海口外面的沙坝
  for (const q of PONDS) { if (Math.abs(u - q.u) > q.ru * 2 || Math.abs(v - q.v) > q.rv * 2) continue; const d = rho(q, u, v); if (d < 1.5) h = d > 1 ? lerp(q.y + .04, h, sm(1, 1.5, d)) : q.y + .04 - (q.d + .04) * (1 - d ** 2.6); }
  return h + (noise(u * 1.6, 5, v * 1.6) - .5) * .035;
};
const pond = (u, v) => { for (const q of PONDS) if (Math.abs(u - q.u) < q.ru * 1.3 && Math.abs(v - q.v) < q.rv * 1.3 && rho(q, u, v) < 1.08) return q.y; return -9; };
export const inPond = (u, v) => pond(u, v) > -9;
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };
export const pads = (k, list) => { let L; return (h, x, z, u, v) => { L ||= list.map(([a, b, r0 = .75, r1 = 1.5, up = 0]) => [a, C(k) + b, r0, r1, up < -5 ? up + 10 : land(...XZ(a, C(k) + b), a, C(k) + b) + up]); return flat(h, u, v, L); }; };
// 切开一道竖着的剖面：线在 u0，v 从 v0-W 到 v0+W；后面垫到 top，前面挖到 bot
export const cut = (h, u, v, u0, v0, W, top, bot, back = 1.0, front = 1.3) => { const a = sm(W + .4, W, Math.abs(v - v0)); if (!a) return h; if (u <= u0) return lerp(h, top, a * sm(u0 - back - .8, u0 - back, u)); return Math.min(h, lerp(h, bot, a * sm(u0 + front + 1.1, u0 + front, u))); };

/* ---------- 颜色 ---------- */
export const COL = { mud: [128, 110, 90], dark: [86, 78, 76], wet: [104, 92, 84], black: [52, 48, 54], gold: [186, 150, 74], salt: [226, 220, 210], pan: [222, 208, 184], film: [104, 110, 92], sand: [198, 168, 120], floor: [150, 118, 82], marsh: [136, 132, 78], shell: [226, 220, 206] };
// 盐滩：草进不来的那一条
export const salty = (u, v) => clamp(1.25 * g2(u, v, -10.6, 0, 3.0, 6.6) + 1.0 * g2(u, v, -10.4, 12.5, 2.3, 4.6) + .75 * g2(u, v, -9.4, -14, 1.6, 3.6) + .8 * g2(u, v, -10.4, 27, 1.7, 3.0) + (fbm(u * .5 + 3, 6, v * .5) - .5) * .7);
export const isPan = (u, v) => salty(u, v) > .50 && u < -5.8;
// 秃掉的地方：被螺吃光的、沼蟹啃秃的、漂草压死的
export const BALD = [[1.8, 17.6, 2.0, 2.2], [-.6, 28.4, 3.0, 2.6], [2.6, 27.4, 1.7, 1.7], [-9.6, 31.4, 1.5, 2.0]];
export const bald = (u, v) => { let a = 0; for (const [x, y, ru, rv] of BALD) a = Math.max(a, sm(1.15, .75, Math.hypot((u - x) / ru, (v - y) / rv) + (noise(u * 1.3, 8, v * 1.3) - .5) * .5)); return a; };
export function ground(x, y, z, ny, u, v) {
  const n = noise(u * 1.9, 6, v * 1.9), f = fbm(u * .36 + 5, 2, v * .36), a = dMain(u, v), b = dArm(u, v), sd = sandy(u, v);
  let c = mix(COL.mud, COL.marsh, sm(.40, .62, f) * .75); c = mix(c, mix(COL.wet, COL.dark, sm(.35, .7, f)), sm(.42, -.35, y)); c = mix(c, COL.black, sm(-.9, -1.8, y) * .35);
  if (y < .35 && ny > .5) c = mix(c, COL.gold, sm(.50, .66, noise(u * .55 + 9, 4, v * .32) * .75 + n * .25) * sm(-1.25, -.7, y) * .72);
  if (ny < .56 && u > 1) c = mix(c, COL.black, .5 * sm(.56, .3, ny) * sm(.45, .1, y));
  if (u < -4) { const s = sm(.38, .62, salty(u, v)); if (s) { const p = mix(COL.pan, COL.salt, sm(.62, 1.0, salty(u, v) + (n - .5) * .3)); c = mix(c, noise(u * .9 + 20, 3, v * .9) > .64 ? mix(p, COL.film, .45) : p, s); } const o = sm(1.15, 1.45, y + (f - .5) * .3); c = mix(c, mix(COL.floor, [112, 124, 66], sm(.45, .6, n)), o); }
  if (sd > .05) c = mix(c, mix(COL.sand, [176, 144, 100], sm(.38, .66, f * .6 + n * .4)), sm(.2, .6, sd) * (y < -1.2 ? .6 : 1)); const bd = bald(u, v); if (bd) c = mix(c, mix([138, 118, 98], [104, 92, 84], sm(.4, .6, n)), bd * .9);
  const rf = reef(u, v); if (rf > .1) c = mix(c, n > .5 ? [178, 172, 158] : [128, 122, 112], sm(.1, .5, rf) * .85); return c;
}
export const grain = (o, x, z) => { o.bx = (noise(x * 8, 3, z * 8) - .5) * .3; o.bz = (noise(x * 8 + 40, 3, z * 8) - .5) * .3; o.su = o.sv = 1.1; };

export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inSpot = (S, u, v, k = 1.15) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
// 高 H 的草长在这儿，会不会挡住能凑近看的地方。平着看的切面，前头一大片都要空出来
export const blocks = (S, u, v, H = .5) => S.some(p => { const d = u - p.u, e = Math.abs(v - p.v); if (p.el < .42) { const D = Math.min(4.2, (H + .12) / Math.tan(p.el)), t = d / D; return d > -.12 && t < 1 && e < (p.rv + .75) * Math.sqrt(1 - .75 * t * t) + (noise(u * 1.4, 3, v * 1.4) - .5) * .5; } return  Math.hypot(d / p.ru, e / p.rv) < 1.12 || (e < p.rv + .25 && d > 0 && d < p.ru + H * .95 + .15); });
const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.0;
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], R = all(k)[r];
  const spots = (o.spots || []).map(p => ({ ru: .5, rv: .75, h: 1.4, el: .72, ...p, v: c + p.v, stand: [Math.min(R[1] - .5, p.u + 1.1), c + p.v] }));
  const raw = (x, z, u, v) => { const h = land(x, z, u, v); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; };
  for (const p of spots) if (p.rim === undefined) { p.rim = Math.max(raw(...XZ(p.u, p.v), p.u, p.v), pond(p.u, p.v)); p.rim += p.lift || 0; }
  return { id, name, k, c, start, spots, lights: [], raw, tint: (x, y, z, ny, lv, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; return mix(a, o.tint(a, x, y, z, ny, u, v, v - c), o.hard ? 1 : sm(.1, 1.8, inner(R, x, z, u, v))); }, grain, fill: pond, lift: [.8, .4, .3][r], soft: null, smoky: 1, R, build: function* (g, h, w) { if (o.build) yield* o.build(g, h, w, c, R, spots); yield* flora(h, w, R, spots, o.keep || (() => 1)); } };
}

/* ---------- 草 ---------- */
export const inR = (u, v, [a, b, c, d]) => u > a && u < b && v > c && v < d;
// 一丛草：n 根杆，每根杆两边各弯出去几片叶子
export const TALL = [[72, 130, 64], [160, 196, 100]], SHORT = [[134, 152, 66], [216, 212, 112]], MIDG = [[100, 142, 68], [184, 202, 106]], RUSH = [[84, 84, 66], [166, 150, 112]], RUSHG = [[76, 104, 66], [140, 150, 98]];
export const spart = (w, x, z, H, n, [c0, c1], lie = .16, W = .018) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.68, 1.1), S = Math.max(3, Math.round(l / .09)), b = lie * rr(.4, 1.4), dx = Math.cos(a) * b, dz = Math.sin(a) * b, X = x + rr(-.07, .07), Z = z + rr(-.07, .07), t = rr(.90, 1.08);
  for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(X + dx * l * f * f, y + l * f, Z + dz * l * f * f, 0, 1, 0, dx * f, 1, dz * f, l / S * .6, W * (1.2 - .5 * f), lerp(c0[0], c1[0], f) * t, lerp(c0[1], c1[1], f) * t, lerp(c0[2], c1[2], f) * t, 1, K.LEAF, .25 * f); if (H > .28 && j > 0 && j < S - 1) { const e = a + (j % 2 ? 0 : 3.14) + j * .5, L = l * .30 * (1.1 - f), ex = Math.cos(e), ez = Math.sin(e); for (const q of [.35, .8]) w.push(X + dx * l * f * f + ex * L * q, y + l * f + L * (.75 * q - .35 * q * q), Z + dz * l * f * f + ez * L * q, 0, .8, .2, ex, .55 - .5 * q, ez, L * .32, W * .9, lerp(c0[0], c1[0], f + .15) * t, lerp(c0[1], c1[1], f + .15) * t, lerp(c0[2], c1[2], f + .15) * t, 1, K.LEAF, .3 * f); } } } };
// 直直的针：灯芯草
export const rush = (w, x, z, H, n) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.6, 1.08), S = Math.max(3, Math.round(l / .10)), b = rr(.05, .28), [c0, c1] = rnd() < .62 ? RUSH : RUSHG, X = x + rr(-.09, .09), Z = z + rr(-.09, .09); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(X + Math.cos(a) * b * l * f, y + l * f, Z + Math.sin(a) * b * l * f, 0, 1, 0, Math.cos(a) * b, 1, Math.sin(a) * b, l / S * .62, .014 * (1.2 - .5 * f), lerp(c0[0], c1[0], f), lerp(c0[1], c1[1], f), lerp(c0[2], c1[2], f), 1, K.LEAF, .16 * f); } } };
// 盐角草：一节节胖茎，分着叉。red 0 到 1 发红多少
export const glass = (w, x, z, H = .2, red = .3, n = 4) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.7, 1.1), X = x + rr(-.05, .05), Z = z + rr(-.05, .05), r = rnd() < red, S = Math.max(3, Math.round(l / .036)); for (let j = 0; j < S; j++) { const f = (j + .5) / S, k = (j % 2 ? .92 : 1.08), c = r ? [lerp(150, 220, f), lerp(120, 78, f), 84] : [lerp(98, 150, f), lerp(150, 196, f), 84]; w.push(X + Math.cos(a) * .10 * l * f, y + l * f, Z + Math.sin(a) * .10 * l * f, .2, .6, .7, 0, 1, 0, .021, .017, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .03); if (j > 0 && j < S - 1 && j % 2) for (const e of [-1, 1]) for (const q of [1, 2]) w.push(X + Math.cos(a + 1.57 * e) * .022 * q, y + l * f + .018 * q, Z + Math.sin(a + 1.57 * e) * .022 * q, .2, .6, .7, 0, 1, 0, .017, .015, c[0], c[1], c[2], 1, K.LEAF, .03); } } };
export const oxeye = (h, w, x, z, H = .5, fl = 1) => { const y = height(x, z); for (let i = 0; i < 5; i++) { const a = i * 1.26 + rr(-.3, .3), l = H * rr(.75, 1.05), dx = Math.cos(a) * .22 * l, dz = Math.sin(a) * .22 * l; for (let j = 1; j < 7; j++) { const f = j / 7; h.push(x + dx * f, y + l * f, z + dz * f, 0, 1, 0, dx, 1, dz, l / 12, .012, 124, 112, 80, 0, K.BODY, 0); for (const e of [-1, 1]) w.push(x + dx * f + Math.cos(a + e * 1.4) * .055, y + l * f + .02, z + dz * f + Math.sin(a + e * 1.4) * .055, 0, .9, .3, Math.cos(a + e * 1.4), .4, Math.sin(a + e * 1.4), .046, .024, 150 + 20 * f, 176 + 14 * f, 134, 1, K.LEAF, .08); } if (fl && i % 2 === 0) { ob(h, x + dx, y + l + .03, z + dz, .045, .022, .045, [250, 206, 62], .024); ob(h, x + dx, y + l + .05, z + dz, .024, .016, .024, [184, 124, 48], .022); } } };
/* 铺满整片地的草。高低、水、盐滩定谁长在哪儿，不问是哪一块地。keep(u, v) 小于 1 的地方少长 */
export const spartH = (u, v) => { const d = Math.min(dMain(u, v) - bank(u, v) * .55, dArm(u, v) + .9); return lerp(.34, 1.45, sm(6.2, .2, d + (noise(u * .7, 2, v * .7) - .5) * 1.6)) * (u > 12 && v > -30 ? .72 : 1); };
export function* flora(h, w, R, S, keep) {
  let q = 0; const step = .30, tryAt = function* (gap, f) { for (let v = R[2] + gap / 2; v < R[3]; v += gap) { if (++q % 3 === 0) yield; for (let u = R[0] + gap / 2; u < R[1]; u += gap) { const U = u + rr(-.45, .45) * gap, V = v + rr(-.45, .45) * gap; if (U < -20.8 || U > 20.8 || V < -48.8 || V > 48.8) continue; if (rnd() > keep(U, V)) continue; const [x, z] = XZ(U, V); f(x, height(x, z), z, U, V); } } };
  yield* tryAt(step, (x, y, z, u, v) => {
    if (inPond(u, v) || y < .30 || bald(u, v) > .4 || sandy(u, v) > .35 && u < -7 || (u > 7 && sandy(u, v) > .4)) return; const s = salty(u, v), hi = y + (noise(u * .6, 9, v * .6) - .5) * .12;
    if (u < -5) { if (s > .46 && u > -15) { if (s < .74 && rnd() < .75 && !blocks(S, u, v, .2)) glass(w, x, z, rr(.12, .24), v > 4 ? .45 : .25, 4); return; }
      if (hi > .90) { const J = sm(8, -6, v + (noise(u * .3, 7, v * .3) - .5) * 16); if (hi > 1.38) { if (rnd() < .5 && !blocks(S, u, v, .4)) spart(w, x, z, rr(.18, .4), 6, [[112, 130, 60], [196, 190, 112]], .4, .016); return; } if (rnd() < J) { const H = rr(.85, 1.25); if (!blocks(S, u, v, H)) rush(w, x, z, H, 9); return; } if (!blocks(S, u, v, .3) && rnd() < .8) (rnd() < .5 ? spart(w, x, z, rr(.20, .34), 8, [[120, 146, 74], [198, 204, 122]], .35, .014) : oxeye(h, w, x, z, rr(.3, .5), rnd() < .16)); return; } }
    const H = spartH(u, v) * rr(.86, 1.12); if (y < .34 && rnd() < .5) return; if (blocks(S, u, v, H)) return; spart(w, x, z, H, H > 1 ? 3 : H > .6 ? 4 : 5, H > .95 ? TALL : H > .55 ? MIDG : SHORT, H > .8 ? .14 : .22);
  });
  yield* shells(h, R, S);
}
// 蚝礁和岸脚的蚝：一丛丛竖着的壳
export const oyster = (h, x, y, z, s = .1, n = 7) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + rr(-.3, .3), l = s * rr(.7, 1.2), t = rr(.15, .5), X = x + Math.cos(a) * s * .35, Z = z + Math.sin(a) * s * .35, k = rr(.88, 1.08), c = [[204, 198, 184], [160, 152, 142], [228, 222, 206], [132, 126, 122]][(i + (rnd() * 2 | 0)) % 4]; h.in(X, y + l * .45, Z, a, t, 0).ball(l * .34, l * .62, l * .16, m(c.map(v => v * k), c.map(v => v * k * .8)), .034).out(); } };
export function* shells(h, R, S) { let q = 0; for (let v = R[2] + .1; v < R[3]; v += .17) { if (++q % 3 === 0) yield; for (let u = Math.max(7, R[0]) + .1; u < R[1]; u += .17) { const U = u + rr(-.07, .07), V = v + rr(-.07, .07), r = reef(U, V); if (r < .25 || rnd() > r * .9 || inSpot(S, U, V, 1.0) || (U > 18.8 && Math.abs(V - 18.2) < 1.4)) continue; const [x, z] = XZ(U, V); oyster(h, x, height(x, z) - .02, z, rr(.10, .19), 5); } } }

/* ---------- 摆东西的帮手 ---------- */
export function* face(h, u0, v0, W, y0, y1, col, sp = .024, cap = 0, capc = COL.mud) { const [X, Z] = XZ(u0, v0); h.in(X, 0, Z, YAW); let n = 0; for (let x = -W + sp / 2; x < W; x += sp) { if (++n % 8 === 0) yield; for (let y = y0 + sp / 2; y < y1; y += sp) { const q = col(x, y); if (!q) continue; const k = rr(.96, 1.04); h.push(x, y, .03 + (q[3] || 0), 0, 0, 1, 1, 0, 0, sp * .85, sp * .85, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } for (let z = 0; z > -cap; z -= sp) { const k = rr(.95, 1.05); h.push(x, y1 + .004, z, 0, 1, 0, 1, 0, 0, sp * .85, sp * .85, capc[0] * k, capc[1] * k, capc[2] * k, 0, K.BODY, 0); } } h.out(); }
export const plant = (R, S, n, max, ok, f, H = .3) => scatter(R, n, max, (x, z, y, u, v) => { if (blocks(S, u, v, H) || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
export const bx = (q, x, y, z, w, h, d, c, sp = .024, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).box(w, h, d, m(c, c.map(v => v * .90)), sp).out();
export const ob = (q, x, y, z, a, b, c, col, sp = .022, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).ball(a, b, c, m(col, col.map(v => v * .88)), sp).out();
// 蟹洞：一圈泥，中间一个黑口
export const hole = (h, x, z, r = .05, c = COL.mud, up = .03) => { const y = height(x, z); for (let i = 0; i < 9; i++) { const a = i * .7; ob(h, x + Math.cos(a) * r * 1.5, y + up * .5, z + Math.sin(a) * r * 1.5, r * .55, up, r * .55, c.map(v => v * rr(.92, 1.1)), .026); } h.push(x, y + .028, z, 0, 1, 0, 1, 0, 0, r * .95, r * .95, 26, 22, 26, 0, K.BODY, 0); };
export function* holes(h, S, R, n, ok, r = [.03, .06], c = COL.mud) { yield* plant(R, S, n * 6, n, ok, (x, z) => hole(h, x, z, rr(...r), c), .1); }
export const shrub = (h, w, u, v, H, R, leaf, wood = [142, 122, 104], n = 1) => { const [x, z] = XZ(u, v), y = height(x, z) - .03; for (let i = 0; i < 7; i++) { const a = i * .9 + rr(-.2, .2), l = R * rr(.5, .95); limb(h, [[x, y, z], [x + Math.cos(a) * l * .5, y + H * .5, z + Math.sin(a) * l * .5], [x + Math.cos(a) * l, y + H * rr(.7, 1), z + Math.sin(a) * l]], .026, .014, m(wood), .032); } bush(w, x, y + H * .66, z, R, H * .42, R, Math.round(R * R * 700 * n), .046, (b, q) => leaf.map(c => Math.min(255, c * (.80 + .36 * q + .12 * b))), .12, -.6); };
export const LEAFS = { iva: [136, 184, 86], wax: [104, 150, 78], oak: [82, 128, 62], cedar: [84, 122, 82], ox: [156, 180, 140] };
// 弗吉尼亚栎：矮胖的树干，横着伸出去的粗枝，枝上挂着松萝
export function oak(h, w, u, v, H, R, o = {}) {
  const [x, z] = XZ(u, v), y = height(x, z) - .1, bk = m([142, 120, 102], [106, 92, 82], { grain: .2, f: 4 }), t = [x + rr(-.2, .2), y + H * .34, z + rr(-.2, .2)], N = o.n || 7; limb(h, [[x, y, z], [x + .1, y + H * .18, z - .05], t], .34, .27, bk, .05); SOLID.push({ x, z, r: .4 });
  for (let i = 0; i < N; i++) { const a = i / N * 6.283 + (o.a || 0) + rr(-.2, .2), l = R * rr(.65, 1.0), e = [x + Math.cos(a) * l, y + H * rr(.60, .80), z + Math.sin(a) * l], b = [x + Math.cos(a) * l * .5, y + H * rr(.42, .55), z + Math.sin(a) * l * .5]; limb(h, [t, b, e], .17, .06, bk, .05); const s = R * rr(.34, .44); bush(w, e[0], e[1] + .15, e[2], s, s * .60, s, Math.round(s * s * 760), .072, (b, q) => LEAFS.oak.map((c, j) => Math.min(255, c * (.72 + .5 * q + .18 * b) + (q > .7 ? [18, 14, 0][j] : 0))), .12, -.6); if (o.moss !== 0) for (let j = 0; j < 9; j++) { const f = rr(.3, 1), X = lerp(t[0], e[0], f) + rr(-.2, .2), Z = lerp(t[2], e[2], f) + rr(-.2, .2), Y = lerp(b[1], e[1], f) - .05; moss(w, X, Y, Z, rr(.35, .95)); } }
  bush(w, x, y + H * .86, z, R * .62, R * .36, R * .62, Math.round(R * R * 420), .075, (b, q) => LEAFS.oak.map(c => c * (.80 + .5 * q + .2 * b)), .12, -.4);
}
export const moss = (w, x, y, z, L, c = [172, 178, 160]) => { for (let s = 0; s < 4; s++) { const X = x + rr(-.08, .08), Z = z + rr(-.08, .08), l = L * rr(.6, 1), n = Math.round(l / .055); for (let j = 0; j < n; j++) { const f = j / n, k = rr(.86, 1.08); w.push(X + .03 * Math.sin(j * .9 + s), y - l * f, Z + .03 * Math.cos(j * 1.1 + s), 0, .3, .9, 0, 1, 0, .036, .019 * (1.2 - .7 * f), c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .3 * f); } } };
// 锯棕榈、菜棕：扇子叶
export const fan = (w, x, y, z, a, up, L, c = [104, 162, 84]) => { const X = Math.cos(a), Z = Math.sin(a), hx = x + X * L * .8, hy = y + L * .8 * up, hz = z + Z * L * .8; for (let i = 0; i < 8; i++) w.push(lerp(x, hx, i / 8), lerp(y, hy, i / 8), lerp(z, hz, i / 8), 0, .7, .3, X, up, Z, L * .06, .014, 130, 150, 84, 1, K.LEAF, .1); for (let i = -5; i <= 5; i++) { const b = a + i * .24, l = L * .62 * (1 - .035 * Math.abs(i)); for (let j = 0; j < 6; j++) { const f = (j + .5) / 6, k = (i % 2 ? .88 : 1.08) * (.92 + .2 * f); w.push(hx + Math.cos(b) * l * f, hy + l * (.30 * up * f - .22 * f * f), hz + Math.sin(b) * l * f, 0, .95, .2, Math.cos(b), -.1, Math.sin(b), l * .10, .030 * (1.2 - .6 * f), c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .2 * f); } } };
export const palmetto = (w, u, v, s = 1, n = 9) => { const [x, z] = XZ(u, v), y = height(x, z); for (let i = 0; i < n; i++) fan(w, x, y + .05, z, i * 2.4 + rr(-.2, .2), rr(.5, 1.5), s * rr(.5, .7)); };
export const palm = (h, w, u, v, H = 3.6) => { const [x, z] = XZ(u, v), y = height(x, z); limb(h, [[x, y - .1, z], [x + .08, y + H * .5, z], [x + .02, y + H, z + .05]], .17, .15, m([168, 146, 120], [128, 110, 92], { grain: .2, f: 6 }), .05); SOLID.push({ x, z, r: .25 }); for (let i = 0; i < 20; i++) fan(w, x, y + H, z, i * 2.4, 1.3 - i * .11, rr(.75, 1.0), [112, 168, 88]); };
export { XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb, bush, THREE };
