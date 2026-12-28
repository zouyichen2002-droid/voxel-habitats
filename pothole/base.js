// 沙漠水洼共用的东西：石头的大地势和红白条纹、每个坑的水位、薄土和结皮的颜色、几样沙漠里的草木。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb, bush } from '../engine/land.js';
import { CFG } from '../engine/cfg.js';
export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });

/* ---------- 日子和水位 ---------- */
// 雨后第几天 ↔ 滑杆
export const day = s => 60 * Math.pow(Math.max(0, (s - .08) / .92), 1.5), D = d => .08 + .92 * Math.pow(Math.max(0, d) / 60, 2 / 3);
// 每个坑：第几排第几列，中心 (u, 相对列中心的 b)，两个半径，满的时候水面多高 y，多深 d，每天落多少 r（米），坑壁多陡 p
export const POOLS = {
  s1: { r: 0, k: 3, u: -15.6, b: -3.2, ru: .95, rv: 1.35, y: 2.66, d: .13 }, s2: { r: 0, k: 3, u: -13.2, b: .2, ru: 1.15, rv: 1.7, y: 2.46, d: .18 }, s3: { r: 0, k: 3, u: -10.8, b: 3.4, ru: 1.0, rv: 1.55, y: 2.20, d: .24 },
  w1: { r: 0, k: 4, u: -13.4, b: -.6, ru: 1.9, rv: 3.0, y: 2.86, d: .10, p: 5 }, w2: { r: 0, k: 4, u: -16.6, b: 3.6, ru: 1.0, rv: 1.5, y: 3.0, d: .16 },
  p1: { r: 1, k: 2, u: -2.6, b: -3.4, ru: 1.6, rv: 2.0, y: 1.30, d: .12, p: 5 }, p2: { r: 1, k: 2, u: 1.0, b: .9, ru: 1.7, rv: 2.4, y: 1.24, d: .20, p: 4 }, p3: { r: 1, k: 2, u: -3.0, b: 3.7, ru: 1.4, rv: 1.6, y: 1.32, d: .30, p: 3 }, p4: { r: 1, k: 2, u: 4.0, b: -3.6, ru: 1.0, rv: 1.4, y: 1.18, d: .16 },
  big: { r: 1, k: 3, u: .1, b: 0, ru: 4.6, rv: 5.35, y: 1.20, d: .56, p: 4.5 },
  tj: { r: 1, k: 4, u: -.4, b: .2, ru: 3.0, rv: 3.7, y: .96, d: 1.55, rate: .008, p: 9 }, t2: { r: 1, k: 4, u: 4.4, b: -4.1, ru: .85, rv: 1.1, y: 1.16, d: .26 },
  a1: { r: 1, k: 5, u: 2.6, b: -3.2, ru: 1.3, rv: 1.9, y: 1.14, d: .26 }, a2: { r: 1, k: 5, u: 4.2, b: 3.8, ru: .8, rv: 1.2, y: 1.10, d: .14 },
  g1: { r: 1, k: 6, u: -1.4, b: .6, ru: 1.5, rv: 2.8, y: .62, d: .16, rate: 0 },
  m1: { r: 2, k: 1, u: 10.6, b: 0, ru: 2.4, rv: 4.4, y: .22, d: .22, p: 7 },
  t1: { r: 2, k: 2, u: 11.0, b: .2, ru: 2.0, rv: 3.8, y: .20, d: .42, p: 3 },
  f1: { r: 2, k: 5, u: 12.6, b: 2.6, ru: 1.4, rv: 2.6, y: -.02, d: .28, p: 3 },
  sp: { r: 2, k: 3, u: 10.6, b: 0, ru: 2.0, rv: 3.3, y: -.04, d: .85, rate: .007, p: 4 },
  dp: { r: 2, k: 6, u: 11.2, b: -.2, ru: 2.4, rv: 4.2, y: .06, d: .40, rate: 0, p: 3 }
};
for (const k in POOLS) { const q = POOLS[k]; q.id = k; q.v = C(q.k) + q.b; q.p ??= 3.2; q.rate ??= .010; q.dry = q.rate ? D(q.d / q.rate) : 2; }
// 到坑中心的远近，坑沿正好是 1，沿不圆
export const rho = (q, u, v) => { const a = (u - q.u) / q.ru, b = (v - q.v) / q.rv, r = Math.hypot(a, b); if (r > 1.9) return r; const A = Math.atan2(b, a); return r / (1 + .10 * Math.sin(A * 2 + q.v) + .07 * Math.sin(A * 3 + q.u * 2) + .04 * Math.sin(A * 5 + q.v * 3)); };
// 滑杆在 s 时，这个坑的水面。干了是 -9
export const level = (id, s) => { const q = POOLS[id]; if (s < .02) return q.rate ? (q.rate === .010 ? -9 : q.y - 60 * q.rate) : q.y; const lo = q.rate === .010 ? q.y - q.d : q.y - 60 * q.rate; if (s < .08) return lerp(lo, q.y, (s - .02) / .06); const l = q.y - day(s) * q.rate; return l < q.y - q.d + .004 ? -9 : l; };
// 冲沟：河床的中线、宽窄、高低。只有下大雨那一阵有水
export const washU = v => 16.4 + .9 * Math.sin(v * .13 + .6) + .4 * Math.sin(v * .31), washW = v => 2.0 + 1.1 * sm(9, 0, Math.abs(v - 14)), bedY = v => -.62 - .0024 * (42 - v);
export const flood = s => .34 * sm(.025, .06, s) * sm(.135, .085, s);
export const DIAL = { s: CFG.dial.start };
const IDX = new Map(); // 每一格属于哪个坑：算一次就够
const zoneFill = (r, k) => { const list = Object.values(POOLS).filter(q => q.r === r && q.k === k), u0 = -21 + 14 * r, v0 = C(k) - 7, map = new Int8Array(401 * 401).fill(-1), T = r === 2; let lev = null, at = -1, wash = 0; return (u, v) => {
  if (at !== DIAL.s) { at = DIAL.s; lev = list.map(q => level(q.id, at)); wash = flood(at); }
  const i = Math.floor((u - u0) / .035) * 401 + Math.floor((v - v0) / .035); let q = map[i]; if (q === undefined) return -9; if (q === -1) { q = 0; for (let j = 0; j < list.length; j++) if (rho(list[j], u, v) < 1.14) { q = j + 1; break; } if (!q && T && Math.abs(u - washU(v)) < washW(v) + 1.2) q = 100; map[i] = q; }
  return q === 0 ? -9 : q === 100 ? (wash > .01 ? Math.round((bedY(v) + wash) * 50) / 50 : -9) : lev[q - 1]; }; };

/* ---------- 地势 ---------- */
const TOP = [1.75, 2.05, 2.75, 2.55, 2.95, 3.5, 3.0], MID = [1.02, 1.14, 1.27, 1.24, 1.22, 1.16, .74];
const along = (A, v) => { const f = clamp((v + 42) / 14, 0, 5.9999), i = f | 0, t = f - i; return lerp(A[i], A[i + 1], t * t * (3 - 2 * t)); };
export const soilAmt = (u, v) => sm(-19, -31, v + (fbm(u * .13 + 3, 2, v * .13) - .5) * 16 + (u > 6 ? 5 : 0));
// 崖脚在哪个 u：越靠右崖越陡，最右边凹进去一个壁龛
export const cliff = v => sm(19, 24, v), foot = v => lerp(-4.8, -8.6, cliff(v)) - 2.4 * Math.exp(-(((v - 42) / 4.2) ** 2)) + .5 * Math.sin(v * .5);
const terr = (h, k) => { const s = .32, t = h / s, i = Math.floor(t), f = t - i; return lerp(h, (i + sm(.50, .98, f)) * s, k); };
export const land = (x, z, u, v) => {
  const so = soilAmt(u, v), cl = cliff(v), f0 = foot(v), w = lerp(5.0, .85, cl), a = sm(f0, f0 - w, u), n = fbm(u * .16 + 7, 2, v * .16) - .5;
  let top = along(TOP, v) + n * .7 + 1.2 * Math.exp(-(((u + 14.2) / 4.0) ** 2 + ((v + 14) / 4.8) ** 2)) , mid = along(MID, v) + n * .30; let h = lerp(mid, top, a);
  const b = sm(6.0, 8.9, u + (noise(v * .3, 4, 2) - .5) * 1.4), wsh = lerp(.24, bedY(v), sm(washW(v) + 1.5, washW(v) - .5, Math.abs(u - washU(v)))) + .22 * sm(18.6, 21, u) + n * .16; h = lerp(h, wsh, b);
  h = terr(h, .85 * (1 - so) * (1 - sm(9.5, 12, u))); h += (fbm(u * .9 + 2, 5, v * .9) - .5) * .06 * (1 + so); return pools(h, u, v);
};
const LIST = Object.values(POOLS);
const pools = (h, u, v) => { for (const q of LIST) { if (Math.abs(u - q.u) > q.ru * 2.1 || Math.abs(v - q.v) > q.rv * 2.1) continue; const d = rho(q, u, v); if (d >= 1.75) continue; if (d > 1) h = lerp(q.y + .05 + .05 * (d - 1), h, sm(1.12, 1.75, d)); else h = Math.min(q.y + .05, q.y + .05 - (q.d + .05) * (1 - Math.pow(d, q.p)) + (q.d > .3 ? (noise(u * 2, 3, v * 2) - .5) * .05 * (1 - d) : 0)); } return h; };
export const inPool = (u, v) => { for (const q of LIST) { if (Math.abs(u - q.u) > q.ru * 1.5 || Math.abs(v - q.v) > q.rv * 1.5) continue; const d = rho(q, u, v); if (d < 1.12) return [q, d]; } return null; };
// 把一处压平到 y。list：[[u, v, 内圈, 外圈, y], …]
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };
// 把几处舞台踩平，高度就用那里原来的地面。list：[[u, 相对 b, 内圈, 外圈], …]
export const pads = (k, list) => { let L; return (h, u, v) => { L ||= list.map(([a, b, r0 = .75, r1 = 1.5]) => [a, C(k) + b, r0, r1, land(...XZ(a, C(k) + b), a, C(k) + b)]); return flat(h, u, v, L); }; };
// 切开一道竖着的剖面：线在 u0，v 从 v0-W 到 v0+W；后面垫到 top，前面挖到 bot
export const cut = (h, u, v, u0, v0, W, top, bot, back = 1.6) => { const a = sm(W + .5, W, Math.abs(v - v0)); if (!a) return h; if (u <= u0) return lerp(h, top, a * sm(u0 - back - .8, u0 - back, u)); h = lerp(h, bot, a * sm(u0 + 2.1, u0 + 1.2, u)); return Math.min(h, lerp(h, bot + .15 * (u - u0), a * sm(u0 + 6, u0 + 4, u))); };

/* ---------- 颜色 ---------- */
export const COL = { cream: [206, 164, 120], sand: [204, 142, 98], salm: [206, 128, 88], red: [180, 90, 60], dark: [150, 78, 56], soil: [214, 140, 98], silt: [206, 178, 134], crust: [104, 78, 66], black: [64, 54, 50], film: [96, 112, 92], pale: [236, 224, 200], wash: [208, 140, 96] };
// 石头的条纹：古代沙丘一层层斜着铺下来的
export const strata = (y, u, v) => { const w = y * 2.0 + 6.5 * fbm(u * .055 + 3, 1, v * .055) + .10 * v - .05 * u, a = clamp(.52 + .38 * Math.sin(w * 1.75) + .5 * (noise(w * 3.1 + 20, 3, 1) - .5)), t = w * 2.6 - Math.floor(w * 2.6); let c = a < .40 ? mix(COL.cream, COL.sand, sm(.16, .40, a)) : a < .60 ? mix(COL.sand, COL.salm, sm(.40, .60, a)) : mix(COL.salm, COL.red, sm(.60, .80, a)); return t < .17 ? c.map(q => q * .84) : t > .84 ? c.map(q => Math.min(255, q * 1.05)) : c; };
export const crustc = (u, v, y) => { const n = noise(u * 1.7 + 3, 2, v * 1.7), f = fbm(u * .5 + 9, 4, v * .5); return mix(mix(COL.crust, COL.black, sm(.45, .72, n)), [150, 112, 88], sm(.55, .35, f) * .6); };
export function ground(x, y, z, ny, u, v) {
  let c = strata(y, u, v); const so = soilAmt(u, v), n = noise(u * 2.3, 6, v * 2.3); if (ny < .80) c = mix(c, COL.red, sm(.82, .45, ny) * .45);
  if (so > .02) { const e = sm(.35, .65, so + (n - .5) * .3), k = sm(.40, .56, fbm(u * .26 + 12, 3, v * .26)); c = mix(c, mix(COL.soil, crustc(u, v, y), k * .92), e); }
  if (cliff(v) > .3 && ny < .7 && y > 1.2) { const s = noise(v * 1.3 + 4, 1, 1) * .7 + noise(v * 4.1, 2, 2) * .3; c = mix(c, [58, 46, 46], sm(.50, .66, s) * sm(1.4, 2.6, y) * .88); }
  const w = Math.abs(u - washU(v)) - washW(v); if (u > 8) { const s = sm(1.7, .2, w + (n - .5) * .8), a = sm(8.8, 11.5, u + (n - .5) * 1.5); c = mix(c, mix(COL.wash, COL.cream, sm(.45, .75, noise(u * .8, 8, v * .5)) * .35), Math.max(s, a * .72)); }
  const p = inPool(u, v); if (p) { const [q, d] = p, dep = q.y - y; if (dep > -.03) { const ring = sm(.05, .0, Math.abs(dep - .012)) * .8; c = mix(c, mix(COL.film, COL.silt, sm(.30, .75, 1 - d + (n - .5) * .3)), sm(-.02, .05, dep) * .82); if (q.id === 'big') c = mix(c, [58, 100, 116], sm(.12, .5, dep) * .55); if (q.d > 1) c = mix(c, [70, 84, 80], sm(.3, 1.2, dep) * .75); c = mix(c, COL.pale, ring); } }
  return c;
}
export const grain = (o, x, z, u, v, y) => { const k = .35; o.bx = (noise(x * 15, 3, z * 15) - .5) * k; o.bz = (noise(x * 15 + 40, 3, z * 15) - .5) * k; o.su = o.sv = 1.06; };

export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inSpot = (S, u, v, k = 1.15) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
export const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.0;
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], R = all(k)[r];
  const spots = o.spots.map(p => ({ ru: .5, rv: .75, h: 1.4, el: .72, ...p, v: c + p.v, stand: [Math.min(R[1] - .5, p.u + 1.1), c + p.v] }));
  const raw = (x, z, u, v) => { const h = land(x, z, u, v); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; };
  for (const p of spots) if (p.rim === undefined) { const q = inPool(p.u, p.v), [x, z] = XZ(p.u, p.v); p.rim = q && q[1] < .97 ? level(q[0].id, .25) : raw(x, z, p.u, p.v); if (p.rim < -8) p.rim = q[0].y; p.rim += p.lift || 0; }
  return { id, name, k, c, start, spots, lights: [], raw, tint: (x, y, z, ny, lv, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; return mix(a, o.tint(a, x, y, z, ny, u, v, v - c), sm(.1, 1.8, inner(R, x, z, u, v))); }, grain, dry: 1, fill: zoneFill(r, k), lift: [1.0, .55, .4][r], soft: null, smoky: 1, R, build: function* (g, h, w) { if (o.build) yield* o.build(g, h, w, c, R, spots); yield* skin(h, w, R, spots, r, c); } };
}

/* ---------- 石头皮：台阶边上翘起来的薄片、一摊摊地衣、碎渣 ---------- */
const LICH = [[[226, 140, 58], [196, 100, 44]], [[168, 176, 140], [134, 146, 116]], [[84, 74, 70], [60, 52, 54]], [[214, 196, 96], [184, 162, 72]]];
function* skin(h, w, R, S, r, c) {
  const near = (u, v) => S.some(p => p.el < .5 ? Math.abs(v - p.v) < 2.4 && u > p.u - .5 && u < p.u + 3.8 : Math.hypot(u - p.u, v - p.v) < 1.15) || inPool(u, v), wet = (u, v) => u > 8 && Math.abs(u - washU(v)) < washW(v) + .5; let n = 0, q = 0;
  for (let i = 0; i < 14000 && n < 430; i++) { if (++q % 300 === 0) yield; const u = rr(R[0] + .2, R[1] - .2), v = rr(c - 6.8, c + 6.8); if (near(u, v) || wet(u, v) || soilAmt(u, v) > .55) continue; const [x, z] = XZ(u, v), y = height(x, z), d = y - height(...XZ(u + .2, v)); if (d < .022 || d > .5) continue; const k = rr(.10, .26); ob(h, x, y + .008, z, k, .035, k * rr(.55, .85), strata(y + rr(-.1, .2), u, v).map(e => e * rr(.80, 1.02)), .034, rr(-.4, .4)); n++; }
  // 台阶底下、低洼处积着的碎渣，还有缝里的几撮干草
  for (let i = 0, t = 0; i < 9000 && t < 1000; i++) { if (++q % 300 === 0) yield; const u = rr(R[0] + .2, R[1] - .2), v = rr(c - 6.8, c + 6.8); if (near(u, v)) continue; const g = noise(u * 1.1 + 9, 2, v * 1.1); if (g < .46) continue; const [x, z] = XZ(u, v), y = height(x, z), k = rr(.030, .055); ob(h, x, y + k * .3, z, k, k * .7, k * rr(.7, 1.1), [COL.red, COL.salm, COL.cream, COL.dark, [188, 168, 150]][rnd() * 5 | 0].map(e => e * rr(.85, 1.08)), .020); t++; }
  for (let i = 0, t = 0; i < 1500 && t < 70; i++) { if (++q % 60 === 0) yield; const u = rr(R[0] + .3, R[1] - .3), v = rr(c - 6.7, c + 6.7); if (near(u, v) || wet(u, v) || noise(u * .6 + 3, 9, v * .6) < .56) continue; const [x, z] = XZ(u, v); tuft(w, x, z, rr(.14, .30), 11, [158, 160, 96], [228, 206, 142], .45); t++; }
  for (let i = 0; i < 1000; i++) { if (++q % 60 === 0) yield; const u = rr(R[0] + .3, R[1] - .3), v = rr(c - 6.7, c + 6.7), g = noise(u * .7 + 4, 6, v * .7); if (g < .45 || near(u, v) || wet(u, v) || soilAmt(u, v) > .4 || (r === 2 && u > 13)) continue; const L = LICH[Math.min(3, noise(u * .4, 8, v * .4) * 4.4 | 0)], e = rr(.05, .15), N = Math.round(e * e * 2600); for (let j = 0; j < N; j++) { const a = j * 2.4, f = Math.sqrt((j + .5) / N), k = e * f * (1 + .25 * Math.sin(a * 3 + u * 9)), U = u + Math.cos(a) * k, V = v + Math.sin(a) * k; if (f < .35 && e > .10) continue; const [x, z] = XZ(U, V), cc = f > .72 ? L[0] : L[1], b = rr(.88, 1.08); h.push(x, height(x, z) + .024, z, 0, 1, 0, 1, 0, 0, .026, .026, cc[0] * b, cc[1] * b, cc[2] * b, 0, K.BODY, 0); } }
}

/* ---------- 摆东西的帮手 ---------- */
// 一整块石头：[x0,x1,y0,y1,z0,z1] 里一格一格问 inside，只画露在外面的面。x 朝右，z 朝镜头，y 从地面算起
export function* rock(h, u, v, y, [x0, x1, a0, a1, z0, z1], s, inside, col) { const [X, Z] = XZ(u, v); h.in(X, y, Z, YAW); let n = 0; for (let x = x0 + s / 2; x < x1; x += s) { if (++n % 4 === 0) yield; for (let e = a0 + s / 2; e < a1; e += s) for (let z = z0 + s / 2; z < z1; z += s) { if (!inside(x, e, z)) continue; for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (!inside(x + a * s, e + b * s, z + c * s)) { const q = (col ? col(x, e, z, b, c) : strata(y + e, u + z, v + x)), k = rr(.95, 1.05); h.push(x + a * s * .4, e + b * s * .4, z + c * s * .4, a, b, c, a ? 0 : 1, 0, a ? 1 : 0, s * .56, s * .56, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } } } h.out(); }
// 竖着的一面，正对镜头：线在 u0，v 从 v0-W 到 v0+W，高从 y0 到 y1。col(x, y) 给颜色
export function* face(h, u0, v0, W, y0, y1, col, sp = .024, cap = 0) { const [X, Z] = XZ(u0, v0); h.in(X, 0, Z, YAW); let n = 0; for (let x = -W + sp / 2; x < W; x += sp) { if (++n % 8 === 0) yield; for (let y = y0 + sp / 2; y < y1; y += sp) { const q = col(x, y); if (!q) continue; const k = rr(.95, 1.05); h.push(x, y, .03 + (q[3] || 0), 0, 0, 1, 1, 0, 0, sp * .85, sp * .85, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } for (let z = 0; z > -cap; z -= sp) { const q = strata(y1, u0 + z, v0 + x), k = rr(.95, 1.05); h.push(x, y1 + .004, z, 0, 1, 0, 1, 0, 0, sp * .85, sp * .85, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } } h.out(); }
// 在 R 里试 n 次，最多 max 个，避开观察点
export const plant = (R, S, n, max, ok, f, gap = 1.1) => scatter(R, n, max, (x, z, y, u, v) => { if (inSpot(S, u, v, gap) || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
export const bx = (q, x, y, z, w, h, d, c, sp = .024, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).box(w, h, d, m(c, c.map(v => v * .90)), sp).out();
export const ob = (q, x, y, z, a, b, c, col, sp = .022, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).ball(a, b, c, m(col, col.map(v => v * .88)), sp).out();
// 一块圆石头
export const stone = (h, u, v, r, c = COL.salm, f = .6) => { const [x, z] = XZ(u, v), y = height(x, z); h.in(x, y + r * f * .35, z, rr(0, 3), rr(-.2, .2)).ball(r, r * f, r * rr(.7, 1.1), m(c, c.map(q => q * .86)), .036).out(); };
// 碎石片
export function* rubble(h, S, R, n, ok = () => 1, r = [.05, .22]) { yield* plant(R, S, n * 3, n, (x, z, y, u, v) => !inPool(u, v) && ok(u, v, y), (x, z, y, u, v) => stone(h, u, v, rr(...r) * (rnd() < .8 ? .6 : 1), strata(y + rr(-.6, .6), u, v).map(q => q * .92), rr(.35, .7))); }
// 薄土上的老结皮：一个个黑黑的小尖，高的十来厘米，矮的一格
export function* knobs(h, R, S, ok, gap = .11, H = .11) { let i = 0; for (let v = R[2] + .1; v < R[3]; v += gap) { if (++i % 3 === 0) yield; for (let u = R[0] + .1; u < R[1]; u += gap) { const U = u + rr(-.05, .05), V = v + rr(-.05, .05), k = ok(U, V); if (!k || rnd() > k || inSpot(S, U, V, .95)) continue; const [x, z] = XZ(U, V), y = height(x, z), t = noise(U * 3, 1, V * 3), l = H * (.35 + 1.1 * t) * k, c = crustc(U, V, y), q = t > .62 ? 1.12 : .92, W = .035 + .03 * t; h.in(x, y - .01, z, rr(0, 3)).cyl(W, W * .45, l + .02, m(c.map(e => e * q), c.map(e => e * q * .85)), .034).out(); if (t > .60 && rnd() < .32) { const L = [[196, 190, 164], [204, 178, 92], [196, 126, 104], [112, 130, 78]][noise(U * .9, 5, V * .9) * 4 | 0]; h.push(x, y + l + .02, z, 0, 1, 0, 1, 0, 0, .034, .034, ...L, 0, K.BODY, 0); } } } }
// 草丛：直直的细叶子
export const tuft = (w, x, z, H, n, c0, c1, lie = .35, W = .012) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.6, 1.1), S = Math.max(3, Math.round(l / .05)), b = lie * rr(.4, 1.3); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(x + Math.cos(a) * b * l * f * f, y + l * f, z + Math.sin(a) * b * l * f * f, 0, 1, 0, Math.cos(a) * b * f, 1, Math.sin(a) * b * f, l / S * .6, W * (1.2 - .6 * f), lerp(c0[0], c1[0], f), lerp(c0[1], c1[1], f), lerp(c0[2], c1[2], f), 1, K.LEAF, .2 * f); } } };
// 丝兰：一圈硬尖叶，偶尔一根花柱
export const yucca = (h, x, z, s = 1, fl = 0) => { const y = height(x, z); for (let i = 0; i < 26; i++) { const a = i * 2.4, up = .35 + .65 * (i / 26), L = s * rr(.36, .50), k = rr(.85, 1.1), S = 10; for (let j = 0; j < S; j++) { const f = (j + .5) / S; h.push(x + Math.cos(a) * L * f * (1.1 - up * .85), y + .04 + L * f * up, z + Math.sin(a) * L * f * (1.1 - up * .85), 0, .8, .3, Math.cos(a), up, Math.sin(a), L / S * .7, .020 * (1.2 - .7 * f), 142 * k, 164 * k, 112 * k, 0, K.BODY, 0); } } if (fl) { limb(h, [[x, y, z], [x, y + .5 * s, z], [x + .02, y + 1.0 * s, z]], .020, .014, m([164, 176, 110]), .03); for (let i = 0; i < 26; i++) { const a = i * 2.4, f = i / 26; ob(h, x + Math.cos(a) * .07, y + (.55 + .5 * f) * s, z + Math.sin(a) * .07, .035, .045, .035, [248, 242, 216], .026); } } };
// 灌木：木杆子加一团小叶子
export const shrub = (h, w, u, v, H, R, leaf, wood = [130, 112, 100], n = 1) => { const [x, z] = XZ(u, v), y = height(x, z) - .03; for (let i = 0; i < 7; i++) { const a = i * .9 + rr(-.2, .2), l = R * rr(.5, .95); limb(h, [[x, y, z], [x + Math.cos(a) * l * .5, y + H * .5, z + Math.sin(a) * l * .5], [x + Math.cos(a) * l, y + H * rr(.7, 1), z + Math.sin(a) * l]], .022, .012, m(wood), .030); } bush(w, x, y + H * .62, z, R, H * .42, R, Math.round(R * R * 900 * n), .034, (b, q) => leaf.map(c => Math.min(255, c * (.82 + .36 * q + .10 * b))), .12, -.6); };
export const LEAFS = { black: [118, 124, 92], tea: [142, 168, 92], salt: [176, 184, 158], sage: [164, 178, 156], juni: [92, 122, 78], pine: [104, 138, 84], green: [96, 160, 78] };
// 摩门茶：没有叶子的绿杆子，一节一节
export const tea = (h, x, z, H = .5, n = 26) => { const y = height(x, z) - .02; for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.6, 1.05), b = rr(.05, .42), k = rr(.85, 1.1); for (let j = 0; j < 12; j++) { const f = (j + .5) / 12, c = j % 4 === 3 ? [116, 112, 74] : LEAFS.tea; h.push(x + Math.cos(a) * b * l * f, y + l * f, z + Math.sin(a) * b * l * f, 0, .7, .4, Math.cos(a) * b, 1, Math.sin(a) * b, l / 12 * .6, .014, c[0] * k, c[1] * k, c[2] * k, 0, K.BODY, 0); } } };
// 犹他刺柏：扭着的灰树干，一半枝子是死的
export function juniper(h, w, u, v, H, o = {}) { const [x, z] = XZ(u, v), y = height(x, z) - .1, r = o.r || .22, bk = m([150, 122, 104], [112, 90, 80], { grain: .2, f: 4 }), dead = m([190, 178, 162], [152, 140, 128], { grain: .16, f: 4 }), t = [x + .25, y + H * .42, z - .1]; limb(h, [[x, y, z], [x - .12, y + H * .2, z + .1], t], r * 1.15, r * .75, bk, .045); SOLID.push({ x, z, r }); const N = o.n || 9; for (let i = 0; i < N; i++) { const a = i * 2.4 + .4, D0 = i % 4 === 1, R = H * rr(.26, .44) * (D0 ? 1.1 : 1), Y = y + H * (.48 + .40 * (i / N)) + rr(-.1, .1), e = [x + Math.cos(a) * R, Y, z + Math.sin(a) * R]; limb(h, [t.map((q, j) => lerp([x, y, z][j], q, .55 + .4 * i / N)), [lerp(t[0], e[0], .5), Y - .15 * H * .3, lerp(t[2], e[2], .5)], e], r * .45, .03, D0 ? dead : bk, .045); if (!D0) { const s = H * rr(.15, .21); bush(w, e[0], e[1] + s * .2, e[2], s, s * .72, s, Math.round(s * s * 1500), .058, (b, q) => LEAFS.juni.map(c => c * (.72 + .5 * q + .16 * b)), .10, -.7); } else for (let j = 0; j < 4; j++) limb(h, [e, [e[0] + rr(-.3, .3), e[1] + rr(0, .3), e[2] + rr(-.3, .3)]], .022, .012, dead, .035); } }
// 羽毛一样的蕨、贴墙的草：给悬泉花园用。墙在哪边由 dir 给
export const fern = (w, x, y, z, L, a, c = [104, 176, 84]) => { const S = Math.round(L / .04), X = Math.cos(a), Z = Math.sin(a); for (let i = 0; i < S; i++) { const f = (i + .5) / S, px = x + X * L * f * .8, pz = z + Z * L * f * .8, py = y + L * (.35 * f - .75 * f * f); w.push(px, py, pz, 0, 1, 0, X, 0, Z, .022, .008, 70, 50, 44, 1, K.LEAF, .1); for (const q of [-1, 1]) for (let j = 1; j < 3; j++) { const g = j * .032 * (1.2 - f), k = rr(.82, 1.12); w.push(px - Z * q * g, py - .006 * j, pz + X * q * g, 0, 1, .1, X, 0, Z, .022, .018, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .15); } } };
// 干了的坑底：一块块翘起来的泥。水干了才露出来
export function* mudplates(h, id, S = [], c = [206, 178, 142], gap = .26) { const q = POOLS[id], n = Math.ceil(q.rv * 2.4 / gap), P = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const u = q.u + (i - n / 2) * gap + rr(-.05, .05), v = q.v + (j - n / 2) * gap + rr(-.05, .05); if (rho(q, u, v) < .80 && !inSpot(S, u, v, 1)) P.push([u, v]); } let t = 0; for (const [u, v] of P) { if (++t % 30 === 0) yield; const [x, z] = XZ(u, v), y = height(x, z), k = rr(.88, 1.06), a = rr(0, 1.5); for (const [w0, w1] of [[Math.max(.02, q.dry + .01 * rnd()), 0], [0, .067]]) { h.when(w0, w1); h.in(x, y + .012, z, a, rr(-.10, .10), rr(-.10, .10)).box(gap * .80, .030, gap * .78, m(c.map(e => e * k), c.map(e => e * k * .92)), .034).out(); h.when(); } } }
// 冲沟那一长条：河床上的卵石、水纹、漂来的枯木，对岸的灌木和草
export function* front(h, w, c, S = []) {
  yield* plant([13.6, 19.2, c - 6.9, c + 6.9], S, 3200, 700, (x, z, y, u, v) => Math.abs(u - washU(v)) < washW(v) + .3 && noise(u * .7, 6, v * .45) > .52, (x, z, y, u, v) => { const r = rr(.035, rnd() < .3 ? .15 : .09); ob(h, x, y + r * .25, z, r, r * .6, r * rr(.7, 1.1), [[206, 118, 84], [234, 210, 176], [168, 96, 72], [150, 140, 136], [222, 166, 120]][rnd() * 5 | 0], .034); });
  for (let i = 0; i < 3; i++) { const v = c - 5 + i * 4.6 + rr(-1, 1), u = washU(v) + rr(-1.6, 1.4), [x, z] = XZ(u, v), a = rr(0, 6.28), L = rr(.5, 1.0); if (inSpot(S, u, v, 2)) continue; limb(h, [[x - Math.cos(a) * L, height(x - Math.cos(a) * L, z - Math.sin(a) * L) + .05, z - Math.sin(a) * L], [x, height(x, z) + .10, z], [x + Math.cos(a) * L, height(x + Math.cos(a) * L, z + Math.sin(a) * L) + .07, z + Math.sin(a) * L]], .06, .035, m([196, 178, 158], [160, 142, 126]), .04); }
  for (let i = 0; i < 4; i++) { const v = c - 5.4 + i * 3.5 + rr(-.8, .8), u = rr(18.9, 20.2); if (!inSpot(S, u, v, 2)) shrub(h, w, u, v, rr(.5, .9), rr(.36, .6), [LEAFS.salt, LEAFS.sage, LEAFS.salt, LEAFS.green][i]); }
  yield* plant([13.2, 20.4, c - 6.8, c + 6.8], S, 700, 70, (x, z, y, u, v) => Math.abs(u - washU(v)) > washW(v) + .4 && noise(u, 8, v) > .42, (x, z) => tuft(w, x, z, rr(.22, .48), 13, [170, 168, 100], [230, 210, 146], .4));
}
export { XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb, bush, THREE };
