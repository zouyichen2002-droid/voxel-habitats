// 红色酸河共用的东西：一年的水、河和潭和台阶的地势、水的颜色、铁和盐的颜色、岸上的草木。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb, bush } from '../engine/land.js';
import { CFG } from '../engine/cfg.js';
export const C = k => -42 + 14 * k, YAW = Math.PI / 4, START = CFG.dial.start;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });

/* ---------- 一年的水 ---------- */
// 滑杆 0 是十月初。第几个月（十月是 0）换成滑杆
export const MON = q => q / 12;
const FL = [[0, .06], [.09, .42], [.20, .82], [.34, .92], [.46, .62], [.58, .32], [.70, .12], [.82, .02], [1, 0]];
// 水有多大：0 最少，1 最大。十月的三场雨是三个尖
export const flow = s => { let i = 1; while (i < FL.length - 1 && s > FL[i][0]) i++; const [a, p] = FL[i - 1], [b, q] = FL[i], bump = [[.018, .20], [.042, .34], [.068, .42]].reduce((t, [c, h]) => Math.max(t, h * Math.exp(-(((s - c) / .008) ** 2))), 0); return Math.min(1, lerp(p, q, clamp((s - a) / (b - a))) + bump); };
// 水有多浓：夏天 1，冬天 0
export const conc = s => clamp(1.02 - flow(s) * 1.1);
export const DIAL = { s: START };
// 圆的水面：第几排第几列，中心 (u, 相对列中心的 b)，两个半径，最低水位 y，涨多少 sw，多深 d，坑壁多陡 p
export const POOLS = {
  sp: { r: 1, k: 0, u: -1.6, b: -1.6, ru: 1.9, rv: 2.5, y: 2.12, sw: .03, d: .75, p: 3 },
  big: { r: 1, k: 3, u: .2, b: -.2, ru: 5.0, rv: 6.0, y: .42, sw: .22, d: 1.0, p: 4 },
  s1: { r: 1, k: 4, u: 1.6, b: -2.6, ru: 1.2, rv: 1.9, y: .20, sw: .14, d: .16, p: 5 }, s2: { r: 1, k: 4, u: -2.2, b: 2.2, ru: 1.5, rv: 1.8, y: .26, sw: .14, d: .18, p: 5 }, s3: { r: 1, k: 4, u: 3.6, b: 3.4, ru: 1.0, rv: 1.4, y: .16, sw: .14, d: .14, p: 5 },
  mt: { r: 1, k: 2, u: 3.4, b: 1.6, ru: 1.5, rv: 3.0, y: .80, sw: .08, d: .26, p: 3 },
  cm: { r: 0, k: 5, u: -10.2, b: -3.2, ru: 1.0, rv: 1.8, y: 2.18, sw: .04, d: .30, p: 5 }
};
for (const k in POOLS) { const q = POOLS[k]; q.id = k; q.v = C(q.k) + q.b; }
export const rho = (q, u, v) => { const a = (u - q.u) / q.ru, b = (v - q.v) / q.rv, r = Math.hypot(a, b); if (r > 1.9) return r; const A = Math.atan2(b, a); return r / (1 + .10 * Math.sin(A * 2 + q.v) + .07 * Math.sin(A * 3 + q.u * 2) + .04 * Math.sin(A * 5 + q.v * 3)); };
// 河：中线、半宽、旱季水位。每过一块地缓缓落一点
export const riverU = v => 13.5 + 1.0 * Math.sin(v * .09 + .5) + .35 * Math.sin(v * .27), riverW = v => 2.5 + 1.0 * Math.exp(-(((v - 3) / 13) ** 2)) + .35 * Math.sin(v * .19 + 2) + .5 * sm(-49, -44, v) - .5;
export const riverY = v => -.26 - .11 * (sm(-37, -33, v) + sm(-23, -19, v) + sm(5, 9, v) + sm(19, 23, v)), SW = .30, DEEP = .85;
export const rivD = (u, v) => Math.abs(u - riverU(v)) / riverW(v);
// 右边那条清水溪：从里往外流，汇进红河
export const creekV = u => 41.4 + .05 * (10 - u) + 1.0 * Math.sin(u * .28 + 1), creekW = u => 1.0 + .25 * Math.sin(u * .5) + .5 * sm(4, 11, u);
export const creekY = u => { const y = 1.75 - .078 * (u + 21) - .0 ; return Math.max(-.60, Math.floor(y / .09) * .09); };
export const creekD = (u, v) => u > riverU(v) ? 9 : Math.abs(v - creekV(u)) / creekW(u);
// 金台阶：从泉眼往右一级一级落到大潭。返回 [第几级, 这一级走了几成, 离台阶群边上多远]
export const STEP = .155, stepAt = (u, v) => { const w = v + 3.6 * (noise(u * .34 + 2, 5, v * .12) - .5) + 1.5 * (noise(u * .95 + 7, 1, v * .30) - .5) + .07 * (u - .6) ** 2, q = (w + 40.5) / 3.25, i = Math.floor(q); return [i, q - i, sm(5.6, 4.4, Math.abs(u - .2 + .6 * Math.sin(v * .33)))]; };
export const stepY = i => 2.04 - STEP * clamp(i, 0, 9), inSteps = v => v > -39.5 && v < -7.6;
export const level = (id, s) => { if (id[0] === 'r') return riverY(C(+id[1])) + SW * flow(s); if (id === 'ck') return creekY(-1) + .06; const q = POOLS[id]; return q.y + q.sw * flow(s); };
const zoneFill = (r, k) => { const list = Object.values(POOLS).filter(q => q.r === r && q.k === k), u0 = -21 + 14 * r, v0 = C(k) - 7, map = new Int8Array(401 * 401).fill(-1), st = new Float32Array(401 * 401); let lev = null, at = -1, f = 0; return (u, v) => {
  if (at !== DIAL.s) { at = DIAL.s; lev = list.map(q => level(q.id, at)); f = flow(at); }
  const i = Math.floor((u - u0) / .035) * 401 + Math.floor((v - v0) / .035); let q = map[i]; if (q === undefined) return -9;
  if (q === -1) { q = 0; for (let j = 0; j < list.length; j++) if (rho(list[j], u, v) < 1.2) { q = j + 1; break; } const c = creekD(u, v); if (!q && r === 2 && rivD(u, v) < 1.45 && !(k === 5 && u > 17.3 && Math.abs(v - 27.8) < 4.4)) { q = 100; st[i] = riverY(v); } else if (!q && c < 1.3) { q = 101; st[i] = creekY(u); } else if (!q && r === 1 && inSteps(v)) { const [n, t, a] = stepAt(u, v); if (n > 0 && a > .75 && t < .93) { q = 102; st[i] = stepY(n) + .03; } } map[i] = q; }
  const e = Math.floor(u * 10) & 1 ? .0004 : 0; // 差一丝丝，水面就不会并成一整条，颜色才能一小块一小块地变
  return e + (q === 0 ? -9 : q === 100 ? Math.round((st[i] + SW * f) * 500) / 500 : q === 101 ? st[i] + .04 + .10 * f : q === 102 ? st[i] : lev[q - 1]); }; };
// 水的颜色：[红, 绿, 蓝, 浓不浓]。亚铁多的泉水是淡的黄绿，见了空气变橙，再变酒红；汇进清水以后又变赭黄
const WINE = [150, 30, 44], ORNG = [226, 84, 26], AMBR = [238, 168, 58], CLER = [96, 186, 206], OCHR = [236, 178, 84];
export const dye = (u, v) => {
  const c = conc(DIAL.s), out = (q, a) => [q[0], q[1], q[2], a]; const w = noise(u * .22 + 4, 2, v * .16) - .5;
  if (u > 7 && rivD(u, v) < 1.5) { // 一缕缕深浅不一的红；清水从里边那岸进来，贴着岸往下游摊开，交界处是一道赭黄
    const st = noise(u * .75 + 3 * noise(v * .12, 1, 4), 6, v * .16), e = 10.9 + Math.max(0, v - 40) * .42 + w * 1.6, near = sm(39.0, 40.4, v) * sm(e + .6, e - .9, u), band = sm(38.8, 40.6, v) * Math.exp(-(((u - e) / (.5 + .10 * Math.max(0, v - 40))) ** 2)), q = mix(mix([206, 66, 36], WINE, c), mix([236, 126, 52], [206, 62, 48], c), sm(.28, .74, st) * .85);
    return out(mix(mix(q, OCHR, Math.max(band, sm(43, 49, v) * .5) * .9), CLER, near), Math.round(lerp(lerp(60, 104, c), 30, Math.max(near, band * .5)))); }
  if (creekD(u, v) < 1.5) return out(CLER, 30);
  if (v < -38.2) { const d = rho(POOLS.sp, u, v); return out(mix([176, 214, 150], AMBR, sm(.5, 1.1, d + (v + 43) * .10)), 34); }
  if (v < -7.6 && u < 7) { const t = sm(-39, -12, v); return out(t < .5 ? mix(AMBR, [240, 122, 34], t * 2) : mix([240, 122, 34], [200, 40, 26], t * 2 - 1), Math.round(lerp(90, 170, t))); }
  if (u < -7) return out([206, 60, 30], 90);
  if (v > 7) return out(mix([232, 110, 60], [206, 60, 62], c), Math.round(lerp(80, 200, c)));
  return out(mix(mix([216, 74, 36], WINE, c), [214, 70, 48], sm(.28, .74, noise(u * .45, 6, v * .45)) * .7), Math.round(lerp(60, 120, c)));
};

/* ---------- 地势 ---------- */
const TOP = [3.0, 2.9, 2.75, 2.55, 3.0, 2.45, 2.1], MID = [2.1, 1.55, 1.10, .74, .36, 1.35, .62];
const along = (A, v) => { const f = clamp((v + 42) / 14, 0, 5.9999), i = f | 0, t = f - i; return lerp(A[i], A[i + 1], t * t * (3 - 2 * t)); };
export const foot = v => -5.9 + .7 * Math.sin(v * .21 + 1) + .4 * Math.sin(v * .5);
export const gosAmt = (u, v) => sm(7.6, 3.2, Math.hypot((u + 14.6) * 1.15, v - 14.4) + (fbm(u * .35, 3, v * .35) - .5) * 4), oldAmt = (u, v) => sm(20.4, 22.2, v + (fbm(u * .3, 7, v * .3) - .5) * 8) * sm(36.2, 33.4, v + (fbm(u * .35, 2, v * .3) - .5) * 8) * sm(-6.5, -5, u) * sm(8.6, 6.4, u + (fbm(v * .4, 1, u * .3) - .5) * 5);
const terr = (h, k, s = .20) => { const t = h / s, i = Math.floor(t), f = t - i; return lerp(h, (i + sm(.62, .98, f)) * s, k); };
export const land = (x, z, u, v) => {
  const n = fbm(u * .16 + 7, 2, v * .16) - .5, f0 = foot(v); let top = along(TOP, v) + n * .6 + .035 * (-14 - u), mid = along(MID, v) + n * .16; const g = gosAmt(u, v);
  if (g > 0) top += g * (1.0 + .9 * fbm(u * .5 + 3, 1, v * .5)); let h = lerp(mid, top, sm(f0, f0 - 3.4, u));
  if (g > 0) h = terr(h, g * .9, .28);
  const o = oldAmt(u, v); if (o > 0) h = lerp(h, 1.62 - .30 * sm(-1.6, -1.2, u + n * 3) - .32 * sm(2.2, 2.6, u + n * 3 + (v - 28) * .12) - .28 * sm(5.2, 5.6, u + n * 2), o);
  if (inSteps(v) && u > -7 && u < 8) { const [i, t, a] = stepAt(u, v), e = sm(.9, 1, i + t) * sm(-7.6, -8.6, v); if (a * e > 0) { const y = stepY(i) - .05 + .085 * sm(.72, .86, t) - (STEP + .085) * sm(.93, 1, t); h = lerp(h, y, sm(0, .5, a * e)); } }
  // 往河边落下去
  const b = riverY(v) + .52 + n * .14, e = 8.6 + (noise(v * .25, 4, 2) - .5) * 1.6; h = lerp(h, b, sm(5.4, e, u)); if (u > 4.6 && u < 11 && v < 6) h = terr(h, .8 * sm(4.6, 6, u) * sm(10.8, 9.6, u), .16); if (u > 17.6) h += .26 * sm(17.8, 20.5, u);
  h += (fbm(u * .9 + 2, 5, v * .9) - .5) * .05;
  const d = rivD(u, v); if (u > 7 && d < 1.6) { const bed = riverY(v) - DEEP + (noise(u * .8, 3, v * .6) - .5) * .22; h = Math.min(h, lerp(bed, h, sm(.62, 1.42, d + (noise(u * .7, 6, v * .7) - .5) * .16))); }
  const c = creekD(u, v); if (c < 2.6 && u < riverU(v) && d > .8) h = lerp(h, lerp(Math.min(h, creekY(u) - .20 + .12 * c * c), lerp(creekY(u) + .16, h, sm(1.2, 2.5, c)), sm(.8, 1.15, c)), u > 7 ? sm(1.0, 1.45, d) : 1);
  for (const id in POOLS) { const q = POOLS[id]; if (Math.abs(u - q.u) > q.ru * 2 || Math.abs(v - q.v) > q.rv * 2) continue; const d = rho(q, u, v), rim = q.y + q.sw + .07; if (d >= 1.6) continue; if (d > 1) h = lerp(rim, h, sm(1.08, 1.6, d)); else h = Math.min(rim, rim - (q.d + q.sw + .07) * (1 - Math.pow(d, q.p)) + (q.d > .5 ? (noise(u * 2, 3, v * 2) - .5) * .08 * (1 - d) : 0)); }
  return h;
};
export const inPool = (u, v) => { for (const id in POOLS) { const q = POOLS[id]; if (Math.abs(u - q.u) > q.ru * 1.6 || Math.abs(v - q.v) > q.rv * 1.6) continue; const d = rho(q, u, v); if (d < 1.25) return [q, d]; } return null; };
export const wet = (u, v) => { const p = inPool(u, v); return (p && p[1] < 1.05) || (u > 7 && rivD(u, v) < 1.15) || creekD(u, v) < 1.1 || (u > -7 && u < 7 && inSteps(v) && stepAt(u, v)[2] > .55); };
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };
export const pads = (k, list) => { let L; return (h, u, v) => { L ||= list.map(([a, b, r0 = .75, r1 = 1.5]) => [a, C(k) + b, r0, r1, land(...XZ(a, C(k) + b), a, C(k) + b)]); return flat(h, u, v, L); }; };
export const cut = (h, u, v, u0, v0, W, top, bot, back = 1.6) => { const a = sm(W + .5, W, Math.abs(v - v0)); if (!a) return h; if (u <= u0) return lerp(h, top, a * sm(u0 - back - .8, u0 - back, u)); h = lerp(h, bot, a * sm(u0 + 2.1, u0 + 1.2, u)); return Math.min(h, lerp(h, bot + .15 * (u - u0), a * sm(u0 + 6, u0 + 4, u))); };

/* ---------- 颜色 ---------- */
export const COL = { soil: [210, 160, 112], clay: [208, 140, 90], pink: [226, 170, 128], gold: [236, 198, 130], ochre: [224, 156, 98], rust: [212, 96, 44], red: [186, 62, 42], maroon: [138, 44, 44], cream: [250, 240, 212], white: [252, 250, 240], lemon: [246, 226, 104], mint: [190, 226, 196], lila: [212, 170, 206], green: [120, 186, 62], moss: [150, 178, 84], pale: [236, 214, 168], pyr: [226, 200, 112], black: [60, 48, 52] };
// 铁沉积的一层层：y 决定
export const iron = (y, u, v) => { const w = y * 5.2 + 1.6 * fbm(u * .12, 1, v * .12) + .02 * v, t = w - Math.floor(w), q = [COL.gold, COL.rust, COL.ochre, COL.red, COL.pink, COL.maroon, COL.ochre, COL.rust][((Math.floor(w) % 8) + 8) % 8]; return t < .16 ? q.map(e => e * .86) : q; };
export function ground(x, y, z, ny, u, v) {
  const n = noise(u * 2.3, 6, v * 2.3), f = fbm(u * .22 + 12, 3, v * .22), up = sm(foot(v) + 1.4, foot(v) - 2.2, u);
  // 岸上：左边松林的浅土，中间矿山的红土，右边又浅下去
  const ored = sm(-22, -10, v) * sm(37, 30, v); let hi = mix(mix(COL.soil, [146, 172, 96], sm(.44, .58, f) * .85), mix(COL.clay, [206, 112, 72], sm(.42, .62, f)), ored); if (v > 32) hi = mix(hi, [156, 186, 98], sm(4.5, 1.6, Math.abs(v - creekV(u)) + (n - .5) * 1.6) * .8);
  const lowc = v < 9 ? mix(COL.ochre, COL.rust, sm(.42, .60, f)) : mix(mix(COL.pale, COL.ochre, sm(.52, .66, f)), mix([204, 170, 116], [164, 182, 104], sm(.44, .60, f)), sm(33, 38, v + (n - .5) * 3) * Math.max(sm(9, 6, u), sm(15, 17, u) * .7)); let c = mix(lowc, hi, up); if (ny < .82) c = mix(c, iron(y, u, v), sm(.86, .60, ny) * .85);
  const g = gosAmt(u, v); if (g > .02) c = mix(c, ny < .8 ? mix(COL.maroon, COL.black, n * .5) : mix(mix([150, 56, 50], [198, 92, 62], n), COL.red, sm(.48, .56, f)), g * .92);
  const o = oldAmt(u, v); if (o > .02) c = mix(c, ny < .8 ? iron(y * 1.6, u, v) : mix(COL.maroon, [196, 84, 54], sm(.40, .62, noise(u * .8, 3, v * .8))), o * .95);
  const sa = v > 6 && v < 23 ? sm(7.6, 9.2, v + (n - .5)) * sm(22, 19.6, v + (f - .5) * 6) * sm(-6.6, -4.6, u) * sm(9.6, 7.0, u) : 0; if (sa > .02) { const k = noise(u * .55 + 9, 4, v * .55); c = mix(c, k < .42 ? [222, 164, 112] : k < .58 ? [240, 214, 172] : [232, 192, 116], sa * .9); }
  if (v > 33 && u > -8) { const k = sm(3.6, 1.2, creekD(u, v) + (n - .5) * .8) * sm(9.5, 7, u); c = mix(c, mix([168, 192, 104], [226, 212, 176], sm(1.5, 1.0, creekD(u, v))), k); }
  if (inSteps(v) && u > -7.5 && u < 8) { const [i, t, a0] = stepAt(u, v), a = a0 * sm(.85, 1, i + t); if (a > 0) { const wv = noise(u * 1.4, 2, v * .7), base = t > .74 ? (t > .94 ? COL.red : COL.gold) : mix(mix(COL.ochre, COL.rust, sm(.35, .65, wv)), [178, 186, 70], sm(-24, -16, v) * sm(.55, .68, wv) * .8); c = mix(c, base, sm(0, .5, a)); } }
  if (v < -34 && u > -7 && u < 6) { const q = noise(u * .55 + 3, 8, v * .55), e = sm(-34, -37, v) * sm(6, 4.4, u) * sm(-7, -5, u); c = mix(c, q > .60 ? [170, 186, 96] : q > .48 ? COL.pale : q < .30 ? COL.red : c, e * .75); }
  if (u > 5 && u < 10.5 && v < 7) c = mix(c, ny < .85 ? iron(y * 1.5, u, v) : mix(COL.gold, COL.ochre, n), sm(5, 6.4, u) * sm(10.5, 9.2, u) * .8);
  // 河岸：贴着水最深，往上一道红、一道橙、一道黄
  const d = rivD(u, v); if (u > 7 && d < 2.2) { const a = y - riverY(v), e = sm(39, 45, v), q = a < -.12 ? mix([150, 40, 32], [112, 28, 32], sm(-.2, -.8, a)) : a < .02 ? [168, 48, 36] : a < .12 ? COL.rust : a < .22 ? COL.ochre : a < .34 ? COL.gold : a < .44 ? COL.pale : null; if (q) c = mix(c, mix(q, [240, 186, 96], e * .7), .92); }
  const p = inPool(u, v); if (p) { const [q, r] = p, a = y - q.y; if (q.id === 'sp') c = mix(c, r > .97 ? COL.gold : r > .7 ? [246, 214, 110] : [196, 206, 130], sm(1.25, 1.1, r)); else if (r < 1.12) c = mix(c, a < -.35 ? [112, 26, 32] : a < -.06 ? [160, 44, 34] : a < .03 ? COL.red : a < .10 ? COL.rust : a < .17 ? COL.gold : a < .24 ? COL.cream : c, .92); }
  if (creekD(u, v) < 1.05 && u < riverU(v) - riverW(v)) c = mix([214, 206, 176], [150, 176, 150], sm(.45, .7, noise(u * 1.8, 2, v * 1.8)));
  return c;
}
export const grain = (o, x, z, u, v, y) => { const k = .35; o.bx = (noise(x * 15, 3, z * 15) - .5) * k; o.bz = (noise(x * 15 + 40, 3, z * 15) - .5) * k; o.su = o.sv = 1.06; };

export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inSpot = (S, u, v, k = 1.15) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
export const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.0;
// 凑近看的地方在水上就写 on: 'r3'（河）、'big'（潭）……，高度跟着那里的水面
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], R = all(k)[r];
  const spots = o.spots.map(p => ({ ru: .5, rv: .75, h: 1.4, el: .72, ...p, v: c + p.v, stand: [Math.min(R[1] - .5, p.u + 1.1), c + p.v] }));
  const raw = (x, z, u, v) => { const h = land(x, z, u, v); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; };
  for (const p of spots) if (p.rim === undefined) p.rim = (p.on ? level(p.on, START) : raw(...XZ(p.u, p.v), p.u, p.v)) + (p.lift || 0);
  return { id, name, k, c, start, spots, lights: [], raw, dye, tint: (x, y, z, ny, lv, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; return mix(a, o.tint(a, x, y, z, ny, u, v, v - c), sm(.1, 1.8, inner(R, x, z, u, v))); }, grain, dry: 1, fill: zoneFill(r, k), lift: [1.0, .55, .4][r], soft: null, smoky: 1, R, build: function* (g, h, w) { if (o.build) yield* o.build(g, h, w, c, R, spots); yield* skin(h, w, R, spots, r, c, k); } };
}

/* ---------- 地皮：台阶翘起的薄片、碎石、草，河两边的盐 ---------- */
export const HOT = (S, u, v, m = 1.1) => S.some(p => p.el < .5 ? Math.abs(v - p.v) < 2.4 && u > p.u - .5 && u < p.u + 3.8 : Math.hypot(u - p.u, v - p.v) < Math.max(m, p.h * .72));
// 一粒会随季节来去的盐：六月到八月先后长出来，十月初化掉
export const saltbit = (h, x, y, z, k, c, a = .7) => { for (const [w0, w1] of [[a, 0], [0, .067]]) { h.when(w0, w1); h.in(x, y + k * .3, z, x * 7, .2, .3).box(k, k * .8, k, m(c, c.map(e => e * .93)), .022).out(); } h.when(); };
const SALT = [COL.white, COL.white, COL.lemon, COL.cream, COL.mint];
function* skin(h, w, R, S, r, c, k) {
  let q = 0, n = 0; const near = (u, v) => HOT(S, u, v);
  for (let i = 0; i < 9000 && n < 330; i++) { if (++q % 300 === 0) yield; const u = rr(R[0] + .2, R[1] - .2), v = rr(c - 6.8, c + 6.8); if (near(u, v) || wet(u, v)) continue; const [x, z] = XZ(u, v), y = height(x, z), d = y - height(...XZ(u + .2, v)); if (d < .025 || d > .5) continue; const e = rr(.10, .24); ob(h, x, y + .008, z, e, .035, e * rr(.55, .85), iron(y + rr(-.1, .2), u, v).map(t => t * rr(.86, 1.02)), .022, rr(-.4, .4)); n++; }
  for (let i = 0, t = 0; i < 9000 && t < 620; i++) { if (++q % 300 === 0) yield; const u = rr(R[0] + .2, R[1] - .2), v = rr(c - 6.8, c + 6.8); if (near(u, v) || wet(u, v)) continue; if (noise(u * 1.1 + 9, 2, v * 1.1) < .50) continue; const [x, z] = XZ(u, v), y = height(x, z), e = rr(.030, .055); ob(h, x, y + e * .3, z, e, e * .7, e * rr(.7, 1.1), [COL.red, COL.rust, COL.cream, COL.gold, COL.pink][rnd() * 5 | 0].map(t => t * rr(.88, 1.06)), .020); t++; }
  // 岸上的干草和矮灌木
  if (r === 0) { for (let i = 0, t = 0; i < 1800 && t < 120; i++) { if (++q % 60 === 0) yield; const u = rr(R[0] + .3, R[1] - .3), v = rr(c - 6.7, c + 6.7); if (near(u, v) || wet(u, v) || gosAmt(u, v) > .3 || noise(u * .6 + 3, 9, v * .6) < .47) continue; const [x, z] = XZ(u, v); tuft(w, x, z, rr(.16, .34), 11, [156, 176, 86], [236, 214, 130], .45); t++; }
    for (let i = 0, t = 0; i < 400 && t < 7; i++) { yield; const u = rr(-20.4, -7.6), v = rr(c - 6.4, c + 6.4); if (HOT(S, u, v, 1.7) || wet(u, v) || gosAmt(u, v) > .2) continue; shrub(h, w, u, v, rr(.45, .8), rr(.32, .52), [LEAFS.cist, LEAFS.lav, LEAFS.cist, LEAFS.broom][t % 4]); t++; } }
  if (r === 0) for (let i = 0, t = 0; i < 300 && t < [6, 2, 2, 2, 1, 2, 4][k]; i++) { yield; const u = rr(-20.2, k === 0 ? -8.5 : -17.2), v = rr(c - 6, c + 6); if (HOT(S, u, v, 2) || S.some(p => u > p.u && u < p.u + 5 && Math.abs(v - p.v) < 1.6) || wet(u, v) || creekD(u, v) < 1.6 || gosAmt(u, v) > .1) continue; pine(h, w, u, v, rr(2.6, 3.8)); t++; }
  // 河边和潭边：夏天的盐，一圈白一圈黄
  for (let i = 0, t = 0; i < 26000 && t < (k === 6 ? 200 : 900); i++) { if (++q % 300 === 0) yield; const u = rr(R[0] + .1, R[1] - .1), v = rr(c - 6.9, c + 6.9); if (r === 0 || HOT(S, u, v, .9)) continue; const p = inPool(u, v), rv = u > 7 ? rivD(u, v) : 9; let a; const [x, z] = XZ(u, v), y = height(x, z); if (p && p[0].id !== 'sp') a = y - p[0].y; else if (rv < 1.9) a = y - riverY(v); else continue; if (a < .03 || a > .42 || noise(u * .9, 4, v * .9) < .40 + a * .35) continue; const N = noise(u * .7 + 5, 1, v * .7); saltbit(h, x, y + .01, z, rr(.045, .10), SALT[Math.min(4, N * 5.4 | 0)], .60 + .22 * rnd() + a * .1); t++; }
  // 水边的金黄色小草只长在清水溪那边，红水边上长的是石南
  if (k > 4) for (let i = 0, t = 0; i < 1500 && t < 160; i++) { if (++q % 60 === 0) yield; const u = rr(R[0] + .3, Math.min(R[1] - .3, 9)), v = rr(c - 6.7, c + 6.7), d = creekD(u, v); if (d < 1.15 || d > 3.2 || near(u, v)) continue; const [x, z] = XZ(u, v); tuft(w, x, z, rr(.18, .38), 12, [104, 176, 70], [196, 214, 106], .4); t++; }
  if (r > 0) for (let i = 0, t = 0; i < 700 && t < (r === 2 ? 14 : 7); i++) { yield; const u = r === 2 ? (rnd() < .55 ? rr(18.4, 20.5) : rr(7.6, 9.6)) : rr(-6.6, 6.6), v = rr(c - 6.4, c + 6.4), sa = k === 4 && r === 1; if (sa || HOT(S, u, v, 1.6) || wet(u, v) || (inPool(u, v) || [9, 9])[1] < 1.2 || (u > 7 && rivD(u, v) < 1.5)) continue; heather(h, w, u, v, rr(.45, .85), rr(.30, .52)); t++; }
}

/* ---------- 摆东西的帮手 ---------- */
// 一整块石头：[x0,x1,y0,y1,z0,z1] 里一格一格问 inside，只画露在外面的面。x 朝右，z 朝镜头，y 从地面算起
export function* rock(h, u, v, y, [x0, x1, a0, a1, z0, z1], s, inside, col) { const [X, Z] = XZ(u, v); h.in(X, y, Z, YAW); let n = 0; for (let x = x0 + s / 2; x < x1; x += s) { if (++n % 4 === 0) yield; for (let e = a0 + s / 2; e < a1; e += s) for (let z = z0 + s / 2; z < z1; z += s) { if (!inside(x, e, z)) continue; for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) if (!inside(x + a * s, e + b * s, z + c * s)) { const q = (col ? col(x, e, z, b, c) : iron(y + e, u + z, v + x)), k = rr(.95, 1.05); h.push(x + a * s * .4, e + b * s * .4, z + c * s * .4, a, b, c, a ? 0 : 1, 0, a ? 1 : 0, s * .56, s * .56, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } } } h.out(); }
// 竖着的一面，正对镜头：线在 u0，v 从 v0-W 到 v0+W，高从 y0 到 y1。col(x, y) 给颜色
export function* face(h, u0, v0, W, y0, y1, col, sp = .024, cap = 0) { const [X, Z] = XZ(u0, v0); h.in(X, 0, Z, YAW); let n = 0; for (let x = -W + sp / 2; x < W; x += sp) { if (++n % 8 === 0) yield; for (let y = y0 + sp / 2; y < y1; y += sp) { const q = col(x, y); if (!q) continue; const k = rr(.95, 1.05); h.push(x, y, .03 + (q[3] || 0), 0, 0, 1, 1, 0, 0, sp * .85, sp * .85, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } for (let z = 0; z > -cap; z -= sp) { const q = iron(y1, u0 + z, v0 + x), k = rr(.95, 1.05); h.push(x, y1 + .004, z, 0, 1, 0, 1, 0, 0, sp * .85, sp * .85, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } } h.out(); }
// 在 R 里试 n 次，最多 max 个，避开观察点
export const plant = (R, S, n, max, ok, f, gap = 1.1) => scatter(R, n, max, (x, z, y, u, v) => { if (inSpot(S, u, v, gap) || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
export const bx = (q, x, y, z, w, h, d, c, sp = .024, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).box(w, h, d, m(c, c.map(v => v * .90)), sp).out();
export const ob = (q, x, y, z, a, b, c, col, sp = .022, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).ball(a, b, c, m(col, col.map(v => v * .88)), sp).out();
// 一块圆石头
export const stone = (h, u, v, r, c = COL.rust, f = .6) => { const [x, z] = XZ(u, v), y = height(x, z); h.in(x, y + r * f * .35, z, rr(0, 3), rr(-.2, .2)).ball(r, r * f, r * rr(.7, 1.1), m(c, c.map(q => q * .86)), .036).out(); };
// 碎石片
export function* rubble(h, S, R, n, ok = () => 1, r = [.05, .22]) { yield* plant(R, S, n * 3, n, (x, z, y, u, v) => !wet(u, v) && ok(u, v, y), (x, z, y, u, v) => stone(h, u, v, rr(...r) * (rnd() < .8 ? .6 : 1), iron(y + rr(-.6, .6), u, v).map(q => q * .92), rr(.35, .7))); }
// 草丛：直直的细叶子
export const tuft = (w, x, z, H, n, c0, c1, lie = .35, W = .012) => { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.6, 1.1), S = Math.max(3, Math.round(l / .05)), b = lie * rr(.4, 1.3); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(x + Math.cos(a) * b * l * f * f, y + l * f, z + Math.sin(a) * b * l * f * f, 0, 1, 0, Math.cos(a) * b * f, 1, Math.sin(a) * b * f, l / S * .6, W * (1.2 - .6 * f), lerp(c0[0], c1[0], f), lerp(c0[1], c1[1], f), lerp(c0[2], c1[2], f), 1, K.LEAF, .2 * f); } } };
// 灌木：木杆子加一团小叶子
export const shrub = (h, w, u, v, H, R, leaf, wood = [130, 112, 100], n = 1) => { const [x, z] = XZ(u, v), y = height(x, z) - .03; for (let i = 0; i < 7; i++) { const a = i * .9 + rr(-.2, .2), l = R * rr(.5, .95); limb(h, [[x, y, z], [x + Math.cos(a) * l * .5, y + H * .5, z + Math.sin(a) * l * .5], [x + Math.cos(a) * l, y + H * rr(.7, 1), z + Math.sin(a) * l]], .022, .012, m(wood), .030); } bush(w, x, y + H * .62, z, R, H * .42, R, Math.round(R * R * 14000 * n), .0124, (b, q) => leaf.map(c => Math.min(255, c * (.82 + .36 * q + .10 * b))), .12, -.6); };
export const LEAFS = { cist: [118, 158, 84], lav: [164, 160, 190], broom: [196, 196, 74], pine: [92, 146, 74], heath: [134, 168, 92], green: [96, 170, 78] };
// 河边的石南：绿灌木顶上一簇簇粉花
export const heather = (h, w, u, v, H, R, fl = 1) => { shrub(h, w, u, v, H, R, LEAFS.heath, [130, 100, 88], .9); const [x, z] = XZ(u, v), y = height(x, z); if (fl) for (let i = 0; i < 46 * R / .4; i++) { const a = i * 2.4, r = Math.sqrt((i % 23 + .5) / 23) * R * .98, t = 1 - (r / R) ** 2 * .7; ob(h, x + Math.cos(a) * r, y + H * (.66 + .42 * t), z + Math.sin(a) * r, .034, .046, .034, i % 4 ? [236, 118, 158] : [250, 172, 196], .022); } };
// 松树：圆伞一样的树冠
export function pine(h, w, u, v, H, o = {}) { const [x, z] = XZ(u, v), y = height(x, z) - .1, bk = m([176, 112, 78], [128, 82, 62], { grain: .2, f: 4 }), t = [x + (o.lean || .15), y + H * .66, z]; limb(h, [[x, y, z], [x - .05, y + H * .35, z + .04], t], .13, .08, bk, .045); SOLID.push({ x, z, r: .14 }); for (let i = 0; i < 7; i++) { const a = i * 2.4, R = i ? H * .20 : 0, s = H * rr(.15, .20), e = [t[0] + Math.cos(a) * R, y + H * (.78 + .05 * (i % 3)), t[2] + Math.sin(a) * R]; limb(h, [t, e], .05, .03, bk, .045); bush(w, e[0], e[1], e[2], s, s * .62, s, Math.round(s * s * 13000), .0124, (b, q) => LEAFS.pine.map(c => c * (.74 + .46 * q + .18 * b)), .06, -.6); } }
export { XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb, bush, THREE };
