// 喷泉、老坝、北沟三块地共用的模型：一格一格填的画、数码牌、太阳鱼、水草、氧点子、罐子、小牌子。侧面看的都画在 x（右）、y（上）的平面上。
import { K, rr, rnd, noise, lerp, clamp, mix, m, bx, ob, sm, height, XZ } from '../base.js';
import { meter, lit } from '../../engine/life/kit.js';
import { grp, part, glowing, show, size, seg, wave, line, kids, pen, put, vis } from './kin.js';
export { grp, part, glowing, show, size, seg, wave, line, kids, pen, put, vis };
const B = K.BODY;
export const hash = (i, j, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
export const dk = (c, k = .78) => c.map(v => v * k);
// 一格一格填满一个形状：f(x, y) 给颜色就画，d 是半厚
export const px = (q, sp, [x0, x1, y0, y1], f, d = 0, z0 = 0) => { const n = Math.max(0, Math.round(d / sp)); for (let x = x0 + sp / 2; x < x1; x += sp) for (let y = y0 + sp / 2; y < y1; y += sp) { const c = f(x, y); if (!c) continue; const k = rr(.96, 1.04); for (let j = -n; j <= n; j++) q.push(x, y, z0 + j * sp, 0, .15, 1, 1, 0, 0, sp * .76, sp * .76, c[0] * k, c[1] * k, c[2] * k, 0, B, 0); } };
// 小数码牌。set('') 是全灭
export function card(L, g, n, x, y, z, H = .10, lean = 0, fg = [255, 210, 96]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => px(q, .012, [-W / 2, W / 2, -H * .82, H * .82], (i, j) => Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014 ? [236, 226, 196] : [38, 44, 52]), 2048); const d = meter(L.mesh, n, H, fg); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
export const inLens = (L, g, f, k = .85) => glowing(L, g, q => f(pen(q)), k);
// 蓝鳃太阳鱼，头朝 +x，s 身长。摆尾 swim(t, k)
export function sunny(L, g, s = .24) {
  const w = grp(g), sp = .0125, back = [92, 112, 82], side = [142, 158, 112], belly = [236, 166, 74];
  part(L, w, q => { px(q, sp, [-s * .30, s * .5, -s * .26, s * .26], (x, y) => { const t = (x + s * .30) / (s * .80), H = s * .25 * Math.pow(Math.sin(3.1416 * clamp(t * .86 + .08)), .7); if (Math.abs(y) > H) return null; const v = y / H; if (t > .80 && t < .88 && v > .12 && v < .55) return [22, 22, 26]; if (t > .60 && t < .69 && v > .0 && v < .5) return [36, 48, 70]; if (v < -.25 && t > .45) return belly; return v > .45 ? back : Math.floor(x / sp / 2) % 3 === 0 ? dk(side, .82) : side; }, .012); px(q, sp, [-s * .18, s * .18, s * .16, s * .34], (x, y) => y < s * .30 - Math.abs(x) * .4 ? [96, 112, 86] : null); px(q, sp, [-s * .16, s * .02, -s * .32, -s * .18], (x, y) => y > -s * .30 + Math.abs(x + s * .07) * .8 ? [178, 150, 90] : null); }, 1024);
  w.t = grp(w, -s * .28, 0, 0); part(L, w.t, q => px(q, sp, [-s * .24, sp, -s * .17, s * .17], (x, y) => { const t = -x / (s * .24); return Math.abs(y) < s * (.05 + .12 * t) && !(t > .75 && Math.abs(y) < s * .05) ? [118, 128, 92] : null; }), 256);
  w.swim = (t, k = 1) => { w.t.rotation.y = .7 * k * Math.sin(t); }; return w;
}
// 一株沉在水里的草：H 高，会摆
export function weed(L, g, H = .4, c = [84, 142, 62]) { const w = grp(g), N = Math.max(3, Math.round(H / .05)); w.p = []; let o = w; for (let i = 0; i < N; i++) { const s = grp(o, 0, i ? .05 : 0, 0), k = lerp(.8, 1.18, i / N); part(L, s, q => { bx(q, 0, 0, 0, .013, .05, .013, c.map(v => v * k * .9), .0125); for (const e of [-1, 1]) line(q, [[0, .012, 0], [e * .028, .034, .008], [e * .046, .036, .012]], .010, c.map(v => v * k), .012); }, 64); w.p.push(s); o = s; } w.sway = (t, a = .05) => w.p.forEach((s, i) => { s.rotation.z = a * Math.sin(t + i * .55 + (g.position?.x || 0) * 9); }); return w; }
// 缠成一团的草
export const tangle = (L, g, R = .12, n = 26, c = [116, 164, 66]) => { const o = grp(g); part(L, o, q => { for (let i = 0; i < n; i++) { const a = i * 2.4, b = rr(-1.2, 1.2), P = [0, 1, 2, 3].map(j => { const e = a + j * .7, r = R * rr(.55, 1.05); return [Math.cos(e) * r, Math.sin(b + j * .5) * R * .8, Math.sin(e) * r]; }); line(q, P, .011, c.map(v => v * rr(.72, 1.15)), .012); } }, 2048); return o; };
// 水里的氧：一粒粒亮蓝的点子（示意）
export const dots = (L, g, n, r = .0105, c = [176, 240, 255]) => { const a = kids(L, g, n, q => ob(q, 0, 0, 0, r, r, r, c, .012), 8); return a; };
// 玻璃罐或玻璃缸：里头的水从底到顶一层层的颜色 col(f)
export const jar = (L, g, W, H, D, col, x = 0, z = 0, lvl = .88) => { const o = grp(g, x, 0, z); part(L, o, q => { const sp = .0125; px(q, sp, [-W / 2, W / 2, 0, H * lvl], (X, Y) => col(Y / (H * lvl), X / W + .5), 0, 0); for (let X = -W / 2; X <= W / 2; X += sp) for (let Z = 0; Z > -D; Z -= sp) { const c = col(1, .5).map(v => Math.min(255, v * 1.22)); q.push(X, H * lvl, Z, 0, 1, 0, 1, 0, 0, sp * .76, sp * .76, ...c, 0, B, 0); } for (const e of [-1, 1]) { line(q, [[e * (W / 2 + .008), 0, .008], [e * (W / 2 + .008), H, .008]], .011, [214, 238, 242], .012); line(q, [[e * (W / 2 + .008), H, -D], [e * (W / 2 + .008), H, .008]], .010, [214, 238, 242], .012); } for (const Z of [.008, -D]) line(q, [[-W / 2, H, Z], [W / 2, H, Z]], .010, [232, 248, 250], .012); bx(q, 0, -.03, -D / 2, W + .05, .03, D + .05, [176, 134, 92], .0145); }, 8192); return o; };
// 木桌子：桌面在 y，宽 W 深 D
export const table = (L, g, W, D, y, c = [176, 134, 92]) => part(L, g, q => { for (let i = 0, n = Math.round(D / .11); i < n; i++) bx(q, 0, y - .035, -D / 2 + (i + .5) * D / n, W, .035, D / n - .012, c.map(v => v * (.92 + .16 * (i % 2))), .018); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(q, a * (W / 2 - .05), -.06, b * (D / 2 - .05), .05, y + .03, .05, dk(c, .75), .018); }, 4096);
// 雨：细长的点子从 h 落到 y0
export const drops = (L, g, n, W, D = .1, c = [206, 234, 250]) => { const a = kids(L, g, n, q => bx(q, 0, 0, 0, .010, .05, .010, c, .0125), 8); a.go = (E, on, h, y0, v = 1.6) => { for (const o of a) { const t = (E.t * v * (.8 + .4 * o.e) + o.f * 3) % 1; show(o, on > o.f); o.position.set((o.e - .5) * W, lerp(h, y0, t), ((o.i * .37) % 1 - .5) * D); } }; return a; };
export const LEAFC = [[214, 92, 48], [232, 172, 66], [172, 98, 54], [226, 138, 56], [150, 84, 46]];
// 一片落叶，平躺
export const leaflet = (q, s, c) => { for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (Math.abs(i) + Math.abs(j) < 4 && !(Math.abs(i) === 2 && Math.abs(j) === 1)) q.push(i * s, .004 * Math.abs(i), j * s, 0, 1, 0, 1, 0, 0, s * .7, s * .7, ...c.map(v => v * (i ? 1 : .82)), 0, B, 0); };
export const lerp3 = (P, k) => { const f = clamp(k) * (P.length - 1), i = Math.min(P.length - 2, f | 0), t = f - i; return P[i].map((v, j) => lerp(v, P[i + 1][j], t)); };
