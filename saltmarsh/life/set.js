// 台上常用的几样摆设：插一丛草、一片放大的叶子、一块切开的泥、一瓶水
import { K, m, bx, ob, rr, noise, lerp, clamp, mix, sm } from '../base.js';
import { grp, part, line, put, stalk, sod, kids, tank, DEAD } from './kin.js';
const B = K.BODY;
export const GREEN = [[96, 142, 66], [176, 206, 104]], PALE = [[150, 156, 78], [222, 214, 118]], DEEP = [[62, 124, 62], [140, 190, 92]], GOLDD = [[150, 122, 74], [214, 182, 116]];
export const st = (c, L, g, x, z, H, o = {}) => put(stalk(L, g, H, o), x, c.gy(x, z) + (o.up || 0), z, o.ry || 0);
// 一丛：n 根，围着 (x, z)
export const tuft = (c, L, g, x, z, H, n = 5, o = {}) => { const a = grp(g, x, c.gy(x, z), z); for (let i = 0; i < n; i++) { const q = i * 2.4, r = (o.r || .07) * Math.sqrt((i + .3) / n); put(stalk(L, a, H * (.78 + .3 * ((i * .7549) % 1)), { n: 4, w: .013, lean: .25 * Math.cos(q), ...o }), Math.cos(q) * r, 0, Math.sin(q) * r * .7); } return a; };
// 横着的一片大叶子，中间拱起来。返回的 y(x) 是叶面有多高
export function blade(L, g, len, w, h, c0, c1, o = {}) { const a = grp(g), y = x => h * (1 - (2 * x / len) ** 2 * .55), W = x => w * Math.sqrt(Math.max(0, 1 - Math.max(0, 2 * x / len) ** 3)) * (.75 + .25 * Math.min(1, (x + len / 2) / .12)); part(L, a, q => { for (let x = -len / 2; x < len / 2; x += .017) for (let z = -W(x); z <= W(x); z += .017) { const s = Math.abs(((z / .05 + 20.5) % 1) - .5) > .33, k = rr(.96, 1.04) * (s ? .84 : 1), c = mix(c0, c1, (x / len + .5) * .8); q.push(x, y(x) - .10 * (z / w) ** 2 * w, z, -x * .4, 1, 0, 1, 0, 0, .0145, .0145, c[0] * k, c[1] * k, c[2] * k, 0, B, 0); } }, 4096); a.y = y; a.W = W; return a; }
// 切开的一块泥。bands: [[高到哪儿, 颜色], …] 从底往上
export const soil = (L, g, w, t, d, bands, top, sp = .018) => sod(L, g, w, t, d, top, (f, x) => { const n = (noise(x * 9, f * 5, 3) - .5) * .10; for (const [h, c] of bands) if (f + n < h) return c; return bands[bands.length - 1][1]; }, sp);
export const MUD = [[.55, [66, 60, 68]], [.80, [98, 84, 82]], [.94, [138, 112, 88]], [2, [164, 134, 92]]];
// 一缸水：c 水的颜色，f 装到几成
export const vat = (L, g, w, h, d, c, f = .8) => { const a = grp(g); tank(L, a, w, h, d); a.w = grp(a); part(L, a.w, q => bx(q, 0, h * f * .5, 0, w - .03, h * f, d - .04, c, .017), 2048); return a; };
// 面上铺一层点子：把 n 颗东西铺在 (rx, rz) 里
export const spread = (c, A, rx, rz, up = .015, x0 = 0, z0 = 0) => A.forEach((o, i) => { const a = i * 2.4, r = Math.sqrt((i + .5) / A.length), x = x0 + Math.cos(a) * r * rx, z = z0 + Math.sin(a) * r * rz; o.position.set(x, c.gy(x, z) + up, z); });
export const disk = (L, g, c, rx, rz, col, up = .02, x0 = 0, z0 = 0, sp = .016) => part(L, g, q => { const n = Math.round(3.2 * rx * rz / sp / sp / 1.6); for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / n), x = x0 + Math.cos(a) * r * rx, z = z0 + Math.sin(a) * r * rz, k = rr(.94, 1.05), C = typeof col === 'function' ? col(x, z, r) : col; if (C) q.push(x, c.gy(x, z) + up, z, 0, 1, 0, 1, 0, 0, sp, sp, C[0] * k, C[1] * k, C[2] * k, 0, B, 0); } }, 8192);
export const face3 = (q, x, y, z, r, c) => q.push(x, y, z, 0, 0, 1, 1, 0, 0, r, r, ...c, 0, B, 0);
export { DEAD };
