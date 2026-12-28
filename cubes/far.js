// 远景：还没铺的地、还有全景，都用 17.5 厘米的大方块画。地图边上再砌一圈土，看着像切下来的一块
import * as THREE from 'three'; import { K, S, toTiles } from './splat.js'; import { CELL, NU, NV, U0, V0, ZW } from '../engine/grid.js'; import { XZ, UV } from '../engine/coast.js'; import { rnd3 } from './vox.js'; import { CFG } from '../engine/cfg.js'; import { cube } from './settings.js';
const Q = .70710678; export const B = CELL * 5, W = NU / 5, L = NV / 5, IN = 4, RIM = IN * B; // RIM：地图四边往里切掉多少米
export const FAR = {}; const n = W * L;
const sets = []; export const use = i => Object.assign(FAR, sets[i]); // 同一片地在不同年份的样子：地面高低和水位都一样，只有颜色和地上的东西不一样
export async function load(b64) {
  const raw = Uint8Array.from(atob(b64), c => c.charCodeAt(0)), d = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), un = (o, two) => { const a = two ? new Int16Array(n) : new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = (two ? d[o + i] | d[o + n + i] << 8 : d[o + i]) + (i % W ? a[i - 1] : 0); return a; };
  const F = {}; Object.assign(F, { g: un(0, 1), t: un(n * 2, 1), l: un(n * 4, 1), c: [un(n * 6), un(n * 7), un(n * 8)] }); 
  const o = n * 9, m = d[o] | d[o + 1] << 8 | d[o + 2] << 16, X = F.x = new Map(); let a = 0; for (let i = 0, q = o + 4; i < m; i++) { a += d[q + i] | d[q + m + i] << 8; X.set(a * 256 + d[q + m * 2 + i], d[q + m * 3 + i] | d[q + m * 4 + i] << 8); }
  if (sets.length) { F.g = sets[0].g; F.l = sets[0].l; } sets.push(F); use(0);
}
const at = (u, v) => Math.min(L - 1, Math.max(0, Math.floor((v - V0) / B))) * W + Math.min(W - 1, Math.max(0, Math.floor((u - U0) / B)));
export const ground = (x, z) => { const h = FAR.g[at(...UV(x, z))]; return h < -9000 ? CFG.floor : h / 100; };
// 水位和高度先按粗的填进贴图，铺好一块再换成细的
export function levels(D) { for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const s = j * NU + i, a = (j / 5 | 0) * W + (i / 5 | 0); D[s * 2] = FAR.l[a] < -9000 ? -9 : FAR.l[a] / 100; D[s * 2 + 1] = FAR.g[a] < -9000 ? CFG.floor - 1 : FAR.g[a] / 100; } }
const cloud = () => ({ f: new Float32Array(S * 4096), n: 0, t: [Q, Q], mask: [], vis: null }), put = (c, u, y, v, s, r, g, b, bit, tag, ao) => { if ((c.n + 1) * S > c.f.length) { const f = new Float32Array(c.f.length * 2); f.set(c.f); c.f = f; } const [x, z] = XZ(u, v), o = c.n++ * S, f = c.f; f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 4] = 1; f[o + 6] = Q; f[o + 8] = Q; f[o + 9] = f[o + 10] = s / 2; f[o + 11] = r; f[o + 12] = g; f[o + 13] = b; f[o + 14] = tag; f[o + 15] = K.HARD; f[o + 17] = ao; c.mask.push(bit); };
const mesh = function* (c, mat) { c.vis = new Uint8Array(c.n * 2).fill(255); const G = new THREE.Group(); for (const m of toTiles(c, mat, 0)) { if (m) { m.frustumCulled = false; G.add(m); } yield; } G.still = true; return G; };
export function* zoneFar(z, mat) {
  const c = cloud(), i0 = Math.round((z.u0 - U0) / B), j0 = Math.round((z.v0 - V0) / B), k = ZW / B, T = (i, j) => i < IN || j < IN || i >= W - IN || j >= L - IN ? -9999 : FAR.t[j * W + i];
  for (let j = j0; j < j0 + k; j++) { yield; for (let i = i0; i < i0 + k; i++) { const h = T(i, j); if (h < -9000) continue; const a = j * W + i, top = Math.floor(h / 100 / B), N = [T(i + 1, j), T(i - 1, j), T(i, j + 1), T(i, j - 1)].map(q => q < -9000 ? top - 1 : Math.floor(q / 100 / B)), lo = Math.max(top - 40, Math.min(top, ...N.map(q => q + 1))); for (let y = top; y >= lo; y--) { let bit = y === top ? 4 : 0; [1, 2, 16, 32].forEach((b, q) => { if (N[q] < y) bit |= b; }); if (bit) put(c, U0 + (i + .5) * B, (y + .5) * B, V0 + (j + .5) * B, B, ...FAR.c.map(q => q[a] * (1 + (rnd3(i, y, j) - .5) * .12)), bit, 14, .92); } } }
  let nn = 0; for (const [q, col] of FAR.x) { if (++nn % 20000 === 0) yield; const j = q % 256 - 64, a = Math.floor(q / 256), i = a % W, v = (a - i) / W; if (i < i0 || i >= i0 + k || v < j0 || v >= j0 + k || i < IN || v < IN || i >= W - IN || v >= L - IN) continue; let bit = 0; [[1, 1], [-1, 2], [256e-9, 4], [-256e-9, 8], [W, 16], [-W, 32]].forEach(([d, b]) => { const e = Math.abs(d) < 1 ? q + Math.sign(d) : q + d * 256; if (!FAR.x.has(e)) bit |= b; }); const t = 1 + (rnd3(i, j, v) - .5) * .22; put(c, U0 + (i + .5) * B, (j + .5) * B, V0 + (v + .5) * B, B, (col >> 10 & 31) * 8.2 * t, (col >> 5 & 31) * 8.2 * t, (col & 31) * 8.2 * t, bit, 14, .85); }
  return yield* mesh(c, mat);
}
const EARTH = cube(CFG).earth || [[126, 98, 68], [88, 70, 56]];
export function* skirt(mat) {
  let lo = 1e9; for (const h of FAR.g) if (h > -9000) lo = Math.min(lo, h); const s = B / 2, base = Math.floor(lo / 100 / s) - 2, c = cloud(), a0 = U0 + RIM, a1 = U0 + W * B - RIM, b0 = V0 + RIM, b1 = V0 + L * B - RIM;
  const col = (u, v, iu, iv, bit) => { const h = FAR.g[at(iu, iv)]; const top = Math.floor((h < -9000 ? CFG.floor : h / 100) / s); for (let y = top; y >= base; y--) { const d = (top - y) * s, r = rnd3(Math.round(u / s), y, Math.round(v / s)), t = Math.min(1, d * .8 + (r - .5) * .3), k = (.9 + r * .2) * (y % 5 ? 1 : .92); put(c, u, (y + .5) * s - .03, v, s, ...[0, 1, 2].map(q => (EARTH[0][q] + (EARTH[1][q] - EARTH[0][q]) * Math.max(0, t)) * k), bit | (y === top ? 4 : 0), 14, .85); } };
  for (let v = b0 - s / 2; v < b1 + s; v += s) { const q = Math.min(b1 - .01, Math.max(b0 + .01, v)); yield; col(a1 + s / 2, v, a1 - .05, q, 1 | 16 | 32); col(a0 - s / 2, v, a0 + .05, q, 2 | 16 | 32); }
  for (let u = a0 + s / 2; u < a1; u += s) { yield; col(u, b1 + s / 2, u, b1 - .05, 16); col(u, b0 - s / 2, u, b0 + .05, 32); }
  return yield* mesh(c, mat);
}
// 还没铺的地里，池子的水面
export function pools(z, mat) {
  const p = [], ix = [], dye = [], i0 = Math.round((z.u0 - U0) / B), j0 = Math.round((z.v0 - V0) / B), k = ZW / B; for (let j = j0; j < j0 + k; j++) for (let i = i0; i < i0 + k; i++) { const l = FAR.l[j * W + i]; if (l < -9000) continue; const u = U0 + i * B, v = V0 + j * B, m = p.length / 3, c = z.dye?.(u + B / 2, v + B / 2) || [0, 0, 0, 0]; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const [x, y] = XZ(u + a * B, v + b * B); p.push(x, l / 100, y); dye.push(...c); } ix.push(m, m + 1, m + 2, m, m + 2, m + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('dye', new THREE.Uint8BufferAttribute(dye, 4, true)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}
