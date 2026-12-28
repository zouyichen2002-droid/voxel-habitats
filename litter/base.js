// 落叶层共用的东西：三级台阶的大地势、一片片放大了的落叶、每一层土的颜色，还有蘑菇、苔藓、水珠、菌丝这些反复用到的画法。
// 放大一百倍：这里的一米是真的一厘米。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb } from '../engine/land.js';
export { THREE, XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb };
export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 3, ...o });
// 日子换成滑杆：0 是十一月一日，1 是第二年十月三十一日
const ML = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], doy = (a, d) => { for (let i = 1; i < a; i++) d += ML[i]; return d; };
export const D = (month, day = 1) => { const n = doy(month, day); return clamp((n >= 305 ? n - 305 : n + 60) / 364); };

/* ---------- 一片叶子的样子：p 从叶柄到叶尖 0..1，q 左右 ---------- */
const HALF = {
  tulip: [[0, .02], [.12, -.01], [.34, .06], [.50, .22], [.35, .34], [.31, .46], [.36, .62], [.47, .86], [.28, .90], [0, .74]],
  sugar: [[0, 0], [.12, -.06], [.24, -.02], [.46, -.03], [.35, .10], [.30, .20], [.44, .26], [.64, .36], [.50, .44], [.54, .60], [.35, .54], [.16, .46], [.18, .66], [.28, .74], [.15, .80], [.12, .90], [0, 1.02]],
  red: [[0, 0], [.14, -.02], [.27, .06], [.32, .20], [.38, .30], [.47, .42], [.50, .60], [.33, .54], [.19, .50], [.22, .66], [.27, .74], [.14, .82], [0, 1]],
  beech: [[0, 0], [.12, .06], [.23, .20], [.28, .38], [.27, .56], [.20, .74], [.10, .90], [0, 1]],
  oak: [[0, 0], [.09, .10], [.24, .15], [.11, .22], [.12, .30], [.36, .40], [.30, .46], [.13, .47], [.15, .54], [.40, .67], [.26, .70], [.13, .71], [.22, .87], [.09, .87], [0, 1]],
  white: [[0, 0], [.08, .10], [.20, .18], [.22, .24], [.09, .27], [.10, .34], [.30, .42], [.34, .50], [.12, .50], [.13, .57], [.31, .67], [.30, .75], [.12, .74], [.16, .88], [.10, .96], [0, .97]],
  dog: [[0, 0], [.16, .10], [.27, .28], [.28, .48], [.19, .72], [.07, .90], [0, 1]],
  bass: [[0, .04], [.14, -.06], [.32, .02], [.41, .24], [.37, .48], [.22, .76], [.07, .92], [0, 1]]
};
const VEIN = { tulip: [.17, .55], beech: [.075, .85], oak: [.135, .7], white: [.14, .7], dog: [.12, 1.3], bass: [.13, .9] };
const N = 200, MAPS = {};
for (const k in HALF) {
  const P = HALF[k], poly = [...P, ...P.slice().reverse().map(([a, b]) => [-a, b])], M = MAPS[k] = new Uint8Array(N * N), palm = k === 'sugar' ? [0, .84, 1.42] : k === 'red' ? [0, .82, 1.3] : null;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const q = (i + .5) / N * 1.4 - .7, p = (j + .5) / N * 1.2 - .1; let inn = 0; for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) { const [x1, y1] = poly[a], [x2, y2] = poly[b]; if ((y1 > p) !== (y2 > p) && q < (x2 - x1) * (p - y1) / (y2 - y1) + x1) inn ^= 1; }
    if (!inn) continue; const aq = Math.abs(q); let v = 1; if (palm) { const r = Math.hypot(aq, p), t = Math.atan2(aq, p); let d = 9; for (const e of palm) d = Math.min(d, Math.abs(t - e) * r); v = d < .013 ? 3 : Math.abs(((r * 9) % 1) - .5) < .10 ? 2 : 1; } else { const [s, g] = VEIN[k], c = p - g * aq * (1 - .35 * aq), d = Math.abs(((c / s) % 1 + 1) % 1 - .5) * s; v = aq < .014 ? 3 : d < .009 ? 2 : 1; }
    M[j * N + i] = v;
  }
}
export const inLeaf = (kind, p, q) => { const i = ((q + .7) / 1.4 * N) | 0, j = ((p + .1) / 1.2 * N) | 0; return i < 0 || j < 0 || i >= N || j >= N ? 0 : MAPS[kind][j * N + i]; };
/* 每种叶子：[刚落下的颜色, 烂了以后的颜色, 多长, 颜色什么时候褪光] */
export const LEAF = {
  tulip: [[202, 154, 84], [186, 142, 82], 11.5, [.22, .42]], sugar: [[212, 116, 60], [176, 112, 66], 9, [.26, .46]], red: [[190, 54, 46], [150, 86, 60], 8, [.24, .44]], beech: [[188, 112, 78], [184, 134, 84], 8, [.55, .80]],
  oak: [[176, 86, 48], [146, 92, 58], 13, [.55, .84]], white: [[196, 96, 74], [160, 110, 72], 12, [.50, .78]], dog: [[142, 56, 64], [138, 92, 68], 7.5, [.14, .30]], bass: [[176, 168, 92], [176, 140, 86], 10, [.16, .36]]
};
// 铺在面上的叶子：[种类, u, v, 转多少, 多长, 多高, 往 u 斜, 往 v 斜]。大的手摆，底下再垫一层随手撒的
const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const KIND = [['white', 'red', 'dog'], ['tulip', 'bass', 'white'], ['tulip', 'tulip', 'sugar'], ['red', 'red', 'oak'], ['beech', 'sugar', 'beech'], ['sugar', 'dog', 'beech'], ['bass', 'dog', 'red']];
export const LEAVES = [];
const put = (kind, u, v, rot, len, y, a = 0, b = 0) => { const L = len || LEAF[kind][2], i = LEAVES.length; LEAVES.push({ kind, u, v, c: Math.cos(rot), s: Math.sin(rot), L, y: y + 1.3, a, b, i, k: .92 + .16 * hash(i * 3 + 1), age: hash(i * 7 + 2) }); };
{ let i = 0; for (let b = -54; b < 56; b += 4.6) for (let a = -24; a < -4; a += 4.2) { i++; const c = clamp(Math.round((b + 42 + (hash(i * 5) - .5) * 9) / 14), 0, 6), kd = KIND[c][hash(i * 11) * 3 | 0]; put(kd, a + (hash(i) - .5) * 3, b + (hash(i + 90) - .5) * 3, hash(i * 2) * 6.28, LEAF[kd][2] * (.72 + .3 * hash(i * 4)), 1.92 + .42 * hash(i * 13), (hash(i * 17) - .5) * .05, (hash(i * 19) - .5) * .05); } }
// 手摆的大叶子，叶柄在 (u, v)，rot 0 朝镜头，π/2 朝右
export const HERO = [['tulip', -19.6, -15.8, .55, 12.4, 2.52, .012, -.01], ['tulip', -12.0, -8.4, -1.9, 10.5, 2.44, .02, .02], ['sugar', -18.8, -5.2, 1.3, 9.5, 2.50, -.02, .02], ['red', -17.6, 3.6, .4, 8.4, 2.54, .02, -.02], ['red', -10.6, 6.2, -2.4, 8, 2.42, .02, .0], ['oak', -19.8, 9.0, 1.2, 13, 2.46, 0, .01], ['beech', -10.2, 11.0, 1.35, 8.4, 2.56, .01, .02], ['sugar', -19.0, 17.4, .5, 9.6, 2.60, .015, -.01], ['beech', -13.2, 19.6, -.8, 7.8, 2.52, 0, .03], ['white', -9.6, -22.2, 2.6, 11, 2.42, 0, .0], ['bass', -19.6, -24, 1.0, 9.6, 2.48, .02, .0], ['dog', -10.0, 23.2, 1.9, 8, 2.48, 0, 0], ['bass', -18.6, 34.8, 1.0, 9, 2.44, 0, 0], ['red', -12.2, 37.4, .7, 7.6, 2.42, 0, 0]];
for (const h of HERO) put(...h);
// 每片叶子落在哪些格子里，查起来快
const GR = new Map(), gk = (a, b) => (a + 60) * 200 + b; for (const l of LEAVES) { const R = l.L * 1.1; for (let a = Math.floor((l.u - R) / 4); a <= (l.u + R) / 4; a++) for (let b = Math.floor((l.v - R) / 4); b <= (l.v + R) / 4; b++) { const k = gk(a, b); if (!GR.has(k)) GR.set(k, []); GR.get(k).push(l); } }
const T0 = { h: 3.2, l: null, v: 0, p: 0, q: 0 };
// (u, v) 这一点最上面是哪片叶子，多高，是不是叶脉
export function top(u, v) {
  let best = null, bh = 3.16 + .10 * noise(u * .8, 5, v * .8), bv = 0, bp = 0, bq = 0; const G = GR.get(gk(Math.floor(u / 4), Math.floor(v / 4))); if (G) for (const l of G) {
    const du = u - l.u, dv = v - l.v, p = (du * l.c + dv * l.s) / l.L, q = (dv * l.c - du * l.s) / l.L, w = inLeaf(l.kind, p, q); if (!w) continue; const h = l.y + l.a * du + l.b * dv + .55 * q * q * (l.i % 2 ? 1 : -.8) + .22 * Math.pow(Math.max(0, p - .5) * 2, 2) * (l.i % 3 ? 1 : -.4) - (w === 2 ? .03 : 0) + (w === 3 ? .05 : 0); if (h > bh) { bh = h; best = l; bv = w; bp = p; bq = q; }
  } T0.h = bh; T0.l = best; T0.v = bv; T0.p = bp; T0.q = bq; return T0;
}

/* ---------- 大地势：里面高，外面低，两级陡坎；最右边整个往下斜到溪边 ---------- */
export const E1 = v => -7.75 + (noise(v * .16 + 9, 1, 2) - .5) * 1.5 + (noise(v * .6, 2, 2) - .5) * .35, E2 = v => 6.15 + (noise(v * .15 + 40, 3, 2) - .5) * 1.5 + (noise(v * .6, 4, 2) - .5) * .35;
export const sag = v => 2.1 * sm(30, 47, v), MID = 1.45, LOW = -.62;
export function land(u, v) {
  const e1 = E1(v), e2 = E2(v), s = sag(v); let h;
  if (u < e1 + .55) { const t = top(u, v), f = sm(e1 - .1, e1 + .5, u); h = f > 0 ? lerp(t.h - s, midh(u, v) - s * .62, f) : t.h - s; }
  else { h = midh(u, v) - s * .62; if (u > e2) { const f = sm(e2, e2 + .55, u), l = LOW - .85 * sm(8, 21, u) + (fbm(u * .35 + 3, 6, v * .35) - .5) * .34 + (noise(u * 1.5, 7, v * 1.5) - .5) * .09 - s * .35; h = lerp(h, l, f); } }
  return h;
}
const midh = (u, v) => MID + (fbm(u * .3 + 20, 3, v * .3) - .5) * .42 + (noise(u * 1.2, 5, v * 1.2) - .5) * .13;
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };

/* ---------- 颜色 ---------- */
export const COL = { hum: [92, 66, 50], hum2: [70, 50, 42], f1: [138, 96, 70], f2: [106, 74, 58], f3: [164, 122, 90], myc: [246, 238, 220], A: [118, 82, 62], B1: [178, 112, 70], B2: [204, 142, 84], clay: [186, 150, 118], moss: [112, 160, 66], moss2: [150, 186, 78], lich: [156, 178, 166] };
// 断面：从上往下是新叶子、碎叶子、黑腐殖质、带色的矿质土
export function strata(x, y, z, u, v) {
  const s = sag(v) * (u < 0 ? 1 : .62), Y = y + s + (fbm(x * .35, 3, z * .35) - .5) * .34; if (Y > 2.55) { const b = Math.floor(Y * 9 + noise(x * .3, 1, z * .3) * 3), c = [[226, 160, 66], [196, 78, 50], [172, 118, 70], [232, 190, 92], [150, 90, 58], [206, 118, 56]][((b % 6) + 6) % 6]; return mix(c, COL.f2, sm(3.1, 2.5, Y) * .5); }
  const q = noise(x * 1.6, y * 6, z * 1.6), n = fbm(x * .5, y * .8, z * .5);
  if (Y > .95) { const f = Math.floor(Y * 11 + noise(x * .5, 2, z * .5) * 4), t = noise(x * 1.2 + f * 7.3, f, z * 1.2); let c = t > .62 ? [226, 158, 92] : t > .52 ? [186, 86, 62] : t > .40 ? COL.f3 : t > .30 ? COL.f1 : COL.f2; if (noise(x * 1.1 + 7, y * 3, z * 1.1) > .66) c = COL.myc; return mix(c, COL.hum, sm(1.25, .95, Y) * .5); }
  if (Y > .25) return noise(x * .7 + 3, y * 9, z * .7) > .70 ? [214, 196, 184] : mix([84, 60, 60], [58, 44, 52], sm(.3, .7, q));
  const st = noise(x * 1.1 + 30, y * 1.7, z * 1.1); if (st > .70) return [146, 158, 180]; return mix(mix([150, 98, 78], [206, 128, 80], sm(.25, -.35, Y)), [232, 172, 104], sm(.45, .62, n) * sm(.1, -.5, Y));
}
export const leafc = (t, aged = 1) => { const L = LEAF[t.l.kind], c = aged ? L[1] : L[0], k = t.l.k * (t.v === 3 ? 1.16 : t.v === 2 ? 1.07 : 1); return c.map(q => Math.min(255, q * k)); };
export function ground(x, y, z, ny, u, v) {
  const e1 = E1(v), e2 = E2(v); if (ny < .62) return strata(x, y, z, u, v);
  if (u < e1 + .2) { const t = top(u, v); if (!t.l) return COL.hum; return leafc(t); }
  if (u < e2 + .25) { const n = fbm(x * .55 + 4, 2, z * .55), a = noise(x * 1.1 + 30, 6, z * 1.1); let c = mix(COL.f1, COL.f2, sm(.36, .62, n)); c = mix(c, COL.f3, sm(.60, .70, a) * .8); return mix(c, COL.hum, sm(.60, .72, noise(x * .42 + 9, 3, z * .42)) * .8); }
  const n = fbm(x * .28 + 11, 2, z * .28), f = sm(e2, 15, u + (n - .5) * 8); let c = mix(COL.A, COL.B1, f); c = mix(c, COL.B2, sm(.52, .72, fbm(x * .5, 8, z * .5)) * f); return mix(c, COL.clay, sm(34, 44, v) * .7);
}
export const grain = (o, x, z, u, v, y) => { o.bx = (noise(x * 4, 3, z * 4) - .5) * .22; o.bz = (noise(x * 4 + 40, 3, z * 4) - .5) * .22; o.su = o.sv = 1.06; };
export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .4 + 60, 4, z * .4) - .5) * 3.4;
export const inSpot = (S, u, v, k = 1.05) => S.some(p => p.moss !== 0 && Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
// 一块地。o.skin 0 就不铺新叶子
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], R = all(k)[r], fl = (o.flat || []).map(([u, v, ...q]) => [u, c + v, ...q]), spots = o.spots.map(p => ({ ru: .9, rv: 1.3, h: 2.2, el: .72, ...p, v: c + p.v, stand: [p.u + 1.2, c + p.v + (p.stand?.[1] ?? 1.2)] }));
  return { id, name, k, c, start, spots, lights: o.lights || [], R, raw: (x, z, u, v) => { let h = flat(land(u, v), u, v, fl); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; }, tint: (x, y, z, ny, lv, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; const b = o.tint(a, x, y, z, ny, u, v, v - c); return b === a ? a : b.hard ? b : mix(a, b, sm(.05, 1.0, inner(R, x, z, u, v))); }, grain, dry: 1, skinny: (u, v) => { if (r || o.skin === 0 || u > E1(v) || o.noskin?.(u, v)) return 0; const t = top(u, v); return t.l && Math.abs(height(...XZ(u, v)) - t.h + sag(v)) < .5 ? .075 : 0; }, fill: o.fill, dye: o.dye, lift: o.lift ?? [2.6, 1.6, .5][r], soft: null, smoky: 1, bake: o.bake, sound: o.sound, *build(g, h, w) { if (r === 0 && o.skin !== 0) yield* skin(w, R, o.noskin); yield* o.build(g, h, w, c, R, spots); } };
}
// 刚落下的叶子：在地面上再铺一层带颜色的薄片。肉先烂出洞，叶脉晚一点。秋天又落一层新的
export function* skin(w, [u0, u1, v0, v1], no) {
  const s = .105; let n = 0; for (let v = v0 + s / 2; v < v1; v += s) { if (++n % 4 === 0) yield; const e = Math.min(u1, E1(v) + .02); for (let u = u0 + s / 2; u < e; u += s) { const t = top(u, v); if (!t.l || no?.(u, v)) continue; const L = LEAF[t.l.kind], [a, b] = L[3], [x, z] = XZ(u, v), y = height(x, z); if (Math.abs(y - (t.h - sag(v))) > .5) continue; const q = noise(x * 1.5, t.l.i, z * 1.5) * .75 + noise(x * 5, 2, z * 5) * .25, end = lerp(a, b, clamp((q - .2) * 1.5)) + (t.v > 1 ? .10 : 0) + (t.l.age - .5) * .08, age = t.l.age, sp = noise(x * 2.2 + 9, 7, z * 2.2); let c = leafc(t, 0); if (sp > .66) c = mix(c, L[1], .55); c = mix(c, [250, 214, 130], sm(.62, .8, noise(x * .5 + t.l.i, 4, z * .5)) * .22); w.when(0, Math.min(.93, end)); w.push(x, y + .055, z, 0, 1, 0, .7071, 0, .7071, s * .66, s * .66, ...c, 1, K.LEAF, 0); if (age > .35) { w.when(.93 + .05 * age, 0); w.push(x, y + .055, z, 0, 1, 0, .7071, 0, .7071, s * .66, s * .66, ...c, 1, K.LEAF, 0); } } } w.when();
}

/* ---------- 反复用到的画法 ---------- */
export const P3 = (u, v, up = 0) => { const [x, z] = XZ(u, v); return [x, height(x, z) + up, z]; };
export const plant = (R, S, n, max, ok, f, gap = 1.1) => scatter(R, n, max, (x, z, y, u, v) => { if (inSpot(S, u, v, gap) || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
// 鼓起来的一片：半径 r，高 h。col(f, a) 给颜色，f 从中心到边上。flat 越大顶越平
export function dome(c, x, y, z, rx, h, col, o = {}) { const sp = o.sp || Math.max(.03, rx * .045), pw = o.pow || 2.2, rz = o.rz || rx, n = Math.round(3.14 * rx * rz * (1 + .8 * h / rx) / sp / sp * 1.15); for (let i = 0; i < n; i++) { const f = Math.pow((i + .5) / n, .5), a = i * 2.39996, X = Math.cos(a), Z = Math.sin(a), k = rr(.95, 1.04), q = col(f, a, X * f, Z * f); if (!q) continue; const e = h * f ** (pw - 1) * pw / rx, l = Math.hypot(e, 1); c.push(x + X * f * rx, y + h * (1 - f ** pw), z + Z * f * rz, X * e / l, 1 / l, Z * e / l, Z, 0, -X, sp * .72, sp * .72 * Math.min(2.4, l), q[0] * k, q[1] * k, q[2] * k, 0, o.k ?? K.BODY, 0); } }
// 帽底一圈圈放射的菌褶
export function gills(c, x, y, z, r, col, o = {}) { const sp = o.sp || Math.max(.03, r * .05), n = Math.round(3.14 * r * r / sp / sp), N = o.n || 26; for (let i = 0; i < n; i++) { const f = Math.sqrt((i + .5) / n), a = i * 2.39996, k = o.pore ? (i % 3 ? 1 : .62) : Math.sin(a * N) > 0 ? 1.04 : .72; c.push(x + Math.cos(a) * f * r, y + (o.up || 0) * f * f, z + Math.sin(a) * f * r, 0, -1, 0, 1, 0, 0, sp * .75, sp * .75, Math.min(255, col[0] * k), Math.min(255, col[1] * k), Math.min(255, col[2] * k), o.glow ? 1 : 0, o.glow ? K.GLOW : K.BODY, 0); } }
/* 一朵蘑菇。r 帽半径，H 杆高，cap 帽色，under 帽底，stem 杆色，h 帽鼓多高；lean [dx, dz]；spots 帽上的白点；glow 帽底夜里发亮 */
export function shroom(c, x, y, z, o) { const { r, H, cap, under = [250, 238, 210], stem = [246, 232, 204], h = r * .55, lean = [0, 0], sr = r * .16 } = o, X = x + lean[0], Z = z + lean[1], edge = o.edge || cap.map(q => q * .82); limb(c, [[x, y - .1, z], [x + lean[0] * .25, y + H * .5, z + lean[1] * .25], [X, y + H + h * .4, Z]], sr * 1.25, sr, m(stem, stem.map(q => q * .86)), Math.max(.03, sr * .3)); gills(c, X, y + H, Z, r * .96, under, { n: o.n, pore: o.pore, glow: o.glow, up: o.up }); dome(c, X, y + H + .02, Z, r, h, (f, a) => o.spots && noise(Math.cos(a) * f * 4 + x, 3, Math.sin(a) * f * 4) > .62 ? o.spots : f > .93 ? edge : mix(cap, edge, f * f * .5), { pow: o.pow }); if (o.ring) dome(c, lerp(x, X, .7), y + H * .72, lerp(z, Z, .7), sr * 2.2, .12, () => o.ring, { sp: .04 }); }
// 一颗水珠：蓝白的一个圆球，亮的一面有光点
export function drop(c, x, y, z, r, k = 1) { const sp = Math.max(.02, r * .13), n = Math.round(12.6 * r * r / sp / sp); for (let i = 0; i < n; i++) { const b = 1 - 1.75 * (i + .5) / n, s = Math.sqrt(1 - b * b), a = i * 2.39996, X = Math.cos(a) * s, Z = Math.sin(a) * s, l = X * -.35 + b * .75 + Z * .5, q = l > .90 ? [255, 255, 255] : mix([112, 176, 206], [206, 236, 244], sm(-.6, .9, l)); c.push(x + X * r, y + r * .74 + b * r * k, z + Z * r, X, b, Z, -Z, 0, X, sp * .72, sp * .72, ...q, l > .90 ? 2 : 0, l > .90 ? K.GLOW : K.BODY, 0); } }
// 苔藓：放大了看是一棵棵小树。H 多高
export function moss(w, x, y, z, H, c = COL.moss, fat = .30) { const n = Math.max(3, Math.round(H / .072)), t = rr(.88, 1.12), a0 = rr(0, 6); for (let i = 0; i < n; i++) { const f = i / n, r = H * fat * (1 - f * .75) * (f < .15 ? .7 : 1); for (let j = 0; j < 5; j++) { const a = a0 + j * 1.257 + i * .8, X = Math.cos(a), Z = Math.sin(a), k = t * (.66 + .50 * f) * rr(.92, 1.08); w.push(x + X * r * .55, y + H * f + .04, z + Z * r * .55, X * .4, .85, Z * .4, X, .35, Z, r * .56, Math.max(.03, r * .24), c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .02); } } }
export function sporo(w, x, y, z, H, c = [196, 92, 48]) { const a = rr(0, 6.3); for (let i = 0; i < H / .07; i++) { const f = i * .07 / H; w.push(x + Math.cos(a) * .12 * H * f * f, y + i * .07, z + Math.sin(a) * .12 * H * f * f, 0, .3, 1, 0, 1, 0, .045, .026, c[0], c[1], c[2], 1, K.LEAF, .1); } const X = x + Math.cos(a) * .16 * H, Z = z + Math.sin(a) * .16 * H; for (let i = 0; i < 5; i++) w.push(X + Math.cos(a) * i * .035, y + H + .02 - i * .012, Z + Math.sin(a) * i * .035, 0, 1, 0, Math.cos(a), -.3, Math.sin(a), .05, .05, 150 + i * 14, 120 + i * 6, 52, 1, K.LEAF, .1); }
// 贴着地面走的一根线：菌索、细根。P 是 [u, v] 的点，离地 up
export const along = (P, st = .5) => { const o = []; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / st)); for (let j = 0; j < n; j++) o.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); } o.push(P[P.length - 1]); return o; };
export const lineOn = (h, P, r0, r1, col, up = .04, st = .5) => limb(h, along(P, st).map(([u, v]) => P3(u, v, up)), r0, r1, col.c ? col : m(col, col.map(q => q * .9)), Math.max(.03, Math.min(.08, r0 * .55)));
// 会分叉的一片网：从 (u, v) 朝 a 那边长。ok(u, v) 不许去的地方返回 0
export function net(h, u, v, a, len, r, col, o = {}) { const st = o.st || .32, up = o.up ?? .04, mt = m(col, col.map(q => q * .93)); let left = o.max || 260; const go = (u, v, a, len, r, d) => { const P = [P3(u, v, up)]; for (let s = 0; s < len; s += st) { a += rr(-.32, .32); u += Math.cos(a) * st; v += Math.sin(a) * st; if (--left < 0 || (o.ok && !o.ok(u, v))) break; P.push(P3(u, v, up)); if (d < (o.deep ?? 4) && rnd() < (o.fork ?? .24)) go(u, v, a + (rnd() < .5 ? .75 : -.75) + rr(-.2, .2), (len - s) * .7, r * .72, d + 1); } if (P.length > 1) limb(h, P, r, r * .7, mt, Math.max(.024, r * .48)); }; go(u, v, a, len, r, 0); }
// 碎叶子：小的一片一片，斜插着
export function* bits(h, R, many, cols, ok = () => 1, r = .22) { const n = Math.round((R[1] - R[0]) * (R[3] - R[2]) * many); for (let i = 0; i < n; i++) { if (i % 200 === 0) yield; const u = rr(R[0], R[1]), v = rr(R[2], R[3]); if (!ok(u, v)) continue; const [x, y, z] = P3(u, v), c = cols[rnd() * cols.length | 0], s = r * rr(.6, 1.5), a = rr(0, 6.28), t = rr(-.25, .25), k = rr(.88, 1.1), X = Math.cos(a), Z = Math.sin(a), g = .068, m1 = Math.max(1, Math.round(s / g)), m2 = Math.max(1, Math.round(s * .7 / g)); for (let p = -m1; p <= m1; p++) for (let q = -m2; q <= m2; q++) { if ((p / m1) ** 2 + (q / m2) ** 2 > 1.1 || (q === 0 ? 0 : noise(p * .9 + i, q * .9, 3) > .66)) continue; h.push(x + X * p * g - Z * q * g, y + .06 + Math.abs(t) * s + t * p * g, z + Z * p * g + X * q * g, -t * X, 1, -t * Z, X, t, Z, g * .6, g * .6, c[0] * k * (q ? 1 : 1.18), c[1] * k * (q ? 1 : 1.18), c[2] * k * (q ? 1 : 1.18), 0, K.BODY, 0); } } }
export const stone = (h, u, v, rx, ry, rz, c, d = c.map(q => q * .86), yaw = rr(0, 3)) => { const [x, y, z] = P3(u, v); h.in(x, y + ry * .35, z, yaw).ball(rx, ry, rz, m(c, d, { f: 1.4, grain: .12 }), Math.max(.042, Math.min(.07, rx * .08))).out(); };
// 小土粒、粪粒
export const crumbs = (h, u, v, R, n, cols, r = .07) => { for (let i = 0; i < n; i++) { const a = rr(0, 6.28), q = Math.sqrt(rnd()) * R, [x, y, z] = P3(u + Math.cos(a) * q, v + Math.sin(a) * q), c = cols[rnd() * cols.length | 0], k = rr(.86, 1.12), s = r * rr(.7, 1.4); for (const [X, Y, Z] of [[0, 1, 0], [.8, .4, .5], [-.5, .4, .8], [-.7, .4, -.4], [.4, .4, -.8]]) h.push(x + X * s * .45, y + s * .7 + Y * s * .25, z + Z * s * .45, X, Y, Z, 1, 0, .1, s * .8, s * .68, c[0] * k, c[1] * k, c[2] * k, 0, K.BODY, 0); } };

// 不往公共底色淡回去的颜色
export const hard = c => { c = c.slice(); c.hard = 1; return c; };
// 木头上长的一层层薄片：半个圆盘，从 (x,y,z) 朝 a 那边伸出去。cols 从里到外一圈圈的颜色
export function shelf(h, x, y, z, a, r, cols, o = {}) { const sp = o.sp || .045, n = Math.round(1.57 * r * r / sp / sp * 1.3); for (let i = 0; i < n; i++) { const f = Math.sqrt((i + .5) / n), e = a + ((i * .61803) % 1 - .5) * 3.14, X = Math.cos(e), Z = Math.sin(e), w = f * (1 + .05 * Math.sin(e * 9)), c = cols[Math.min(cols.length - 1, w * cols.length | 0)], k = rr(.94, 1.05); h.push(x + X * w * r, y - .10 * r * f * f, z + Z * w * r, X * .2, 1, Z * .2, X, 0, Z, sp * .75, sp * .7, c[0] * k, c[1] * k, c[2] * k, 0, K.BODY, 0); if (i % 2) h.push(x + X * w * r, y - .10 * r * f * f - .06, z + Z * w * r, 0, -1, .3, X, 0, Z, sp, sp, ...(o.und || [244, 232, 206]), 0, K.BODY, 0); } }
// 到一条折线的距离。P 是 [[u, v], …]，返回 [多远, 走到第几成]
export function near(P, u, v) { let d = 1e9, at = 0, n = P.length - 1; for (let i = 0; i < n; i++) { const [a, b] = P[i], [c, e] = P[i + 1], l = (c - a) ** 2 + (e - b) ** 2, t = clamp(((u - a) * (c - a) + (v - b) * (e - b)) / l), q = Math.hypot(u - a - (c - a) * t, v - b - (e - b) * t); if (q < d) { d = q; at = (i + t) / n; } } return [d, at]; }
// 一条粗细会变的长身子：P 是 [[x, y, z], …]，走圆滑的曲线。r(t) 粗细，col(t, up, side, d) 颜色（up 朝上 -1..1，side 左右），flat 压扁多少
export function tube(h, P, r, col, o = {}) {
  const n = P.length, at = f => { const i = Math.min(n - 2, Math.floor(f * (n - 1))), t = f * (n - 1) - i, g = k => P[clampi(k, 0, n - 1)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); };
  let L = 0, p0 = at(0); for (let i = 1; i <= 60; i++) { const q = at(i / 60); L += Math.hypot(q[0] - p0[0], q[1] - p0[1], q[2] - p0[2]); p0 = q; } const sp = o.big ? o.sp || .06 : Math.min(o.sp || .06, .031), N = Math.ceil(L / sp / .95), fl = o.flat || 1;
  for (let i = 0; i < N; i++) { const t = (i + .5) / N, [x, y, z] = at(t), q = at(Math.min(1, t + .01)), b = at(Math.max(0, t - .01)), dx = q[0] - b[0], dz = q[2] - b[2], l = Math.hypot(dx, dz) || 1, X = dz / l, Z = -dx / l, R = r(t), m1 = Math.max(4, Math.ceil(6.28 * R / sp)); for (let j = 0; j < m1; j++) { const a = (j + (i % 2) * .5) / m1 * 6.283, s = Math.cos(a), u = Math.sin(a), c = col(t, u, s, t * L); if (!c) continue; const k = rr(.95, 1.05); h.push(x + X * s * R, y + u * R * fl, z + Z * s * R, X * s, u, Z * s, -Z, 0, X, sp * .72, sp * .72, c[0] * k, c[1] * k, c[2] * k, 0, K.BODY, 0); } } return { at, L };
}
const clampi = (x, a, b) => x < a ? a : x > b ? b : x;
export const way = (c, P, up = 0) => P.map(([u, b, y]) => P3(u, c + b, up + (y || 0)));
/* ---------- 土里那一排共用的 ---------- */
export const STONES = [[128, 144, 168], [170, 166, 172], [196, 170, 150], [104, 122, 146]];
// 一条树根：P 是 [[u, b, 离地], …]，粗 r0 到 r1，树皮一道一道的
export function root(h, c, P, r0, r1, col = [176, 122, 90], o = {}) { const d = col.map(q => q * .78), l = col.map(q => Math.min(255, q * 1.16)); return tube(h, way(c, P), t => lerp(r0, r1, t) * (1 + .07 * Math.sin(t * 40)), (t, up, s, dd) => { const n = noise(dd * 1.1 + 7, s * 2.2, up * 2.2); return Math.abs(((dd * 1.3 + n * 2) % 1) - .5) < .07 ? d : n > .60 ? l : col; }, { sp: o.sp || Math.max(.05, Math.min(.075, r0 * .14)), flat: o.flat, big: r0 > .37 }); }
// 摆石头、细根、小土粒、白丝。avoid(u, b) 真就不放
export function* dirt(h, c, S, o = {}) {
  const bad = (u, b, r = 1.45) => S.some(p => Math.hypot((u - p.u) / 1.05, c + b - p.v) < r) || o.avoid?.(u, b), put = (n, f, r) => { for (let i = 0, t = 0; i < n && t < n * 9; t++) { const u = rr(7.6, 20), b = rr(-6, 6); if (bad(u, b, r)) continue; f(u, b, i); i++; } };
  put(o.stones ?? 16, (u, b, i) => { const r = rr(.16, .55) * (i < 3 ? 1.7 : 1); stone(h, u, c + b, r, r * .72, r * .85, STONES[i % 4]); }, 1.9); yield; put(o.crumbs ?? 26, (u, b) => crumbs(h, u, c + b, .8, 14, o.cc || [[96, 72, 68], [140, 104, 86], [74, 56, 58]], .085)); yield;
  put(o.fine ?? 12, (u, b) => net(h, u, c + b, rr(-.6, .6), rr(2, 4), .055, o.fc || [226, 186, 140], { max: 30, fork: .2, ok: (U, V) => U < 20.6 && U > 7 && Math.abs(V - c) < 6.8 && !bad(U, V - c, 1.3) })); yield; put(o.net ?? 10, (u, b) => net(h, u, c + b, rr(0, 6.28), rr(1.6, 3.4), .045, COL.myc, { max: 34, fork: .36, ok: (U, V) => U < 20.6 && U > 7 && Math.abs(V - c) < 6.8 && !bad(U, V - c, 1.3) })); yield;
  // 坎的断面上伸出来的根头和小石子
  for (let i = 0; i < (o.wall ?? 9); i++) { const b = rr(-6.4, 6.4), e = E2(c + b); if (S.some(p => p.u < 8 && Math.abs(c + b - p.v) < 1.6)) continue; const [x, y, z] = P3(e + .5, c + b), [x1, , z1] = XZ(e + rr(1, 1.8), c + b + rr(-.5, .5)), Y = rr(.2, 1.4); limb(h, [[x - .1, Y, z - .1], [(x + x1) / 2, Y - .1, (z + z1) / 2], [x1, Y - rr(.4, .9), z1]], rr(.07, .16), .04, m([206, 150, 108], [160, 110, 82]), .05); }
}
export const soil = (x, z, A = [122, 90, 82], B = [92, 70, 72], P = [170, 118, 88]) => { const n = fbm(x * .42 + 3, 2, z * .42), q = noise(x * .9 + 6, 4, z * .9); const c = mix(A, B, sm(.40, .60, n)); return q > .62 ? mix(c, P, sm(.62, .70, q) * .85) : c; };
