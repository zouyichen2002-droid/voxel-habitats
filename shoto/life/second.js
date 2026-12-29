// 二楼、三楼、楼顶三块地共用的：一格一格搭的小东西、数字牌、旧家具，还有虫、鼠、蛾、蝙蝠。
// 尺寸都是米，放大了多少写在用它的地方。除了写明的，动物头朝 +x，背朝 +y，镜头在 +z 那边。
import { K, rr, noise, lerp, clamp, mix, sm, bx, ob } from '../base.js';
import { meter } from '../../engine/life/kit.js';
import { bug, beetle, walkLegs, pen } from './cast.js';
import { grp, part, glowing, show, seg, wave, size, reveal } from './tool.js';
import { line, kids, vis, dk, dotsm } from './kin.js';
export { bug, beetle, walkLegs, pen, grp, part, glowing, show, seg, wave, size, reveal, line, kids, vis, dk, dotsm };
const B = K.BODY, g0 = (a, sp) => Math.floor(a / sp + 1e-6) * sp;
export const hash = (i, j = 0, k = 0) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- 一格一格搭 ---------- */
// 一片朝镜头的：f(x, y) 给颜色就画，第四个数是往前凸多少
export const px = (q, sp, [x0, x1, y0, y1], f, z = 0) => { for (let x = g0(x0, sp) + sp / 2; x < x1; x += sp) for (let y = g0(y0, sp) + sp / 2; y < y1; y += sp) { const c = f(x, y); if (!c) continue; const k = rr(.96, 1.04); q.push(x, y, z + sp / 2 + (c[3] || 0), 0, .12, 1, 1, 0, 0, sp * .76, sp * .76, c[0] * k, c[1] * k, c[2] * k, 0, B, 0); } };
// 一片朝上的：第四个数是往上抬多少
export const pz = (q, sp, [x0, x1, z0, z1], f, y = 0) => { for (let x = g0(x0, sp) + sp / 2; x < x1; x += sp) for (let z = g0(z0, sp) + sp / 2; z < z1; z += sp) { const c = f(x, z); if (!c) continue; const k = rr(.96, 1.04); q.push(x, y + sp / 2 + (c[3] || 0), z, 0, 1, 0, 1, 0, 0, sp * .76, sp * .76, c[0] * k, c[1] * k, c[2] * k, 0, B, 0); } };
// 立体的：f(x, y, z) 有颜色就算实心，只留露在外头的格子
export const vox = (q, sp, [x0, x1, y0, y1, z0, z1], f) => {
  const a = g0(x0, sp), b = g0(y0, sp), e = g0(z0, sp), X = Math.ceil((x1 - a) / sp - 1e-6), Y = Math.ceil((y1 - b) / sp - 1e-6), Z = Math.ceil((z1 - e) / sp - 1e-6), M = new Array(X * Y * Z), id = (i, j, k) => (j * Z + k) * X + i, no = (i, j, k) => i < 0 || j < 0 || k < 0 || i >= X || j >= Y || k >= Z || !M[id(i, j, k)] ? 1 : 0;
  for (let j = 0; j < Y; j++) for (let k = 0; k < Z; k++) for (let i = 0; i < X; i++) M[id(i, j, k)] = f(a + (i + .5) * sp, b + (j + .5) * sp, e + (k + .5) * sp);
  for (let i = 0; i < X; i++) for (let j = 0; j < Y; j++) for (let k = 0; k < Z; k++) { const c = M[id(i, j, k)]; if (!c) continue; const n = [no(i + 1, j, k) - no(i - 1, j, k), no(i, j + 1, k) - no(i, j - 1, k), no(i, j, k + 1) - no(i, j, k - 1)]; if (!(no(i + 1, j, k) + no(i - 1, j, k) + no(i, j + 1, k) + no(i, j - 1, k) + no(i, j, k + 1) + no(i, j, k - 1))) continue; n[1] += .12; const l = Math.hypot(...n) || 1, t = rr(.95, 1.05); q.push(a + (i + .5) * sp, b + (j + .5) * sp, e + (k + .5) * sp, n[0] / l, n[1] / l, n[2] / l, 1, 0, 0, sp * .76, sp * .76, c[0] * t, c[1] * t, c[2] * t, 0, B, 0); }
};
// 方盒子，(x, y, z) 是正中
export const cb = (q, x, y, z, w, h, d, c, sp = .012) => bx(q, x, y - h / 2, z, w, h, d, c, sp);
export const inLens = (L, g, f, k = .85) => glowing(L, g, q => f(pen(q)), k);

/* ---------- 牌子 ---------- */
// 黑底的数字牌，n 位。o.fg 字色，o.dot 小数点跟在第几位后头（从 0 数），o.sign 前头画一个：'t' 温度计，'w' 水滴，'s' 太阳
const SIGN = { t: (x, y) => Math.hypot(x, y + .30) < .24 ? [238, 74, 58] : Math.abs(x) < .10 && y < .42 && y > -.3 ? [238, 74, 58] : Math.abs(x) < .19 && y < .52 && y > -.3 ? [236, 236, 230] : null, w: (x, y) => { const t = (y + .42) / .90; return t > 0 && t < 1 && Math.abs(x) < .34 * Math.sin(3.14 * Math.pow(1 - t, .62)) ** .8 ? [96, 178, 240] : null; }, s: (x, y) => { const r = Math.hypot(x, y), a = Math.atan2(y, x); return r < .24 ? [255, 214, 92] : r > .32 && r < .5 && Math.abs(Math.sin(a * 4)) < .38 ? [255, 190, 70] : null; } };
export function card(L, g, n, x, y, z, H = .09, o = {}) {
  const w = grp(g, x, y, z), e = o.sign ? .95 : 0, W = H * (.86 * n + .55 + e), fg = o.fg || [255, 208, 96], sp = H > .12 ? .015 : .0075; w.rotation.x = -(o.lean || 0);
  part(L, w, q => px(q, sp, [-W / 2, W / 2, -H * .85, H * .85], (i, j) => Math.abs(i) > W / 2 - sp * 1.05 || Math.abs(j) > H * .85 - sp * 1.05 ? [222, 204, 162] : [36, 42, 50], -sp), 2048);
  const d = meter(L.mesh, n, H, fg); d.m.position.set(H * e / 2, -H * .5, H > .12 ? .05 : .012); w.add(d.m); w.set = d.set; if (o.sign) { const s = grp(w, -W / 2 + H * .62, 0, .004); glowing(L, s, q => px(q, .0075, [-H * .55, H * .55, -H * .6, H * .6], (i, j) => SIGN[o.sign](i / H, j / H)), .95); }
  if (o.dot !== undefined) { w.pt = grp(w, H * e / 2 + (o.dot - (n - 1) / 2 + .5) * H * .84, -H * .47, .016); glowing(L, w.pt, q => px(q, .0075, [-H * .09, H * .09, -H * .09, H * .09], () => fg), .95); } return w;
}
// 一圈发亮的点，平躺着
export const ring = (L, g, r, c = [255, 232, 150], n = 0) => { const o = grp(g), N = n || Math.round(r * 160); glowing(L, o, q => { for (let i = 0; i < N; i++) { const a = i / N * 6.283; ob(q, Math.cos(a) * r, 0, Math.sin(a) * r, .008, .008, .008, c, .01); } }, .95); return o; };
// 一把小颗粒，go(f) 从 0 到 1 飞散开：dir 往哪边吹
export const dust = (L, g, n, c, r = .011) => { const a = kids(L, g, n, q => ob(q, 0, 0, 0, r, r, r, c.map(v => v * rr(.88, 1.08)), .01), 16); a.go = (f, dx = 1, R = .5) => { for (const o of a) { const t = clamp(f * (1 + .5 * o.e) - .25 * o.f); show(o, t > .02 && t < .98); o.position.set(dx * R * t * (.5 + o.e), .02 + .26 * R * Math.sin(3.14 * t) * (.4 + o.f), (o.f - .5) * R * .5 * t); } }; return a; };

/* ---------- 旧家具（静止的，直接画进 h） ---------- */
export const RUST = [150, 88, 62], WOOD = [186, 150, 104], OLDW = [156, 134, 104], GRN = [84, 122, 100], CON = [176, 172, 160];
const worn = (c, d, x, y, z, k = .62) => noise(x * 9, y * 9, z * 9 + 3) > k ? d : c;
// 小学生的椅子：铁管架，木头座面和靠背
export const chair = (q, o = {}) => { const r = o.c || RUST, w = o.w || WOOD, sp = .022, t = .030, T = (x, y, z, a, b, c) => cb(q, x, y, z, a, b, c, r, sp); for (const e of [-1, 1]) { T(e * .16, .18, .15, t, .36, t); T(e * .16, .34, -.15, t, .68, t); T(e * .16, .05, 0, t, t, .30); T(e * .16, .34, 0, t, t, .30); } T(0, .34, .15, .32, t, t); T(0, .34, -.15, .32, t, t); T(0, .05, -.15, .32, t, t); if (o.seat !== 0) { cb(q, 0, .37, .005, .37, .03, .35, w, sp); cb(q, 0, .60, -.155, .36, .15, .03, w, sp); } };
// 课桌的铁架：宽 w、深 d、高 h，桌面没了
export const desk = (q, w = .6, d = .4, h = .62, o = {}) => { const r = o.c || RUST, sp = .022, t = .030, T = (x, y, z, a, b, c) => cb(q, x, y, z, a, b, c, r, sp); for (const e of [-1, 1]) { for (const f of [-1, 1]) T(e * w / 2, h / 2, f * d / 2, t, h, t); T(e * w / 2, .05, 0, t, t, d); T(e * w / 2, h - t / 2, 0, t, t, d); } for (const f of [-1, 1]) T(0, h - t / 2, f * d / 2, w, t, t); T(0, h - .13, -d / 2, w, t, t); if (o.tray) cb(q, 0, h - .13, 0, w - .04, .02, d - .04, dk(r, 1.05), sp); };
// 绿格子柜：n 列 r 行，一格 s 见方，深 d。底在 y = 0，正面在 z = 0
export const cabinet = (q, n, r, s, d, sp = .0125) => { const W = n * s / 2 + .02, H = r * s + .10, t = .019; vox(q, sp, [-W, W, 0, H, -d, 0], (x, y, z) => { const a = Math.abs(((x + n * s / 2) / s + .5) % 1 - .5) * s < t || Math.abs(x) > W - .02, b = y > .06 && Math.abs(((y - .08) / s + .5) % 1 - .5) * s < t || y > H - .02 || (y < .08 && z > -.03), back = z < -d + .02; if (!a && !b && !back) return null; if (y < .06 && !a && z < -.03) return null; const c = back && !a && !b ? [92, 116, 98] : GRN, chip = noise(x * 11 + 3, y * 11, z * 9) + (y < .12 ? .10 : 0) + (z > -.02 ? .03 : -.05); return chip > .66 ? [176, 146, 104] : mix(c, dk(c, .74), sm(.35, .7, noise(x * 5, y * 5, z * 5 + 9))); }); };
// 一块掉下来的天花板：白灰板，背后发霉。厚 t
export const tile = (q, w, d, t = .025, seed = 0, sp = .0125, mold) => vox(q, sp, [-w / 2, w / 2, 0, t, -d / 2, d / 2], (x, y, z) => { const e = Math.min(w / 2 - Math.abs(x), d / 2 - Math.abs(z)), n = noise(x * 7 + seed, seed, z * 7); if (e < .05 * n || (x > w * .22 && z > d * .20 && n > .42)) return null; if (mold) { let m = 9, k = 0; for (const [a, b, r, c] of mold) { const e = Math.hypot(x - a, z - b) / r; if (e < m) { m = e; k = c; } } const g = noise(x * 30, 3, z * 30) * .5; if (m + g < 1.18) return m + g < .55 ? [[52, 58, 44], [62, 54, 48]][k] : m + g < .92 ? [[88, 100, 68], [104, 92, 76]][k] : [[132, 138, 108], [146, 134, 112]][k]; return [184, 179, 163]; } const g = noise(x * 13 + seed, 3, z * 13); return mix([186, 181, 166], g > .60 ? [84, 92, 66] : [150, 142, 122], sm(.42, .66, g)); });
// 霉斑：n 团，撒在 w × d 的板上，越往中间越密
export const molds = (n, w, d, s = 1) => Array.from({ length: n }, (_, i) => [(hash(i, 1, s) - .5) * w * .92, (hash(i, 2, s) - .5) * d * .92, .022 + .075 * hash(i, 3, s) ** 2.2, hash(i, 4, s) > .6 ? 1 : 0]);
// 铁门：两块压出来的板，漆掉了大半
export const irondoor = (q, w = .8, H = 1.6) => px(q, .025, [-w / 2, w / 2, 0, H], (x, y) => { const X = Math.abs(x), e = Math.min(w / 2 - X, y, H - y), pan = X < w / 2 - .11 && ((y > .14 && y < H * .46) || (y > H * .54 && y < H - .12)), n = noise(x * 5, y * 3, 4), c = mix([150, 92, 66], [112, 70, 56], sm(.4, .65, noise(x * 3 + 5, y * 1.2, 1))), p = n > .60 ? [134, 146, 124] : c; return Math.hypot(x - w * .38, y - H * .5) < .035 ? [92, 88, 80, .05] : e < .03 ? dk(p, .8) : pan ? [...dk(p, .9), -.02] : p; });
// 一摞旧本子
export const books = (q, x, y, z, n, w = .17, seed = 1) => { for (let i = 0; i < n; i++) cb(q, x + (hash(i, seed) - .5) * .025, y + .012 + i * .024, z, w - .02 * hash(i, 3, seed), .022, .13, [[196, 178, 138], [146, 120, 92], [170, 176, 150], [188, 150, 120]][(i + seed) % 4], .012); };

/* ---------- 二楼的虫和鼠 ---------- */
const fit = s => [.0075, .015, .02, .03].reduce((a, b) => Math.abs(Math.log(b / s)) < Math.abs(Math.log(a / s)) ? b : a);
// 老鼠。s 从鼻子到屁股；o.tail 尾巴是身子的几成，o.ear 耳朵多大，o.slim 胖瘦。step(t) 迈步
export function rat(L, g, s, o = {}) {
  const w = grp(g), c = o.c || [138, 110, 82], be = o.be || [206, 190, 164], sp = fit(s / 21), sl = o.slim || 1, er = o.ear || .055, tl = o.tail || .85, b = grp(w);
  part(L, b, q => { vox(q, sp, [-.5 * s, .52 * s, .02 * s, .52 * s, -.22 * s, .22 * s], (x, y, z) => { const X = x / s, Y = y / s, Z = z / s, bd = ((X + .13) / .36) ** 2 + ((Y - .22) / (.18 * sl)) ** 2 + (Z / (.17 * sl)) ** 2 < 1, t = (X - .14) / .36, r = .125 * Math.pow(1 - clamp(t), .75) + .022, hd = t > 0 && t < 1 && Math.hypot(Y - .235 + .055 * t, Z) < r, ea = Math.hypot(X - .27, Y - .36) < er && Math.abs(Math.abs(Z) - .085) < .024; if (!bd && !hd && !ea) return null; if (ea) return [206, 156, 140]; if (t > .94) return [214, 150, 138]; if (hd && t > .5 && t < .5 + 1.2 * sp / s / .36 && Math.abs(Y - .245) < sp / s * .75) return [24, 20, 22]; return Y < .13 ? be : noise(X * 12, Y * 12, Z * 12) > .60 ? dk(c, .82) : c; });
    line(q, [[-.46 * s, .17 * s, 0], [-.58 * s, .07 * s, .02 * s], [-(.5 + tl * .5) * s, .04 * s, .07 * s], [-(.46 + tl) * s, .05 * s, -.02 * s]], Math.max(sp * .62, s * .014), o.tc || [190, 150, 134], sp); }, 2048);
  w.lg = [0, 1].map(k => { const l = grp(w); part(L, l, q => { for (const [X, e] of [[.16, k ? 1 : -1], [-.24, k ? -1 : 1]]) { cb(q, X * s, .06 * s, e * .095 * s, .055 * s, .12 * s, .05 * s, dk(c, .8), sp); cb(q, (X + .035) * s, .014 * s, e * .095 * s, .11 * s, .028 * s, .05 * s, [206, 160, 142], sp); } }, 256); return l; }); w.b = b;
  w.step = (t, a = 1) => { w.lg[0].position.x = Math.sin(t) * .055 * s * a; w.lg[1].position.x = -Math.sin(t) * .055 * s * a; b.position.y = Math.abs(Math.sin(t)) * .010 * s * a; }; return w;
}
// 椿象（スコットカメムシ）：盾形，背中间一个白点，两边黑黄相间，泛青绿光。头朝 +z
export function stink(L, g, s = .12) {
  const w = grp(g), sp = fit(s / 23), W = t => t < .15 ? .085 + .3 * t : t < .36 ? lerp(.17, .30, (t - .15) / .21) : .305 * Math.sqrt(Math.max(0, 1 - ((t - .42) / .60) ** 2));
  part(L, w, q => vox(q, sp, [-.34 * s, .34 * s, 0, .22 * s, -.5 * s, .5 * s], (x, y, z) => { const t = .5 - z / s, X = x / s, h = W(t); if (Math.abs(X) > h) return null; const top = .06 + .13 * Math.sqrt(Math.max(0, 1 - (X / (h + .02)) ** 2)) * (t < .15 ? .6 : 1); if (y / s > top || y / s < .035) return null; const sc = t > .34 && t < .76 && Math.abs(X) < .185 * (1 - (t - .34) / .42) + .012, n = noise(X * 30, t * 30, 2); if (Math.abs(X) < .045 && t > .66 && t < .76) return [250, 248, 232]; if (t > .38 && Math.abs(X) > h - .055) return Math.floor(t * 15) % 2 ? [232, 200, 116] : [34, 34, 36]; if (t < .15) return [70, 92, 74]; const c = n > .56 ? [66, 98, 80] : [104, 122, 84]; return sc ? mix(c, [128, 150, 104], .5) : t > .80 && Math.abs(X) < .17 ? [122, 96, 72] : c; }), 1024);
  w.lg = [0, 1].map(k => { const l = grp(w); part(L, l, q => { for (let i = 0; i < 3; i++) for (const e of [-1, 1]) if ((i + (e > 0 ? 1 : 0)) % 2 === k) { const z = (.26 - .17 * i) * s, a = [.5, -.1, -.65][i]; line(q, [[e * .20 * s, .06 * s, z], [e * .40 * s, .10 * s, z + a * .20 * s], [e * .52 * s, .01 * s, z + a * .42 * s]], sp * .62, [92, 74, 52], sp); } if (!k) for (const e of [-1, 1]) line(q, [[e * .06 * s, .08 * s, .48 * s], [e * .17 * s, .11 * s, .66 * s], [e * .24 * s, .09 * s, .86 * s]], sp * .6, [44, 40, 36], sp); }, 256); return l; });
  w.step = t => { w.lg[0].rotation.y = Math.sin(t) * .13; w.lg[1].rotation.y = -Math.sin(t) * .13; }; return w;
}
// 衣鱼：头圆尾尖，一身银鳞，三根尾丝。头朝 +z
export function silver(L, g, s = .16) {
  const w = grp(g), sp = fit(s / 26), W = t => t < .10 ? .055 + .5 * t : t < .34 ? .115 : .115 * Math.pow(Math.max(0, 1 - (t - .34) / .70), .8) + .008;
  part(L, w, q => { vox(q, sp, [-.13 * s, .13 * s, 0, .12 * s, -.5 * s, .5 * s], (x, y, z) => { const t = .5 - z / s, X = Math.abs(x / s), h = W(t); return X > h || y / s > .03 + .07 * Math.sqrt(Math.max(0, 1 - (X / h) ** 2)) ? null : Math.floor(t * 17) % 2 ? [214, 222, 230] : [164, 176, 190]; }); for (const e of [-1, 1]) { line(q, [[e * .04 * s, .03 * s, .48 * s], [e * .12 * s, .05 * s, .70 * s], [e * .24 * s, .03 * s, .92 * s]], sp * .55, [206, 200, 180], sp); line(q, [[e * .015 * s, .02 * s, -.48 * s], [e * .10 * s, .03 * s, -.66 * s], [e * .20 * s, .02 * s, -.84 * s]], sp * .55, [206, 200, 180], sp); } line(q, [[0, .02 * s, -.48 * s], [0, .02 * s, -.92 * s]], sp * .55, [206, 200, 180], sp); for (let i = 0; i < 3; i++) for (const e of [-1, 1]) line(q, [[e * .09 * s, .03 * s, (.34 - .10 * i) * s], [e * .22 * s, .01 * s, (.30 - .16 * i) * s]], sp * .6, [186, 180, 166], sp); }, 1024); return w;
}
// 书虱：头大，身子软，淡黄，没有翅膀。头朝 +z
export const louse = (L, g, s = .06) => { const b = bug(L, { L: s, W: s * .20, H: s * .17, cut: [.25, .42], rad: [.92, .62, 1.18], col: (t, v) => t < .25 ? [214, 158, 92] : t < .42 ? [186, 134, 78] : Math.floor(t * 16) % 2 ? [240, 204, 134] : [214, 170, 104], legs: [3, s * .46, [150, 104, 62], s * .034], ant: [s * .62, [150, 104, 62]], eye: [s * .05, [60, 34, 30]] }); g.add(b.g); b.g.step = t => walkLegs(b, t); return b.g; };

/* ---------- 三楼的蛾、蝶、蝙蝠、浣熊、冰 ---------- */
// 棘翅夜蛾：合着翅停在竖面上，头朝上，正脸朝镜头。翅边缺刻，橙斑，两道白线
export const moth = (L, g, s = .2) => { const w = grp(g); part(L, w, q => { px(q, .0075, [-.42 * s, .42 * s, -.5 * s, .5 * s], (x, y) => { const X = Math.abs(x) / s, t = .5 - y / s; const W = t < .16 ? .09 + .3 * t : t < .30 ? .14 + 1.1 * (t - .16) : .30 + .12 * Math.sin((t - .30) * 4); if (X > W || (t > .86 && X < .10) || (t > .84 + .10 * Math.abs(Math.sin(X * 24)))) return null; const l1 = Math.abs(t - (.40 + X * .35)), l2 = Math.abs(t - (.66 + X * .10)); return t < .14 ? [150, 112, 86, .012] : l1 < .022 || l2 < .022 ? [240, 226, 210, .015] : X < .11 && t > .2 && t < .40 ? [226, 118, 48, .022] : noise(x * 40, y * 40, 2) > .70 ? [176, 108, 74, .015] : [122, 106, 98, .015]; }); for (const e of [-1, 1]) line(q, [[e * .05 * s, .46 * s, .01], [e * .20 * s, .62 * s, .02], [e * .30 * s, .60 * s, .02]], .006, [120, 92, 72], .0075); }, 1024); return w; };
// 孔雀蛱蝶：open(k) 从合着的侧面转过来，把四个眼斑摊开
export function peacock(L, g, s = .36) {
  const w = grp(g), eye = (x, y, a, b, r) => { const d = Math.hypot(x - a, y - b) / r; return d < .32 ? [46, 40, 66] : d < .60 ? [96, 140, 226] : d < .80 ? [250, 226, 150] : d < 1 ? [40, 30, 34] : null; };
  const wing = (x, y) => { const X = x / s, Y = y / s, f = Y > -.02 + .22 * X && X < .5 && Y < .10 + .62 * X && Y < .36 + .04 * X && Math.hypot(X - .16, Y - .08) < .43, h = Y <= .02 + .22 * X && Math.hypot(X - .17, Y + .14) < .23 && X > .004; return f ? eye(X, Y, .36, .26, .10) || (X > .44 || Y > .33 + .04 * X ? [96, 78, 66] : X > .14 && X < .20 && Y > .12 ? [40, 30, 30] : [196, 66, 40]) : h ? eye(X, Y, .27, -.16, .10) || (Math.hypot(X - .17, Y + .14) > .20 ? [86, 72, 62] : [166, 58, 40]) : null; };
  w.a = [1, -1].map(e => { const o = grp(w); part(L, o.up = grp(o), q => px(q, .0075, [0, .5 * s, -.4 * s, .45 * s], wing, 0), 2048); part(L, o.un = grp(o), q => { px(q, .0075, [0, .5 * s, -.4 * s, .45 * s], (x, y) => wing(x, y) ? (Math.sin(x * 70 + y * 30) > .8 ? [104, 84, 72] : [66, 54, 50]) : null, -.0075); }, 2048); o.scale.x = e; o.e = e; return o; });
  part(L, w, q => { cb(q, 0, .02 * s, .008, .045 * s, .40 * s, .02, [66, 50, 44], .0075); for (const e of [-1, 1]) line(q, [[e * .01, .2 * s, .012], [e * .12 * s, .42 * s, .02]], .006, [60, 46, 40], .0075); }, 256);
  w.open = k => { w.rotation.y = 1.45 * (1 - k); for (const o of w.a) { o.rotation.y = -o.e * 1.42 * (1 - k); show(o.up, k > .25); show(o.un, k <= .25); } }; w.open(0); return w;
}
// 蝙蝠：翅展 s，正脸朝镜头。beat(t) 扇翅
export const bat = (L, g, s = .27) => { const w = grp(g); part(L, w, q => { ob(q, 0, 0, 0, s * .09, s * .13, s * .09, [92, 70, 58], .015); for (const e of [-1, 1]) cb(q, e * s * .05, s * .15, 0, .015, .03, .015, [70, 52, 46], .015); }, 128); w.a = [1, -1].map(e => { const o = grp(w); part(L, o, q => { const f = (x, y) => { const X = x / s, Y = y / s; return Y < .15 * Math.sin(X * 5) + .05 && Y > -.19 + .30 * X * X + .05 * Math.abs(Math.sin(X * 14)) ? [78, 58, 50] : null; }; px(q, .015, [0, s * .54, -s * .24, s * .24], f); q.in(.0075, .0075, -.004); px(q, .015, [0, s * .52, -s * .24, s * .24], f); q.out(); }, 512); o.scale.x = e; o.e = e; return o; }); w.beat = t => { for (const o of w.a) o.rotation.z = o.e * .7 * Math.sin(t); }; return w; };
// 浣熊：黑眼罩、环纹尾巴。头朝 +x
export function coon(L, g, s = .46) {
  const w = grp(g), sp = .015; part(L, w, q => vox(q, sp, [-.95 * s, .6 * s, .06 * s, .66 * s, -.2 * s, .2 * s], (x, y, z) => { const X = x / s, Y = y / s, Z = z / s, bd = ((X + .08) / .36) ** 2 + ((Y - .34) / .19) ** 2 + (Z / .16) ** 2 < 1, hd = ((X - .36) / .14) ** 2 + ((Y - .42) / .13) ** 2 + (Z / .145) ** 2 < 1, sn = X > .44 && X < .57 && Math.hypot(Y - .37, Z) < .055, er = Math.abs(X - .31) < .03 && Math.hypot(Y - .55, Math.abs(Z) - .09) < .045, tl = X < -.36 && Math.hypot(Y - .30 + .14 * (-X - .36), Z) < .075; if (tl) return Math.floor(-X * 11) % 2 ? [52, 46, 44] : [176, 160, 138]; if (sn) return X > .54 ? [24, 22, 24] : [226, 218, 204]; if (hd) return X > .40 && Math.abs(Y - .43) < .045 && Math.abs(Z) > .02 ? [30, 26, 28] : X > .38 && Y > .48 ? [226, 218, 204] : [150, 136, 118]; return er ? [206, 196, 180] : bd ? (noise(X * 14, Y * 14, Z * 14) > .56 ? [118, 104, 90] : [150, 134, 114]) : null; }), 4096);
  w.lg = [0, 1].map(k => { const l = grp(w); part(L, l, q => { for (const [X, e] of [[.18, k ? 1 : -1], [-.28, k ? -1 : 1]]) { cb(q, X * s, .11 * s, e * .10 * s, .07 * s, .22 * s, .07 * s, [70, 60, 54], sp); cb(q, (X + .03) * s, .015, e * .10 * s, .13 * s, .03, .08 * s, [44, 38, 36], sp); } }, 256); return l; }); w.step = t => { w.lg[0].position.x = Math.sin(t) * .05 * s; w.lg[1].position.x = -Math.sin(t) * .05 * s; }; return w;
}
// 从地上长起来的冰：高 H，R(t) 给每个高度多粗。返回 go(k)
export const icicle = (L, g, x, z, H, R) => { const o = grp(g, x, 0, z), m = part(L, o, q => { for (let y = .0075; y < H; y += .015) { const r = R(y / H), n = Math.max(5, Math.round(r * 6.28 / .012)); for (let i = 0; i < n; i++) { const a = i / n * 6.283; q.push(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a), .2, Math.sin(a), 0, 1, 0, .0114, .0114, ...(Math.sin(y * 90) > .7 ? [236, 248, 255] : noise(a, y * 14, 1) > .56 ? [150, 200, 226] : [186, 224, 242]), 0, B, 0); } } for (let i = 0; i < 12; i++) { const r = R(1) * .72 * Math.sqrt(i / 12); q.push(Math.cos(i * 2.4) * r, H - .012, Math.sin(i * 2.4) * r, 0, 1, 0, 1, 0, 0, .0114, .0114, 236, 248, 255, 0, B, 0); } }, 1024); o.go = reveal(m, .03); return o; };

/* ---------- 楼顶的雨燕、瓢虫、气球 ---------- */
// 针尾雨燕：从背后看，镰刀一样的长翅，白喉白臀。翅展 s，头朝 +x
export const swift = (L, g, s = .4) => { const w = grp(g); part(L, w, q => px(q, .015, [-.24 * s, .24 * s, -.5 * s, .5 * s], (x, y) => { const X = x / s, Y = Math.abs(y / s), b = (X / .20) ** 2 + (Y / .062) ** 2 < 1, wx = .07 - 1.0 * Y * Y, wing = Y < .5 && X < wx + .02 && X > wx - .13 * (1 - 1.5 * Y) - .02; if (b) return X > .12 && Y < .035 ? [236, 236, 230] : X < -.13 ? [240, 240, 234] : [92, 82, 78]; return wing ? [58, 54, 60] : null; }), 512); return w; };
// 瓢虫：背朝镜头，头朝上。k 0 橙底黑点，1 黑底红斑
export const lady = (L, g, s, k) => { const w = grp(g); part(L, w, q => px(q, .0075, [-.6 * s, .6 * s, -.55 * s, .66 * s], (x, y) => { const X = x / s, Y = y / s, e = X * X / .20 + Y * Y / .23; if (e < 1) { if (Math.abs(X) < .025) return [36, 28, 26, .02]; const S = Math.abs(X); if (k) return Math.hypot(S - .21, Y - .12) < .12 ? [232, 74, 36, .02] : [38, 32, 34, .02 * (1 - e) + .008]; for (const [a, b, r] of [[.13, .28, .05], [.29, .16, .055], [.13, .02, .06], [.31, -.08, .05], [.16, -.24, .055]]) if (Math.hypot(S - a, Y - b) < r) return [40, 30, 28, .02]; return [238, 122, 34, .02]; } if (Math.hypot(X / .26, (Y - .46) / .15) < 1) return Math.abs(X) > .13 ? [244, 236, 214, .01] : [34, 30, 32, .01]; for (const b of [.24, 0, -.24]) if (Math.abs(Y - b * 1.2) < .035 && Math.abs(X) < .57) return [46, 38, 36]; return null; }), 1024); return w; };
// 氦气球吊着纱袋。ants 有没有装蚂蚁
export const balloon = (L, g, c, ants) => { const w = grp(g); part(L, w, q => { ob(q, 0, .30, 0, .13, .155, .13, c, .015); cb(q, 0, .135, 0, .03, .03, .03, dk(c), .015); line(q, [[0, .13, 0], [0, .0, 0]], .006, [90, 84, 80], .0075); px(q, .0075, [-.075, .075, -.15, 0], (x, y) => Math.abs(x) > .068 || y < -.142 || y > -.009 ? [216, 206, 180] : (Math.round(x / .0075) + Math.round(y / .0075)) % 3 === 0 ? [236, 228, 206] : null); }, 1024); if (ants) w.n = kids(L, w, 9, q => { ob(q, -.012, 0, 0, .009, .007, .007, [60, 36, 30], .0075); ob(q, .006, 0, 0, .009, .007, .007, [84, 48, 36], .0075); px(q, .0075, [-.03, .0, .004, .016], () => [224, 214, 190], .004); }, 64); return w; };
