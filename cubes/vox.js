// 由 gen.mjs 从 voxel/vox.js 生成，别直接改
// 把泼溅场景切成小方块。地面按一根根柱子切，石头、树和动物按格子切；再记下每块哪几面露着，没露着的不画。
// 方块对着 (u, v) 两个方向摆，一块地正好切成整数格，导出给 Minecraft 时不用再转。
import { Cloud, K, S, noise } from '../engine/splat.js';
import { SPOTS, XZ, UV, height, pool, matAt, FLOOR } from '../engine/coast.js';
const Q = .70710678;
export const SIZES = [.1, .05, .025, .0125]; // 树冠、平常、细的东西、凑近看的地方
export const rnd3 = (i, j, k) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1440662683) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
// 位置 → 第几格。普通的 Map 存几十万个大数太慢，自己写一张散列表
class Cells {
  constructor(n = 1 << 14) { this.cap = n; this.k = new Float64Array(n).fill(-1); this.v = new Int32Array(n); this.n = 0; this.d = new Float32Array(n * 9 >> 1); }
  at(key) { let h = (Math.imul(key % 4294967296 | 0, 2654435761) ^ Math.imul(key / 4294967296 | 0, 40503)) >>> 0; h &= this.cap - 1; while (this.k[h] !== -1 && this.k[h] !== key) h = h + 1 & this.cap - 1; return h; }
  get(key) { const h = this.at(key); return this.k[h] === key ? this.v[h] : -1; }
  add(key) { let h = this.at(key); if (this.k[h] === key) return this.v[h]; if (this.n * 2 >= this.cap) { this.grow(); h = this.at(key); } this.k[h] = key; return this.v[h] = this.n++; }
  grow() { const { k, v } = this; this.cap *= 2; this.k = new Float64Array(this.cap).fill(-1); this.v = new Int32Array(this.cap); for (let i = 0; i < k.length; i++) if (k[i] !== -1) { const h = this.at(k[i]); this.k[h] = k[i]; this.v[h] = v[i]; } const d = new Float32Array(this.cap * 9 >> 1); d.set(this.d); this.d = d; }
}
const W = 2048, key = (i, j, k, l) => ((j * W + k) * W + i) * 64 + l, NB = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
// 一片盖住哪些格子：顺着它的两条边走一遍
const cover = (f, o, s, put) => {
  const a = f[o + 9] * .8, b = f[o + 10] * .8, n = Math.ceil(a * 2 / (s * .8)), m = Math.ceil(b * 2 / (s * .8)), tx = f[o + 6], ty = f[o + 7], tz = f[o + 8], nx = f[o + 3], ny = f[o + 4], nz = f[o + 5], bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx, e = s * .3; // 往里收一点，免得贴着格子边的面两边都占
  if (!Number.isFinite(f[o] + f[o + 1] + f[o + 2] + bx + by + bz + tx + ty + tz)) return; // 有的模型里混着坏的一片，原来画不出来，这里也跳过
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const p = n ? (i / n * 2 - 1) * a : 0, q = m ? (j / m * 2 - 1) * b : 0; if (n && m && n + m > 2 && (p / a) ** 2 + (q / b) ** 2 > 1.35) continue; put(f[o] + tx * p + bx * q - nx * e, f[o + 1] + ty * p + by * q - ny * e, f[o + 2] + tz * p + bz * q - nz * e); }
};
const row = (c, x, y, z, s, r, g, b, a, k, sway, ao, w0, w1, bit, v0 = 0, v1 = 0) => { c.w0 = w0; c.w1 = w1; const i = c.n; c.push(x, y, z, 0, 1, 0, c.t[0], 0, c.t[1], s / 2, s / 2, r, g, b, a, k, sway); c.f[i * S + 17] = ao; if (c.mask.length <= i) { const m = new Uint8Array(c.mask.length * 2); m.set(c.mask); c.mask = m; const v = new Uint8Array(m.length * 2); v.set(c.vis); c.vis = v; } c.mask[i] = bit; c.vis[i * 2] = v0; c.vis[i * 2 + 1] = v1; };
const fresh = (n, t) => { const c = new Cloud(n); c.mask = new Uint8Array(n); c.vis = new Uint8Array(n * 2); c.t = t; return c; };
// 没法切的（屏幕、浮尘、气泡、水纹）：一片还是一片，画成薄盒子
const keep = (out, c, i) => { const o = i * S, j = out.n; if (out.n >= out.cap) { const g = new Float32Array(out.f.length * 2); g.set(out.f); out.f = g; } out.f.set(c.f.subarray(o, o + S), j * S); out.n++; if (out.mask.length <= j) { const m = new Uint8Array(out.mask.length * 2); m.set(out.mask); out.mask = m; const v = new Uint8Array(m.length * 2); v.set(out.vis); out.vis = v; } out.mask[j] = 63; if (c.vis) { out.vis[j * 2] = c.vis[i * 2]; out.vis[j * 2 + 1] = c.vis[i * 2 + 1]; } };

/* ---------- 一整块地 ---------- */
const fineAt = (z, u, v) => { let d = 1; for (const p of z.spots) if (((u - p.u) / (p.ru + .15)) ** 2 + ((v - p.v) / (p.rv + .15)) ** 2 < 1.3) d = Math.max(d, p.h < 1.5 ? 4 : 2); return d; };
export function* voxZone(z, w) {
  const out = fresh(1 << 17, [Q, Q]), O = [z.u0 - 2, -4, z.v0 - 2], g = w.ground, nt = g.nt ?? g.n;
  // 地面：先把算好的光按 10 厘米一格记下来，再一根一根柱子切
  const L = new Cells(1 << 14), lk = (u, y, v) => key(Math.floor((u - O[0]) * 10), Math.floor((y - O[1]) * 5), Math.floor((v - O[2]) * 10), 0);
  for (let i = 0; i < nt; i++) { if (i % 30000 === 0) yield; const o = i * S, f = g.f, e = L.add(lk((f[o] + f[o + 2]) * Q, f[o + 1], (f[o] - f[o + 2]) * Q)) * 4; L.d[e] += f[o + 17]; L.d[e + 1] += g.vis[i * 2]; L.d[e + 2] += g.vis[i * 2 + 1]; L.d[e + 3]++; }
  const h = (u, v) => { const [x, y] = XZ(u, v); return height(x, y); }, C = .05;
  for (let v = z.v0 + C / 2; v < z.v1; v += C) { yield; for (let u = z.u0 + C / 2; u < z.u1; u += C) {
    const D = fineAt(z, u, v), s = C / D, lap = [[C, 0], [-C, 0], [0, C], [0, -C]].map(([a, b]) => fineAt(z, u + a, v + b) !== D ? Math.ceil(C / s) : 0); for (let a = 0; a < D; a++) for (let b = 0; b < D; b++) {
      const U = u + ((a + .5) / D - .5) * C, V = v + ((b + .5) / D - .5) * C, [x, y] = XZ(U, V), t = height(x, y); if (t < FLOOR || z.own?.(x, y, U, V)) continue;
      const top = Math.floor((t - O[1]) / s), N = [h(U + s, V), h(U - s, V), h(U, V + s), h(U, V - s)].map((q, i) => Math.floor((q - O[1]) / s) - lap[i]), lo = Math.max(top - 60, Math.min(top, ...N.map(q => q + 1))), zk = matAt(x, y, U, V), wl = pool(x, y), gu = (N[0] - N[1]) / 2, gv = (N[2] - N[3]) / 2, nl = 1 / Math.sqrt(1 + gu * gu + gv * gv);
      for (let j = top; j >= lo; j--) { let bit = j === top ? 4 : 0; if (N[0] < j) bit |= 1; if (N[1] < j) bit |= 2; if (N[2] < j) bit |= 16; if (N[3] < j) bit |= 32; if (!bit) continue; const Y = O[1] + (j + .5) * s, c = zk.tint(x, Math.min(Y, t), y, top - lo < 4 ? Math.max(nl, .8) : j === top ? Math.max(nl, .75) : Math.min(nl, .6), wl, U, V); let e = L.get(lk(U, Math.min(Y, t), V)); if (e < 0) e = L.get(lk(U, t, V)); e *= 4; const n = e >= 0 ? L.d[e + 3] : 0, k = 1 + (rnd3(Math.round(U / s), j, Math.round(V / s)) - .5) * .13; row(out, x, Y, y, s, c[0] * k, c[1] * k, c[2] * k, 0, K.HARD, 0, n ? L.d[e] / n : .8, 0, 0, bit, n ? L.d[e + 1] / n : 0, n ? L.d[e + 2] / n : 0); }
    } } }
  out.ground = out.n;
  // 摆在地上的
  const T = SIZES.map(() => new Cells()), lay = new Map(), info = [];
  for (const [c, from] of [[g, nt], [w.hard, 0], [w.veg, 0]]) for (let i = from; i < c.n; i++) {
    if (i % 12000 === 0) yield; const o = i * S, f = c.f, k = f[o + 15], a = f[o + 14]; if (k === K.STEAM && !a) continue; if (k === K.SCREEN || k >= K.MOTE) { keep(out, c, i); continue; }
    const u = (f[o] + f[o + 2]) * Q, v = (f[o] - f[o + 2]) * Q, big = Math.max(f[o + 9], f[o + 10]), thin = Math.min(f[o + 9], f[o + 10]), D = fineAt(z, u, v), near = f[o + 1] - h(u, v) < 1.2; let l = k === K.LEAF ? big > .062 ? 0 : big > .02 ? 1 : 2 : k === K.GRASS ? thin > .012 ? 1 : 2 : big > .023 ? 1 : big > .0115 ? 2 : 3; if (D > 1 && near) l = Math.min(3, Math.max(l, D === 4 ? big > .035 ? 2 : 3 : 2));
    const s = SIZES[l], w0 = f[o + 18] > 0 ? Math.max(1, Math.round(f[o + 18] * 50)) / 50 : 0, w1 = f[o + 19] > 0 ? Math.max(1, Math.round(f[o + 19] * 15)) / 15 : 0, n = `${k},${a},${w0},${w1}`; let q = lay.get(n); if (q === undefined) { q = info.length; info.push({ k, a, w0, w1 }); lay.set(n, q); } if (q > 62) q = 62;
    cover(f, o, s, (x, y, zz) => { const i0 = Math.floor(((x + zz) * Q - O[0]) / s), k0 = Math.floor(((x - zz) * Q - O[2]) / s), j0 = Math.floor((y - O[1]) / s); if (i0 < 1 || k0 < 1 || j0 < 1 || i0 > W - 2 || k0 > W - 2 || j0 > W - 2) return; const t = T[l], e = t.add(key(i0, j0, k0, q)) * 9, d = t.d; if (e + 9 > d.length) return; d[e] += f[o + 11]; d[e + 1] += f[o + 12]; d[e + 2] += f[o + 13]; d[e + 3] += f[o + 17]; d[e + 4] += c.vis[i * 2]; d[e + 5] += c.vis[i * 2 + 1]; d[e + 6] += f[o + 16]; d[e + 7]++; });
  }
  for (let l = 0; l < T.length; l++) { const t = T[l], s = SIZES[l]; let m = 0; for (let p = 0; p < t.cap; p++) {
    if (p % 40000 === 0) yield; const kk = t.k[p]; if (kk === -1) continue; const q = kk % 64; let r = (kk - q) / 64; const i = r % W; r = (r - i) / W; const kz = r % W, j = (r - kz) / W, I = info[q], u = O[0] + (i + .5) * s, y = O[1] + (j + .5) * s, v = O[2] + (kz + .5) * s, gh = h(u, v); if (y + s * .5 < gh - s * .3) continue; // 埋在地里的
    let bit = 0; for (let f = 0; f < 6; f++) { const [a, b, c] = NB[f]; if (t.get(key(i + a, j + b, kz + c, q)) < 0) bit |= 1 << f; } if (!bit) continue; const e = t.v[p] * 9, d = t.d, n = d[e + 7] || 1, [x, zz] = XZ(u, v), leafy = I.k === K.LEAF || I.k === K.GRASS, jt = 1 + (rnd3(i, j, kz) - .5) * (leafy ? .26 : .14); row(out, x, y, zz, s, d[e] / n * jt, d[e + 1] / n * jt, d[e + 2] / n * jt, I.a, I.k, d[e + 6] / n, d[e + 3] / n, I.w0, I.w1, bit, d[e + 4] / n, d[e + 5] / n); m++;
  } }
  return out;
}

/* ---------- 会动的：一个模型自己一套格子 ---------- */
const STEP = [.0025, .0035, .005, .0075, .01, .015, .02, .03, .05, .075, .1];
// most：最长的一边最多切几格
export function voxModel(c, most = 1800) {
  if (!c.n) return Object.assign(c, { mask: new Uint8Array(1) }); const f = c.f, A = [], mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; let same = true, far = 0; for (let i = 0; i < c.n; i++) { const o = i * S; A.push(Math.max(f[o + 9], f[o + 10])); for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], f[o + k]); mx[k] = Math.max(mx[k], f[o + k]); } if (f[o + 15] < K.MOTE || f[o + 15] === K.TENT) far = Math.max(far, A[i]); if (f[o + 15] < K.MOTE || f[o + 15] === K.TENT) same = false; }
  const out = fresh(Math.max(64, c.n), [1, 0]); if (same || c.n < 3) { for (let i = 0; i < c.n; i++) keep(out, c, i); return out; }
  A.sort((a, b) => a - b); const big = Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]), want = Math.min(A[A.length >> 1] * 1.35, Math.max(big / 9, .0025)); let s = STEP[0]; for (const q of STEP) if (Math.abs(Math.log(q / want)) < Math.abs(Math.log(s / want))) s = q; while ((big + far * 2.4) / s > most) s = STEP.find(q => q > s) || s * 2; out.size = s;
  const O = mn.map(v => Math.floor((v - far * 1.2) / s) - 3), t = new Cells(1 << 10), info = [], lay = new Map();
  for (let i = 0; i < c.n; i++) { const o = i * S, k = f[o + 15], a = f[o + 14]; if (k === K.SCREEN || k === K.MOTE || k > K.TENT || (k === K.TENT && a === 2) || a === 9 || !(f[o + 9] > 0)) { keep(out, c, i); continue; }
    const n = `${k},${a},${f[o + 18]},${f[o + 19]}`; let q = lay.get(n); if (q === undefined) { q = Math.min(63, info.length); info.push({ k, a, w0: f[o + 18], w1: f[o + 19] }); lay.set(n, q); }
    cover(f, o, s, (x, y, z) => { const e = t.add(key(Math.floor(x / s) - O[0], Math.floor(y / s) - O[1], Math.floor(z / s) - O[2], q)) * 9, d = t.d; d[e] += f[o + 11]; d[e + 1] += f[o + 12]; d[e + 2] += f[o + 13]; d[e + 6] += f[o + 16]; d[e + 7]++; }); }
  const ks = new Float64Array(t.n); for (let p = 0; p < t.cap; p++) if (t.k[p] !== -1) ks[t.v[p]] = t.k[p]; // 按先来后到排，一截一截长出来的才对得上
  for (let m = 0; m < t.n; m++) { const kk = ks[m], q = kk % 64; let r = (kk - q) / 64; const i = r % W; r = (r - i) / W; const kz = r % W, j = (r - kz) / W, I = info[q]; let bit = 0; for (let b = 0; b < 6; b++) { const [x, y, z] = NB[b]; if (t.get(key(i + x, j + y, kz - z, q)) < 0) bit |= 1 << b; } if (!bit) continue; const e = m * 9, d = t.d, n = d[e + 7], jt = I.k === K.GLOW ? 1 : 1 + (rnd3(i, j, kz) - .5) * .13; row(out, (i + O[0] + .5) * s, (j + O[1] + .5) * s, (kz + O[2] + .5) * s, s, d[e] / n * jt, d[e + 1] / n * jt, d[e + 2] / n * jt, I.a, I.k, d[e + 6] / n, 1, I.w0, I.w1, bit); }
  return out;
}
// 一片一个小盒子：动物的代码要自己挪每一片的时候用
export function rawModel(c) { const out = fresh(Math.max(4, c.n), [1, 0]); for (let i = 0; i < c.n; i++) keep(out, c, i); return out; }
