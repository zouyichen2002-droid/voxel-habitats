// 黄绿的边、切开的毯子两块地共用的：数字牌、大细菌、能左右挪的一条席子。
import { K, clamp, noise, rr, m } from '../base.js';
import { seg, reveal } from './tool.js';
import { grp, part, glowing, kids, show, size, ob, bx, line } from './kin.js';
import { meter } from '../../engine/life/kit.js';
export { seg, reveal, grp, part, glowing, kids, show, size, ob, bx, line };
const B = K.BODY;
export const wv = (k, a, b, c, d) => seg(k, a, b) * (1 - seg(k, c, d));
// 写数的小牌，正面朝镜头
export function card(L, g, n, x, y, z, H = .12, lean = 0, bg = [44, 50, 58], fg = [255, 214, 110]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => { for (let i = -W / 2; i <= W / 2; i += .012) for (let j = -H * .82; j <= H * .82; j += .012) { const e = Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014; q.push(i, j, 0, 0, 0, 1, 1, 0, 0, .0105, .0105, ...(e ? [246, 236, 210] : bg), 0, B, 0); } }, 2048); const d = meter(L.mesh, n, H, fg); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
export const beads = (L, g, n, r, col) => kids(L, g, n, (q, i) => ob(q, 0, 0, 0, r, r, r, Array.isArray(col[0]) ? col[i % col.length] : col, Math.max(.010, r * .8)), 32);
// 一面实心的颜色，正面朝镜头，底在 y = 0
export const fill = (q, w, h, z, c, sp = .0125) => { const n = Math.max(1, Math.round(w / sp)), k = Math.max(1, Math.round(h / sp)); for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const e = typeof c === 'function' ? c((i + .5) / n - .5, (j + .5) / k) : c; if (e) q.push((i + .5 - n / 2) * sp, (j + .5) * sp, z, 0, 0, 1, 1, 0, 0, sp * .98, sp * .98, ...e, 0, B, 0); } };
// 一根两头圆的杆子，躺着，沿 x。col(t, a) 给颜色，t 从 -1 到 1，a 是绕着转的角（0 在正上方，π/2 朝镜头）
export const rod = (q, x, y, z, len, r, col, sp = .013, rz = 0, ry = 0) => { q.in(x, y, z, ry, 0, rz); const N = Math.max(3, Math.round(len / sp)), f = typeof col === 'function' ? col : () => col; for (let i = 0; i <= N; i++) { const X = (i / N - .5) * len, e = Math.max(0, Math.abs(X) - (len / 2 - r)) / r, R = r * Math.sqrt(Math.max(0, 1 - e * e)) + .002, n = Math.max(4, Math.round(6.283 * R / sp)); for (let j = 0; j < n; j++) { const a = j / n * 6.283, c = f(X / len * 2, a); if (c) q.push(X, Math.cos(a) * R, Math.sin(a) * R, Math.sign(X) * e * .8, Math.cos(a), Math.sin(a), 1, 0, 0, sp * .75, sp * .75, ...c, 0, B, 0); } } q.out(); };
// 只露出 x 在 [a, b] 里的那些片。网格自己可以整个往右挪 dx
export const windowed = (M, a, b) => { const S = M.geometry.attributes.aS, P = M.geometry.attributes.aPos, A = S.array, s0 = A.slice(), w = P.itemSize; let l0 = 9, l1 = 9; return (lo, hi, dx = 0) => { lo = Math.max(a, lo) - dx; hi = Math.min(b, hi) - dx; if (Math.abs(lo - l0) < .004 && Math.abs(hi - l1) < .004) return; l0 = lo; l1 = hi; for (let i = 0; i < S.count; i++) { const x = P.array[i * w], on = x >= lo && x <= hi ? 1 : 0; A[i * 4] = s0[i * 4] * on; A[i * 4 + 1] = s0[i * 4 + 1] * on; } S.needsUpdate = true; show(M, hi > lo); }; };
// 聚球藻：绿的短杆子
export const GREEN = [[104, 158, 58], [134, 184, 66], [82, 140, 62]];
export const damped = (c, name, to, dt, rate = 2) => { const v = c[name] || 0; return c[name] = v + clamp(to - v, -rate * dt, rate * dt); };
// 放大镜里衬一块实心的底，免得后头的亮席子透过来
export const back = (L, g, R, c) => part(L, g, q => { const sp = .0125; for (let x = -R; x <= R; x += sp) for (let y = -R; y <= R; y += sp) { const r = Math.hypot(x, y) / R; if (r < 1) q.push(x, y, .004, 0, 0, 1, 1, 0, 0, sp * .8, sp * .8, ...c.map(v => v * (1.12 - .3 * r)), 0, B, 0); } }, 8192);
