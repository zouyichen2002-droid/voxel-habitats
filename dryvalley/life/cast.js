// 干谷里的小东西：线虫、水熊、轮虫、跳虫、螨、鞭毛藻、丝。放大镜里的都画在 z = 0 上，朝镜头。
import { Cloud, K, rnd, rr, noise } from '../../engine/splat.js';
import { lerp, clamp } from '../../engine/coast.js';
import { G, strand, m, parts } from '../../engine/life/kit.js';
import { loft } from '../../engine/life/swim.js';
import { mix } from '../base.js';
import { part, grp, seg, show } from './tool.js';
const B = K.BODY;
const lobe = (t, cut, rad) => { let a = 0, i = 0; for (; i < cut.length && t > cut[i]; i++) a = cut[i]; const b = i < cut.length ? cut[i] : 1, x = clamp((t - a) / (b - a)) * 2 - 1; return Math.max(.14, Math.sqrt(1 - x * x * .97)) * rad[i]; };
export const pt3 = (c, x, y, z, r, col, n = [0, .5, .85], k = 0) => c.push(x, y, z, ...n, 1, 0, 0, r, r, ...col, k ? 2 : 0, k ? K.GLOW : B, 0);
export function bug(L, o) {
  const s = o.L, W = o.W || s * .15, H = o.H || W * .85, cut = o.cut || [.18, .44], rad = o.rad || [.62, .86, 1], y0 = o.y ?? (o.legs ? o.legs[1] * .30 : 0) + H * .8, sp = o.sp || Math.max(.0036, s * .042), g = G(), body = G(), c = new Cloud(512), col = typeof o.col === 'function' ? o.col : t => o.col[t < cut[0] ? 0 : t < (cut[1] ?? 1) ? Math.min(1, o.col.length - 1) : o.col.length - 1]; g.add(body);
  loft(c, s / 2, s, t => [W * lobe(t, cut, rad), H * lobe(t, cut, rad), y0 + (o.hump || 0) * Math.sin(t * 3.1)], col, sp, { k: B, fat: .86 }); const z = t => s / 2 - t * s;
  if (o.eye) for (const q of [-1, 1]) c.in(q * W * rad[0] * .72, y0 + H * rad[0] * .35, z(cut[0] * .42)).ball(o.eye[0], o.eye[0], o.eye[0], m(o.eye[1]), Math.max(.003, o.eye[0] * .5)).out();
  if (o.ant) for (const q of [-1, 1]) strand(c, [[q * W * .3, y0 + H * .3, z(.02)], [q * W * .9, y0 + H * .8, z(.02) + o.ant[0] * .55], [q * W * 1.3, y0 + H * .4, z(.02) + o.ant[0]]], s * .016, o.ant[1], B, sp);
  body.add(L.mesh(c)); const legs = []; if (o.legs) { const [n, l, lc, w = s * .018] = o.legs; for (const h of [0, 1]) { const d = new Cloud(256); for (let i = 0; i < n; i++) for (const q of [-1, 1]) { if ((i + (q > 0 ? 1 : 0)) % 2 !== h) continue; const f = n > 1 ? i / (n - 1) : .5, dz = (.62 - f * 1.3) * l, zz = z(lerp((cut[0] || .1) * 1.1, (cut[1] || .5) * .98, f)); strand(d, [[q * W * .5, y0, zz], [q * (W * .7 + l * .42), y0 + l * .22, zz + dz * .45], [q * (W * .7 + l * .85), .002, zz + dz]], w, lc, B, sp); } const lm = L.mesh(d); body.add(lm); legs.push(lm); } }
  return { g, body, legs, wings: [], y0 };
  return { g, body, legs, wings, y0 };
}
export const walkLegs = (b, t) => { b.legs.forEach((l, i) => { l.rotation.y = Math.sin(t + i * 3.14) * .16; }); };
export function worm(L, s, r, col, o = {}) { const c = new Cloud(256), sp = o.sp || Math.max(.0034, s * .038); loft(c, s / 2, s, t => { const k = (o.fat ? o.fat(t) : Math.pow(Math.sin(3.14 * clamp(t * .94 + .04)), .4)) * (1 - (o.seg ?? .10) * Math.abs(Math.sin(t * 3.14 * (o.n || 10)))); return [r * k, r * k * (o.flat || .9), 0]; }, col, sp, { sway: t => clamp(o.head ? 1 - t : t), fat: .86 }); o.more?.(c, sp); const m = L.soft(c); m.u.uWag.value = 0; const g = G(); g.add(m); g.m = m; return g; }
export const pen = c => ({
  c, dot(x, y, r, col, z = 0, ry) { c.push(x, y, z, 0, 0, 1, 1, 0, 0, r, ry ?? r, ...col, 0, B, 0); return this; },
  line(P, w, col, z = 0, st = .008) { for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || .001, n = Math.max(1, Math.round(l / st)); for (let j = 0; j < n; j++) { const t = (j + .5) / n; c.push(a[0] + dx * t, a[1] + dy * t, z, 0, 0, 1, dx / l, dy / l, 0, l / n * .8, w, ...col, 0, B, 0); } } return this; },
  blob(x, y, rx, ry, col, z = 0, sp = .009, ang = 0) { const n = Math.max(3, Math.round(3.14 * rx * ry / sp / sp)), q = typeof col === 'function' ? col : () => col, C = Math.cos(ang), S = Math.sin(ang); for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n), a = i * 2.39996, X = Math.cos(a) * r, Y = Math.sin(a) * r, k = q(X, Y, r); if (!k) continue; const e = rr(.94, 1.06); c.push(x + X * rx * C - Y * ry * S, y + X * rx * S + Y * ry * C, z, 0, 0, 1, 1, 0, 0, sp * .95, sp * .95, k[0] * e, k[1] * e, k[2] * e, 0, B, 0); } return this; },
  ring(x, y, r, w, col, z = 0, ry = r, a0 = 0, a1 = 6.283) { const n = Math.max(6, Math.round(Math.max(r, ry) * (a1 - a0) / .009)); for (let i = 0; i < n; i++) { const a = a0 + (i + .5) / n * (a1 - a0); c.push(x + Math.cos(a) * r, y + Math.sin(a) * ry, z, 0, 0, 1, -Math.sin(a) * r, Math.cos(a) * ry, 0, .008, w, ...col, 0, B, 0); } return this; }
});
// 往组里画一块平面的东西：pp(L, g, p => p.blob(…), 片数)
export const pp = (L, g, f, n = 512) => part(L, g, q => f(pen(q), q), n);
// 一条能随便弯的线虫或丝：n 节，r(t) 是半粗，col(t) 是颜色。返回 set(t => [x, y])，每帧改位置
export function noodle(L, g, n, r, col, z = .004) {
  const R = typeof r === 'function' ? r : () => r, F = typeof col === 'function' ? col : () => col, W = [], sp = .0085; const M = part(L, g, q => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, w = R(t), k = Math.max(1, Math.round(w * 2 / sp)); for (let j = 0; j < k; j++) { const o = k < 2 ? 0 : ((j + .5) / k * 2 - 1) * w * .86; W.push([t, o]); q.push(t * .1, o, z, 0, 0, 1, 1, 0, 0, sp * .72, sp * .72, ...F(t, o / (w || 1)).map(v => v * rr(.94, 1.06)), 0, B, 0); } } }, 512), a = parts(M);
  M.frustumCulled = false; const set = (f, k = 1) => { for (let i = 0; i < W.length; i++) { const [t, o] = W[i], [x, y] = f(t), [x1, y1] = f(Math.min(1, t + .01)), [x0, y0] = f(Math.max(0, t - .01)), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; a.P[i * 3] = x - dy / l * o * k; a.P[i * 3 + 1] = y + dx / l * o * k; a.P[i * 3 + 2] = z; } a.up('aPos'); }; return { m: M, set };
}
// 许多小点，各走各的：f(i) → [x, y, 大小倍数]
export function specks(L, g, n, r, col, z = .006) { const F = typeof col === 'function' ? col : () => col, M = part(L, g, q => { for (let i = 0; i < n; i++) q.push(0, 0, z, 0, 0, 1, 1, 0, 0, r, r, ...F(i), 0, B, 0); }, n), a = parts(M); M.frustumCulled = false; return { m: M, set(f) { for (let i = 0; i < n; i++) { const [x, y, s = 1] = f(i); a.P[i * 3] = x; a.P[i * 3 + 1] = y; a.S[i * 4] = a.s0[i * 4] * s; a.S[i * 4 + 1] = a.s0[i * 4 + 1] * s; } a.up('aPos', 'aS'); } }; }
// 线虫的两种样子：f 0 卷成一圈，1 伸开了扭
export const coil = (x0, y0, s, f, t, turns = 1.9) => q => { const a = q * turns * 6.283, r = s * (.10 + .085 * q), X = Math.cos(a) * r, Y = Math.sin(a) * r, u = (q - .5) * s, w = s * .13 * Math.sin(q * 7 - t * 3.2) * Math.min(1, q * 4 + .3); return [x0 + lerp(X, u, f), y0 + lerp(Y, w, f)]; };
export const NEM = t => t < .06 ? [250, 232, 196] : t < .30 ? [238, 214, 172] : t < .92 ? (Math.floor(t * 30) % 3 ? [222, 186, 134] : [196, 152, 100]) : [240, 222, 184], nemr = s => t => s * .036 * Math.pow(Math.sin(3.14 * clamp(t * .9 + .08)), .5);
// 水熊：侧面，头朝右。step(t, 走多快)，tun(f) 1 是缩成一小桶
export function tardi(L, g, s = .1, c = [222, 178, 126]) {
  const o = grp(g), d = c.map(v => v * .8), b = c.map(v => Math.min(255, v * 1.1)), body = grp(o), lg = [0, 1, 2, 3].map(i => { const e = grp(o, (-.68 + i * .44) * s, -.28 * s, -.001); pp(L, e, p => { p.blob(0, -.17 * s, .13 * s, .24 * s, d, 0, .008); for (const h of [-1, 0, 1]) p.line([[h * .06 * s, -.36 * s], [h * .11 * s, -.54 * s]], .0042, [112, 78, 56]); }, 64); return e; });
  pp(L, body, p => { p.blob(0, .04 * s, s, .46 * s, (X, Y) => Math.abs(X * 4.4 % 1) < .16 ? c.map(v => v * .84) : Y > .3 ? b : c, .003, .0085); p.blob(s, .06 * s, .34 * s, .34 * s, b, .005, .0085); p.dot(s * 1.1, .18 * s, .0075, [30, 24, 24], .009); p.blob(1.32 * s, -.02 * s, .11 * s, .12 * s, [196, 146, 104], .006, .007); }, 512);
  const k = grp(g); pp(L, k, p => p.blob(0, 0, .40 * s, .50 * s, (X, Y) => Math.floor((Y + 1) * 4.5) % 2 ? c.map(v => v * .92) : c.map(v => v * .76), .003, .0085), 256); show(k, false);
  return { g: o, tun: k, step(t, v = 1) { lg.forEach((e, i) => { e.rotation.z = .5 * v * Math.sin(t * 4 + i * 1.7); }); body.rotation.z = .035 * Math.sin(t * 2.2); }, dry(f) { show(k, f > .4); show(o, f <= .6); k.scale.set(lerp(1.9, 1, f), lerp(.92, 1, f), 1); o.scale.set(lerp(1, .5, f), lerp(1, .8, f), 1); k.position.copy(o.position); } };
}
// 轮虫：脚粘在下头，头上两个轮盘。wheel(t, 张多开)
export function rotif(L, g, s = .1, c = [236, 190, 150]) {
  const o = grp(g), body = grp(o); pp(L, body, p => { p.blob(0, .62 * s, .30 * s, .62 * s, (X, Y, r) => r > .86 ? c.map(v => v * .8) : Math.hypot(X, Y + .1) < .42 ? [214, 132, 84] : c, .002, .008); p.blob(0, -.10 * s, .13 * s, .34 * s, c.map(v => v * .9), .001, .008); p.line([[0, -.4 * s], [-.09 * s, -.56 * s]], .005, c.map(v => v * .75)); p.line([[0, -.4 * s], [.09 * s, -.56 * s]], .005, c.map(v => v * .75)); p.blob(0, 1.22 * s, .20 * s, .16 * s, c, .003, .008); for (const e of [-1, 1]) p.dot(e * .07 * s, 1.18 * s, .006, [176, 44, 40], .008); }, 256);
  const w = [-1, 1].map(e => { const h = grp(body, e * .20 * s, 1.42 * s, .006); pp(L, h, p => { p.blob(0, 0, .16 * s, .16 * s, [250, 226, 196], 0, .008); for (let i = 0; i < 8; i++) { const a = i * .785; p.line([[Math.cos(a) * .17 * s, Math.sin(a) * .17 * s], [Math.cos(a) * .28 * s, Math.sin(a) * .28 * s]], .004, i % 2 ? [255, 246, 226] : [206, 150, 108], .001); } }, 128); h.e = e; return h; });
  return { g: o, body, wheel(t, f = 1) { for (const h of w) { h.rotation.z = -h.e * t * 5; h.scale.setScalar(Math.max(.05, f)); } body.scale.y = lerp(.55, 1, f) + .02 * Math.sin(t * 2); } };
}
// 一根鞭毛或两根的小细胞，头朝右
export function flag(L, g, s, c, o = {}) { const e = grp(g); pp(L, e, p => { p.blob(0, 0, s, s * (o.w || .6), (X, Y, r) => r > .86 ? c.map(v => v * .72) : o.in && Math.hypot(X + .2, Y) < .4 ? o.in : c, .002, .008); if (o.eye) p.dot(.4 * s, .3 * s, .007, o.eye, .007); }, 256); const f = [-1, 1].slice(0, o.n || 2).map(q => { const n = noodle(L, e, 14, .003, o.fc || [246, 240, 214], .003); return t => n.set(h => [s * (.9 + h * 1.3), q * s * (.15 + .28 * h) + s * .16 * Math.sin(h * 9 - t * 9 + q) * h]); }); return { g: e, beat: t => f.forEach(h => h(t)) }; }
// 跳虫和螨：立体的，放在地上或水上
export const spring = (L, s = .10, c = [92, 100, 128]) => bug(L, { L: s, W: s * .17, H: s * .15, cut: [.22, .46], rad: [.74, .90, 1], col: (t, v, x) => Math.floor(t * 13) % 3 === 0 ? c.map(q => q * .72) : c, legs: [3, s * .34, c.map(q => q * .8), s * .026], ant: [s * .30, c.map(q => q * .9)] });
export const SPR = [[88, 96, 126], [112, 116, 142], [70, 78, 104]];
export function mite(L, s = .09, c = [186, 92, 58]) { const g = G(), a = new Cloud(512), sp = Math.max(.007, s * .06), y = s * .26; a.in(0, y, -s * .05).ball(s * .24, s * .19, s * .33, 0, sp, (x, v, z) => z > .55 ? m(c.map(q => q * 1.15)) : m(c)).out(); g.add(L.mesh(a)); const legs = []; for (const h of [0, 1]) { const b = new Cloud(256); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) if ((i + (q > 0 ? 1 : 0)) % 2 === h) { const e = [1.1, .4, -.35, -1.0][i], l = s * [.52, .44, .42, .50][i], x = Math.cos(e), z = Math.sin(e); strand(b, [[q * s * .14, y, s * (.16 - i * .08)], [q * (s * .16 + x * l * .5), y + s * .12, s * .1 + z * l * .5], [q * (s * .16 + x * l), .002, s * .1 + z * l]], s * .034, c.map(v => v * .8), B, sp); } const m2 = L.mesh(b); g.add(m2); legs.push(m2); } return { g, legs }; }
// 镜子里的底：一片颜色
export const ground2 = (p, R, c0, c1, y = 0) => { const n = Math.round(R * R * 3.14 / .00016); for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n) * R * .97, a = i * 2.39996, X = Math.cos(a) * r, Y = Math.sin(a) * r; if (Y < y + .01 * Math.sin(X * 30)) p.dot(X, Y, .0085, mix(c0, c1, noise(X * 20, 3, Y * 20)).map(v => v * rr(.95, 1.05)), .001); } };
export { m, G, strand };
// 常用的小零件
export const ball = (L, g, r, c, o = {}) => { const e = grp(g); part(L, e, q => q.in(0, 0, 0).ball(r, r * (o.h || 1), r, m(c, o.d || c), o.sp || Math.max(.007, r * .34)).out(), 256); return e; };
export const box = (L, g, w, h, d, c, o = {}) => { const e = grp(g); part(L, e, q => q.box(w, h, d, m(c, o.d || c), o.sp || .02), 512); return e; };
// 一只玻璃杯：杯壁几根竖条，里头一柱水。返回 water 组（可以缩放）
export function cup(L, g, r, H, c, x = 0, z = 0) { const e = grp(g, x, 0, z), w = grp(e, 0, .012, 0); part(L, e, q => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; for (let y = .01; y < H; y += .014) if (i % 7 === 0 || y > H - .02 || y < .02) q.push(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a), 0, Math.sin(a), 0, 1, 0, .009, .009, 206, 230, 238, 0, B, 0); } }, 256); part(L, w, q => q.cyl(r * .86, r * .86, H * .72, m(c), .014), 512); e.w = w; return e; }
// 一片平铺的东西（垫高一格，免得埋在地里）：f(x, z) 给颜色，不给就空着
export const sheet = (L, g, W, D, f, o = {}) => part(L, g, q => { const sp = o.sp || .016; for (let x = -W; x <= W; x += sp) for (let z = -D; z <= D; z += sp) { const c = f(x, z); if (c) q.push(x, (o.y ?? .014) + (o.h ? o.h(x, z) : 0), z, 0, 1, 0, 1, 0, 0, sp * .62, sp * .62, ...c.map(v => v * rr(.94, 1.06)), 0, B, 0); } }, 1024);
export const disc = r => (x, z) => Math.hypot(x, z) < r * (.88 + .2 * noise(x * 14, 3, z * 14));
export const dot3 = (q, x, y, z, r, c) => q.push(x, y, z, 0, .7, .7, 1, 0, 0, r, r, ...c, 0, B, 0);
