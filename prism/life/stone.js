// 长石头、大喷泉坑、热水落进河这三块共用的东西：数字牌、一颗颗的水、冲起来的水柱、铺在地上的一层颜色、瓷砖一样的水面。
import { K, m, bx, ob, rr, lerp, clamp, height, XZ, C } from '../base.js';
import { grp, part, kids, line, show, put, size, reveal, seg, wave } from './kin.js';
import { meter } from '../../engine/life/kit.js';
const B = K.BODY;
export { grp, part, kids, line, show, put, size, reveal, seg, wave };
// 写数的小牌
export function card(L, g, n, x, y, z, H = .12, lean = 0, bg = [38, 44, 52], fg = [255, 210, 96]) {
  const o = grp(g, x, y, z), W = H * (.9 * n + .5), s = Math.max(.012, H * .1); o.rotation.x = -lean;
  part(L, o, q => { for (let i = -W / 2; i <= W / 2; i += s) for (let j = -H * .82; j <= H * .82; j += s) { const e = Math.abs(i) > W / 2 - s * 1.1 || Math.abs(j) > H * .82 - s * 1.1; q.push(i, j, 0, 0, 0, 1, 1, 0, 0, s * .88, s * .88, ...(e ? [226, 206, 160] : bg), 0, B, 0); } }, 4096);
  const d = meter(L.mesh, n, H, fg); d.m.position.set(0, -H * .5, .025 + H * .05); o.add(d.m); o.set = d.set; return o;
}
export const beads = (L, g, n, r, col) => kids(L, g, n, (q, i) => ob(q, 0, 0, 0, r, r, r, Array.isArray(col[0]) ? col[i % col.length] : col, Math.max(.010, r * .8)), 48);
// 平躺着的一层：ok(x, z) 给颜色就铺，返回空就不铺；y(x, z) 是高低
export const sheet = (L, g, x0, x1, z0, z1, sp, ok, y = () => 0, cap = 4096) => part(L, g, q => { for (let x = x0 + sp / 2; x < x1; x += sp) for (let z = z0 + sp / 2; z < z1; z += sp) { const c = ok(x, z); if (!c) continue; const k = rr(.96, 1.04); q.push(x, y(x, z), z, 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, c[0] * k, c[1] * k, c[2] * k, 0, B, 0); } }, cap);
// 一条实心的颜色，正面朝镜头，底在 y = 0
export const slabf = (q, w, h, z, c, sp = .0125) => { const n = Math.max(1, Math.round(w / sp)), k = Math.max(1, Math.round(h / sp)); for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) for (const d of [0, sp]) q.push((i + .5 - n / 2) * sp, (j + .5) * sp, z + d, 0, 0, 1, 1, 0, 0, sp * .98, sp * .98, ...c, 0, B, 0); };
// 冲起来的一股水：n 团，每团几颗。go(E, 多大劲 0 到 1, 多高, 多宽)
export function jet(L, g, n, r, cols, sp) {
  const a = kids(L, g, n, (q, i) => { for (let j = 0; j < 9; j++) { const e = j * 2.4 + i, d = r * 1.5 * Math.sqrt(j / 9), s = r * rr(.6, 1.05); ob(q, Math.cos(e) * d, (j % 3 - 1) * r * .9, Math.sin(e) * d, s, s, s, cols[(i + j) % cols.length], sp || Math.max(.016, r * .5)); } }, 512);
  a.go = (E, e, H, W, rate = .75) => { for (const o of a) { const f = (E.t * rate * (.85 + .3 * o.e) + o.f) % 1, b = o.i * 2.4, top = H * e * (.45 + .55 * ((o.i * .618) % 1)), s = 4 * f * (1 - f), w = W * (.10 + .9 * f * f) * (.25 + .75 * o.e); const on = e > .04; show(o, on); if (!on) continue; o.position.set(Math.cos(b) * w, top * s, Math.sin(b) * w * .8); o.scale.setScalar(clamp(.45 + .8 * f, .3, 1.2)); o.rotation.y = b + f * 2; } }; return a;
}
// 白汽：一团团往上飘，越高越大。go(E, 多浓 0 到 1, 升多高, 多宽)
export function mist(L, g, n, r, col = [244, 248, 250]) { const a = kids(L, g, n, (q, i) => { for (let j = 0; j < 7; j++) { const e = j * 2.4 + i, d = r * .9 * Math.sqrt(j / 7), s = r * rr(.45, .75); ob(q, Math.cos(e) * d, (j % 3 - 1) * r * .4, Math.sin(e) * d, s, s * .8, s, col.map(v => v * rr(.95, 1.02)), Math.max(.018, r * .42)); } }, 512); a.go = (E, e, H, W, rate = .22) => { for (const o of a) { const f = (E.t * rate * (.8 + .4 * o.e) + o.f) % 1, on = o.i < n * e; show(o, on); if (!on) continue; o.position.set((o.e - .5) * W + .25 * H * f * f, H * f, (((o.i * .37) % 1) - .5) * W * .7); o.scale.setScalar(Math.max(.05, Math.sin(3.1 * Math.min(1, f * 1.02)) * (.5 + .8 * f))); } }; return a; }
// 一座楼，n 层
export const tower = (L, g, n, fh, w, c = [226, 200, 162]) => { const o = grp(g), sp = Math.max(.014, fh * .32); part(L, o, q => { bx(q, 0, n * fh / 2, 0, w, n * fh, w * .7, c, sp); for (let i = 0; i < n; i++) for (const x of [-.3, 0, .3]) bx(q, x * w, (i + .55) * fh, w * .36, w * .16, fh * .5, sp, [70, 104, 134], sp * .8); }, 8192); return o; };
// 舞台上的点换成地块里的 [u, 离中线多远]
export const local = (u0, b0) => (x, z) => [u0 + z, b0 + x];
export const gh = (L, u, b) => height(...XZ(u, C(L.zone.k) + b));
