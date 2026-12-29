// 岸边的矮树、路边、漂着的几盆三块地共用的画法。侧面看的画在 x（右）、y（上）的平面上，俯看的画在 x、z 的平面上。
import { K, C, XZ, height, clamp, mix, rr, noise } from '../base.js';
import { meter } from '../../engine/life/kit.js';
import { grp, part, show, line } from './kin.js';
const B = K.BODY, SP = .0135;
export const hash = (i, j, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
// 一格一格填满一个形状：f(x, y) 给颜色就画，d 半厚
export const px = (q, [x0, x1, y0, y1], f, z0 = 0, d = 0, sp = SP) => { const n = Math.max(0, Math.round(d / sp)); for (let x = x0 + sp / 2; x < x1; x += sp) for (let y = y0 + sp / 2; y < y1; y += sp) { const c = f(x, y); if (!c) continue; const k = rr(.96, 1.04); for (let j = -n; j <= n; j++) q.push(x, y, z0 + j * sp, 0, .15, 1, 1, 0, 0, sp * .9, sp * .9, c[0] * k, c[1] * k, c[2] * k, 0, B, 0); } };
// 平铺着的：f(x, z) 给颜色，h(x, z) 给高低
export const pz = (q, [x0, x1, z0, z1], f, y = 0, sp = SP) => { for (let x = x0 + sp / 2; x < x1; x += sp) for (let z = z0 + sp / 2; z < z1; z += sp) { const c = f(x, z); if (!c) continue; const k = rr(.96, 1.04); q.push(x, typeof y === 'function' ? y(x, z) : y, z, 0, 1, 0, 1, 0, 0, sp * .9, sp * .9, c[0] * k, c[1] * k, c[2] * k, 0, B, 0); } };
// 小数码牌
export function card(L, g, n, x, y, z, H = .12, lean = 0, fg = [255, 210, 96]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => px(q, [-W / 2, W / 2, -H * .82, H * .82], (i, j) => Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014 ? [226, 206, 160] : [38, 44, 52], 0, 0, .012), 2048); const d = meter(L.mesh, n, H, fg); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
export const ground = (k, u, b) => height(...XZ(u, C(k) + b));

/* ---------- 叶子：t 从叶柄（0）到叶尖（1），给出半宽是全长的几成 ---------- */
export const OUT = {
  heart: t => t < 0 || t > 1 ? 0 : .47 * Math.pow(Math.sin(3.1416 * Math.pow(t, .56)), .72), // 黄金树
  oval: t => t < 0 || t > 1 ? 0 : .30 * Math.pow(Math.sin(3.1416 * Math.pow(t, .9)), .85),
  lance: t => t < 0 || t > 1 ? 0 : .22 * Math.pow(Math.sin(3.1416 * Math.pow(t, .85)), .8)
};
const vein = (x, y, H, n, sl) => { const a = Math.abs(x); if (a < .009) return 1; const q = (y - a * sl) / H * n; return q > .3 && Math.abs(q - Math.round(q)) < .085 / (H / .9) * n / 7; };
// 立着的一片叶子：叶柄在原点，叶尖朝上。c 叶色，v 脉色
export const leaf = (q, id, H, c, v, o = {}) => { const f = OUT[id], W = H * .55; px(q, [-W, W, 0, H], (x, y) => { const w = f(y / H) * H, e = Math.abs(x); if (e > w || o.hole?.(x, y)) return null; if (o.tooth && e > w - .02 && Math.floor(y / .027) % 2) return null; const k = .88 + .22 * noise(x * 7 + 3, y * 7, 2) - (e > w - .02 ? .07 : 0); return (vein(x, y, H, o.n || 7, o.sl ?? .75) ? v : c).map(t => t * k); }, o.z || 0, o.d || 0, o.sp || SP); };
// 檫木的三种：0 不分，1 一只手套，2 三瓣
const lob = (x, y, ax, ay, bx, by, r0, r1) => { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); return Math.hypot(x - ax - dx * t, y - ay - dy * t) < r0 + (r1 - r0) * t; };
export const sass = (q, kind, H, c, v, o = {}) => px(q, [-H * .5, H * .5, 0, H], (X, Y) => { const x = X / H, y = Y / H, body = Math.abs(x) < .27 * Math.pow(Math.max(0, Math.sin(3.1416 * Math.pow(clamp(y), .95))), .75), low = Math.abs(x) < .30 * y + .02 && y < .42; let on = kind === 0 ? body : low || lob(x, y, 0, .40, 0, .84, .16, .12) || lob(x, y, 0, .38, .29, .62, .12, .09) || (kind === 2 && lob(x, y, 0, .38, -.29, .62, .12, .09)); if (kind === 1 && !on) on = Math.abs(x + .06) < .2 && y > .22 && y < .62; if (!on) return null; const m = Math.abs(X) < .009 || (kind > 0 && y > .24 && Math.abs(X - (Y - .24 * H) * .78) < .010) || (kind === 2 && y > .24 && Math.abs(X + (Y - .24 * H) * .78) < .010) || (kind === 0 && y > .2 && y < .75 && Math.abs((y - Math.abs(x) * .9) * 6 % 1 - .5) < .10); return (m ? v : c).map(t => t * (.9 + .2 * noise(X * 9, Y * 9, kind))); }, o.z || 0, 0, SP);
// 挪威槭：五个大尖角的掌形叶
const LOB = [[1.57, 1], [.72, .93], [2.42, .93], [-.10, .66], [3.24, .66]];
export const mapleIn = (x, y, R) => { const r = Math.hypot(x, y), a = Math.atan2(y, x); let m = .30; for (const [p, l] of LOB) { let d = Math.abs(a - p); d = Math.min(d, Math.abs(d - 6.283)); m = Math.max(m, l * (1 - 1.02 * d) + (d > .12 && d < .24 ? .09 : 0)); } return r < R * m; };
export const maple = (q, R, c, v, o = {}) => px(q, [-R, R, -R * .5, R], (x, y) => { if (!mapleIn(x, y, R)) return null; const a = Math.atan2(y, x), r = Math.hypot(x, y); const ve = LOB.some(([p]) => { let d = Math.abs(a - p); d = Math.min(d, Math.abs(d - 6.283)); return d * r < .010 && d < 1; }); return (ve ? v : c).map(t => t * (.89 + .2 * noise(x * 8 + 2, y * 8, 5))); }, o.z || 0, 0, o.sp || SP);

/* ---------- 小动物，侧着或俯着贴在叶子上看，头朝 +x ---------- */
export const antp = (q, s = .15, c = [70, 38, 28]) => { const d = c.map(v => v * .7), S = .0135; px(q, [-s * .5, s * .5, -s * .16, s * .16], (x, y) => ((x + s * .28) / (s * .21)) ** 2 + (y / (s * .13)) ** 2 < 1 ? d : ((x - s * .02) / (s * .13)) ** 2 + (y / (s * .07)) ** 2 < 1 ? c : ((x - s * .30) / (s * .13)) ** 2 + (y / (s * .11)) ** 2 < 1 ? c : null, .012, 0, S); for (const e of [-1, 1]) { for (const [a, b] of [[.10, .24], [.0, .0], [-.08, -.24]]) line(q, [[a * s, e * s * .04, .006], [b * s, e * s * .30, .006]], .0075, d, .011); line(q, [[s * .40, e * s * .05, .012], [s * .54, e * s * .18, .012]], .0068, d, .011); } };
export const cat = (q, l = .26, r = .030, a = [238, 212, 92], b = [34, 32, 36]) => px(q, [-l / 2 - .03, l / 2, -r, r + .045], (x, y) => { const t = (x + l / 2) / l; if (t > .03 && t < .09 && y > r * .5 && y < r + .04) return b; if (t < 0 || t > 1 || Math.abs(y) > r * Math.pow(Math.sin(3.1416 * clamp(t * .92 + .04)), .35)) return null; return t > .92 ? b : y > r * .15 ? b : Math.floor(t * 14) % 3 === 0 ? [206, 178, 70] : a; }, .02, .012, .0125);

/* ---------- 季节 ---------- */
// 夏天一套、秋天一套、冬天一套，跟着日子换
export const SEAS = d => d < .333 ? 2 : d < .745 ? 0 : d < .835 ? 1 : 2;
export const change = (...G) => E => { const s = SEAS(E.dial); G.forEach((g, i) => g && show(g, i === s || (G.length < 3 && i === 1 && s === 1))); };
export const jar = (q, w, h, d, z = 0, c = [206, 236, 240]) => { for (const x of [-1, 1]) for (const e of [-1, 1]) line(q, [[x * w / 2, 0, z + e * d / 2], [x * w / 2, h, z + e * d / 2]], .010, c, .013); for (const e of [-1, 1]) for (const y of [.006, h]) line(q, [[-w / 2, y, z + e * d / 2], [w / 2, y, z + e * d / 2]], .010, c, .013); for (const x of [-1, 1]) line(q, [[x * w / 2, h, z - d / 2], [x * w / 2, h, z + d / 2]], .010, c, .013); };
export const mixc = mix;
