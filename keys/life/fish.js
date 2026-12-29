// 红树根里的鱼：灰笛鲷、蓝纹石鲈、鲻鱼、小柠檬鲨、海马。头朝 +z，中心在原点，都用一格一格的小方块摆出来。
import { K, rr, rnd, lerp, clamp, mix, XZ } from '../base.js';
import { loop } from '../../engine/life/swim.js';
import { meter } from '../../engine/life/kit.js';
import { grp, part, show, deco } from './tool.js';
const B = K.BODY;
// 在一个盒子里一格一格问颜色，只留露在外面的
export function vox(q, sp, [x0, x1, y0, y1, z0, z1], f) {
  const M = new Map(), r = (a, b) => [Math.floor(a / sp), Math.ceil(b / sp)], [a, b] = r(x0, x1), [c, d] = r(y0, y1), [e, g] = r(z0, z1), id = (i, j, k) => (i + 500) * 1e6 + (j + 500) * 1e3 + k + 500;
  for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) for (let k = e; k <= g; k++) { const v = f(i * sp, j * sp, k * sp); if (v) M.set(id(i, j, k), [i, j, k, v]); }
  for (const [i, j, k, v] of M.values()) { if (M.has(id(i + 1, j, k)) && M.has(id(i - 1, j, k)) && M.has(id(i, j + 1, k)) && M.has(id(i, j - 1, k)) && M.has(id(i, j, k + 1)) && M.has(id(i, j, k - 1))) continue; const w = rr(.96, 1.04); q.push(i * sp, j * sp, k * sp, 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, v[0] * w, v[1] * w, v[2] * w, 0, B, 0); }
}
const at = (P, t) => { if (t <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (t <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (t - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
const inTri = (t, a, b) => t >= a && t <= b;
// o：top、bot 背和肚子的轮廓，w 半宽，c(t, y, v) 颜色，fins [[从, 到, 多高, 朝上 1 朝下 -1, 颜色, 往后斜]]，tail [半高, 分叉, 颜色]，eye [t, y, 半径]，pec 胸鳍颜色
function fishv(L, s, o, sp = Math.max(.0125, s * .036)) {
  const g = grp({ add() {} }), E = .80, cut = .64, f = (x, y, z) => {
    const t = .5 - z / s, Y = y / s, X = Math.abs(x) / s, h = sp / s; if (t < 0 || t > 1) return null;
    if (t <= E + h) { const T = at(o.top, t), D = at(o.bot, t), W = at(o.w, t), m = (T + D) / 2, H = (T - D) / 2, v = (Y - m) / H; if (Math.abs(v) <= 1 && X <= Math.max(h * .6, W * Math.sqrt(1 - v * v * .82))) { if (o.eye && X > W * .42) { const d = Math.hypot(t - o.eye[0], Y - o.eye[1]); if (d < Math.max(h * .7, o.eye[2] * .62)) return [18, 18, 24]; if (d < Math.max(h * 1.5, o.eye[2] * 1.25)) return o.ring || [250, 240, 200]; } return o.c(t, Y, v, X); } }
    if (X < h * .55) { for (const [a, b, hh, e, c, lean = 0] of o.fins) { const base = at(e > 0 ? o.top : o.bot, t), y1 = (Y - base) * e; if (y1 < -h || y1 > hh) continue; const u = (t - a - lean * y1) / (b - a); if (u < 0 || u > 1) continue; const lim = o.tri ? hh * (1 - u) : hh * Math.min(1, .45 + u * 2.4, (1 - u) * 3.4 + .3); if (y1 <= lim) return y1 > lim - h * 1.3 && o.edge ? o.edge : c; }
      const [th, fk, c, up = 1, lo = 1] = o.tail; if (t > E - .02) { const u = (t - E + .02) / (1.02 - E), lim = lerp(.045, th, u) * (Y > 0 ? up : lo), inn = th * fk * Math.max(0, u - .45) * 1.8; if (Math.abs(Y) <= lim && Math.abs(Y) >= inn) return Math.abs(Y) > lim - h * 1.2 && o.edge ? o.edge : c; } }
    if (o.pec) { const [a, b, y0, c] = o.pec; if (t > a && t < b) { const W = at(o.w, t), l = (t - a) / (b - a); if (X > W * .8 && X < W + .10 * Math.sin(3.1 * Math.min(1, l * .8 + .15)) && Math.abs(Y - y0 + .10 * (X - W)) < h * .6) return c; } } return null; };
  const R = .30 * s, body = grp(g); part(L, body, q => vox(q, sp, [-R, R, -R, R, (.5 - cut) * s, s / 2], f), 1024); const zt = (.5 - cut) * s; g.t = grp(g, 0, 0, zt); part(L, g.t, q => vox(q, sp, [-R, R, -R, R, -s / 2, zt - sp], (x, y, z) => f(x, y, z)), 1024); g.t.children[0].position.z = -zt; g.s = s; return g;
}
const swim = g => { g.swim = (t, a = .34) => { g.children[1].rotation.y = a * Math.sin(t); g.children[0].rotation.y = -a * .22 * Math.sin(t); }; return g; };
export const twin = g => swim(Object.assign(g.clone(true), { s: g.s }));
const seg2 = (t, y, a, b, c, d) => { const k = clamp(((t - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)); return Math.hypot(t - a - (c - a) * k, y - b - (d - b) * k); };
const PERCH = { top: [[0, -.030], [.10, .055], [.22, .130], [.36, .165], [.55, .140], [.72, .070], [.80, .046]], bot: [[0, -.060], [.10, -.085], [.30, -.130], [.50, -.130], [.68, -.076], [.80, -.046]], w: [[0, .020], [.12, .055], [.35, .078], [.6, .050], [.8, .020]] };
// 灰笛鲷。old 0 小的，脸上一道黑杠；1 大的，杠淡得快没了
export const snapper = (L, s, old = 0, sp) => swim(fishv(L, s, { ...PERCH, eye: [.135, .040, .030], ring: old ? [240, 120, 70] : [250, 236, 190], edge: [96, 40, 40], tail: [.150, .40, [232, 98, 52]], fins: [[.30, .74, .080, 1, [226, 104, 62]], [.56, .70, .075, -1, [240, 128, 70]], [.32, .42, .080, -1, [244, 132, 76]]], pec: [.27, .42, -.03, [246, 160, 104]],
  c: (t, y, v) => { const d = Math.min(seg2(t, y, 0, -.035, .135, .040), seg2(t, y, .135, .040, .31, .165)); if (d < .021) return old ? [142, 92, 82] : [32, 26, 32]; if (!old && t < .20 && t > .07 && Math.abs(y + .015 - t * .1) < .010) return [96, 156, 214]; const k = old ? [[142, 86, 78], [206, 122, 98], [244, 200, 172]] : [[150, 124, 116], [204, 172, 152], [248, 232, 212]]; return v > .35 ? k[0] : v > -.4 ? (Math.floor((t - y) * 26) % 2 ? k[1] : k[1].map(c => c * .93)) : k[2]; } }, sp));
// 蓝纹石鲈：黄底，横着的蓝线，尾巴和背鳍后半发黑
export const grunt = (L, s, sp) => swim(fishv(L, s, { ...PERCH, eye: [.14, .042, .032], ring: [255, 250, 220], tail: [.150, .42, [48, 46, 56]], fins: [[.28, .50, .080, 1, [250, 204, 60]], [.50, .74, .070, 1, [52, 50, 60]], [.56, .70, .070, -1, [70, 64, 60]], [.32, .42, .070, -1, [250, 204, 60]]], pec: [.27, .42, -.03, [255, 226, 120]],
  c: (t, y, v) => t > .73 ? [60, 58, 66] : Math.floor((y + .3 + .03 * Math.sin(t * 7)) / .036) % 2 ? [46, 126, 226] : [255, 208, 48] }, sp));
// 鲻鱼：圆筒身子，钝头，银灰带一道道细纹，背上两片分开的小鳍，尾巴叉得深
export const mullet = (L, s, sp) => swim(fishv(L, s, { top: [[0, .030], [.08, .072], [.3, .090], [.55, .080], [.72, .048], [.80, .036]], bot: [[0, -.030], [.10, -.075], [.35, -.105], [.6, -.080], [.8, -.036]], w: [[0, .046], [.12, .066], [.4, .078], [.65, .046], [.8, .018]], eye: [.085, .022, .026], ring: [236, 214, 130], tail: [.150, .95, [120, 134, 142]], fins: [[.36, .44, .075, 1, [126, 140, 146]], [.60, .69, .065, 1, [126, 140, 146]], [.60, .70, .060, -1, [196, 204, 200]], [.36, .43, .050, -1, [230, 232, 222]]], pec: [.22, .34, .02, [206, 212, 206]],
  c: (t, y, v) => v > .55 ? [84, 108, 116] : v < -.5 ? [250, 250, 244] : t > .16 && Math.floor((y + .3) / .026) % 2 ? [122, 142, 150] : [220, 230, 230] }, sp));
// 小柠檬鲨：黄褐，两片背鳍一样大，胸鳍横着张开，尾巴上半长下半短
export function shark(L, s, sp = Math.max(.0125, s * .024), C = [206, 172, 96], C2 = [246, 232, 184]) {
  const g = grp({ add() {} }), cut = .60, top = [[0, .012], [.08, .040], [.25, .064], [.45, .060], [.7, .034], [.82, .022]], bot = [[0, -.012], [.10, -.036], [.3, -.050], [.5, -.046], [.7, -.028], [.82, -.018]], w = [[0, .034], [.05, .066], [.18, .078], [.35, .072], [.6, .040], [.82, .014]], dk = C.map(v => v * .84), h = sp / s;
  const f = (x, y, z) => { const t = .5 - z / s, Y = y / s, X = Math.abs(x) / s; if (t < 0 || t > 1) return null;
    if (t < .84) { const T = at(top, t), D = at(bot, t), W = at(w, t), m = (T + D) / 2, v = (Y - m) / ((T - D) / 2); if (Math.abs(v) <= 1.02 && X <= Math.max(h * .6, W * Math.sqrt(Math.max(0, 1 - v * v * .8)))) { if (Math.hypot(t - .085, Y - .018) < Math.max(h * .55, .010) && X > W * .8) return [22, 22, 26]; if (t > .19 && t < .27 && X > W * .7 && Math.floor(t / h) % 2 && v > -.4 && v < .5) return dk.map(c => c * .8); return v < -.25 ? C2 : v > .5 ? dk : C; } }
    if (X < h * .55) { for (const a of [.36, .625]) { const y1 = Y - at(top, t), u = (t - a - y1 * .55) / .105; if (y1 > -h && y1 < .098 && u >= 0 && u <= 1 && y1 <= .098 * (1 - u * .9)) return dk; } if (t > .68 && t < .74 && Y < 0 && Y > at(bot, t) - .035 * (1 - (t - .68) / .06)) return C;
      if (t > .79) { const u = (t - .79) / .21, m = .18 * u; if (Y > m - .034 * (1.1 - u * .5) && Y < m + .030 * (1.2 - u * .3)) return dk; if (u < .42 && Y < .01 && Y > -.105 * Math.sin(3.14 * (u / .42 * .8 + .1))) return C; } }
    for (const [a, l, r] of [[.235, .115, .18], [.52, .065, .075]]) { const W = at(w, Math.min(.8, t)), o = X - W * .7; if (o > 0 && o < r && t > a + o * .75 && t < a + l + o * .35 && Math.abs(Y + .026 + o * .12) < h * .6) return o > r - h * 1.4 ? dk.map(c => c * .9) : C; } return null; };
  const b = grp(g), zt = (.5 - cut) * s; part(L, b, q => vox(q, sp, [-.30 * s, .30 * s, -.14 * s, .2 * s, zt, s / 2], f), 4096); g.t = grp(g, 0, 0, zt); part(L, g.t, q => vox(q, sp, [-.2 * s, .2 * s, -.14 * s, .26 * s, -s / 2, zt - sp], f), 2048); g.t.children[0].position.z = -zt; g.s = s; swim(g); const sw = g.swim; g.swim = (t, a = .26) => sw(t, a); return g;
}
// 海马：侧着站，嘴朝 +x。尾巴是一串小珠子，curl(k) 从松松地垂着卷成一圈，圈的中心在原点
export function seahorse(L, s = .5, C = [232, 164, 62]) {
  const g = grp({ add() {} }), sp = .0125, dk = C.map(v => v * .72), b = g.b = grp(g), P = [[.02, .20, .034], [.06, .32, .060], [.085, .44, .082], [.06, .56, .070], [.02, .66, .046], [.045, .74, .050], [.085, .77, .058]], Q = [[.085, .765, .05], [.17, .73, .022], [.235, .70, .024]];
  const tube = (X, Y, Z, A) => { let m = 9, e = 0; for (let i = 1; i < A.length; i++) { const [a, c, r] = A[i - 1], [d, f, R] = A[i], t = clamp(((X - a) * (d - a) + (Y - c) * (f - c)) / ((d - a) ** 2 + (f - c) ** 2)), q = Math.hypot(X - lerp(a, d, t), Y - lerp(c, f, t), Z * 1.25) / lerp(r, R, t); if (q < m) { m = q; e = i + t; } } return [m, e]; };
  part(L, b, q => vox(q, sp, [-.12 * s, .28 * s, .16 * s, .92 * s, -.09 * s, .09 * s], (x, y, z) => { const X = x / s, Y = y / s, Z = z / s; if (Math.hypot(X - .105, Y - .785) < .020 && Math.abs(Z) > .025) return Math.hypot(X - .105, Y - .785) < .012 ? [20, 18, 22] : [255, 246, 214]; const [m] = tube(X, Y, Z, P), [n] = tube(X, Y, Z, Q); if (m <= 1) return Y > .60 && Y < .74 && Math.floor(Y * 40) % 2 && Z > 0 ? [255, 250, 230] : X > .10 && Y < .54 ? [252, 214, 130] : Math.floor(Y * 34) % 3 === 0 ? dk : C; if (n <= 1) return X > .21 ? dk : C; if (Math.abs(Z) < .014 && Y > .81 && Y < .88 && Math.abs(X - .07) < .045 && (Math.floor(X * 44 + 9) % 2 || Y < .835)) return dk; if (Math.abs(Z) < .014 && X < .0 && Y > .24 && Y < .74 && Math.abs((Y * 12) % 1 - .5) < .22 && tube(X + .028, Y, Z, P)[0] < 1) return dk; return null; }), 4096);
  g.f = grp(g, .0 * s, .44 * s, 0); part(L, g.f, q => vox(q, sp, [-.13 * s, .01, -.08 * s, .08 * s, 0, 0], (x, y) => Math.hypot(x / .13, y / .085) < s && x < .005 ? (Math.floor(y / sp) % 2 ? [255, 236, 170] : [250, 206, 116]) : null), 256); // 背上的小扇子
  g.q = Array.from({ length: 26 }, (_, i) => { const o = grp(g), r = lerp(.034, .013, i / 25) * s; part(L, o, q => vox(q, sp, [-r, r, -r, r, -r, r], (x, y, z) => Math.hypot(x, y, z) < r * 1.15 ? (i % 4 === 0 ? dk : C) : null), 64); return o; });
  g.curl = k => { let x = .015 * s, y = .205 * s, a = -1.75; const l = .030 * s; g.q.forEach((o, i) => { const f = i / 25; o.position.set(x, y, .022 * s * f * k); a += lerp(-.035 - .10 * Math.max(0, f - .55), f < .18 ? .02 : .30 + .10 * f, k); x += Math.cos(a) * l; y += Math.sin(a) * l; }); }; g.curl(0); return g;
}
// 一群鱼绕着圈在根中间穿。make 是 [几条, 模型] 的单子；P 圈上的点 [x, z]；y0、y1 高低；夜里大多不在
export function shoal(L, pid, at0, list, P, { y0 = .15, y1 = .4, sp = .03, stay = 4, y, wide = .22 } = {}) {
  return deco(L, pid, at0, (g, c) => { const R = loop(P), F = []; for (const [n, m] of list) for (let i = 0; i < n; i++) { const o = i ? twin(m) : m; g.add(o); F.push(o); } F.forEach((o, i) => { o.i = i; o.f = (i * .618) % 1; o.a = (i * .377) % 1; o.k = 0; }); c.gone = 0;
    c.tick = E => { const nt = E.mood === 'night'; c.gone = clamp(c.gone + (nt ? E.dt : -E.dt) / 3); for (const o of F) { const s = E.t * sp * (.85 + .3 * o.a) + o.f, p = R(s), q = R(s + .012), e = (o.a - .5) * 2 * wide, X = p[0] + e * .6, Z = p[1] + e; show(o, !(o.i % stay && c.gone > .3 + .6 * o.a)); o.position.set(X, lerp(y0, y1, o.f) + .02 * Math.sin(E.t * 1.3 + o.i), Z); o.rotation.y = Math.atan2(q[0] - p[0], q[1] - p[1]); o.swim(E.t * 7 + o.i * 2); } }; }, y);
}
// 一块写数的小牌
export function card(L, g, n, x, y, z, H = .12, lean = 0, bg = [38, 44, 52]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => { for (let i = -W / 2; i <= W / 2; i += .012) for (let j = -H * .82; j <= H * .82; j += .012) { const e = Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014; q.push(i, j, 0, 0, 0, 1, 1, 0, 0, .0105, .0105, ...(e ? [226, 206, 160] : bg), 0, B, 0); } }, 2048); const d = meter(L.mesh, n, H, [255, 210, 96]); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
