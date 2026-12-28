// 沙丘与河共用的东西：河道和沙洲、两道沙丘、一年里的水、沙子的颜色、针叶树和柳树、雪和冰。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, pool, clamp, lerp, mix, SOLID, ZONES } from '../engine/coast.js';
import { CELL } from '../engine/grid.js';
import { scatter } from '../engine/growth.js';
import { limb } from '../engine/land.js';
import { river, gw, START, MD } from './years.js';
export { XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb, THREE, river, gw, START, MD };
export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });

/* ---------- 河：中线、半宽。上游一股，中段散成辫子，下游又收拢 ---------- */
const LINE = [[-24, -39.4, 1.9], [-16.5, -38.6, 1.9], [-12, -34.4, 2.0], [-10.4, -28.4, 2.1], [-8.4, -22, 2.7], [-3.6, -16.6, 4.2], [1, -10, 6.2], [5, -2, 7.6], [8.6, 7, 8.2], [11.6, 16, 7.8], [12.4, 26, 7.0], [11.2, 35, 5.2], [13, 43, 4.1], [17, 51, 4.0]];
const CV = new THREE.CatmullRomCurve3(LINE.map(p => new THREE.Vector3(p[0], p[2], p[1]))), NP = 520, PT = Array.from({ length: NP + 1 }, (_, i) => CV.getPoint(i / NP)), ST = [0]; for (let i = 1; i <= NP; i++) ST.push(ST[i - 1] + Math.hypot(PT[i].x - PT[i - 1].x, PT[i].z - PT[i - 1].z));
// 每 25 厘米一格记下：离水边多远（负的在河里）、沿河走了多远、横着在哪（-1 到 1，正的是里面那岸）
const GS = .25, GU = 172, GV = 396, G0 = -21.4, G1 = -49.4, FD = new Float32Array(GU * GV).fill(99), FS = new Float32Array(GU * GV), FN = new Float32Array(GU * GV);
for (let i = 0; i <= NP; i++) { const p = PT[i], q = PT[Math.min(NP, i + 1)], o = PT[Math.max(0, i - 1)], tu = q.x - o.x, tv = q.z - o.z, l = Math.hypot(tu, tv) || 1, nu = -tv / l, nv = tu / l, R = p.y + 9; for (let j = Math.max(0, Math.floor((p.z - R - G1) / GS)); j <= Math.min(GV - 1, (p.z + R - G1) / GS); j++) for (let a = Math.max(0, Math.floor((p.x - R - G0) / GS)); a <= Math.min(GU - 1, (p.x + R - G0) / GS); a++) { const du = G0 + a * GS - p.x, dv = G1 + j * GS - p.z, d = Math.hypot(du, dv) - p.y, k = j * GU + a; if (d < FD[k]) { FD[k] = d; FS[k] = ST[i]; FN[k] = (du * nu + dv * nv) / p.y; } } }
const look = (F, u, v) => { const a = clamp((u - G0) / GS, 0, GU - 1.001), b = clamp((v - G1) / GS, 0, GV - 1.001), i = a | 0, j = b | 0, x = a - i, y = b - j, o = j * GU + i; return (F[o] * (1 - x) + F[o + 1] * x) * (1 - y) + (F[o + GU] * (1 - x) + F[o + GU + 1] * x) * y; };
export const rivD = (u, v) => look(FD, u, v), rivS = (u, v) => look(FS, u, v), rivN = (u, v) => look(FN, u, v);
// 沿河 s 米、横着 n（-1 到 1）那一点在哪，水往哪边流
export const along = (s, n = 0) => { let i = 1; while (i < NP && ST[i] < s) i++; const p = PT[i], o = PT[i - 1], tu = p.x - o.x, tv = p.z - o.z, l = Math.hypot(tu, tv) || 1; return [p.x - tv / l * n * p.y, p.z + tu / l * n * p.y, tu / l, tv / l]; };
// 沙洲：[沿河多远, 横着哪儿, 半长, 半宽（占河的几成）, 顶有多高]
export const BARS = [[13, -.75, 3.2, .34, -.16], [27, .60, 4.2, .36, -.38], [35.5, -.62, 5.2, .30, -.17], [44, .18, 6.0, .34, .03], [47, .80, 3.4, .12, -.25], [54, -.58, 4.4, .20, -.23], [55, .60, 3.6, .15, -.34], [61.5, .06, 6.8, .27, .15], [65, -.78, 5.0, .13, -.12], [66.5, .68, 6.0, .17, -.06], [74, -.26, 6.4, .23, .10], [77.5, .36, 3.4, .13, -.30], [81, -.76, 3.6, .13, -.33], [84.5, .22, 5.0, .30, -.13], [92, -.36, 3.8, .26, -.27], [98, .30, 3.6, .30, -.40]];
const bed = (s, n, u, v) => {
  const w = noise(s * .34, 3, n * 2.2) - .5; let h = -.74 - .30 * noise(s * .16 + 9, 1, n * 3.1) + .05 * w; const q = noise(u * .42, 6, v * .42) - .5 + .5 * (noise(u * 1.1, 8, v * 1.1) - .5);
  for (const [a, b, L, W, top] of BARS) { const x = (s - a) / L, y = (n - b + .05 * Math.sin(s * .5)) / W; if (Math.abs(x) > 1.4 || Math.abs(y) > 1.5) continue; const r = Math.pow(Math.pow(Math.abs(x), 1.25) + Math.pow(Math.abs(y) * (x < 0 ? 1 - .25 * x : 1), 1.4), .74) + q * .72 - .16; if (r < 1.25) h = Math.max(h, lerp(h, top + .06 * q, sm(x > 0 ? 1.08 : 1.25, x > 0 ? .62 : .35, r))); }
  return h; };
export const inBar = (u, v) => { const s = rivS(u, v), n = rivN(u, v); for (const [a, b, L, W, top] of BARS) if (Math.hypot((s - a) / L, (n - b) / W) < .9) return top; return -9; };

/* ---------- 一年里会涨落的水洼。y 是最满时的水面，sw 会落多少，d 坑多深 ---------- */
export const POOLS = {
  sl: { u: -.6, v: 27.2, ru: 3.5, rv: 4.4, y: .64, sw: .50, d: .40 }, sl2: { u: -4.8, v: 20.6, ru: 1.2, rv: 1.9, y: .82, sw: .40, d: .26 }, sl3: { u: 1.4, v: 33.0, ru: 1.1, rv: 1.5, y: .56, sw: .40, d: .20 },
  pd: { u: 13.6, v: -42, ru: 3.6, rv: 4.6, y: .22, sw: .10, d: .95 }, b1: { u: -1.8, v: -45.2, ru: 1.7, rv: 2.0, y: .82, sw: .08, d: .55 }, b2: { u: 2.6, v: -40.6, ru: 1.4, rv: 2.3, y: .74, sw: .08, d: .50 }, b3: { u: 4.2, v: -46.2, ru: .9, rv: 1.3, y: .68, sw: .10, d: .3 },
  p1: { u: 10.6, v: -16.6, ru: .9, rv: 1.7, y: .17, sw: .42, d: .30 }, p2: { u: 13.4, v: -10.0, ru: .7, rv: 1.3, y: .13, sw: .36, d: .22 }, p3: { u: 19.6, v: 6.4, ru: .7, rv: 1.4, y: .14, sw: .34, d: .24 }, p4: { u: 3.2, v: 38.6, ru: .8, rv: 1.3, y: .28, sw: .36, d: .24 }
};
for (const k in POOLS) POOLS[k].id = k;
export const rho = (q, u, v) => { const a = (u - q.u) / q.ru, b = (v - q.v) / q.rv, r = Math.hypot(a, b); if (r > 2) return r; const A = Math.atan2(b, a); return r / (1 + .11 * Math.sin(A * 2 + q.v) + .08 * Math.sin(A * 3 + q.u * 2) + .04 * Math.sin(A * 5 + q.v)); };
export const inPool = (u, v) => { for (const id in POOLS) { const q = POOLS[id]; if (Math.abs(u - q.u) > q.ru * 1.8 || Math.abs(v - q.v) > q.rv * 1.8) continue; const d = rho(q, u, v); if (d < 1.4) return [q, d]; } return null; };
export const level = (id, s) => { if (id === 'r') return river(s); const q = POOLS[id]; return q.y - q.sw * (1 - gw(s)); };
export const WL = { s: START };
export const fill = (u, v) => { const p = inPool(u, v); return p && p[1] < 1.12 ? Math.round(level(p[0].id, WL.s) * 100) / 100 : -9; };

/* ---------- 沙丘：风从左边来，一道道往右边的林子里走 ---------- */
export const crestA = u => 11 + 1.3 * Math.sin(u * .34 + .5), crestB = u => 29.4 + 1.7 * Math.sin(u * .27 + 2) - (u + 14) * .10;
const LEE = .74, ridge = (v, vc, Ls, H) => { if (H <= 0) return 0; const e = v - vc; if (e > 0) { const y = H - e * LEE; return y > .35 ? y : .35 * Math.exp((y - .35) / .35); } const t = clamp(1 + e / Ls); return H * (t * t * (3 - 2 * t) * .5 + t * .5); };
export const dune = (u, v) => { const wa = (fbm(u * .13 + 4, 1, v * .10) - .5), a = ridge(v, crestA(u), 17, 5.3 * sm(.2, -9.2, u) * (1 + wa * .4)), b = ridge(v, crestB(u), 12.4, 8.4 * sm(-3.0, -12.5, u) * (1 + wa * .25)); return Math.max(a, b) + Math.min(a, b) * .25; };
// 沙丘剖面：u0 那条线往前全挖走，露出一面墙
export const CUT = { u: -10.4, v: 12.2, W: 5.2, bot: 1.02 };
const cutA = (u, v) => sm(CUT.W + .7, CUT.W, Math.abs(v - CUT.v)) * sm(-5.4, -6.8, u);
export const cutw = (u, v) => sm(CUT.u - .1, CUT.u + .55, u) * cutA(u, v);

/* ---------- 地势 ---------- */
const prof = (A, u) => { for (let i = 1; i < A.length; i++) if (u < A[i][0] || i === A.length - 1) { const [a, b] = A[i - 1], [c, d] = A[i], t = clamp((u - a) / (c - a)); return b + (d - b) * t * t * (3 - 2 * t); } };
const LEFT = [[-21, 2.7], [-12, 2.05], [-6, 1.05], [2, .86], [9, .56], [21, .40]], RIGHT = [[-21, 1.35], [-8, 1.10], [-3, .86], [3, .70], [8, .42], [21, .34]];
export const heathy = (u, v) => sm(-23, -19.5, v + (fbm(u * .2, 4, v * .2) - .5) * 6) * sm(-3.5, -8, v + (fbm(u * .25, 7, v * .2) - .5) * 6) * sm(-4.6, -7.2, u);
export const plain = (u, v) => { const L = sm(-15, -23, v), n = fbm(u * .17 + 7, 2, v * .17) - .5, he = heathy(u, v); let h = lerp(prof(RIGHT, u), prof(LEFT, u), L) + n * .42; h += he * (1.0 + 1.5 * (fbm(u * .24 + 3, 5, v * .22) - .3)); const g = Math.hypot((u + .4) / 5.0, (v - 42.6) / 4.9); h += .55 * sm(1.35, 1.0, g) * sm(1.0, 1.02, g + .3) - .50 * sm(1.0, .5, g); return h; };
const bankW = (v, n) => n > 0 ? (v < -19 ? .55 : v < -8 ? lerp(.55, 2.6, sm(-19, -15, v)) : lerp(2.6, 3.4, sm(4, 12, v))) : v < -31 ? .9 : 2.6;
// 河湾外边那面陡坎：竖着的沙墙，前头的水一直贴到墙脚
export const scarp = v => sm(-33.0, -31.6, v) * sm(-20.6, -22.4, v), LAY = (y, v) => { const t = 2.36 - y + .06 * Math.sin(v * 2.1); return t < .12 ? [92, 106, 56] : t < .24 ? [72, 54, 46] : t < .48 ? [230, 218, 198] : t < .80 ? [204, 120, 62] : t < 1.0 ? [224, 156, 84] : Math.floor(t * 6.4 + .16 * Math.sin(v * 1.3)) % 3 ? [236, 178, 104] : [204, 142, 78]; };
const bank = (h, u, v) => { if (u > -10.2 || u < -15.6) return h; const e = scarp(v); if (!e) return h; const T = 2.36 + .06 * noise(u, 1, v); return u < -13.35 ? lerp(h, T, e * sm(-15.5, -13.7, u)) : u < -12.6 ? lerp(h, lerp(T, -.42, clamp((u + 13.35) / .68)), e) : lerp(h, Math.min(h, -.42), e * sm(-10.3, -11.4, u)); };
// 倒木潭边上立着的一段河：一整块切下来，前面这一面看得见水和河底
export const TANK = { u: 5.3, v: -17.9, W: 1.95, top: 1.52, bot: .22 };
export const inTank = (u, v) => sm(TANK.W + .28, TANK.W + .02, Math.abs(v - TANK.v)) * sm(TANK.u - 2.0, TANK.u - 1.75, u);
export const tankBed = b => .62 + .10 * Math.sin(b * 1.3 + 1) + .03 * Math.sin(b * 6) - .34 * Math.exp(-(((b - .15) / .55) ** 2)) + .16 * Math.exp(-(((b - 1.35) / .5) ** 2));
const tank = (h, u, v) => { if (u < 3 || u > 8.6 || Math.abs(v - TANK.v) > 2.6) return h; const e = inTank(u, v); if (u <= TANK.u) return lerp(h, TANK.top, e); const f = sm(2.5, 2.1, Math.abs(v - TANK.v)) * sm(8.4, 7.4, u); return lerp(h, lerp(TANK.top, TANK.bot, clamp((u - TANK.u) / .36)), Math.max(e * (u < TANK.u + .4), f)); };
const tankc = (u, v, y, ny) => { const b = v - TANK.v, bd = tankBed(b); if (ny > .85) return u < TANK.u + .05 ? noise(u * 3, 1, v * 1.2) > .58 ? [150, 204, 206] : [88, 160, 168] : null; if (y > bd + .02) return mix([104, 182, 188], [38, 116, 138], clamp((TANK.top - y) / 1.0) * .9 + (Math.sin(y * 24 + Math.sin(v * 3)) > .9 ? -.12 : 0)); const t = (bd - y) * 7 + .3 * Math.sin(v * 2); return bd - y < .06 ? [250, 222, 158] : Math.floor(t) % 3 ? [226, 182, 118] : [196, 144, 88]; };
export const land = (x, z, u, v) => tank(bank(land0(x, z, u, v), u, v), u, v);
const land0 = (x, z, u, v) => {
  let P = plain(u, v) + dune(u, v); const c = cutw(u, v); if (c) P = lerp(P, CUT.bot + (noise(u, 2, v) - .5) * .08, c);
  for (const id in POOLS) { const q = POOLS[id]; if (Math.abs(u - q.u) > q.ru * 1.9 || Math.abs(v - q.v) > q.rv * 1.9) continue; const d = rho(q, u, v), rim = q.y + .05; if (d < 1.7) P = d > 1 ? lerp(rim, P, sm(1, 1.7, d)) : rim - (q.d + .05) * (1 - Math.pow(d, 2.4)); }
  P += (noise(u * 1.5, 5, v * 1.5) - .5) * .05; const d = rivD(u, v); if (d > 8) return P;
  const n = rivN(u, v), W = bankW(v, n) * (.8 + .5 * noise(v * .4, 8, u * .4)); if (d >= W) return P; const E = -.24;
  if (d > 0) { const t = d / W, k = W < 1.2 ? Math.pow(t, .8) : t * t * (3 - 2 * t); return lerp(E, P, k); }
  const b = bed(rivS(u, v), n, u, v); return b > -.5 ? Math.max(b, lerp(E, b, sm(0, -1.4, d))) : lerp(E, b, sm(0, W < 1.2 ? -.9 : -2.4, d));
};
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };
// 切一道竖着的小剖面：线在 u0，v 从 v0-W 到 v0+W，后面垫到 top，前面挖到 bot
export const cut = (h, u, v, u0, v0, W, top, bot, back = 1.0, front = 1.3) => { const a = sm(W + .4, W, Math.abs(v - v0)); if (!a) return h; if (u <= u0) return top === null ? h : lerp(h, top, a * sm(u0 - back - .8, u0 - back, u)); const e = sm(u0 - .02, u0 + .32, u); return Math.min(h, lerp(h, bot, a * e * sm(u0 + front + 1.1, u0 + front, u))); };

/* ---------- 颜色 ---------- */
export const COL = { sand: [214, 132, 82], pale: [222, 150, 100], deep: [196, 116, 66], wet: [186, 142, 88], damp: [212, 168, 104], bed: [232, 200, 132], bed2: [200, 166, 104], lichen: [178, 184, 148], needle: [150, 108, 68], moss: [70, 106, 58], crow: [92, 104, 62], soil: [92, 70, 54], ash: [214, 204, 186], sph: [126, 146, 72], red: [172, 82, 62], stone: [152, 134, 116] };
// 沙子：大块的深浅，加上风吹出来的一道道细纹
export const sandc = (u, v, y, ny, k = 1) => { const a = fbm(u * .16 + 3, 2, v * .13), b = noise(u * .5 + 7, 4, v * .5); let c = mix(COL.sand, COL.pale, sm(.42, .66, a)); c = mix(c, COL.deep, sm(.62, .40, b) * .30); const r = Math.sin((v + .55 * Math.sin(u * .55 + b * 2) + .18 * Math.sin(u * 1.7)) * 9.4); return mix(c, r > .2 ? COL.pale : COL.deep, .20 * k * sm(.80, .93, ny)); };
// 沙丘肚子里的一层层：平行于背风坡，往右下斜
export const strata = (y, v, u = 0) => {
  const base = 1.38 + .10 * Math.sin(v * .9) + .06 * Math.sin(v * 2.3); if (y < base - .30) return mix([206, 158, 92], [186, 138, 80], sm(.4, .6, noise(v * 1.2, y * 5, 2))); if (y < base - .12) return [232, 220, 196]; if (y < base) return [66, 50, 42]; // 底下是老林子的土：白的一层，黑的一层
  const q = y + .74 * v + .05 * Math.sin(v * 1.6), set = Math.floor(q / 1.7), t = q / .20 + set * .3, f = t - Math.floor(t), g = noise(Math.floor(t) * 3.7, set, 5); return mix(f < .34 ? [158, 98, 52] : g > .6 ? [255, 232, 170] : [236, 186, 104], [136, 84, 46], q / 1.7 - set < .06 ? .8 : 0); };
export function ground(x, y, z, ny, u, v) {
  const n = noise(u * 1.9, 6, v * 1.9), f = fbm(u * .22 + 12, 3, v * .22), d = rivD(u, v);
  if (cutA(u, v) > .5 && u > CUT.u - .25 && u < CUT.u + .8 && ny < .86 && y > 1.06) return strata(y, v, u);
  if (u > -14.2 && u < -11.8 && ny < .83 && y > -.12 && scarp(v) > .5) return LAY(y, v);
  if (u > 3.3 && u < TANK.u + .42 && Math.abs(v - TANK.v) < TANK.W + .3 && inTank(u, v) > .5) { const k = tankc(u, v, y, ny); if (k) return k; }
  let c = sandc(u, v, y, ny); const D = dune(u, v), F = forestM(u, v), he = heathy(u, v) * sm(.62, .82, ny);
  if (ny < .82 && D > .8) c = mix(c, [226, 172, 94], .55);
  if (he > .02) { const q = noise(u * .55 + 5, 3, v * .55) + (f - .5) * .6, k = q > .60 ? COL.crow : q > .43 ? COL.lichen : q > .34 ? [196, 172, 112] : null; if (k) c = mix(c, mix(k, k === COL.crow ? [128, 128, 72] : COL.pale, n * .45), he * .92); }
  if (F > .02) { const lo = sm(-6.5, -4.5, u) * sm(6.8, 5, u) * sm(-32, -36, v), q = f + (n - .5) * .22; let k = mix(q > .62 ? COL.lichen : q > .54 ? [164, 158, 102] : COL.needle, COL.moss, sm(.50, .40, q) * .9); if (lo) k = mix(k, mix(q > .5 ? COL.sph : COL.moss, COL.red, sm(.60, .72, noise(u * .8 + 3, 9, v * .8))), lo); if (u > 6) k = mix(k, COL.moss, .45 * sm(6, 10, u)); c = mix(c, k, F); }
  // 砾石地
  const pv = paved(u, v); if (pv > .02) c = mix(c, mix(COL.stone, [188, 158, 122], sm(.35, .7, n)), pv * .85);
  if (ny < .62 && F > .4 && d < 1.6) c = y > plain(u, v) - .22 ? COL.soil : mix(COL.sand, [206, 156, 90], Math.floor(y * 9) & 1 ? .8 : 0);
  const p = inPool(u, v); if (p) { const [q, r] = p, bog = q.id[0] === 'b' || q.id === 'pd'; c = mix(c, bog ? mix([110, 92, 58], [142, 122, 74], n) : mix([204, 170, 106], [164, 158, 88], sm(.7, .35, r) * .7), sm(1.18, .98, r)); if (!bog && r > .95) c = mix(c, [150, 172, 84], sm(1.4, 1.1, r) * sm(.95, 1.0, r) * .7); if (bog && r > .97) c = mix(c, q.id === 'pd' ? [120, 146, 72] : COL.sph, sm(1.4, 1.1, r)); }
  // 河滩和河底：越往下越湿；水底一道道沙纹
  if (d < 3.4) { const e = y + .02 * (n - .5), w = d < 0 ? 1 : sm(3.4, 1.2, d) * (F > .4 && ny < .7 ? 0 : 1); if (e < .24) { let k = mix(COL.damp, COL.sand, sm(-.02, .20, e)); if (e < -.02) k = mix(COL.wet, COL.damp, sm(-.34, -.02, e));
      if (e < -.24) { const s = rivS(u, v), r = Math.sin((s + .30 * Math.sin(u * 1.9 + v * .7) + .16 * Math.sin(v * 3.1)) * 8.2), dp = sm(-.35, -.95, e); k = mix(mix(COL.bed, COL.bed2, dp * .8), r > .15 ? [250, 226, 164] : [176, 142, 88], .34 * (1 - dp * .4)); k = mix(k, [142, 152, 84], sm(.60, .74, noise(u * .42 + 8, 7, v * .42)) * .45); }
      c = mix(c, k, w * sm(.24, .12, e)); } }
  return c;
}
export const grain = (o, x, z) => { o.bx = (noise(x * 8, 3, z * 8) - .5) * .22; o.bz = (noise(x * 8 + 40, 3, z * 8) - .5) * .22; o.su = o.sv = 1.1; };
export const paved = (u, v) => sm(1.25, .8, Math.hypot((u + 1.2) / 3.4, (v - 13.4) / 6.2) + (fbm(u * .4, 2, v * .4) - .5) * .9);
// 林子：左边一大片，右边沙丘前头一条
export const forestM = (u, v) => { const w = (fbm(u * .3 + 2, 8, v * .3) - .5) * 5, d = rivD(u, v), L = sm(-19, -22, v + w * .5 + (u > 0 ? -.75 * Math.min(u, 9) - .35 * Math.max(0, u - 9) : 0) - (u < -7 ? 0 : 1)) , R = sm(38.6, 40.8, v + w * .35 - (u > -7 ? 1.6 * sm(-7, 2, u) : 0)) * sm(7.8, 5.6, u + w * .3) * sm(.98, 1.2, Math.hypot((u + .4) / 5.0, (v - 42.6) / 4.9)), Fr = sm(18.8, 19.8, u + w * .2) * sm(-7, -10, v) ; return Math.max(L, R, Fr) * sm(.35, 1.3, d) * (1 - heathy(u, v)); };

/* ---------- 一块地 ---------- */
export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inSpot = (S, u, v, k = 1.15) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
export const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.0;
// 高 H 的东西长在这儿，会不会挡住能凑近看的地方
export const blocks = (S, u, v, H = .5) => S.some(p => { const d = u - p.u, e = Math.abs(v - p.v), hw = p.h * .82; if (Math.hypot(d / p.ru, e / p.rv) < 1.2 || Math.hypot(d, e) < p.h * .45) return true; const D = Math.min(6, (H + .3) / Math.tan(p.el) + .5); return d > -.1 && d < D && e < Math.max(p.rv, hw * .8) + .3; });
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], R = all(k)[r];
  const spots = (o.spots || []).map(p => ({ ru: .5, rv: .75, h: 1.4, el: .72, ...p, v: c + p.v, stand: [Math.min(R[1] - .5, p.u + 1.1), c + p.v] }));
  let FL; const lv = (h, u, v) => { FL ||= [...(o.flat || []), ...(o.spots || []).filter(p => p.pad).map(p => [p.u, p.v, p.pad, p.pad + (p.edge ?? .8), p.y])].map(([a, b, r0 = .75, r1 = 1.5, y]) => [a, c + b, r0, r1, y ?? land(...XZ(a, c + b), a, c + b)]); return flat(h, u, v, FL); };
  const raw = (x, z, u, v) => { const h = lv(land(x, z, u, v), u, v); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; };
  for (const p of spots) if (p.rim === undefined) { p.rim = +((p.on ? Math.max(level(p.on, START), p.under ? -9 : raw(...XZ(p.u, p.v), p.u, p.v)) : raw(...XZ(p.u, p.v), p.u, p.v)) + (p.lift || 0)).toFixed(3); }
  // 站的地方水一深，画面就潜下去，看不见水面。站位都挪到最近的浅处或岸上，五月高水也不会潜
  for (const p of spots) { if (raw(...XZ(...p.stand), ...p.stand) > -.35) continue; let bd = 1e9, bs = null; for (let u = R[0] + .5; u < R[1]; u += .4) for (let v = c - 6.5; v < c + 6.6; v += .4) { const d = Math.hypot(u - p.u, v - p.v); if (d < bd && raw(...XZ(u, v), u, v) > -.30) { bd = d; bs = [u, v]; } } if (bs) p.stand = bs; }
  return { id, name, k, c, start, spots, lights: [], raw, tint: (x, y, z, ny, l, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; return mix(a, o.tint(a, x, y, z, ny, u, v, v - c), o.hard ? 1 : sm(.1, 1.8, inner(R, x, z, u, v))); }, grain, fill, lift: [1.1, .6, .4][r], soft: null, smoky: 1, R, build: function* (g, h, w) { NOW = spots; if (o.build) yield* o.build(g, h, w, c, R, spots); yield* skin(h, w, R, spots, r, c, k, o); } };
}

/* ---------- 摆东西的帮手 ---------- */
export const plant = (R, S, n, max, ok, f, H = .3) => scatter(R, n, max, (x, z, y, u, v) => { if (blocks(S, u, v, H) || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
export const bx = (q, x, y, z, w, h, d, c, sp = .024, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).box(w, h, d, m(c, c.map(v => v * .90)), sp).out();
export const ob = (q, x, y, z, a, b, c, col, sp = .022, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).ball(a, b, c, m(col, col.map(v => v * .88)), sp).out();
export const stone = (h, u, v, r, c = COL.stone, f = .6) => { const [x, z] = XZ(u, v), y = height(x, z); h.in(x, y + r * f * .35, z, rr(0, 3), rr(-.2, .2)).ball(r, r * f, r * rr(.7, 1.1), m(c, c.map(q => q * .86)), .036).out(); };
// 草丛：一根根细叶子，往下风那边歪。c0 根上的颜色，c1 尖上的
export const tuft = (w, x, z, H, n, c0, c1, lie = .35, W = .013, o = {}) => { const y = (o.y ?? height(x, z)) - .02; for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.6, 1.1), S = Math.max(3, Math.round(l / .06)), b = lie * rr(.4, 1.3), X = x + Math.cos(a) * .05 * (o.r || 1), Z = z + Math.sin(a) * .05 * (o.r || 1), k = rr(.9, 1.08); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(X + (Math.cos(a) * b + .16) * l * f * f, y + l * f * (1 - .25 * b * f), Z + (Math.sin(a) * b - .16) * l * f * f, 0, 1, 0, Math.cos(a) * b * f, 1, Math.sin(a) * b * f, l / S * .6, W * (1.2 - .5 * f), lerp(c0[0], c1[0], f) * k, lerp(c0[1], c1[1], f) * k, lerp(c0[2], c1[2], f) * k, 1, K.LEAF, .3 * f); } } };
export const GRASS = [[128, 150, 74], [226, 206, 128]], SEDGE = [[84, 132, 60], [160, 190, 86]];
// 一团叶子：大方块。n 片
const clump = (w, x, y, z, rx, ry, n0, c, o = {}) => { const n = Math.round(n0 * (o.s ? 1 : 1.7)); for (let i = 0; i < n; i++) { const b = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - b * b), a = i * 2.4 + x, r = rr(.72, 1.05), k = (.80 + .26 * b) * rr(.88, 1.10), e = o.s || .052; if (b < (o.low ?? -.7)) continue; w.push(x + Math.cos(a) * q * rx * r, y + b * ry * r, z + Math.sin(a) * q * rx * r, Math.cos(a) * q, b + .3, Math.sin(a) * q, -Math.sin(a), 0, Math.cos(a), e, e * .92, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, o.sway ?? .06); } };
const SNOW = [236, 243, 252];
// 手摆的树也不许挡住能凑近看的地方
let NOW = []; const bar = (u, v, H) => blocks(NOW, u, v, Math.min(2.6, H));
// 云杉：细高的塔。buried 只露出多高一截；snow 冬天压着雪
export function spruce(h, w, u, v, H, o = {}) {
  if (bar(u, v, H)) return;  const [x, z] = XZ(u, v), y = (o.y ?? height(x, z)) - .1 - (o.sink || 0), c = o.c || [40, 90, 62], R = (o.R || .165) * H, bk = m([122, 96, 80], [88, 70, 60], { grain: .2, f: 5 }); limb(h, [[x, y, z], [x, y + H * .5, z], [x, y + H * .98, z]], .04 + H * .012, .02, bk, .05); if (!o.free) SOLID.push({ x, z, r: .12 });
  const N = Math.round(H * 3.4), y0 = o.low ?? .10; for (let i = 0; i < N; i++) { const f = i / (N - 1), Y = y + H * lerp(y0, .98, f), q = R * (1.04 - f) * (i % 2 ? .78 : 1.06) + .05, n = Math.round(q * q * 400) + 10, k = .72 + .44 * f; for (let j = 0; j < n; j++) { const e = Math.sqrt((j + .5) / n), A = j * 2.4 + i, X = Math.cos(A), Z = Math.sin(A), t = k * rr(.84, 1.12) * (.86 + .22 * e); w.push(x + X * e * q, Y - .30 * e * q, z + Z * e * q, X * .5, .8, Z * .5, X, -.3, Z, .056, .048, c[0] * t, c[1] * t, c[2] * t, 1, K.LEAF, .05 * f); if (o.snow !== 0 && e > .3 && j % 3 && i % 2 === 0) for (const [p, r] of [[.76 + .03 * f, 0], [0, .067]]) { w.when(p, r); w.push(x + X * e * q, Y - .30 * e * q + .09, z + Z * e * q, 0, 1, 0, X, 0, Z, .068, .06, ...SNOW, 1, K.LEAF, .05 * f); w.when(); } } }
}
// 美洲短叶松：杆子细，树冠一团一团，稀稀拉拉
export function pine(h, w, u, v, H, o = {}) {
  if (bar(u, v, H)) return;  const [x, z] = XZ(u, v), y = (o.y ?? height(x, z)) - .1, bk = m([150, 104, 80], [112, 80, 64], { grain: .2, f: 4 }), l = o.lean || [rr(-.05, .05) * H, rr(-.05, .05) * H], at = f => [x + l[0] * f, y + H * f, z + l[1] * f]; limb(h, [at(0), at(.5), at(.97)], .05 + H * .012, .03, bk, .05); if (!o.free) SOLID.push({ x, z, r: .12 });
  const n = Math.round(4 + H * 1.5); for (let i = 0; i < n; i++) { const f = lerp(o.low ?? .42, 1, i / (n - 1)), p = at(f), a = i * 2.4 + u, r = (1.15 - f) * H * .24 * rr(.7, 1.2), s = H * .085 * rr(.85, 1.25) + .05, e = [p[0] + Math.cos(a) * r, p[1] + .06, p[2] + Math.sin(a) * r]; if (r > .1) limb(h, [p, e], .032, .02, bk, .05); const c = o.c || [74, 116, 58]; clump(w, e[0], e[1], e[2], s, s * .72, Math.round(s * s * 420) + 12, c.map(t => t * (.86 + .22 * f))); if (o.snow !== 0) for (const [p, q] of [[.78, 0], [0, .067]]) { w.when(p, q); clump(w, e[0], e[1] + s * .45, e[2], s * .8, s * .5, Math.round(s * s * 200) + 5, SNOW, { low: .1 }); w.when(); } }
}
// 枯树：灰白的一根，枝子剩几截
export const DEAD = m([206, 194, 176], [158, 146, 132], { grain: .16, f: 3 });
export function snag(h, u, v, H, r = .07, o = {}) { if (bar(u, v, H)) return; const [x, z] = XZ(u, v), y = (o.y ?? height(x, z)) - .1, l = o.lean || [rr(-.1, .1), rr(-.1, .1)], at = f => [x + l[0] * H * f, y + H * f, z + l[1] * H * f]; limb(h, [at(0), at(.5), at(1)], r, r * .4, o.m || DEAD, .036); for (let i = 0; i < (o.n ?? 8); i++) { const f = lerp(.22, .95, i / 8), p = at(f), a = i * 2.4 + u, L = H * .16 * (1.25 - f) * rr(.6, 1.3); limb(h, [p, [p[0] + Math.cos(a) * L, p[1] + L * .10, p[2] + Math.sin(a) * L]], r * .32, r * .16, o.m || DEAD, .03); } if (o.roots) for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3, L = o.roots * rr(.7, 1.2), X = x + Math.cos(a) * L, Z = z + Math.sin(a) * L; limb(h, [[x, y + .1 + r, z], [x + Math.cos(a) * L * .5, Math.max(y + .12, height(x + Math.cos(a) * L * .5, z + Math.sin(a) * L * .5) + .07), z + Math.sin(a) * L * .5], [X, height(X, Z) - .02, Z]], r * .5, r * .2, o.m || DEAD, .032); } }
// 倒在地上（水里）的一根：从 a 到 b，[u, v, 高]
export const fallen = (h, a, b, r, o = {}) => { const p = q => { const [x, z] = XZ(q[0], q[1]); return [x, q[2], z]; }, A = p(a), B = p(b), mt = o.m || DEAD; limb(h, [A, A.map((e, i) => (e + B[i]) / 2), B], r, r * (o.t ?? .45), mt, .036); for (let i = 0; i < (o.n ?? 8); i++) { const f = lerp(.35, .97, i / 8), q = A.map((e, k) => lerp(e, B[k], f)), s = i * 2.4, L = (o.L || .7) * (1.2 - f) * rr(.6, 1.2); limb(h, [q, [q[0] + Math.cos(s) * L, q[1] + L * (.35 + .5 * Math.sin(s * 1.7)), q[2] + Math.sin(s) * L]], r * .3, r * .12, mt, .03); } };
// 柳树丛。kind：felt 毛毯柳（灰白厚叶）、turnor、short 短果柳（矮）、river 河岸上的绿柳。青 → 黄 → 光杆
export const WILLOW = { felt: { c: [176, 196, 150], y: [232, 206, 96], H: .95 }, turnor: { c: [110, 164, 72], y: [246, 204, 60], H: .85 }, short: { c: [148, 176, 116], y: [230, 184, 78], H: .5 }, river: { c: [120, 176, 78], y: [250, 206, 56], H: 1.0 }, tyr: { c: [96, 158, 82], y: [238, 188, 60], H: .55 } };
export const willow = (h, w, u, v, kind = 'river', s = 1, o = {}) => { const q = WILLOW[kind], [x, z] = XZ(u, v), y = (o.y ?? height(x, z)) - .06, H = q.H * s, R = H * (o.R || .62), wd = m(o.wood || [150, 96, 66], [112, 74, 54]), n = o.n || 7; if (!o.free && (bar(u, v, H) || bar(u - R * .7, v, H) || bar(u, v - R * .85, H) || bar(u, v + R * .85, H))) return; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rr(-.3, .3), l = R * rr(.45, .95), p = [x + Math.cos(a) * l, y + H * rr(.72, 1.05), z + Math.sin(a) * l]; limb(h, [[x + Math.cos(a) * .05, y, z + Math.sin(a) * .05], [x + Math.cos(a) * l * .45, y + H * .5, z + Math.sin(a) * l * .45], p], .022, .012, wd, .036); const r = H * .22 * rr(.85, 1.2); for (const [w0, w1, c] of [[.18 + .02 * (i % 3), .60 + .067 * (i % 2), q.c], [.60 + .067 * (i % 2), .733, q.y]]) { w.when(w0, w1); clump(w, p[0], p[1] - r * .3, p[2], r, r * .85, Math.round(r * r * (H > .7 ? 900 : 1500)) + 10, c, { s: H > .7 ? .05 : .036, sway: .16 }); clump(w, (p[0] + x) / 2, y + H * .56, (p[2] + z) / 2, r * .8, r * .6, 9, c.map(t => t * .84), { s: .045, sway: .1 }); w.when(); } } };
// 纸皮桦：白杆子，秋天金黄
export const birch = (h, w, u, v, H) => { const [x, z] = XZ(u, v), y = height(x, z) - .1, bk = m([240, 232, 216], [150, 140, 130], { grain: .22, f: 8 }), n = 9; limb(h, [[x, y, z], [x + .06, y + H * .5, z], [x, y + H * .96, z]], .06, .025, bk, .05); for (let i = 0; i < n; i++) { const f = lerp(.4, 1, i / (n - 1)), a = i * 2.4, r = (1.1 - f) * H * .28, s = H * .11 * rr(.9, 1.2), p = [x + Math.cos(a) * r, y + H * f, z + Math.sin(a) * r]; for (const [w0, w1, c] of [[.18, .60, [140, 184, 82]], [.60, .733, [252, 204, 60]]]) { w.when(w0, w1); clump(w, ...p, s, s * .8, Math.round(s * s * 380) + 10, c.map(t => t * (.9 + .15 * f)), { sway: .12 }); w.when(); } } };
// 贴地的一团：地衣（灰白）、岩高兰（暗绿）、苔藓
export const cushion = (w, x, z, r, c, hgt = .06, n = 1) => { const N = Math.round(r * r * 900 * n) + 5; for (let i = 0; i < N; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / N), X = x + Math.cos(a) * q * r, Z = z + Math.sin(a) * q * r * .8, k = rr(.86, 1.10) * (1.05 - .15 * q); w.push(X, height(X, Z) + hgt * (1.1 - q * q * .8), Z, 0, 1, 0, 1, 0, 0, .034, .034, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .01); } };
// 几样只有这儿有的草花
export const FLOWER = { thrift: [246, 128, 172], yarrow: [252, 250, 240], tansy: [252, 208, 48], stitch: [255, 255, 252] };
export const thrift = (h, w, x, z, s = 1) => { const y = height(x, z), r = .11 * s; ob(h, x, y + r * .30, z, r, r * .55, r, [104, 144, 84], .036); w.when(.24, .667); for (let i = 0; i < 7; i++) { const a = i * 2.4, q = r * .8 * Math.sqrt(i / 7), X = x + Math.cos(a) * q * 1.4, Z = z + Math.sin(a) * q * 1.4, l = rr(.12, .20) * s; for (let j = 0; j < 4; j++) w.push(lerp(x, X, j / 4), y + r * .7 + l * j / 4, lerp(z, Z, j / 4), 0, 1, 0, 0, 1, 0, l / 6, .012, 132, 150, 90, 1, K.LEAF, .1); w.push(X, y + r * .7 + l, Z, 0, 1, 0, 1, 0, 0, .032, .032, ...FLOWER.thrift, 1, K.LEAF, .2); } w.when(); };
export const tansy = (h, w, x, z, s = 1) => { const y = height(x, z); w.when(.18, .733); for (let i = 0; i < 16; i++) { const a = i * 2.4, q = .15 * s * Math.sqrt(i / 16), l = rr(.05, .14) * s; w.push(x + Math.cos(a) * q, y + l, z + Math.sin(a) * q, Math.cos(a) * .4, 1, Math.sin(a) * .4, Math.cos(a), .4, Math.sin(a), .04, .022, 172, 194, 148, 1, K.LEAF, .1); } w.when(.36, .60); for (let i = 0; i < 5; i++) { const a = i * 2.4 + 1, q = .11 * s * Math.sqrt(i / 5), X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, l = rr(.18, .27) * s; for (let j = 0; j < 4; j++) w.push(X, y + l * j / 4, Z, 0, 1, 0, 0, 1, 0, .03, .012, 152, 170, 110, 1, K.LEAF, .1); w.push(X, y + l, Z, 0, 1, 0, 1, 0, 0, .034, .034, ...FLOWER.tansy, 1, K.LEAF, .2); } w.when(); };
export const yarrow = (h, w, x, z, s = 1) => { const y = height(x, z); w.when(.18, .733); for (let i = 0; i < 10; i++) { const a = i * 2.4, l = rr(.04, .10) * s; w.push(x + Math.cos(a) * .08 * s, y + l, z + Math.sin(a) * .08 * s, 0, 1, 0, Math.cos(a), .5, Math.sin(a), .05, .016, 150, 178, 126, 1, K.LEAF, .1); } w.when(.33, .62); for (let i = 0; i < 3; i++) { const X = x + (i - 1) * .07 * s, Z = z + (i % 2) * .05 * s, l = rr(.22, .32) * s; for (let j = 0; j < 5; j++) w.push(X, y + l * j / 5, Z, 0, 1, 0, 0, 1, 0, .034, .012, 158, 172, 116, 1, K.LEAF, .1); for (let j = 0; j < 7; j++) w.push(X + Math.cos(j * 2.4) * .035 * Math.sqrt(j / 4), y + l + .01 * (j < 2), Z + Math.sin(j * 2.4) * .035 * Math.sqrt(j / 4), 0, 1, 0, 1, 0, 0, .022, .022, ...FLOWER.yarrow, 1, K.LEAF, .2); } w.when(); };
export const stitch = (h, w, x, z, s = 1) => { const y = height(x, z); w.when(.18, .733); for (let i = 0; i < 18; i++) { const a = i * 2.4, q = .13 * s * Math.sqrt(i / 18), l = rr(.05, .13) * s; w.push(x + Math.cos(a) * q, y + l * .5, z + Math.sin(a) * q, 0, 1, 0, Math.cos(a) * .3, 1, Math.sin(a) * .3, l * .5, .013, 136, 176, 120, 1, K.LEAF, .1); if (i % 3 === 0) { w.when(.24, .52); w.push(x + Math.cos(a) * q, y + l + .01, z + Math.sin(a) * q, 0, 1, 0, 1, 0, 0, .022, .022, ...FLOWER.stitch, 1, K.LEAF, .1); w.when(.18, .733); } } w.when(); };

/* ---------- 地皮：树、草、石子、冰和雪 ---------- */
export const frozen = (u, v) => rivD(u, v) < .25;
function* skin(h, w, R, S, r, c, k, o) {
  const T = []; let q = 0; const far = (u, v, d) => T.every(([a, b]) => Math.hypot(a - u, b - v) > d), dry = (u, v) => rivD(u, v) > .4 && !(inPool(u, v)?.[1] < 1.15);
  // 树
  for (let i = 0; i < 6000 && T.length < Math.round((o.trees ?? 52) * 1.45); i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .3, R[1] - .3), v = rr(c - 6.7, c + 6.7), F = forestM(u, v); if (F < .55 || !dry(u, v) || rivD(u, v) < .8 || !far(u, v, .92) || (o.noTree?.(u, v - c))) continue; const bog = r === 1 && k === 0, H = r === 2 ? rr(1.7, 2.7) : bog ? rr(1.3, 2.5) : rr(2.4, 3.9), S1 = blocks(S, u, v, 2.4); if (S1 || S.some(p => Math.hypot(u - p.u, v - p.v) < 1.3 || (u > p.u && u < p.u + 3.2 && Math.abs(v - p.v) < 1.2))) continue; T.push([u, v]); const t = rnd(), pn = r === 0 && k === 0 ? .8 : k === 6 ? .35 : r === 2 ? .3 : .4; if (bog) spruce(h, w, u, v, H, { R: .11, c: [58, 98, 72] }); else if (t < pn) pine(h, w, u, v, H * .95); else if (t > .94 && r > 0) birch(h, w, u, v, H * .9); else spruce(h, w, u, v, H, { c: rnd() < .4 ? [50, 104, 66] : undefined }); }
  // 沙丘上的草、柳；沙丘顶和背风坡几乎没有东西
  if (!o.bare) { for (let i = 0, t = 0; i < 3600 && t < (o.grass ?? 40) * 2.2; i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .2, R[1] - .2), v = rr(c - 6.8, c + 6.8); if (forestM(u, v) > .3 || !dry(u, v) || rivD(u, v) < 1.2 || heathy(u, v) > .5 || blocks(S, u, v, .5) || noise(u * .5 + 3, 9, v * .5) < .50 || paved(u, v) > .4) continue; const [x, z] = XZ(u, v), y = height(x, z), sl = Math.abs(y - height(...XZ(u, v + .3))); if (sl > .16 || cutw(u, v) > .05 && u < CUT.u + 1.2) continue; tuft(w, x, z, rr(.32, .55), 11, ...GRASS, .5); t++; }
    for (let i = 0, t = 0; i < 700 && t < (o.willows ?? 6); i++) { if (++q % 20 === 0) yield; const u = rr(R[0] + .5, R[1] - .5), v = rr(c - 6.5, c + 6.5), d = rivD(u, v); if (forestM(u, v) > .5 || !dry(u, v) || d < 1.0 || blocks(S, u, v, 1.1) || heathy(u, v) > .4 || paved(u, v) > .3 || dune(u, v) > 2.4 || cutw(u, v) > .05 || !far(u, v, 1.1)) continue; const kd = d < 3 ? 'river' : ['felt', 'turnor', 'short', 'tyr'][rnd() * 4 | 0]; T.push([u, v]); willow(h, w, u, v, kd, rr(.8, 1.15)); t++; } }
  // 荒地上的岩高兰和地衣垫子
  for (let i = 0, t = 0; i < 3000 && t < 170; i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .2, R[1] - .2), v = rr(c - 6.8, c + 6.8), he = heathy(u, v), F = forestM(u, v); if (he < .45 && F < .5 || !dry(u, v) || rivD(u, v) < 1 || inSpot(S, u, v, 1.2)) continue; const [x, z] = XZ(u, v), n = noise(u * .55 + 5, 3, v * .55); if (Math.abs(height(...XZ(u + .4, v)) - height(x, z)) > .3) continue; cushion(w, x, z, rr(.10, .26), n > .58 ? [96, 116, 64] : F > .5 && r > 0 ? [118, 152, 70] : [218, 220, 188], .05); t++; }
  // 林子底下的矮灌木：杜香、越橘
  for (let i = 0, t = 0; i < 2600 && t < 170; i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .1, R[1] - .1), v = rr(c - 6.9, c + 6.9); if (forestM(u, v) < .5 || !dry(u, v) || rivD(u, v) < .7 || inSpot(S, u, v, 1.25) || blocks(S, u, v, .3) || noise(u * .8 + 9, 5, v * .8) < .42) continue; const [x, z] = XZ(u, v), y = height(x, z), s = rr(.10, .2), tea = rnd() < .6, a0 = tea ? [70, 112, 66] : [104, 150, 66]; for (let j = 0; j < 46; j++) { const a = j * 2.4, r = s * 1.5 * Math.sqrt(j / 46), l = s * (1.15 - .5 * j / 46) * rr(.7, 1.1), k = rr(.84, 1.14); w.push(x + Math.cos(a) * r, y + l, z + Math.sin(a) * r, 0, 1, 0, Math.cos(a), 0, Math.sin(a), .034, .024, a0[0] * k, a0[1] * k, a0[2] * k, 1, K.LEAF, .05); } if (tea && rnd() < .4) { w.when(.20, .36); for (let j = 0; j < 5; j++) w.push(x + rr(-s, s), y + s * 1.25, z + rr(-s, s), 0, 1, 0, 1, 0, 0, .034, .034, 255, 252, 244, 1, K.LEAF, .05); w.when(); } t++; }
  // 水边的一圈莎草
  for (let i = 0, t = 0; i < 2600 && t < 60; i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .1, R[1] - .1), v = rr(c - 6.9, c + 6.9), d = rivD(u, v), P0 = inPool(u, v)?.[1]; if (!(d > .1 && d < 1.0 && u > 2) && !(P0 > .98 && P0 < 1.22) || blocks(S, u, v, .5) || noise(u * .6 + 2, 3, v * .6) < .46) continue; const [x, z] = XZ(u, v); if (height(x, z) < -.3) continue; tuft(w, x, z, rr(.18, .34), 12, ...SEDGE); t++; }
  // 河里的草和沙洲上的小柳苗
  for (let i = 0, t = 0; i < 1400 && t < 34; i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .1, R[1] - .1), v = rr(c - 6.9, c + 6.9), d = rivD(u, v); if (d > -.4 || blocks(S, u, v, .3)) continue; const [x, z] = XZ(u, v), y = height(x, z), top = inBar(u, v); if (y > -.05 && top > 0) { willow(h, w, u, v, rnd() < .5 ? 'river' : 'short', rr(.45, .8), { n: 5 }); t += 3; } else if (y < -.42 && y > -.82 && noise(u * .7, 4, v * .7) > .60) { const [, , a, b] = along(rivS(u, v)); const [X, Z] = XZ(a, b); w.when(.22, .733); for (let e = 0; e < 9; e++) { const l = rr(.2, .5), s = rr(-.16, .16); for (let j = 0; j < 6; j++) w.push(x + X * l * j / 5 - Z * s, y + .03 + .10 * Math.min(1, j / 2), z + Z * l * j / 5 + X * s, 0, 1, 0, X, .1, Z, l / 9, .016, 92, 150, 66, 1, K.LEAF, .1); } w.when(); t++; } }
  // 冰和雪
  const B = .1; if (o.winter !== 0) for (const [w0, w1, k0] of [[.78, 0, 1], [0, .067, .56]]) for (let u = R[0] + B / 2; u < R[1]; u += B) { if (++q % 2 === 0) yield; for (let v = c - 7 + B / 2; v < c + 7; v += B) { const [x, z] = XZ(u, v), y = height(x, z), d = rivD(u, v), p = inPool(u, v), pl = p && p[1] < 1.1 ? level(p[0].id, w0 || .02) : -9, wy = Math.max(d < .5 ? -.50 : -9, pl), n = noise(u * .35 + 4, 2, v * .35) + .25 * noise(u * 1.6, 7, v * 1.6); if (y < wy + .02) { const s = n > .72; w.when(w0, w1); w.push(x, wy + .05, z, 0, 1, 0, .707, 0, .707, .063, .063, ...(s ? SNOW : [150, 198, 226]), 1, K.LEAF, 0); w.when(); continue; } const dn = dune(u, v) > .7 && forestM(u, v) < .4; if (n < (dn ? .74 : k0 === 1 ? .30 : .60)) continue; if (Math.abs(height(...XZ(u, v + .2)) - y) > .22 || Math.abs(height(...XZ(u + .2, v)) - y) > .22 || Math.abs(height(...XZ(u - .2, v)) - y) > .22 || inSpot(S, u, v, 1.2)) continue; w.when(w0 ? .72 + .08 * n : 0, w1); w.push(x, y + .05, z, 0, 1, 0, .707, 0, .707, .063, .063, ...SNOW, 1, K.LEAF, 0); w.when(); } }
}

/* ---------- 水洼跟着日子涨落 ---------- */
let stamp = -1; const todo = new Set();
const farPool = z => { const B = CELL * 5, n = 80, p = [], ix = [], dye = []; for (let j = 0; j < n; j++) { let i = 0; while (i < n) { const v = z.v0 + j * B, l = fill(z.u0 + (i + .5) * B, v + B / 2); let e = i + 1; while (e < n && fill(z.u0 + (e + .5) * B, v + B / 2) === l) e++; if (l > -8) { const k = p.length / 3; for (const [a, b] of [[i, 0], [e, 0], [e, 1], [i, 1]]) { const [x, y] = XZ(z.u0 + a * B, v + b * B); p.push(x, l, y); dye.push(0, 0, 0, 0); } ix.push(k, k + 1, k + 2, k, k + 2, k + 3); } i = e; } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('dye', new THREE.Uint8BufferAttribute(dye, 4, true)); g.setIndex(ix); return g; };
export function tide(E) {
  const t = E.now(); if (t === stamp) return; stamp = t; if (Math.abs(gw(E.dial) - gw(WL.s)) >= .04 || (E.dial !== WL.s && E.dial === tide.last)) { WL.s = E.dial; for (const z of ZONES) { if (!z.pooled) continue; if (z.ready) todo.add(z); if (z.farW) { z.farW.geometry.dispose(); z.farW.geometry = farPool(z); } } } tide.last = E.dial;
  if (!todo.size) return; let b = null, bd = 1e9; for (const z of todo) { const d = Math.hypot(z.cu - E.me.u, z.c - E.me.v); if (d < bd) { bd = d; b = z; } } todo.delete(b); E.refill?.(b);
}
