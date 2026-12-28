// 舞台上反复用到的小道具
import { part, grp, show } from './tool.js';
import { K, rr, m, clamp, lerp, noise } from '../base.js';
import { pt3 } from './cast.js';
// 一小堆会动的点：n 个，各自有 i f e 三个号，位置自己摆
export const dots = (L, g, n, r, c) => Array.from({ length: n }, (_, i) => { const o = grp(g), k = typeof c === 'function' ? c(i) : c; part(L, o, q => q.in(0, 0, 0).ball(r, r, r, m(k), Math.max(.011, r * .8)).out(), 32); o.i = i; o.f = (i * .618) % 1; o.e = (i * .377 + .2) % 1; return o; });
export const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// 一团搅起来的泥
export function puff(L, g, n = 70, w = .16, c = [150, 140, 110]) { const o = grp(g); part(L, o, q => { for (let i = 0; i < n; i++) { const k = rr(.8, 1.15); pt3(q, rr(-w, w), rr(0, w * .8), rr(-w, w), rr(.008, .018), c.map(v => v * k), [0, .8, .6]); } }, 128); o.go = f => { show(o, f > .01 && f < .99); o.scale.setScalar(.3 + 1.3 * f); o.position.y = .12 * f - .10 * f * f; }; return o; }
// 气泡、油珠
export const bubble = (L, g, r, c = [206, 226, 228]) => { const q = grp(g); part(L, q, o => { o.in(0, 0, 0).ball(r, r, r, 0, Math.max(.010, r * .3), (x, y, z) => m(z > .4 && y > .3 && x < 0 ? [255, 255, 250] : c)).out(); }, 128); return q; };
// 贴着地的一片：col(r, x, z, a) 给颜色，返回空就漏掉
export const disc = (L, g, c, rx, rz, col, o = {}) => part(L, g, q => { const sp = o.sp || .014, n = Math.round(3.2 * rx * rz / sp / sp / 2.0), x0 = o.x || 0, z0 = o.z || 0, f = typeof col === 'function' ? col : () => col; for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / n), X = Math.cos(a) * r * rx, Z = Math.sin(a) * r * rz, q0 = f(r, X, Z, a); if (!q0) continue; const k = rr(.94, 1.05); q.push(x0 + X, (o.y ?? c.gy(x0 + X, z0 + Z) + (o.lift ?? .014)) + (q0[3] || 0), z0 + Z, 0, 1, 0, 1, 0, 0, sp * 1.05, sp, q0[0] * k, q0[1] * k, q0[2] * k, 0, K.BODY, 0); } }, 2048);
// 一小块菌毯：黄白，边上碎，立着短丝
export const matt = (L, g, c, rx, rz, o = {}) => part(L, g, q => { const n = Math.round(rx * rz * 5200), x0 = o.x || 0, z0 = o.z || 0; for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / n), X = x0 + Math.cos(a) * r * rx, Z = z0 + Math.sin(a) * r * rz, b = noise(X * 9 + 4, 1, Z * 9); if (r > .8 && b < .5) continue; const w = b > .5 ? [234, 224, 190] : [224, 200, 122], y = o.y ?? c.gy(X, Z); for (let j = 0; j < (b > .6 ? 3 : 1); j++) q.push(X, y + .012 + j * .014, Z, 0, 1, 0, 1, 0, 0, .0135, .0135, ...w.map(v => v * rr(.94, 1.03)), 0, K.BODY, 0); } }, 4096);
// 一块骨头：横着的一截，带关节面。w 长 r 粗
export const bone = (q, x, y, z, w, r, ry = 0, c = [226, 217, 196], sp = .018) => { q.in(x, y, z, ry); q.in(w / 2, 0, 0, 0, 0, Math.PI / 2).cyl(r, r, w, m(c, c.map(v => v * .93)), sp).out(); for (const e of [-1, 1]) q.in(e * w / 2, 0, 0).ball(r * .6, r * 1.22, r * 1.22, m(c, c.map(v => v * .93)), sp).out(); q.out(); };
// 小牌子上的一格格方块：n 格里亮 k 格
export const cells = (L, g, nx, ny, s, c0, c1) => many(nx * ny, i => { const o = grp(g, (i % nx - (nx - 1) / 2) * s, 0, 0), y = Math.floor(i / nx); o.position.y = y * s; o.a = grp(o); o.b = grp(o); part(L, o.a, q => q.box(s * .8, s * .8, s * .5, m(c0), s * .3), 32); part(L, o.b, q => q.box(s * .8, s * .8, s * .62, m(c1), s * .3), 32); o.set = k => { show(o.a, !k); show(o.b, k); }; return o; });
export function along(P, f) { let T = 0; const D = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]); D.push(d); T += d; } let s = clamp(f) * T; for (let i = 0; i < D.length; i++) { if (s <= D[i] || i === D.length - 1) { const t = D[i] ? clamp(s / D[i]) : 0, a = P[i], b = P[i + 1]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; } s -= D[i]; } }
