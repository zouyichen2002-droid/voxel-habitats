// 同安湾共用的东西：湾顶到湾口的高低和颜色、一条大潮沟和它的小沟、三种红树、芦苇、互花米草、岸上的树。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb, bush } from '../engine/land.js';
export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });
const g2 = (u, v, a, b, ru, rv) => Math.exp(-(((u - a) / ru) ** 2 + ((v - b) / rv) ** 2));

/* ---------- 潮沟。每条是一串 [u, v, 半宽, 沟底]。大沟从河口（河口的芦苇）弯进红树林后面，穿过潮沟那块地，从切开的泥和候鸟的饭桌中间出去 ---------- */
const MAIN = [[-26, -31.5, 1.2, .2], [-19, -30.2, 1.2, .1], [-14.5, -27.2, 1.25, -.1], [-10.2, -22.6, 1.3, -.35], [-7.6, -15.6, 1.35, -.6], [-5.0, -8.6, 1.45, -.8], [-1.6, -3.0, 1.6, -1.0], [2.0, 1.2, 1.7, -1.2], [6.0, 5.4, 1.8, -1.4], [11.0, 7.4, 2.0, -1.6], [16.0, 7.2, 2.4, -1.75], [26, 7.8, 3.4, -1.9]];
const ARMS = [
  [[-13.6, -39.0, .5, .45], [-9.4, -38.2, .5, .30], [-5.6, -36.4, .5, .10], [-1.4, -35.0, .6, -.05], [3.0, -35.4, .7, -.2], [8.0, -34.6, .9, -.45], [14, -35.2, 1.1, -.75], [24, -34.6, 1.4, -1.0]],
  [[-6.4, -13.0, .7, -.3], [-3.2, -16.4, .55, 0], [.2, -18.8, .4, .15], [2.4, -23.0, .3, .28]],
  [[-1.0, -2.0, .6, -.6], [-2.6, 2.8, .45, -.1], [-5.2, 5.0, .35, .25], [-7.4, 4.2, .25, .5]],
  [[4.8, 4.4, .7, -.7], [3.4, 9.0, .5, -.1], [1.6, 13.2, .35, .15], [-1.2, 15.4, .25, .35]],
  [[12.0, 6.0, .8, -.9], [10.6, .4, .5, -.6], [11.4, -5.2, .4, -.45], [9.6, -9.6, .25, -.3]],
  [[24, -15.4, 1.0, -1.1], [17.0, -14.2, .8, -.8], [12.0, -16.2, .5, -.5], [8.6, -14.8, .3, -.2]]];
const curve = P => { const cv = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], 0, p[1]))), wd = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[2], p[3], 0))), n = Math.ceil(cv.getLength() / .28), out = []; for (let i = 0; i <= n; i++) { const t = i / n, a = cv.getPoint(t), b = wd.getPoint(t); out.push([a.x, a.z, Math.max(.15, b.x), b.y]); } return out; };
const GS = .25, GU = 170, GV = 394, G0 = -21.3, G1 = -49.3, FD = [0, 1].map(() => new Float32Array(GU * GV).fill(99)), FB = [0, 1].map(() => new Float32Array(GU * GV).fill(-1));
{ const put = (k, P, R) => { for (const [u, v, w, b] of P) { const r = R + w, i0 = Math.max(0, Math.floor((u - r - G0) / GS)), i1 = Math.min(GU - 1, Math.ceil((u + r - G0) / GS)), j0 = Math.max(0, Math.floor((v - r - G1) / GS)), j1 = Math.min(GV - 1, Math.ceil((v + r - G1) / GS)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(G0 + i * GS - u, G1 + j * GS - v) - w, o = j * GU + i; if (d < FD[k][o]) { FD[k][o] = d; FB[k][o] = b; } } } }; put(0, curve(MAIN), 11); for (const a of ARMS) put(1, curve(a), 6); }
const look = (F, u, v) => { const a = clamp((u - G0) / GS, 0, GU - 1.001), b = clamp((v - G1) / GS, 0, GV - 1.001), i = a | 0, j = b | 0, x = a - i, y = b - j, o = j * GU + i; return (F[o] * (1 - x) + F[o + 1] * x) * (1 - y) + (F[o + GU] * (1 - x) + F[o + GU + 1] * x) * y; };
// 离大沟、小沟的水边多远（负的就是在沟里）
export const dMain = (u, v) => look(FD[0], u, v), dArm = (u, v) => look(FD[1], u, v);
export const bank = (u, v) => 1.1 + 2.2 * sm(5, 12, u) + 1.4 * g2(u, v, -1.0, -5.6, 2.6, 3.0);

/* ---------- 地势。滑杆 0 到 1 的海面是 -1.3 到 1.1 ---------- */
const UU = [-21, -15.5, -10.5, -6.5, 0, 6.5, 10.5, 15.5, 21], HH = [
  [2.10, 1.50, 1.45, 1.15, .50, .20, -.02, -.28, -.55], [1.90, 1.25, 1.10, .85, .50, .16, -.18, -.52, -.85], [2.55, 2.35, 1.40, .80, .46, .10, -.24, -.62, -.95], [2.30, 2.10, 1.55, .95, .40, -.05, -.36, -.70, -1.05],
  [2.30, 1.75, 1.35, 1.02, .46, .06, -.32, -.72, -1.10], [1.95, 1.45, 1.08, .88, .05, -.25, -.52, -.88, -1.28], [2.60, 2.35, 2.00, 1.50, .55, -.60, -1.55, -2.10, -2.35]];
const col = (k, u) => { const H = HH[k]; if (u <= UU[0]) return H[0]; for (let i = 1; i < 9; i++) if (u < UU[i]) return lerp(H[i - 1], H[i], sm(0, 1, (u - UU[i - 1]) / (UU[i] - UU[i - 1]))); return H[8]; };
export const flatland = (u, v) => { const t = clamp((v + 42) / 14, 0, 5.9999), k = t | 0; return lerp(col(k, u), col(k + 1, u), sm(.12, .88, t - k)); };
// 自己存水的坑：[u, v, 半长, 半宽, 水面, 深, 方不方]。第一个是还没退的虾塘，第二个是滩上的浅水，第三、四个是咸草地里的小水洼
export const PONDS = [[-14.6, -45.4, 3.3, 2.5, .86, .55, 1], [12.6, 16.4, 2.3, 1.7, -.36, .14], [15.6, 11.6, 1.5, 1.2, -.60, .14], [-12.4, 30.6, 1.2, 1.7, 1.02, .16], [15.4, 30.4, 1.3, 1.7, -.86, .12]].map(([u, v, ru, rv, y, d, sq]) => ({ u, v, ru, rv, y, d, sq }));
export const rho = (q, u, v) => { const a = (u - q.u) / q.ru, b = (v - q.v) / q.rv; if (q.sq) return (a ** 6 + b ** 6) ** (1 / 6); const r = Math.hypot(a, b); if (r > 2) return r; const A = Math.atan2(b, a); return r / (1 + .10 * Math.sin(A * 2 + q.v) + .08 * Math.sin(A * 3 + q.u * 2)); };
// 第二口塘：闸门拆了，潮水从小沟进出（底 OLD.y），开口朝前
export const OLD = { u: -14.6, v: -39.2, ru: 3.3, rv: 2.5, y: .52, sq: 1 };
// 石堤：沿着 u = DIKE 从 v0 到 v1，前面是一面斜石坡
export const DIKE = { u: -12.6, v0: -20.6, v1: -8.2, y: 2.35 }; export const dikeA = v => sm(DIKE.v0 - 1.6, DIKE.v0, v) * sm(DIKE.v1 + 1.6, DIKE.v1, v);
// 蜂虎的土崖：崖脚在 u = CLIFF，崖顶高 CLIFFY
export const CLIFF = -13.6, CLIFFY = 3.5; export const cliffA = v => sm(7.4, 9.4, v) * sm(20.6, 18.6, v);
// 沙多还是泥多：0 泥，1 沙
export const sandy = (u, v) => { const n = (fbm(u * .16 + 4, 5, v * .16) - .5) * 9; return clamp(Math.max(.95 * sm(26, 37, v + n) , .62 * sm(17, 30, v + n) * sm(2, 9, u))); };
// 潮下带的沙纹
export const land = (x, z, u, v) => {
  let P = flatland(u, v) + (fbm(u * .32 + 7, 3, v * .32) - .5) * .16; const a = dMain(u, v), b = dArm(u, v), w = bank(u, v) + .5 * (noise(v * .5, 3, u * .5) - .5);
  { const c = cliffA(v); if (c) { const e = u - CLIFF + (noise(v * .7, 4, 0) - .5) * .9; P = lerp(P, e < 0 ? CLIFFY + (fbm(u * .3, 6, v * .3) - .5) * .5 + .02 * e : lerp(CLIFFY, 1.62, sm(0, .34, e)) - .30 * sm(.4, 3.6, e), c * sm(7.5, 3.5, e)); } }
  { const d = dikeA(v); if (d) { const e = u - DIKE.u, t = clamp((e - 1.1) / 2.5); P = lerp(P, Math.abs(e) < 1.1 ? DIKE.y : lerp(DIKE.y, .72, t), d * (e < 0 ? sm(-1.9, -1.1, e) : sm(5.2, 3.7, e))); } }
  let h = P; if (b < 1.2) h = Math.min(h, lerp(look(FB[1], u, v), P, sm(-.12, .85, b))); if (a < w) h = Math.min(h, lerp(look(FB[0], u, v), P, w > 1.9 ? clamp((a + .4) / (w + .4)) ** .85 : sm(-.35, w, a)));
  { const d = rho(OLD, u, v); if (d < 1.5) { const mouth = u > OLD.u + 2.4 && Math.abs(v - OLD.v) < .9; h = d < 1 ? Math.min(h, OLD.y - .06 * (1 - d)) : mouth ? Math.min(h, OLD.y) : d < 1.28 ? Math.max(h, 1.42 * sm(1, 1.10, d) + OLD.y * sm(1.10, 1, d)) : h; } }
  for (const q of PONDS) { if (Math.abs(u - q.u) > q.ru * 2 || Math.abs(v - q.v) > q.rv * 2) continue; const d = rho(q, u, v), lip = q.sq ? .30 : .04; if (d < 1.5) h = d > 1 ? lerp(q.y + (q.sq ? lip * sm(1, 1.08, d) + .02 : .04), h, sm(q.sq ? 1.25 : 1, 1.5, d)) : q.y + .04 - (q.d + .04) * (q.sq ? sm(1, .80, d) : 1 - d ** 2.6); }
  const sd = sandy(u, v); if (sd > .4 && h < .3) h += .035 * sd * Math.sin(u * 5.2 + 2.2 * noise(u * .5, 2, v * .5) + .5 * Math.sin(v * .8)) * sm(.3, -.3, h); // 沙纹
  return h + (noise(u * 1.6, 5, v * 1.6) - .5) * .035;
};
// 低潮时大沟里剩的一层淡水：接着河口的芦苇那块往下流，一级比一级低，到潮沟那块并进海水
export const stream = (u, v) => v < -21.4 || v > -5.4 || u > 0 || dMain(u, v) > .3 ? -9 : v < -17.8 ? -.20 : v < -14 ? -.36 : v < -11.6 ? -.50 : v < -8.6 ? -.62 : -.70;
const pond = (u, v) => { const st = stream(u, v); if (st > -9) return st; for (const q of PONDS) if (Math.abs(u - q.u) < q.ru * 1.3 && Math.abs(v - q.v) < q.rv * 1.3 && rho(q, u, v) < (q.sq ? .99 : 1.08)) return q.y; return -9; };
export const inPond = (u, v) => pond(u, v) > -9 || rho(OLD, u, v) < 1;
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };
export const pads = (k, list) => { let L; return (h, x, z, u, v) => { L ||= list.map(([a, b, r0 = .75, r1 = 1.5, up = 0]) => [a, C(k) + b, r0, r1, up < -5 ? up + 10 : land(...XZ(a, C(k) + b), a, C(k) + b) + up]); return flat(h, u, v, L); }; };
// 切开一道竖着的剖面：线在 u0，v 从 v0-W 到 v0+W；后面垫到 top，前面挖到 bot
export const cut = (h, u, v, u0, v0, W, top, bot, back = 1.0, front = 1.3) => { const a = sm(W + .4, W, Math.abs(v - v0)); if (!a) return h; if (u <= u0) return lerp(h, top, a * sm(u0 - back - .8, u0 - back, u)); return Math.min(h, lerp(h, bot, a * sm(u0 + front + 1.1, u0 + front, u))); };

/* ---------- 颜色 ---------- */
export const COL = { mud: [138, 128, 116], dark: [92, 90, 92], wet: [112, 106, 102], black: [54, 52, 60], gold: [188, 154, 78], sand: [210, 182, 134], sand2: [188, 156, 108], shell: [230, 224, 210], red: [196, 106, 66], red2: [222, 140, 88], lawn: [122, 156, 78], lawn2: [160, 180, 92], stone: [184, 178, 170], stone2: [150, 146, 146], floor: [116, 98, 78] };
export function ground(x, y, z, ny, u, v) {
  const n = noise(u * 1.9, 6, v * 1.9), f = fbm(u * .36 + 5, 2, v * .36), sd = sandy(u, v);
  let c = mix(COL.mud, COL.floor, sm(.40, .62, f) * .5 * sm(.1, .5, y)); c = mix(c, mix(COL.wet, COL.dark, sm(.35, .7, f)), sm(.10, -.6, y)); c = mix(c, COL.black, sm(-.9, -1.9, y) * .30 * (1 - sd));
  if (y < .35 && ny > .5 && u > 5) c = mix(c, COL.gold, sm(.50, .66, noise(u * .5 + 9, 4, v * .3) * .75 + n * .25) * sm(-1.25, -.7, y) * .75 * (1 - sd * .8));
  if (sd > .03) c = mix(c, mix(COL.sand, COL.sand2, sm(.38, .66, f * .6 + n * .4)), sm(.05, .75, sd) * (y < -.5 ? .82 : 1)); if (ny < .56 && u > -8) c = mix(c, COL.black, .45 * sm(.56, .3, ny) * sm(.45, .1, y));
  const up = sm(1.18, 1.5, y + (f - .5) * .4) * (1 - .92 * sm(38, 41, v + (n - .5) * 3)) * sm(-4, -6, u); if (up) c = mix(c, mix(mix(COL.lawn, COL.lawn2, sm(.35, .65, n * .5 + f * .5)), COL.red2, sm(.54, .66, fbm(u * .28 + 30, 3, v * .28))), up);
  { const k = cliffA(v); if (k > .3 && u < CLIFF + 2.6 && (ny < .62 || (u > CLIFF - .1 && y > 1.45))) { const q = noise(y * 5, 2, v * .5); c = mix(c, q > .6 ? COL.red2 : q > .35 ? COL.red : [172, 88, 62], .95); } }
  { const k = dikeA(v), e = u - DIKE.u; if (k > .4 && e > -1.15 && e < 3.7) { const r = Math.floor(e / .62), t = (v + r * .37) / .85, j = Math.abs(t - Math.round(t)) < .06 || Math.abs(e / .62 - Math.round(e / .62)) < .07, g = noise(Math.round(t) * 7.1 + r * 3, 2, r * 9.7), b = mix(COL.stone, COL.stone2, sm(.3, .7, g)); c = j ? [112, 108, 106] : mix(b, [96, 112, 72], sm(1.15, .85, y) * .55); } }
  if (rho(OLD, u, v) < 1.02 || (rho(PONDS[0], u, v) < 1.0)) c = mix([118, 108, 96], [92, 88, 88], sm(.4, .6, n)); return c;
}
export const grain = (o, x, z) => { o.bx = (noise(x * 8, 3, z * 8) - .5) * .3; o.bz = (noise(x * 8 + 40, 3, z * 8) - .5) * .3; o.su = o.sv = 1.1; };

export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inSpot = (S, u, v, k = 1.15) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
// 高 H 的草长在这儿，会不会挡住能凑近看的地方。平着看的切面，前头一大片都要空出来
export const blocks = (S, u, v, H = .5) => S.some(p => { const d = u - p.u, e = Math.abs(v - p.v); if (p.el < .42) { const D = Math.min(4.2, (H + .12) / Math.tan(p.el)), t = d / D; return d > -.12 && t < 1 && e < (p.rv + .75) * Math.sqrt(1 - .75 * t * t) + (noise(u * 1.4, 3, v * 1.4) - .5) * .5; } return  Math.hypot(d / p.ru, e / p.rv) < 1.12 || (e < p.rv + .25 && d > 0 && d < p.ru + H * .95 + .15); });
const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.0;
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], R = all(k)[r];
  const spots = (o.spots || []).map(p => ({ ru: .5, rv: .75, h: 1.4, el: .72, ...p, v: c + p.v, stand: p.stand ? [p.stand[0], c + p.stand[1]] : [Math.min(R[1] - .5, p.u + 1.1), c + p.v] }));
  const raw = (x, z, u, v) => { const h = land(x, z, u, v); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; };
  for (const p of spots) if (p.rim === undefined) { p.rim = Math.max(raw(...XZ(p.u, p.v), p.u, p.v), pond(p.u, p.v)); p.rim += p.lift || 0; }
  return { id, name, k, c, start, spots, lights: [], raw, tint: (x, y, z, ny, lv, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; return mix(a, o.tint(a, x, y, z, ny, u, v, v - c), o.hard ? 1 : sm(.1, 1.8, inner(R, x, z, u, v))); }, grain, fill: pond, lift: [.8, .4, .3][r], soft: null, smoky: 1, R, build: function* (g, h, w) { if (o.build) yield* o.build(g, h, w, c, R, spots); yield* flora(h, w, R, spots, o.keep || (() => 1)); } };
}

/* ---------- 草和树 ---------- */
export const inR = (u, v, [a, b, c, d]) => u > a && u < b && v > c && v < d;
// 一丛草：n 根杆，每根杆两边各弯出去几片叶子
export const TALL = [[72, 130, 64], [160, 196, 100]], SHORT = [[134, 152, 66], [216, 212, 112]], MIDG = [[100, 142, 68], [184, 202, 106]], RUSH = [[84, 84, 66], [166, 150, 112]], RUSHG = [[76, 104, 66], [140, 150, 98]];
export const spart = (w, x, z, H, n, [c0, c1], lie = .16, W = .018) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.68, 1.1), S = Math.max(3, Math.round(l / .09)), b = lie * rr(.4, 1.4), dx = Math.cos(a) * b, dz = Math.sin(a) * b, X = x + rr(-.07, .07), Z = z + rr(-.07, .07), t = rr(.90, 1.08);
  for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(X + dx * l * f * f, y + l * f, Z + dz * l * f * f, 0, 1, 0, dx * f, 1, dz * f, l / S * .6, W * (1.2 - .5 * f), lerp(c0[0], c1[0], f) * t, lerp(c0[1], c1[1], f) * t, lerp(c0[2], c1[2], f) * t, 1, K.LEAF, .25 * f); if (H > .28 && j > 0 && j < S - 1) { const e = a + (j % 2 ? 0 : 3.14) + j * .5, L = l * .30 * (1.1 - f), ex = Math.cos(e), ez = Math.sin(e); for (const q of [.35, .8]) w.push(X + dx * l * f * f + ex * L * q, y + l * f + L * (.75 * q - .35 * q * q), Z + dz * l * f * f + ez * L * q, 0, .8, .2, ex, .55 - .5 * q, ez, L * .32, W * .9, lerp(c0[0], c1[0], f + .15) * t, lerp(c0[1], c1[1], f + .15) * t, lerp(c0[2], c1[2], f + .15) * t, 1, K.LEAF, .3 * f); } } } };
// 直直的针：灯芯草
export const rush = (w, x, z, H, n) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.6, 1.08), S = Math.max(3, Math.round(l / .10)), b = rr(.05, .28), [c0, c1] = rnd() < .62 ? RUSH : RUSHG, X = x + rr(-.09, .09), Z = z + rr(-.09, .09); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(X + Math.cos(a) * b * l * f, y + l * f, Z + Math.sin(a) * b * l * f, 0, 1, 0, Math.cos(a) * b, 1, Math.sin(a) * b, l / S * .62, .014 * (1.2 - .5 * f), lerp(c0[0], c1[0], f), lerp(c0[1], c1[1], f), lerp(c0[2], c1[2], f), 1, K.LEAF, .16 * f); } } };
// 盐角草：一节节胖茎，分着叉。red 0 到 1 发红多少
export const glass = (w, x, z, H = .2, red = .3, n = 4) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.7, 1.1), X = x + rr(-.05, .05), Z = z + rr(-.05, .05), r = rnd() < red, S = Math.max(3, Math.round(l / .036)); for (let j = 0; j < S; j++) { const f = (j + .5) / S, k = (j % 2 ? .92 : 1.08), c = r ? [lerp(150, 220, f), lerp(120, 78, f), 84] : [lerp(98, 150, f), lerp(150, 196, f), 84]; w.push(X + Math.cos(a) * .10 * l * f, y + l * f, Z + Math.sin(a) * .10 * l * f, .2, .6, .7, 0, 1, 0, .021, .017, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .03); if (j > 0 && j < S - 1 && j % 2) for (const e of [-1, 1]) for (const q of [1, 2]) w.push(X + Math.cos(a + 1.57 * e) * .022 * q, y + l * f + .018 * q, Z + Math.sin(a + 1.57 * e) * .022 * q, .2, .6, .7, 0, 1, 0, .017, .015, c[0], c[1], c[2], 1, K.LEAF, .03); } } };
// 芦苇：高杆，两边长叶，秋冬顶上一把穗子
export const reed = (w, x, z, H = 1.8, n = 5, plume = .6) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.72, 1.08), S = Math.round(l / .10), b = rr(.03, .12), dx = Math.cos(a) * b, dz = Math.sin(a) * b, X = x + rr(-.10, .10), Z = z + rr(-.10, .10), t = rr(.9, 1.08); for (let j = 0; j < S; j++) { const f = (j + .5) / S, px = X + dx * l * f * f, py = y + l * f, pz = Z + dz * l * f * f; w.push(px, py, pz, 0, 1, 0, dx * f, 1, dz * f, l / S * .6, .017, lerp(142, 176, f) * t, lerp(142, 178, f) * t, lerp(78, 96, f) * t, 1, K.LEAF, .3 * f); if (j > 2 && j % 2 && j < S - 1) { const e = a + j * 1.9, L = .30 * (1.15 - f * .5), ex = Math.cos(e), ez = Math.sin(e); for (const q of [.2, .55, .9]) w.push(px + ex * L * q, py + L * (.9 * q - .55 * q * q), pz + ez * L * q, 0, .8, .2, ex, .8 - .9 * q, ez, L * .20, .020 * (1.3 - q * .7), 104 * t, 154 * t, 74 * t, 1, K.LEAF, .3 * f); } } if (rnd() < plume) for (let j = 0; j < 9; j++) { const f = j / 8; w.push(X + dx * l + .10 * f + rr(-.03, .03), y + l + .26 * (1 - f) - .02, Z + dz * l + rr(-.03, .03), 0, .4, .9, .3, 1, 0, .035, .026, 206 * t, 186 * t, 150 * t, 1, K.LEAF, .35); } } };
const leafc = (a, b, t) => (n, q) => mix(mix(a, b, sm(-.4, .8, n)), t, sm(.62, .82, q) * .65);
export const GREEN = { kan: leafc([62, 118, 58], [128, 184, 78], [196, 208, 104]), aeg: leafc([78, 132, 62], [150, 196, 88], [206, 214, 120]), avi: leafc([96, 134, 92], [166, 192, 138], [208, 218, 176]), hib: leafc([66, 124, 62], [120, 176, 84], [240, 204, 74]), cas: leafc([72, 104, 72], [122, 152, 100], [160, 176, 122]), fig: leafc([54, 104, 58], [104, 158, 76], [170, 190, 96]) };
const crown = (w, x, y, z, R, H, g, s = .05, d = 1) => bush(w, x, y, z, R, H, R, Math.round(R * R * 760 * d), s, GREEN[g], .12, -.6);
// 秋茄：树脚鼓出一圈板状的根，枝上挂着绿色的长苗。fruit 几根
export function kandel(h, w, u, v, H = 2.2, R = .9, fruit = 7) {
  const [x, z] = XZ(u, v), y = height(x, z) - .05, bk = m([172, 136, 108], [138, 104, 84], { grain: .16, f: 5 }), t = [x + rr(-.08, .08), y + H * .55, z + rr(-.08, .08)]; limb(h, [[x, y, z], [x, y + H * .28, z], t], .085, .06, bk, .035);
  for (let i = 0; i < 7; i++) { const a = i * .9 + rr(-.12, .12), C0 = Math.cos(a), S0 = Math.sin(a), L = rr(.34, .48), H0 = rr(.30, .42); for (let r = .05; r < L; r += .036) for (let t = 0; t < H0 * (1 - r / L) ** 1.35 + .05; t += .036) { const k = (t < .08 ? .74 : 1) * rr(.9, 1.06); h.push(x + C0 * r, y + t, z + S0 * r, -S0, .2, C0, 0, 1, 0, .024, .024, 172 * k, 136 * k, 108 * k, 0, K.BODY, 0); } }
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + rr(-.3, .3), l = R * rr(.4, .62), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l, Y = y + H * rr(.66, .84); limb(h, [t, [lerp(t[0], X, .5), lerp(t[1], Y, .4), lerp(t[2], Z, .5)], [X, Y, Z]], .042, .02, bk, .034); crown(w, X, Y + .06, Z, R * .50, R * .36, 'kan'); } crown(w, x, y + H * .92, z, R * .62, R * .40, 'kan');
  for (let i = 0; i < fruit; i++) { const a = rr(0, 6.28), l = R * rr(.55, .95), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l; podk(w, X, y + H * rr(.56, .68), Z); } SOLID.push({ x, z, r: .22 }); return y + H;
}
// 一根挂着的秋茄苗：从 (x,y,z) 往下垂，上头粗短的果，下头细长
export const podk = (w, x, y, z, L = .30) => { for (let j = 0; j < 7; j++) { const f = j / 6, r = .017 + .012 * Math.sin(Math.min(1, f * 1.2) * 2.6); w.push(x, y - L * f, z, .2, .3, .9, 0, 1, 0, L * .10, r, ...(f < .14 ? [150, 96, 62] : f < .8 ? [130, 178, 72] : [168, 156, 74]), 1, K.LEAF, .1); } };
// 桐花树：从根上就分好多枝，矮，圆，春天开小白花，果子弯得像小羊角
export function aegi(h, w, u, v, H = 1.4, R = .8, bloom = .5) {
  const [x, z] = XZ(u, v), y = height(x, z) - .04, bk = m([128, 104, 88], [98, 80, 70], { grain: .16, f: 5 }); for (let i = 0; i < 7; i++) { const a = i * .9 + rr(-.2, .2), l = R * rr(.45, .8), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l, Y = y + H * rr(.58, .82); limb(h, [[x + Math.cos(a) * .06, y, z + Math.sin(a) * .06], [x + Math.cos(a) * l * .5, y + H * .38, z + Math.sin(a) * l * .5], [X, Y, Z]], .032, .016, bk, .034); crown(w, X, Y + .02, Z, R * .46, R * .32, 'aeg', .045); if (rnd() < bloom) for (let j = 0; j < 7; j++) ob(w, X + rr(-.2, .2) * R, Y + R * .30 + rr(-.03, .05), Z + rr(-.2, .2) * R, .024, .020, .024, [252, 250, 240], .024); } crown(w, x, y + H * .84, z, R * .55, R * .36, 'aeg', .045);
}
// 白骨壤：灰白的树皮，灰绿的叶子，四周一地手指似的呼吸根
export function avice(h, w, u, v, H = 1.5, R = .9, roots = 60) {
  const [x, z] = XZ(u, v), y = height(x, z) - .04, bk = m([206, 200, 186], [170, 162, 148], { grain: .14, f: 5 }), t = [x + rr(-.1, .1), y + H * .34, z + rr(-.1, .1)]; limb(h, [[x, y, z], t], .085, .07, bk, .035); for (let i = 0; i < 6; i++) { const a = i * 1.05 + rr(-.2, .2), l = R * rr(.5, .82), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l, Y = y + H * rr(.62, .84); limb(h, [t, [lerp(x, X, .55), y + H * .48, lerp(z, Z, .55)], [X, Y, Z]], .045, .02, bk, .034); crown(w, X, Y + .02, Z, R * .46, R * .30, 'avi', .045); } crown(w, x, y + H * .86, z, R * .55, R * .34, 'avi', .045);
  for (let i = 0; i < roots; i++) { const a = i * 2.4, r = R * (.5 + 1.1 * Math.sqrt(i / roots)); breath(h, x + Math.cos(a) * r + rr(-.05, .05), z + Math.sin(a) * r + rr(-.05, .05)); } SOLID.push({ x, z, r: .2 });
}
export const breath = (h, x, z, H = rr(.09, .17)) => { const y = height(x, z); for (let i = 0, n = Math.ceil(H / .024); i < n; i++) h.push(x, y + H * (i + .5) / n, z, .3, .5, .8, 0, 1, 0, .016, .015, ...(i > n - 2 ? [186, 168, 140] : [140, 122, 102]), 0, K.BODY, 0); };
// 岸上的树：g 是 GREEN 里的一种；hib 黄槿开黄花，cas 木麻黄高瘦，fig 榕树一类
export function tree(h, w, u, v, H = 3.4, R = 1.5, g = 'fig', o = {}) {
  const [x, z] = XZ(u, v), y = height(x, z) - .08, bk = m(o.bark || [150, 128, 108], (o.bark || [150, 128, 108]).map(c => c * .78), { grain: .18, f: 4 }), t = [x + rr(-.15, .15), y + H * .42, z + rr(-.15, .15)], N = o.n || 6; limb(h, [[x, y, z], [x + .04, y + H * .22, z], t], .16 * R / 1.5, .12 * R / 1.5, bk, .045); for (let i = 0; i < N; i++) { const a = i / N * 6.283 + rr(-.25, .25), l = R * rr(.5, .8), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l, Y = y + H * rr(.60, .82); limb(h, [t, [lerp(x, X, .5), lerp(t[1], Y, .5), lerp(z, Z, .5)], [X, Y, Z]], .075, .03, bk, .04); const s = R * rr(.42, .52); crown(w, X, Y + .1, Z, s, s * .62, g, .065); if (o.fl) for (let j = 0; j < 5; j++) ob(w, X + rr(-.7, .7) * s, Y + .1 + s * rr(.3, .6), Z + rr(-.7, .7) * s, .055, .045, .055, o.fl, .04); } crown(w, x, y + H * .88, z, R * .62, R * .42, g, .068); SOLID.push({ x, z, r: .3 }); return y + H;
}
// 哪儿是林子：秋茄靠里，桐花树在沟边和外缘，白骨壤在靠海一侧
export const forest = (u, v) => { const n = (noise(u * .3, 4, v * .3) - .5) * 3, f = sm(-8.6, -6.6, u + n * .4) * sm(6.6, 4.8, u + n * .7) * sm(-7.2, -9.4, v + n * .6), g = .8 * g2(u, v, -8.6, -4.6, 2.0, 2.6) + .7 * g2(u, v, -8.4, 2.6, 1.6, 2.2); return clamp(Math.max(f, g)); };
export const kindOf = (u, v) => { const n = (noise(u * .55 + 9, 4, v * .55) - .5) * 5; if (v + n > -20.5) return 'avi'; return Math.min(dMain(u, v), dArm(u, v)) < 1.7 || u > 3.4 || (v + n > -35 && v < -20 && u > -4) ? 'aeg' : 'kan'; };
// 互花米草：一圈圈往外长的圆片，[u, v, 半径]
export const CLONES = [[-1.8, 13.2, 3.0], [1.8, 17.0, 2.5], [-3.6, 18.4, 1.7], [4.6, 12.0, 1.6], [6.4, 17.6, 1.2], [4.2, 20.4, .9], [7.8, 13.6, .8], [-5.4, 11.8, 1.1]];
export const inClone = (u, v) => { let a = 0; for (const [x, y, r] of CLONES) a = Math.max(a, sm(1.06, .92, Math.hypot(u - x, v - y) / r + (noise(u * 1.2, 7, v * 1.2) - .5) * .16)); return a; };
/* 铺满整片地的草和树，按高低、咸淡、泥沙定谁长在哪儿，不问是哪一块地。keep(u, v) 小于 1 的地方少长 */
const TREES = [[-19.6, -46.6, 3.4, 1.5, 'fig'], [-19.8, -42.0, 3.0, 1.3, 'cas'], [-19.4, -37.6, 3.6, 1.6, 'fig'], [-19.6, -19.4, 3.2, 1.4, 'fig'], [-18.8, -15.0, 3.0, 1.5, 'hib'], [-19.4, -9.6, 3.6, 1.5, 'fig'], [-19.2, 9.4, 2.6, 1.4, 'fig'], [-19.8, 14.4, 2.4, 1.3, 'cas'], [-18.9, 19.2, 2.8, 1.4, 'fig'], [-19.7, 24.4, 3.4, 1.4, 'cas'], [-19.6, 28.8, 3.8, 1.3, 'cas'], [-19.4, 33.4, 3.4, 1.3, 'cas'], [-19.8, 38.0, 4.0, 1.3, 'cas'], [-19.4, 42.6, 3.6, 1.3, 'cas'], [-19.7, 46.8, 3.8, 1.3, 'cas']];
export function* flora(h, w, R, S, keep) {
  let q = 0; const tryAt = function* (gap, f) { for (let v = R[2] + gap / 2; v < R[3]; v += gap) { if (++q % 3 === 0) yield; for (let u = R[0] + gap / 2; u < R[1]; u += gap) { const U = u + rr(-.45, .45) * gap, V = v + rr(-.45, .45) * gap; if (U < -20.8 || U > 20.8 || V < -48.8 || V > 48.8) continue; if (rnd() > keep(U, V)) continue; const [x, z] = XZ(U, V); f(x, height(x, z), z, U, V); } } };
  for (const [u, v, H, r, g] of TREES) if (inR(u, v, R) && keep(u, v) >= 1) { tree(h, w, u, v, H, r, g, g === 'hib' ? { fl: [250, 212, 66] } : g === 'cas' ? { n: 5 } : {}); yield; }
  if (R[0] < 0 && R[1] > -8) yield* tryAt(1.18, (x, y, z, u, v) => { if (forest(u, v) < .6 || y < .10 || y > 1.05 || dMain(u, v) < .5 || dArm(u, v) < .25) return; const k = kindOf(u, v), H = k === 'kan' ? rr(1.9, 2.5) : k === 'aeg' ? rr(1.0, 1.5) : rr(1.1, 1.6); if (blocks(S, u, v, H) || blocks(S, u + .7, v, H)) return; if (k === 'kan') kandel(h, w, u, v, H, rr(.75, 1.0)); else if (k === 'aeg') aegi(h, w, u, v, H, rr(.65, .9)); else avice(h, w, u, v, H, rr(.7, .95), 34); });
  yield* tryAt(.34, (x, y, z, u, v) => {
    if (inPond(u, v) || dikeA(v) > .3 && Math.abs(u - DIKE.u - 1.3) < 2.6) return; const sd = sandy(u, v), a = dMain(u, v), n = noise(u * .5 + 20, 3, v * .5);
    if (cliffA(v) > .3 && u > CLIFF - .25 && u < CLIFF + 1.6) return;
    if (u < -7 && v < -20 && v > -36 && y > .30 && y < 1.5 && a > -.1 && forest(u, v) < .3) { const H = rr(1.25, 1.85) * (a < .8 ? .8 : 1); if (rnd() < .62 && a < 6 && !blocks(S, u, v, H)) reed(w, x, z, H, 4); return; }
    if (inClone(u, v) > .5 && y > -.35 && y < 1.0) { const H = rr(1.0, 1.35); if (!blocks(S, u, v, H) && rnd() < .85) spart(w, x, z, H, 4, TALL, .12, .02); return; }
    if (u < -5 && y > .88 && y < 1.34 && v > 20 && v < 38) { if (n > .36 && rnd() < .8 && !blocks(S, u, v, .16)) (n > .56 ? glass : purs)(w, x, z, rr(.09, .16), .55, 4); return; }
    if (y > 1.30 && u < -5) { if (v > 36.5) { if (n > .40 && u > -17 && u < -8.4 && !blocks(S, u, v, .14)) vine(h, w, x, z); else if (rnd() < .2 && u < -16) spart(w, x, z, rr(.2, .4), 5, SHORT, .4, .016); return; } if (rnd() < .62 && !blocks(S, u, v, .3)) spart(w, x, z, rr(.14, .32), 6, [[112, 146, 66], [190, 204, 108]], .45, .017); }
  });
}
// 海马齿：贴着地爬的红茎，胖叶子，粉紫的小花
export const purs = (w, x, z, H = .12, red = .5, n = 4) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), X = x + rr(-.12, .12), Z = z + rr(-.12, .12); for (let j = 0; j < 5; j++) { const f = j / 4, px = X + Math.cos(a) * .16 * f, pz = Z + Math.sin(a) * .16 * f; w.push(px, y + .02 + H * .5 * f, pz, 0, 1, 0, Math.cos(a), .2, Math.sin(a), .024, .013, 196, 96, 78, 1, K.LEAF, .02); for (const e of [-1, 1]) w.push(px + Math.cos(a + e * 1.3) * .035, y + .045 + H * .5 * f, pz + Math.sin(a + e * 1.3) * .035, 0, .9, .3, Math.cos(a + e * 1.3), .5, Math.sin(a + e * 1.3), .030, .017, ...(rnd() < red * .3 ? [206, 128, 84] : [132, 178, 84]), 1, K.LEAF, .03); } if (rnd() < .3) ob(w, X + Math.cos(a) * .16, y + H * .75, Z + Math.sin(a) * .16, .022, .016, .022, [232, 132, 190], .022); } };
// 厚藤：贴着沙爬的长藤，叶子像马鞍，紫红的喇叭花
export const vine = (h, w, x, z, fl = .16) => { let a = rr(0, 6.28), X = x, Z = z; for (let j = 0; j < 9; j++) { a += rr(-.3, .3); X += Math.cos(a) * .07; Z += Math.sin(a) * .07; const y = height(X, Z); w.push(X, y + .025, Z, 0, 1, 0, Math.cos(a), 0, Math.sin(a), .045, .014, 158, 96, 74, 1, K.LEAF, 0); if (j % 2) { const e = a + (j % 4 === 1 ? 1.2 : -1.2), px = X + Math.cos(e) * .06, pz = Z + Math.sin(e) * .06, k = rr(.88, 1.1); for (const s of [-1, 1]) w.push(px + Math.cos(e + 1.57) * .026 * s, y + .075, pz + Math.sin(e + 1.57) * .026 * s, Math.cos(e + 1.57) * -.3 * s, .9, Math.sin(e + 1.57) * -.3 * s, Math.cos(e), .1, Math.sin(e), .046, .030, 104 * k, 170 * k, 78 * k, 1, K.LEAF, .02); } } if (rnd() < fl) { const y = height(X, Z); ob(w, X, y + .12, Z, .058, .030, .058, [226, 110, 190], .030); ob(w, X, y + .14, Z, .022, .02, .022, [164, 60, 140], .02); } };
// 蚝礁和岸脚的蚝：一丛丛竖着的壳
export const oyster = (h, x, y, z, s = .1, n = 7) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + rr(-.3, .3), l = s * rr(.7, 1.2), t = rr(.15, .5), X = x + Math.cos(a) * s * .35, Z = z + Math.sin(a) * s * .35, k = rr(.88, 1.08), c = [[204, 198, 184], [160, 152, 142], [228, 222, 206], [132, 126, 122]][(i + (rnd() * 2 | 0)) % 4]; h.in(X, y + l * .45, Z, a, t, 0).ball(l * .34, l * .62, l * .16, m(c.map(v => v * k), c.map(v => v * k * .8)), .034).out(); } };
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
