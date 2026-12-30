// 冰川共用的东西：冰面的起伏、裂缝、溪、冰臼、冰尘洞、灰尘带、石头脊，还有底色。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb } from '../engine/land.js';
export { XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb, THREE };
export const C = k => -42 + 14 * k, level = () => -9, D = d => d / 60, m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });

/* ---------- 地势 ---------- */
// 没有坑洼的冰面：里高外低
export const flatIce = (u, v) => 1.25 - .052 * u + .30 * Math.sin(v * .16 + 1) * sm(24, 4, u) + .22 * Math.sin(u * .28 + v * .09);
const poly = P => (u, v) => { let d = 99; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i], x = c - a, y = e - b, t = clamp(((u - a) * x + (v - b) * y) / (x * x + y * y)); d = Math.min(d, Math.hypot(u - a - x * t, v - b - y * t)); } return d; };
const PATH = []; for (let i = 0; i <= 34; i++) { const u = -21 + i; PATH.push([u, 14 + 2.6 * Math.sin(u * .42 + .5) * sm(13.5, 6, u) + .5 * Math.sin(u * 1.1) * sm(12, 6, u)]); } PATH.push([14, 14]);
export const brookV = u => 14 + 2.6 * Math.sin(u * .42 + .5) * sm(13.5, 6, u) + .5 * Math.sin(u * 1.1) * sm(12, 6, u), brook = poly(PATH), bw = u => .55 + .30 * sm(-21, 8, u), MOU = [14.6, 14, 1.35];
export const PONDS = [[.4, 42, 4.4, 5.2, 1.3], [15.4, 29.5, 1.7, 2.4, .7], [-13.4, 17.6, 1.3, 1.6, .5]];
// 冰尘洞：[u, v, 半径, 深]。头两个在能凑近看的地方
export const HOLES = [[-.5, 27.62, .21, .42], [-.15, 28.45, .13, .34], [2.75, 30.9, .15, .36], [3.15, 31.35, .11, .3], [2.55, 31.5, .13, .34], [3.25, 30.55, .10, .3], [3.4, 31.85, .14, .36]];
for (let i = 0; HOLES.length < 120 && i < 900; i++) { const f = x => (x = Math.sin(x) * 43758.5) - Math.floor(x), u = -6.4 + 12.8 * f(i * 3.1 + 1), v = 21.6 + 13 * f(i * 5.7 + 2), r = .07 + .12 * f(i * 7.3) ** 2; if (Math.hypot(u + .3, v - 28) < 1.3 || Math.hypot(u - 3, v - 31.2) < 1.1 || HOLES.some(q => Math.hypot(q[0] - u, q[1] - v) < q[2] + r + .12)) continue; HOLES.push([u, v, r, .22 + r * 1.2]); }
const holeAt = (u, v) => { if (u < -7 || u > 7 || v < 21 || v > 35) return null; for (const q of HOLES) { const d = Math.hypot(u - q[0], v - q[1]); if (d < q[2] + .03) return [q, d]; } return null; };
const CR = [[-18.2, .36, 5.4, .6], [-16.2, .50, 6.2, -.4], [-13.6, .62, 6.6, .2], [-11.0, .40, 5.0, .9]];
export const crack = (u, v) => { let a = 0; if (u > -9 || Math.abs(v) > 7) return 0; for (const [q, w, L, s] of CR) { const W = w * Math.sqrt(Math.max(0, 1 - (v / L) ** 2)), d = Math.abs(u - q - .35 * Math.sin(v * .6 + s * 5) - (noise(v * 1.7, 3, q) - .5) * .3); a = Math.max(a, sm(W + .05, W - .05, d) * (W > .06 ? 1 : 0)); } return a; };
export const snowy = (u, v) => sm(-8.2, -10, u + (fbm(u * .3, 2, v * .3) - .5) * 4) * Math.max(sm(-37, -34, v) * sm(-6.5, -8.5, v), sm(20, 22.5, v) * sm(37, 34, v));
export const dusty = (u, v) => { const w = (fbm(u * .16 + 4, 2, v * .16) - .5) * 7; return sm(-9, -4, u + w) * sm(-35, -31, v + w * .4) * sm(9, 2, v + w * .7); };
export const till = (u, v) => sm(-36.5, -40, v + 1.6 * Math.sin(u * .22) + (fbm(u * .3 + 8, 3, v * .3) - .5) * 3);
export const surf = (x, z, u, v) => {
  const sn = snowy(u, v), ti = till(u, v); let h = flatIce(u, v) + (fbm(x * .28 + 5, 2, z * .28) - .5) * .55 * (1 - sn * .6) + (fbm(x * 1.3, 4, z * 1.3) - .5) * .13 * (1 - sn) + .28 * sn;
  h += ti * (1.0 + 1.1 * sm(-38, -44, v) + (fbm(x * .7, 6, z * .7) - .5) * .9);
  const f = sm(35, 39, v) * sm(-8, -11, u); if (f) { const a = Math.sin(u * 1.5 + 1.4 * Math.sin(v * .8)), b = Math.sin(v * 1.35 + u * .5), t = sm(-.1, .15, a) * sm(-.7, -.45, b); h += f * (t * (1.1 + 1.5 * noise(Math.round(u * .24) * 3.3, 1, Math.round(v * .21) * 2.7)) - .5 * (1 - t)); }
  return h;
};
export const land = (x, z, u, v, keep) => {
  let h = surf(x, z, u, v); const c = crack(u, v); if (c) h = lerp(h, h - 2.7 + .4 * noise(v, 2, u), c);
  if (v > 8 && v < 20) { const d = brook(u, v), w = bw(u), g = flatIce(u, v); h = lerp(Math.min(h, g + .04 - .02 * d), h, sm(w + .2, w + 1.5, d)); if (d < w + .1) h = lerp(g - .46 + .12 * noise(u * 2, 1, v * 2), h, sm(w - .14, w + .08, d)); const e = Math.hypot(u - MOU[0], v - MOU[1]) + (noise(u * 1.4, 7, v * 1.4) - .5) * .35; if (e < MOU[2] + 1.2) { h = lerp(Math.min(h, g + .05), h, sm(MOU[2] + .3, MOU[2] + 1.2, e)); if (e < MOU[2] + .06) h = lerp(-1.9, h, sm(MOU[2] - .06, MOU[2] + .06, e)); } }
  for (const [a, b, p, q, dp] of PONDS) { const d = Math.hypot((u - a) / p, (v - b) / q) * (1 + .22 * (noise(u * .5 + a, 3, v * .5) - .5)); if (d < 1.5) { const g = flatIce(a, b); h = lerp(Math.min(h, g + .06), h, sm(1.08, 1.5, d)); if (d < 1.03) h = lerp(g - dp, h, sm(.55, 1.03, d)); } }
  const q = holeAt(u, v); if (q) h = lerp(h - q[0][3], h, sm(q[0][2] - .02, q[0][2] + .02, q[1]));
  return h;
};
export const waterAt = (u, v) => {
  const q = holeAt(u, v); if (q) return surf(...XZ(q[0][0], q[0][1]), q[0][0], q[0][1]) - .05;
  for (const [a, b, p, w] of PONDS) if (Math.hypot((u - a) / p, (v - b) / w) < 1.1) return flatIce(a, b) - .10;
  if (Math.hypot(u - MOU[0], v - MOU[1]) < MOU[2] + .1) return -1.55; if (v > 8 && v < 20 && Math.hypot(u - MOU[0], v - MOU[1]) > MOU[2] - .1 && u < MOU[0] && brook(u, v) < bw(u) + .1) return flatIce(u, v) - .17; return -9;
};

/* ---------- 底色 ---------- */
export const ICE = { top: [204, 225, 238], pale: [170, 206, 228], blue: [120, 188, 226], deep: [58, 134, 196], dirt: [120, 114, 108], dust: [150, 144, 138] }, MOSSC = [[104, 132, 52], [134, 156, 66], [82, 108, 44], [156, 164, 84]];
export const redAt = (u, v) => sm(.50, .66, fbm(u * .42 + 9, 5, v * .42)) * sm(-21, -19, v) * sm(-6.5, -9, v);
export function ground(x, y, z, ny, u, v) {
  const s = flatIce(u, v), ti = till(u, v);
  if (ny < .62 && ti < .5) { const l = noise(x * .5, y * 5.5, z * .5), q = noise(x * 1.8, y * 14, z * 1.8), dp = sm(.2, 2.2, s - y); let c = mix(ICE.pale, ICE.blue, sm(.3, .6, l)); c = mix(c, ICE.deep, clamp(sm(.60, .78, q) * .5 + dp * .75)); return c; }
  if (y < s - .7) return mix(ICE.blue, ICE.deep, sm(.7, 2, s - y));
  let c = mix(ICE.top, ICE.pale, sm(.40, .62, fbm(x * .5 + 3, 1, z * .5))); c = mix(c, ICE.blue, sm(.64, .84, noise(x * 1.5, 4, z * 1.5)) * .5);
  const d = brook(u, v), w = bw(u); if (v > 8 && v < 20 && d < w + .5 && u < 14) c = mix([126, 206, 238], c, sm(w - .05, w + .5, d));
  for (const [a, b, p, q] of PONDS) { const e = Math.hypot((u - a) / p, (v - b) / q); if (e < 1.2) c = mix([112, 198, 236], c, sm(.9, 1.2, e)); }
  const h = holeAt(u, v); if (h) return h[1] < h[0][2] - .02 ? [56, 50, 46] : ICE.pale;
  const du = dusty(u, v) * sm(.30, .52, noise(x * .9, 6, z * .9) * .6 + fbm(x * 2.4, 3, z * 2.4) * .5); c = mix(c, mix(ICE.dust, ICE.dirt, noise(x * 3, 2, z * 3)), du * .78);
  const sn = snowy(u, v); if (sn) { c = mix(c, mix([248, 251, 253], [226, 236, 244], noise(x * .8, 2, z * .8)), sn); c = mix(c, mix([236, 150, 146], [214, 96, 104], noise(x * 2, 8, z * 2)), redAt(u, v) * sn * .85); }
  return mix(c, mix([128, 116, 106], [96, 90, 88], noise(x * 2.2, 5, z * 2.2)), ti);
}
const grain = (o, x, z) => { o.bx = (noise(x * 15, 3, z * 15) - .5) * .3; o.bz = (noise(x * 15 + 40, 3, z * 15) - .5) * .3; o.su = o.sv = 1.06; };

/* ---------- 摆东西 ---------- */
export const inSpot = (S, u, v, k = 1.15) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
export const plant = (R, S, n, max, ok, f, gap = 1.1) => scatter(R, n, max, (x, z, y, u, v) => { if (inSpot(S, u, v, gap) || !ok(u, v, y)) return 0; f(x, z, y, u, v); return 1; });
export const ob = (q, x, y, z, a, b, c, col, sp = .022, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).ball(a, b, c, m(col, col.map(v => v * .86)), sp).out();
export const bx = (q, x, y, z, w, h, d, c, sp = .024, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).box(w, h, d, m(c, c.map(v => v * .90)), sp).out();
export const ROCK = [[122, 112, 104], [98, 92, 90], [146, 128, 112], [84, 82, 86], [134, 106, 92]];
export const stone = (q, x, y, z, r, c = ROCK[rnd() * 5 | 0], f = .7) => ob(q, x, y + r * f * .4, z, r, r * f, r * rr(.7, 1.1), c, Math.max(.013, r * .13), rr(0, 3), rr(-.2, .2));
// 一颗苔藓球：扁一点的绿球，外面一圈毛
export const mossball = (q, x, y, z, r, s = 1) => { const n = Math.round(150 * Math.max(1, (r / .1) ** 1.2)), e = r * 3.4 / Math.sqrt(n); for (let i = 0; i < n; i++) { const b = 1 - 2 * (i + .5) / n, S = Math.sqrt(1 - b * b), a = i * 2.39996, X = Math.cos(a) * S, Z = Math.sin(a) * S, k = 1 + .12 * noise(X * 5 + s, b * 5, Z * 5) * (i % 3 ? 1 : 1.6), c = MOSSC[(noise(X * 3 + s, b * 3, Z * 3) * 4.2 | 0) % 4], g = (.82 + .24 * b) * rr(.92, 1.08); q.push(x + X * r * k, y + b * r * .78 * k, z + Z * r * k, X, b, Z, Z, 0, -X, e, e, c[0] * g, c[1] * g, c[2] * g, 0, K.BODY, 0); } };
export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export function zone(id, name, r, k, o) {
  const c = C(k), R = all(k)[r], spots = o.spots.map(p => ({ ru: .55, rv: .8, h: 1.4, el: .72, ...p, v: c + p.v, stand: [p.u + .8, c + p.v] })), start = [-14 + 14 * r, c];
  // 能凑近看的地方铲平一点，除非写了 keep
  const raw = (x, z, u, v) => { let h = land(x, z, u, v); for (const p of spots) if (!p.keep) { const d = Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv); if (d < 2) h = lerp(h, flatIce(p.u, p.v) + .28 * snowy(p.u, p.v) + (flatIce(u, v) - flatIce(p.u, p.v)) * .5, sm(2, 1.15, d)); } return h; };
  for (const p of spots) p.rim ??= Math.max(p.keep ? surf(...XZ(p.u, p.v), p.u, p.v) : raw(...XZ(p.u, p.v), p.u, p.v)) + (p.lift || 0);
  return { id, name, k, c, start, spots, lights: [], raw, tint: (x, y, z, ny, lv, u, v) => ground(x, y, z, ny, u, v), grain, dry: 1, fill: waterAt, lift: [1.0, .6, .45][r], soft: null, smoky: 1, R, build: function* (g, h, w) { if (o.build) yield* o.build(g, h, w, c, R, spots); yield* skin(h, R, spots, r, c); } };
}
// 每块地都有的：冰渣、灰里的碎石、石头脊、散在灰带里的苔藓球
function* skin(h, R, S, r, c) {
  const near = (u, v) => crack(u, v) || waterAt(u, v) > -8 || Math.hypot(u - MOU[0], v - MOU[1]) < 1.8;
  yield* plant(R, S, 9000, 700, (u, v) => !near(u, v) && dusty(u, v) > .3 && rnd() < .7, (x, z, y) => stone(h, x, y, z, rr(.02, .07)));
  yield* plant(R, S, 900, 34, (u, v) => !near(u, v) && dusty(u, v) > .5, (x, z, y) => stone(h, x, y, z, rr(.09, .18)), 1.6);
  yield* plant(R, S, 6000, 520, (u, v) => till(u, v) > .4, (x, z, y) => stone(h, x, y, z, rnd() < .06 ? rr(.35, .75) : rr(.06, .24)));
  yield* plant(R, S, 1200, 46, (u, v) => !near(u, v) && dusty(u, v) > .55 && Math.abs(v + 12) < 13 && noise(u * .5, 4, v * .5) > .42, (x, z, y) => { const q = rr(.08, .15); if (rnd() < .5) { h.in(x, y - .02, z).cyl(q * .55, q * .8, .10, m(ICE.top, ICE.pale), .03).out(); y += .08; } mossball(h, x, y + q * .7, z, q, x); }, 1.5);
  yield* plant(R, S, 5000, 420, (u, v) => !near(u, v) && dusty(u, v) < .3 && till(u, v) < .2 && snowy(u, v) < .3, (x, z, y) => bx(h, x, y + .01, z, rr(.04, .12), rr(.03, .07), rr(.04, .10), rnd() < .3 ? ICE.blue : [240, 248, 252], .024, rr(0, 3), rr(-.3, .3)));
}
