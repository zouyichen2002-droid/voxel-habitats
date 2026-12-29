// 青绿池、蛋白石池共用的：能涨落的水、喷出来的水柱、数字牌、钟。
import { K, bx, ob, rr, clamp, lerp } from '../base.js';
import { grp, part, kids, show, line } from './kin.js';
import { meter } from '../../engine/life/kit.js';
const B = K.BODY;
// 盒子，y 给的是正中间
export const bc = (q, x, y, z, w, h, d, c, sp) => bx(q, x, y - h / 2, z, w, h, d, c, sp);
// 一片竖着的东西，只露出合条件的那些格子。keep(x, y) 为真的留下
export const mask = m => { const a = m.geometry.attributes, S = a.aS, n = S.count, s0 = S.array.slice(), X = [], Y = []; for (let i = 0; i < n; i++) { X.push(a.aPos.getX(i)); Y.push(a.aPos.getY(i)); } let last; return (key, keep) => { key = Math.round(key * 250); if (key === last) return; last = key; for (let i = 0; i < n; i++) { const on = keep(X[i], Y[i]); S.array[i * 4] = on ? s0[i * 4] : 0; S.array[i * 4 + 1] = on ? s0[i * 4 + 1] : 0; } S.needsUpdate = true; }; };
// 竖着的一片颜色：col(x, y) 给颜色，空的不画
export const sheet = (L, g, x0, x1, y0, y1, z, col, sp = .015) => part(L, g, q => { for (let y = y0 + sp / 2; y < y1; y += sp) for (let x = x0 + sp / 2; x < x1; x += sp) { const c = col(x, y); if (!c) continue; for (const d of [0, .012]) q.push(x, y, z + d, 0, 0, 1, 1, 0, 0, sp * .7, sp * .7, ...c, 0, B, 0); } }, 4096);
// 剖面里的水：set(y) 把水面放到 y
export const water = (L, g, x0, x1, y0, y1, z, col, sp) => { const f = mask(sheet(L, g, x0, x1, y0, y1, z, col, sp)); return y => f(y, (_, Y) => Y < y); };
// 一股水柱：n 粒，go(E, H, w) 冲到 H 高，散开 w 宽
export const jet = (L, g, n, r, c = [[250, 254, 255], [206, 236, 244], [168, 218, 234]]) => { const a = kids(L, g, n, (q, i) => ob(q, 0, 0, 0, r, r * 1.2, r, c[i % c.length], Math.max(.010, r * .8)), 32); a.go = (E, H, w = .1, sp = 1) => { for (const o of a) { const f = (E.t * sp * (.9 + .3 * o.e) + o.f) % 1, h = H * (.62 + .38 * o.e), b = o.i * 2.4, y = f < .42 ? 1 - (1 - f / .42) ** 2 : 1 - ((f - .42) / .58) ** 2, q = w * (.15 + .85 * f) * Math.sqrt(o.f); show(o, H > .03); o.position.set(Math.cos(b) * q, h * y, Math.sin(b) * q * .6); } }; return a; };
export function card(L, g, n, x, y, z, H = .10, lean = 0, bg = [38, 44, 52], fg = [255, 214, 104]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => { for (let i = -W / 2; i <= W / 2; i += .012) for (let j = -H * .82; j <= H * .82; j += .012) { const e = Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014; q.push(i, j, 0, 0, 0, 1, 1, 0, 0, .0105, .0105, ...(e ? [226, 206, 160] : bg), 0, B, 0); } }, 2048); const d = meter(L.mesh, n, H, fg); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
// 立着的钟：set(几点，几分)
export const clock = (L, g, x, y, z, R = .22) => { const o = grp(g, x, y, z); part(L, o, q => { const s = .015, n = Math.ceil(R / s); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const r = Math.hypot(i, j) * s; if (r > R) continue; q.push(i * s, j * s, 0, 0, 0, 1, 1, 0, 0, s * .7, s * .7, ...(r > R - .026 ? [150, 96, 60] : [252, 248, 236]), 0, B, 0); } for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; bc(q, Math.sin(a) * R * .76, Math.cos(a) * R * .76, .014, i % 3 ? .014 : .028, i % 3 ? .014 : .028, .012, [70, 66, 70], .010); } }, 2048); const hand = (l, w, c, d) => { const h = grp(o, 0, 0, d); part(L, h, q => bc(q, 0, l / 2 - .02, 0, w, l, .012, c, .010), 128); return h; }; const a = hand(R * .52, .030, [40, 44, 56], .026), b = hand(R * .80, .018, [214, 62, 44], .040); o.set = (h, m) => { a.rotation.z = -(h + m / 60) * Math.PI / 6; b.rotation.z = -m * Math.PI / 30; }; return o; };
export { B, line, clamp, lerp, rr };
