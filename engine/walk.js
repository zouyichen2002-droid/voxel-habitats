// 能站在哪、能游到哪、怎么过去。不碰画面，所以测试也能直接用。
import { UV, XZ, SOLID, DECKS, Heap, height, pool, zoneAt, clamp } from './coast.js';
import { U0, U1, V0, V1 } from './grid.js';
import { CFG } from './cfg.js';

export const SWIM = .62; // 水比这深，脚就离地，游起来
// 板子的高度；不在板子上是 -9
export function deckAt(x, z, m = 0) { const [u, v] = UV(x, z); let y = -9; for (const d of DECKS) { const du = (d.b[0] - d.a[0]) / d.l, dv = (d.b[1] - d.a[1]) / d.l, a = (u - d.a[0]) * du + (v - d.a[1]) * dv, b = (v - d.a[1]) * du - (u - d.a[0]) * dv; if (a > -m && a < d.l + m && Math.abs(b) < d.w + m) y = Math.max(y, d.y0 + (d.y1 - d.y0) * clamp(a / d.l)); } return y; }
// low：在板子底下。游着水过来的，就从桥下面穿过去
export const foot = (x, z, low) => low ? height(x, z) : Math.max(height(x, z), deckAt(x, z));
// 一步能不能跨过去，比的是这个高度。游着的时候人浮在水里，算作离水面 .35 米
export const level = (x, z, sea, low) => { const y = foot(x, z, low); return CFG.deep ? y * .45 : sea - y > SWIM ? sea - .35 : y; }; // 在海底是贴着底飘的，坡再陡一倍也上得去
export function blocked(x, z, sea, low) {
  const [u, v] = UV(x, z); if (u < U0 + 1.5 || u > U1 - 2.6 || v < V0 + 1.6 || v > V1 - 1.6) return true; const zn = zoneAt(u, v); if (!zn.ready) return true;
  for (const s of SOLID) if (Math.abs(x - s.x) < 2 && Math.hypot(x - s.x, z - s.z) < s.r + .17) return true;
  const d = deckAt(x, z), h = height(x, z), dep = sea - h; if (d > h) { if (!low) return false; if (d - h < (dep > SWIM ? .7 : 1.6)) return true; }
  return h > -9 && dep <= SWIM && pool(x, z) - h > (zn.wade || .07); // 池子里住着动物，不踩进去；整片都淹了，就从上面游过去
}
const LEDGE = .34; // 一步跨不上去的坎
export function clear(a, b, sea, low) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / .06); let y = level(...a, sea, low); for (let i = 1; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n, q = level(x, z, sea, low); if (Math.abs(q - y) > LEDGE || blocked(x, z, sea, low)) return false; y = q; } return true; }

/* 找路：以人为中心开一个窗口，在 (u,v) 上划 0.2 米的格子 */
const S = .2, NU = Math.round((U1 - U0 - 2.6) / S), NV = 130, at = (i, v0) => XZ(U0 + 1.3 + (i % NU + .5) * S, v0 + ((i / NU | 0) + .5) * S);
export function route(px, pz, x, z, sea, low) {
  const pv = UV(px, pz)[1], v0 = pv - NV * S / 2, M = NU * NV, Y = new Float32Array(M).fill(-99), G = new Float32Array(M).fill(1e9), from = new Int32Array(M).fill(-1), done = new Uint8Array(M), y0 = level(px, pz, sea, low);
  const Yat = i => { if (Y[i] === -99) { const [a, b] = at(i, v0); Y[i] = blocked(a, b, sea, low) ? -98 : level(a, b, sea, low); } return Y[i]; }; // 走到哪算到哪
  const cu = Math.floor((UV(px, pz)[0] - U0 - 1.3) / S), cv = NV >> 1; let s = -1, sd = 1e9; for (let r = 0; r < 9 && (s < 0 || r < 3); r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const X = cu + a, Z = cv + b; if (X < 0 || X >= NU) continue; const i = Z * NU + X; if (Yat(i) < -90) continue; const [q, w] = at(i, v0), d = (q - px) ** 2 + (w - pz) ** 2 + (Math.abs(Y[i] - y0) > .4 ? 9 : 0); if (d < sd) { sd = d; s = i; } } if (s < 0) return [];
  const [eu, ev] = UV(x, z), ex = clamp(Math.floor((eu - U0 - 1.3) / S), 0, NU - 1), ey = clamp(Math.floor((ev - v0) / S), 0, NV - 1), hs = i => Math.hypot(i % NU - ex, (i / NU | 0) - ey), open = new Heap(2048); G[s] = 0; open.push(hs(s), s); let best = s, bh = 1e9;
  while (open.n) {
    const c = open.pop(); if (done[c]) continue; done[c] = 1; const h = hs(c); if (h < bh) { bh = h; best = c; } if (bh < .5) break; const X = c % NU, Z = c / NU | 0;
    for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X2 = X + a, Z2 = Z + b, n = Z2 * NU + X2; if ((!a && !b) || X2 < 0 || Z2 < 0 || X2 >= NU || Z2 >= NV || done[n] || Yat(n) < -90 || Math.abs(Y[n] - Y[c]) > .5 || (Math.abs(Y[n] - Y[c]) > .28 && !clear(at(c, v0), at(n, v0), sea, low)) || (a && b && (Yat(Z * NU + X2) < -90 || Yat(Z2 * NU + X) < -90))) continue; const g = G[c] + Math.hypot(a, b); if (g < G[n]) { G[n] = g; from[n] = c; open.push(g + hs(n), n); } }
  }
  const pts = []; for (let c = best; c >= 0; c = from[c]) pts.unshift(at(c, v0)); if (bh < .8 && !blocked(x, z, sea, low)) pts.push([x, z]);
  const out = []; let a = [px, pz], i = 0; while (i < pts.length) { let j = pts.length - 1; while (j > i && !clear(a, pts[j], sea, low)) j--; out.push(a = pts[j]); i = j + 1; } return out;
}
