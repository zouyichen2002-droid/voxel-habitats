// 泥炭沼泽共用的东西：大地势、苔藓的颜色、反复出现的植物，还有几种动物和植物的模型。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, profile, clamp, lerp, mix, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb } from '../engine/land.js';

export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .12, f: 9, ...o });

/* ---------- 地势 ---------- */
const PROF = profile([[-21, .84], [-16, .72], [-10, .56], [-6.5, .44], [-1, .37], [4.5, .33], [7.0, .28], [8.0, .20], [9.1, -.52], [10.4, -1.06], [13, -1.38], [17, -1.62], [21, -1.80]]);
const wander = v => (noise(v * .21 + 3, 1, 0) - .5) * 1.7 + (noise(v * .75, 2, 0) - .5) * .7;
// 岸线：毯子到哪儿为止。全场就这一条，各块地都照着它。当中（丘和洼前面）往塘里鼓出去一截，两头慢慢收回来
export const matEdge = v => { const b = v + 14; return lerp(8.35 - wander(v), 9.9 + .25 * Math.sin(b * .7) + .10 * Math.sin(b * 2.1), sm(10.5, 4.4, Math.abs(b))); };
const shore = v => 8.35 - matEdge(v);
// 高低不平的那一层：正的是丘，负的是洼
export const micro = (x, z) => { const n = fbm(x * .42 + 7, 2, z * .42), q = fbm(x * 1.15 + 3, 5, z * 1.15) - .5; return [sm(.52, .70, n + q * .28), sm(.45, .30, n + q * .22), q]; };
export function land(x, z, u, v) {
  const s = u + shore(v) * sm(3, 8, u), mat = sm(8.4, 6.9, s), [a, b, q] = micro(x, z), back = sm(-5, -9, u);
  let h = PROF(s) + mat * (a * (.25 + .10 * back) - b * (.29 + .10 * back) + q * .12); if (mat < 1) h += (1 - mat) * ((fbm(x * .35, 4, z * .35) - .5) * .34 - .52 * sm(32, 39, v) * sm(9.5, 13, u));
  return h;
}
// 把一处压平到 y。list：[[u, v, 内圈, 外圈, y], …]
export const level = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };

/* ---------- 苔藓的颜色 ---------- */
export const SP = { cusp: [98, 116, 58], fallax: [140, 140, 80], papil: [150, 120, 72], magel: [106, 46, 52], rubel: [138, 62, 52], fuscum: [110, 80, 50], girg: [82, 94, 54], mud: [52, 38, 28] };
// 从水面往上：贴水的亮绿、黄绿、赭黄和酒红、大红、褐。一团一团地换，不是一粒一粒地撒
export function moss(x, y, z, u, v) {
  const a = fbm(x * .55 + 30, 2, z * .55), b = fbm(x * 1.5 + 9, 6, z * 1.5), f = noise(x * 5.5, 8, z * 5.5) - .5, e = y + (b - .5) * .16 + f * .13, wet = (v + 49) / 98, g = a + f * .16 + (b - .5) * .14;
  let c = mix(SP.cusp, SP.fallax, sm(.06, .26, e)); c = mix(c, SP.papil, sm(.24, .40, e) * sm(.56, .46, g) * .9); c = mix(c, SP.magel, sm(.22, .36, e) * sm(.50, .60, g + .07 * (wet - .5)) * .9); c = mix(c, SP.rubel, sm(.44, .60, e) * sm(.42, .58, b + f * .2 + .10 * wet)); c = mix(c, SP.fuscum, sm(.60, .80, e));
  if (u < -6) { const k = sm(-6, -10, u) * .75; c = mix(c, mix(SP.girg, [98, 90, 54], sm(.4, .6, b)), k * sm(.72, .5, a)); }
  return c;
}
// 地面：苔藓底下透出来的褐色，洼底是黑泥
export function ground(x, y, z, ny, u, v) {
  let c = moss(x, y, z, u, v); const n = noise(x * 5, 2, z * 5); c = mix(c, [74, 54, 36], .34 + .20 * (n - .5)); c = mix(c, SP.mud, sm(.10, -.06, y + (noise(x * 2.2, 3, z * 2.2) - .5) * .14)); c = mix(c, [58, 42, 30], sm(.75, .5, ny) * .8);
  if (y < -.4) c = under(x, y, z); return c;
}
// 塘底：褐色的软泥，深处发黑
export const under = (x, y, z) => { const a = fbm(x * .5, 1, z * .5), b = noise(x * 2.1 + 4, 2, z * 2.1); let c = mix([112, 82, 50], [82, 62, 40], sm(.35, .65, a)); c = mix(c, [142, 112, 62], sm(.60, .78, b) * .6); return mix(c, [58, 46, 34], sm(-1.7, -2.4, y)); };
export const grain = (o, x, z, u, v, y) => { const k = y > -.3 ? .85 : .35; o.bx = (noise(x * 17, 3, z * 17) - .5) * k; o.bz = (noise(x * 17 + 40, 3, z * 17) - .5) * k; o.su = o.sv = 1.06; };

/* ---------- 苔藓毯子：一颗一颗的小星星头 ---------- */
// 一颗头：几片短叶朝外撇，中间亮一点
export function head(w, x, y, z, r, c, k = 1, n = 4, sway = .02) { const a0 = rr(0, 6.28); for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283, X = Math.cos(a), Z = Math.sin(a), q = k * rr(.86, 1.06) * (i % 2 ? .90 : 1.04); w.push(x + X * r * .55, y + r * .30, z + Z * r * .55, X * .55, .82, Z * .55, X, -.3, Z, r * .74, r * .46, c[0] * q, c[1] * q, c[2] * q, 1, K.LEAF, sway); } w.push(x, y + r * .56, z, 0, 1, 0, 1, 0, 0, r * .40, r * .40, Math.min(255, c[0] * 1.22 * k), Math.min(255, c[1] * 1.22 * k), Math.min(255, c[2] * 1.16 * k), 1, K.LEAF, sway); }
// 铺一片。gap 是两颗头隔多远；ok(x,z,y,u,v) 返回 0 就空着；col 给了就用它上色
export function* carpet(w, [u0, u1, v0, v1], gap, ok = () => 1, col = moss, r = .030) {
  let n = 0; for (let v = v0 + gap / 2; v < v1; v += gap) { if (++n % 2) yield; for (let u = u0 + gap / 2; u < u1; u += gap) { const U = u + rr(-.45, .45) * gap, V = v + rr(-.45, .45) * gap, [x, z] = XZ(U, V), y = height(x, z), d = ok(x, z, y, U, V); if (!d || y < -.42) continue; if (d < 1 && rnd() > d) continue; const p = noise(x * 6, 7, z * 6), c = col(x, y, z, U, V), t = noise(x * 2.6 + 50, 1, z * 2.6); if (y < .02 && rnd() < .55) continue; head(w, x, y - .004 + p * .022, z, r * rr(.82, 1.2), c, .76 + .34 * p + .16 * (t - .5), r < .025 ? 6 : 3); } }
}
export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);

/* ---------- 草 ---------- */
// 一根弯弯的细叶
export function blade(w, x, y, z, L, W, a, b, c0, c1, k = 1, seg = .055) { const S = Math.max(3, Math.round(L / seg)), dx = Math.cos(a) * b, dz = Math.sin(a) * b; for (let i = 0; i < S; i++) { const f = (i + .5) / S, g = f * L; w.push(x + dx * L * f * f, y + g * (1 - .20 * b * f * f), z + dz * L * f * f, 0, 1, 0, dx * f * 1.7, 1 - .5 * f * b, dz * f * 1.7, L / S * .64, W * (1.15 - .6 * f), lerp(c0[0], c1[0], f) * k, lerp(c0[1], c1[1], f) * k, lerp(c0[2], c1[2], f) * k, 1, K.GRASS, Math.min(.99, g * 1.4)); } return [x + dx * L, y + L * (1 - .2 * b), z + dz * L]; }
// 羊胡子草：密密一丛，六七月顶着白绒球
export function cotton(w, x, z, s = 1, heads = 5, o = {}) {
  const y = height(x, z); for (let i = 0; i < 46 * s; i++) { const a = rr(0, 6.28), q = Math.sqrt(rnd()) * .075 * s; blade(w, x + Math.cos(a) * q, y - .01, z + Math.sin(a) * q, rr(.20, .40) * s, .0052, a + rr(-.4, .4), rr(.25, .85), [92, 96, 52], [150, 148, 78], rr(.82, 1.1)); }
  for (let i = 0; i < heads; i++) { const a = rr(0, 6.28), [X, Y, Z] = blade(w, x + Math.cos(a) * .03, y, z + Math.sin(a) * .03, rr(.38, .58) * s, .0052, a, rr(.10, .34), [104, 112, 62], [142, 136, 78]); w.when(o.a ?? .26, o.b ?? .67); tuft(w, X, Y, Z, .032 * s); w.when(); }
}
export function tuft(w, x, y, z, r, n = 26, k = 1) { for (let i = 0; i < n; i++) { const b = 1 - 1.75 * (i + .5) / n, q = Math.sqrt(1 - b * b), a = i * 2.4, X = Math.cos(a) * q, Z = Math.sin(a) * q, l = rr(.80, 1.12); w.push(x + X * r * l * .75, y + b * r * l, z + Z * r * l * .75, X, b * .7 + .4, Z, X, b, Z, r * .52, r * .24, 244 * k, 240 * k, 224 * k, 1, K.LEAF, .5); } }
// 苔草：细叶子，低着头的褐色小穗
export function sedge(w, x, z, s = 1, n = 12, c = [[108, 122, 58], [186, 176, 92]]) { const y = height(x, z); for (let i = 0; i < n; i++) { const a = rr(0, 6.28); blade(w, x + rr(-.05, .05), y - .01, z + rr(-.05, .05), rr(.22, .46) * s, .0050, a, rr(.2, .8), ...c, rr(.82, 1.12)); } if (rnd() < .5) { const a = rr(0, 6.28), [X, Y, Z] = blade(w, x, y, z, .44 * s, .0045, a, .3, ...c); w.when(.12, .67); for (let j = 0; j < 5; j++) w.push(X + Math.cos(a) * .008 * j, Y - .012 * j, Z + Math.sin(a) * .008 * j, Math.cos(a), .4, Math.sin(a), Math.cos(a) * .4, -1, Math.sin(a) * .4, .010, .0075, 146, 92, 44, 1, K.LEAF, .5); w.when(); } }

/* ---------- 小灌木 ---------- */
// o：H 多高，n 几根枝，L W 叶子半长半宽，leaf 颜色，fall 秋天的颜色（.76 以后），fl [颜色, 从, 到, 样子] 花，gap 叶子隔多远，lie 枝条趴多低
export const SHRUB = {
  leather: { H: .52, n: 9, L: .020, W: .0085, leaf: [92, 108, 60], tip: [142, 150, 84], fall: [142, 82, 48], fl: [[202, 196, 178], 0, .13, 'bell'], bark: [112, 78, 56], lie: .75 },
  kalmia: { H: .42, n: 7, L: .021, W: .0070, leaf: [70, 100, 62], tip: [104, 138, 78], fall: [104, 78, 58], fl: [[226, 112, 156], .12, .34, 'cup'], bark: [120, 88, 62], lie: .45 },
  ledum: { H: .56, n: 7, L: .025, W: .0095, leaf: [76, 98, 54], tip: [128, 146, 82], fall: [126, 92, 54], fl: [[190, 186, 172], .20, .40, 'ball'], bark: [122, 84, 58], lie: .5 },
  rosemary: { H: .34, n: 6, L: .020, W: .0048, leaf: [112, 142, 138], tip: [150, 176, 166], fall: [122, 116, 122], fl: [[240, 192, 200], .10, .30, 'bell'], bark: [128, 96, 74], lie: .4 },
  blue: { H: 1.15, n: 8, L: .030, W: .0150, leaf: [96, 126, 62], tip: [140, 158, 80], fall: [196, 58, 40], fl: [[200, 186, 174], .10, .26, 'bell'], bark: [128, 98, 78], lie: .35, gap: .034, bare: .94 },
  holly: { H: 1.5, n: 7, L: .032, W: .0165, leaf: [92, 122, 58], tip: [128, 148, 74], fall: [176, 158, 70], bark: [122, 112, 102], lie: .35, gap: .036, bare: .90, berry: [[214, 44, 34], .72, 0] }
};
export function shrub(w, x, z, o, s = 1, dy = 0) {
  const y = height(x, z) + dy - .02, H = o.H * s, gap = o.gap || .024; for (let i = 0; i < o.n; i++) {
    const a = i / o.n * 6.283 + rr(-.4, .4), L = H * rr(.75, 1.25), b = o.lie * rr(.5, 1.4), S = Math.round(L / gap), dx = Math.cos(a), dz = Math.sin(a), T = rr(.84, 1.12); let X = x, Y = y, Z = z; const last = [];
    for (let j = 0; j < S; j++) { const f = (j + .5) / S, up = 1 - b * f * .8, nx = x + dx * b * L * f * (.4 + .6 * f), ny = y + L * f * up, nz = z + dz * b * L * f * (.4 + .6 * f), sw = Math.min(.9, f * L); w.push(nx, ny, nz, 0, .4, 0, nx - X, ny - Y || .01, nz - Z, gap * .62, .0055 * (1.4 - f) * (s > 1 ? 1.2 : 1), ...o.bark, 1, K.GRASS, sw); X = nx; Y = ny; Z = nz; if (f < .22) continue; last.push([nx, ny, nz, f]);
      for (const q of [0, 1]) { const e = a + (q ? 1 : -1) * rr(.6, 1.5) + j * 2.4 * (o.gap ? 1 : 0), X1 = Math.cos(e), Z1 = Math.sin(e), up1 = rr(.15, .8), leaf = c => { const k = T * rr(.84, 1.1); w.push(nx + X1 * o.L * .9, ny + up1 * o.L * .7, nz + Z1 * o.L * .9, X1 * -.3 + rr(-.2, .2), .9, Z1 * -.3 + rr(-.2, .2), X1, up1 * .7, Z1, o.L * rr(.85, 1.15), o.W, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, sw); }; const c = mix(o.leaf, o.tip, sm(.4, 1, f) * rnd()); if (rnd() < .5) { w.when(o.bare ? .06 : 0, .73 + .07 * (q + (j & 1)) * .9); leaf(c); w.when(.74 + .06 * (q + (j & 1)), o.bare || 0); leaf(mix(o.fall, c, .15 * rnd())); } else { w.when(o.bare ? .06 : 0, .80); leaf(c); w.when(.80, o.bare || 0); leaf(o.fall); } w.when(); } }
    if (o.fl) { const [c, p, q, form] = o.fl; w.when(p, q); if (form === 'bell') for (const [X, Y, Z, f] of last) { if (f < .5 || rnd() < .3) continue; bell(w, X + rr(-.006, .006), Y - .012, Z + rr(-.006, .006), .0085, c); } else { const [X, Y, Z] = last[last.length - 1] || [x, y, z]; for (let i = 0; i < (form === 'ball' ? 14 : 7); i++) { const A = i * 2.4, r = Math.sqrt((i + .5) / 14) * (form === 'ball' ? .034 : .044), e = [X + Math.cos(A) * r, Y + .014 + .016 * (1 - i / 14), Z + Math.sin(A) * r]; for (let j = 0; j < 5; j++) { const B = j * 1.257 + i, k = rr(.9, 1.08); w.push(e[0] + Math.cos(B) * .007, e[1], e[2] + Math.sin(B) * .007, Math.cos(B) * -.4, .9, Math.sin(B) * -.4, Math.cos(B), .3, Math.sin(B), .0085, .0062, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .6); } w.push(e[0], e[1] + .003, e[2], 0, 1, 0, 1, 0, 0, .004, .004, c[0] * .6, c[1] * .5, c[2] * .5, 1, K.LEAF, .6); } } w.when(); }
    if (o.berry) { const [c, p, q] = o.berry; w.when(p, q); for (const [X, Y, Z, f] of last) if (f > .35 && rnd() < .6) { const A = rr(0, 6.28); w.push(X + Math.cos(A) * .014, Y + .006, Z + Math.sin(A) * .014, Math.cos(A) * .5, .8, Math.sin(A) * .5, 1, 0, 0, .0105, .0105, ...c.map(v => v * rr(.85, 1.1)), 1, K.LEAF, .5); } w.when(); }
  }
}
export function bell(w, x, y, z, r, c) { for (let i = 0; i < 4; i++) { const a = i * 1.571 + .4; w.push(x + Math.cos(a) * r * .5, y, z + Math.sin(a) * r * .5, Math.cos(a), .2, Math.sin(a), 0, 1, 0, r * 1.05, r * .62, c[0], c[1], c[2], 1, K.LEAF, .5); } w.push(x, y + r * .9, z, 0, 1, 0, 1, 0, 0, r * .6, r * .6, c[0] * .92, c[1] * .9, c[2] * .86, 1, K.LEAF, .5); }
// 细藤：蔓越莓、匍枝白珠。贴着地爬，两边小叶子
export function vine(w, x, z, L, o) { let a = rr(0, 6.28), X = x, Z = z; const S = Math.round(L / .017); for (let i = 0; i < S; i++) { a += rr(-.35, .35); X += Math.cos(a) * .017; Z += Math.sin(a) * .017; const y = height(X, Z) + .028 + .012 * Math.sin(i * .7); w.push(X, y, Z, 0, 1, 0, Math.cos(a), 0, Math.sin(a), .012, .0028, 132, 76, 52, 1, K.GRASS, .03); for (const q of [-1, 1]) { const e = a + q * 1.3, k = rr(.84, 1.1), c = i % 7 === 0 ? o.c2 : o.c; w.when(0, .80); w.push(X + Math.cos(e) * o.L, y + .006, Z + Math.sin(e) * o.L, Math.cos(e) * .2, .95, Math.sin(e) * .2, Math.cos(e), .25, Math.sin(e), o.L, o.W, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .03); w.when(.80); w.push(X + Math.cos(e) * o.L, y + .006, Z + Math.sin(e) * o.L, Math.cos(e) * .2, .95, Math.sin(e) * .2, Math.cos(e), .25, Math.sin(e), o.L, o.W, o.fall[0] * k, o.fall[1] * k, o.fall[2] * k, 1, K.LEAF, .03); w.when(); } } return [X, Z]; }
export const CRAN = { L: .0105, W: .0058, c: [96, 126, 62], c2: [150, 96, 62], fall: [142, 62, 52] }, SNOWB = { L: .0100, W: .0082, c: [110, 134, 74], c2: [142, 150, 88], fall: [112, 124, 72] };
// 一片羽状的蕨叶。lie 往外撇多少
export function frond(w, x, y, z, L, a, lie, c, k = 1, curl = 0) { const S = Math.round(L / .030), dx = Math.cos(a), dz = Math.sin(a); for (let i = 0; i < S; i++) { const f = (i + .5) / S, X = x + dx * lie * L * f * (.3 + .7 * f), Z = z + dz * lie * L * f * (.3 + .7 * f), Y = y + L * f * (1 - lie * .55 * f), sw = Math.min(.8, f * L); w.push(X, Y, Z, 0, .5, 0, dx * lie, 1 - lie * f, dz * lie, .019, .0050, 142, 112, 62, 1, K.GRASS, sw); if (f < .16) continue; const l = .105 * L * Math.pow(Math.sin(3.1 * Math.pow(f, .8)), .8) + .012; for (const q of [-1, 1]) for (let j = 0; j < 2; j++) { const g = (j + .6) / 2 * l * 1.5, t = k * rr(.86, 1.08) * (1 - .12 * j); w.push(X - dz * q * g, Y - g * .25, Z + dx * q * g, dx * .25, .9, dz * .25, -dz * q, -.25, dx * q, l * .5, .0105, c[0] * t, c[1] * t, c[2] * t, 1, K.LEAF, sw); } } }

/* ---------- 树 ---------- */
const SPB = { c: [94, 80, 70], d: [66, 56, 50], grain: .2, f: 4 }, LAB = { c: [128, 98, 78], d: [94, 72, 60], grain: .2, f: 4 };
export const DEAD = { c: [166, 158, 144], d: [122, 114, 104], grain: .16, f: 3 };
// 黑云杉：细细一根，低处的枝往下垂，树顶一团密的
export function spruce(h, w, u, v, H, o = {}) {
  const [x, z] = XZ(u, v), y = height(x, z) - .08, r = o.r || .022 + H * .016, lean = [rr(-.05, .05) * H, rr(-.05, .05) * H], T = o.k || rr(.86, 1.1), at = f => [x + lean[0] * f * f, y + H * f, z + lean[1] * f * f]; limb(h, [0, .33, .66, 1].map(at), r, r * .22, SPB, H < 1.2 ? .026 : .040); if (!o.free) SOLID.push({ x, z, r: Math.max(.10, r * 1.1) });
  const N = Math.round(H * 5.2) + 4; for (let i = 0; i < N; i++) { const f = .10 + .88 * (i + .5) / N, low = f < .30, n = low ? 2 : 4; for (let j = 0; j < n; j++) { const a = i * 2.1 + j * 6.283 / n + rr(-.4, .4), R = H * .15 * (o.wide || 1) * Math.pow(1.02 - f, .62) * rr(.72, 1.15) + .05, dp = low ? .55 : .34, [X, Y, Z] = at(f), S = Math.max(2, Math.round(R / .046)), bare = low && rnd() < (o.bare ?? .55), dx = Math.cos(a), dz = Math.sin(a);
      for (let s = 0; s < S; s++) { const g = (s + .6) / S, px = X + dx * R * g, py = Y - R * dp * Math.sin(g * 2.1) + R * .10 * g * g, pz = Z + dz * R * g; w.push(px, py, pz, 0, .6, 0, dx, -.3, dz, .026, .0050, 92, 78, 66, 1, K.GRASS, .05 + .10 * f); if (rnd() < .30) { w.when(.92 + .03 * rnd()); w.push(px, py + .024, pz, rr(-.2, .2), 1, rr(-.2, .2), dx, -.2, dz, .040, .026, 176, 184, 190, 1, K.LEAF, .05 + .10 * f); w.when(); } if (bare) { if (rnd() < .4) w.push(px, py - .02, pz, dx * .3, .4, dz * .3, 0, -1, 0, .026, .009, 142, 152, 122, 1, K.LEAF, .1); continue; } for (let q = 0; q < 4; q++) { const e = a + (q % 2 ? 1 : -1) * rr(.3, 1.2), k = T * rr(.80, 1.12) * (.72 + .36 * f), l = .034 * rr(.8, 1.2); w.push(px + Math.cos(e) * l * .8, py + rr(-.012, .022), pz + Math.sin(e) * l * .8, dx * .3 + rr(-.3, .3), .8, dz * .3 + rr(-.3, .3), Math.cos(e), rr(-.3, .1), Math.sin(e), l, .0125, 62 * k, 82 * k, 62 * k, 1, K.LEAF, .05 + .10 * f); } } } }
  if (o.club !== 0) for (let i = 0; i < 90 * Math.min(1, H / 2); i++) { const a = rr(0, 6.28), b = rr(-1, 1), q = Math.sqrt(1 - b * b) * rr(.5, 1), [X, Y, Z] = at(.93), k = T * rr(.8, 1.15); w.push(X + Math.cos(a) * q * H * .036, Y + b * H * .058, Z + Math.sin(a) * q * H * .036, Math.cos(a), .6, Math.sin(a), Math.cos(a), .2, Math.sin(a), .030, .013, 60 * k, 78 * k, 58 * k, 1, K.LEAF, .15); }
  return at;
}
// 矮槲寄生弄出来的一团乱枝：细枝挤成一球，黑压压的
export function broomAt(h, w, p, r, k = 1) { for (let i = 0; i < 5; i++) { const a = i * 2.4; limb(h, [[p[0], p[1] - r * .7, p[2]], [p[0] + Math.cos(a) * r * .4, p[1] - r * .1, p[2] + Math.sin(a) * r * .4], [p[0] + Math.cos(a) * r * .8, p[1] + r * .3, p[2] + Math.sin(a) * r * .8]], .012, .006, SPB, .03); } const n = Math.round(r * r * 5200); for (let i = 0; i < n; i++) { const b = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - b * b), a = i * 2.4, l = r * rr(.62, 1.08) * (1 + .3 * Math.sin(a * 3 + b * 5)), X = Math.cos(a) * q, Z = Math.sin(a) * q, t = k * rr(.7, 1.1) * (.72 + .3 * b); w.push(p[0] + X * l, p[1] + b * l * .85, p[2] + Z * l, X, b * .6 + .4, Z, X + rr(-.5, .5), b + rr(-.3, .6), Z + rr(-.5, .5), .042, .011, 60 * t, 68 * t, 44 * t, 1, K.LEAF, .12); } }
// 落叶松：枝条平平地伸，针叶一簇一簇。春天嫩绿，十月金黄，十一月光着
export function larch(h, w, u, v, H, o = {}) {
  const [x, z] = XZ(u, v), y = height(x, z) - .08, r = .024 + H * .017, lean = [rr(-.04, .04) * H, rr(-.04, .04) * H], at = f => [x + lean[0] * f * f, y + H * f, z + lean[1] * f * f]; limb(h, [0, .33, .66, 1].map(at), r, r * .2, LAB, H < 1.2 ? .026 : .042); if (!o.free) SOLID.push({ x, z, r: Math.max(.10, r * 1.1) });
  const N = Math.round(H * 4.6) + 3; for (let i = 0; i < N; i++) { const f = .20 + .78 * (i + .5) / N; for (let j = 0; j < 3; j++) { const a = i * 2.3 + j * 2.094 + rr(-.4, .4), R = H * .21 * Math.pow(1.03 - f, .72) * rr(.7, 1.15) + .05, [X, Y, Z] = at(f), S = Math.max(2, Math.round(R / .060)), dx = Math.cos(a), dz = Math.sin(a);
      for (let s = 0; s < S; s++) { const g = (s + .6) / S, px = X + dx * R * g, py = Y + R * (.06 * g - .10 * g * g), pz = Z + dz * R * g, sw = .05 + .12 * f; w.push(px, py, pz, 0, .6, 0, dx, -.05, dz, .034, .0055, 132, 98, 72, 1, K.GRASS, sw); const off = .84 + .10 * rnd(), put = (c, n, l) => { for (let q = 0; q < n; q++) { const e = q * 6.283 / n + s, k = rr(.84, 1.12); w.push(px + Math.cos(e) * l * .8, py + .012, pz + Math.sin(e) * l * .8, Math.cos(e) * .5, .8, Math.sin(e) * .5, Math.cos(e), .3, Math.sin(e), l, .0095, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, sw); } }; w.when(.07, .74 + .06 * rnd()); put(mix([142, 172, 88], [104, 142, 78], f), 4, .026); w.when(.76, off); put([186, 134, 46], 4, .027); w.when(); if (rnd() < .10) w.push(px, py + .014, pz, 0, 1, 0, 1, 0, 0, .012, .012, 124, 84, 56, 1, K.LEAF, sw); } } }
  return at;
}
// 死了还站着的树：灰白，断枝
export function snag(h, u, v, H, r, o = {}) { const [x, z] = XZ(u, v), y = height(x, z) - .1, l = o.lean || [0, 0], at = f => { const [a, b] = XZ(u + l[0] * f, v + l[1] * f); return [a, y + H * f, b]; }; limb(h, [0, .33, .66, 1].map(at), r, r * .42, DEAD, .032); SOLID.push({ x, z, r: r + .05 }); for (let i = 0; i < (o.n ?? 9); i++) { const f = rr(.25, .95), a = rr(0, 6.28), L = rr(.15, .55) * (1.2 - f), [X, Y, Z] = at(f); limb(h, [[X, Y, Z], [X + Math.cos(a) * L * .6, Y + L * .05, Z + Math.sin(a) * L * .6], [X + Math.cos(a) * L, Y - L * .15, Z + Math.sin(a) * L]], r * .26, r * .10, DEAD, .024); } return at; }
// 倒木：从 a 到 b（[u, v, 离地多高]），半径 r。top(角度的正弦, 沿着多远) 给了就在上面长苔藓
export function log(h, w, a, b, r, mt = DEAD, green = 0, solid = 1) { const P = [a, b].map(([u, v, e]) => { const [x, z] = XZ(u, v); return [x, (e > -9 && e !== undefined ? height(x, z) + e : height(x, z)), z]; }), M = P[0].map((q, i) => (q + P[1][i]) / 2); limb(h, [P[0], M, P[1]], r, r * .82, mt, .030); const L = Math.hypot(...P[0].map((q, i) => P[1][i] - q)); for (const e of [0, 1]) for (let i = 0; i < 60; i++) { const f = Math.sqrt((i + .5) / 60) * r * (e ? .82 : 1), A = i * 2.4, d = P[1].map((q, j) => (q - P[0][j]) / L * (e ? 1 : -1)), s = [-d[2], 0, d[0]], k = Math.floor(f * 70) % 2 ? .86 : 1.04; h.push(P[e][0] + s[0] * Math.cos(A) * f, P[e][1] + Math.sin(A) * f, P[e][2] + s[2] * Math.cos(A) * f, d[0], .1, d[2], 0, 1, 0, r * .16, r * .16, 176 * k, 146 * k, 104 * k, 0, K.BODY, 0); }
  if (green) for (let i = 0; i < L * r * 6.28 * 900 * green; i++) { const f = rnd(), A = rr(.15, 2.99), R = r * (1 - .18 * f), dx = (P[1][0] - P[0][0]) / L, dz = (P[1][2] - P[0][2]) / L, X = lerp(P[0][0], P[1][0], f) - dz * Math.cos(A) * R, Y = lerp(P[0][1], P[1][1], f) + Math.sin(A) * R, Z = lerp(P[0][2], P[1][2], f) + dx * Math.cos(A) * R; if (noise(X * 2.2, 3, Z * 2.2) < .40) continue; head(w, X, Y, Z, .024, noise(X * 3, 1, Z * 3) > .5 ? [104, 128, 58] : [128, 138, 66], rr(.8, 1.1), 3); }
  if (solid) for (let i = 0; i <= Math.ceil(L / .3); i++) { const f = i / Math.ceil(L / .3); SOLID.push({ x: lerp(P[0][0], P[1][0], f), z: lerp(P[0][2], P[1][2], f), r: r * .8 }); } return P; }

/* ---------- 紫瓶子草 ---------- */
// 一只瓶子：从 (0,0,0) 往上弯，瓶口朝天，瓶盖立在后头。L 多长；old 0 新 1 旧；hue 0 绿 1 红
export function jug(c, L, { old = 0, hue = .5, sp = .011, k = K.BODY, lie = .62, flat = 0 } = {}) {
  const G0 = [150, 164, 78], R0 = [166, 44, 50], V0 = [112, 22, 36], N = Math.round(L * 1.12 / sp), R = t => L * (.045 + .165 * Math.pow(Math.sin(Math.min(1, t * 1.04 + .02) * 2.62), 1.25)) * (1 - .62 * flat), ax = t => [0, L * (.98 * t - .10 * (1 - t) * t), L * lie * Math.pow(t, .8) * (1 - .42 * t)];
  for (let i = 0; i < N; i++) { const t = (i + .5) / N, [, y, z] = ax(t), [, y1, z1] = ax(Math.min(1, t + .02)), tl = Math.hypot(y1 - y, z1 - z) || 1, ty = (y1 - y) / tl, tz = (z1 - z) / tl, r = R(t), n = Math.max(5, Math.round(6.283 * r / sp)); for (let j = 0; j < n; j++) { const a = (j + (i % 2) * .5) / n * 6.283, X = Math.cos(a), F = Math.sin(a), nx = X, ny = -tz * F, nz = ty * F, vein = Math.pow(Math.abs(Math.sin(a * 5 + noise(X * 3 + 5, t * 7, F * 3) * 3.4 + t * 5)), 6), q = clamp(hue * .9 + .3 * sm(.4, 1, t) - .35 + noise(X * 2 + L * 9, t * 3, F * 2) * .3), g = mix(mix(G0, R0, q), V0, vein * .75 * sm(.1, .5, t)), e = mix(g, [98, 72, 52], old * .65), s = rr(.92, 1.08) * (.70 + .34 * t); c.push(X * r, y + ny * r, z + nz * r, nx, ny, nz, 0, ty, tz, sp * 1.12, sp * 1.02, e[0] * s, e[1] * s, e[2] * s, 0, k, 0); } }
  const [, y, z] = ax(1), r = R(1); for (let i = 0; i < 70; i++) { const f = Math.sqrt((i + .5) / 70) * r * .94, a = i * 2.4; c.push(Math.cos(a) * f, y - .10 * L * (1 - (f / r) ** 2) + .004, z + Math.sin(a) * f, 0, 1, 0, 1, 0, 0, r * .16, r * .16, 34, 16, 18, 0, k, 0); } // 瓶口里头黑洞洞的
  const n = 40; for (let i = 0; i < n; i++) { const a = i / n * 6.283; if (Math.sin(a) < -.55) continue; c.push(Math.cos(a) * r * 1.04, y + .004, z + Math.sin(a) * r * 1.04, Math.cos(a) * .5, .8, Math.sin(a) * .5, -Math.sin(a), 0, Math.cos(a), 6.283 * r / n * .62, sp * .8, ...(old ? [122, 82, 56] : [196, 62, 60]), 0, k, 0); } // 一圈滚边
  const Hh = L * .34 * (1 - .4 * flat), W = r * 1.95; for (let i = 0; i < Hh / sp; i++) for (let j = 0; j < 2 * W / sp; j++) { const a = (i + .5) * sp / Hh, b = ((j + .5) * sp / W) - 1, e = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(a - .35) / .68, 2.2))) * (1 + .10 * Math.sin(a * 7)); if (Math.abs(b) > e) continue; const vein = Math.pow(Math.abs(Math.sin(b * 8 * (1 - a * .4) + noise(a * 5, b * 5, 2) * 2)), 5), q = mix(mix(G0, R0, clamp(hue * 1.1)), V0, vein * .85), g = mix(q, [104, 78, 56], old * .6), s = rr(.92, 1.08); c.push(b * W + rr(-.35, .35) * sp, y + a * Hh + rr(-.35, .35) * sp, z - r * .95 - .16 * W * (1 - b * b) + .30 * W * b * b, -b * .5, .25, .85, 0, 1, 0, sp * 1.05, sp * 1.05, g[0] * s, g[1] * s, g[2] * s, 0, k, 0); }
  for (let i = 0; i < N * .8; i++) { const t = .14 + .84 * (i + .5) / N / .8, [, y, z] = ax(t), r = R(t), wd = L * .085 * Math.sin(3.14 * t); for (let j = 0; j < 2 + flat * 6; j++) c.push(0, y - r * .5 - j * sp * .4, z + r + wd * (j + .5) / 2 * (1 + flat * 1.5), 1, .2, 0, 0, 1, .3, sp * .9, sp * .8, ...mix(mix(G0, R0, hue * .8), [98, 72, 52], old * .6), 0, k, 0); } // 肚子前头那道翼
  return [0, y, z, r];
}
// 紫瓶子草的花：低着头，五片紫红花瓣，中间一把倒扣的绿伞
export function flower(c, H, { k = K.BODY, petals = 1 } = {}) { const top = [0, H, .05]; for (let i = 0; i < H / .016; i++) { const f = (i + .5) / (H / .016); c.push(0, f * H, .05 * f * f * f, 0, .3, 1, 0, 1, 0, .010, .0055, 132, 74, 60, 0, k, 0); } c.in(...top, 0, .5); for (let i = 0; i < 5; i++) { const a = i * 1.2566, X = Math.cos(a), Z = Math.sin(a); for (let j = 0; j < 9; j++) { const f = (j + .5) / 9, r = .008 + .030 * Math.sin(f * 1.9); c.push(X * r + -Z * (j % 2 - .5) * .012, .012 - f * .022, Z * r + X * (j % 2 - .5) * .012, X * .4, .9, Z * .4, X, -.3, Z, .010, .010, 136, 40, 54, 0, k, 0); } if (petals) for (let j = 0; j < 14; j++) { const f = (j + .5) / 14, b = a + .63, r = .020 + .026 * Math.sin(f * 2.6), q = (j % 3 - 1) * .009; c.push(Math.cos(b) * r - Math.sin(b) * q, -.006 - f * .062, Math.sin(b) * r + Math.cos(b) * q, Math.cos(b), .1, Math.sin(b), 0, -1, 0, .0095, .0095, 184 - 40 * f, 44, 62, 0, k, 0); } } for (let i = 0; i < 60; i++) { const f = Math.sqrt((i + .5) / 60), a = i * 2.4, r = f * .034, s = 1 + .14 * Math.cos(a * 5); c.push(Math.cos(a) * r * s, -.050 + .016 * f * f, Math.sin(a) * r * s, Math.cos(a) * .3, -.8, Math.sin(a) * .3, 1, 0, 0, .0056, .0056, 172, 184, 98, 0, k, 0); } c.out(); return top; }
// 一丛：好几只瓶子往外撇
export function rosette(c, x, y, z, n, L, o = {}) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rr(-.25, .25), l = L * rr(.75, 1.12), old = o.old ?? (rnd() < .3 ? 1 : 0); c.in(x + Math.sin(a) * .02, y - .01, z + Math.cos(a) * .02, a, rr(.05, .35)); jug(c, l, { old, hue: (o.hue ?? .55) + rr(-.25, .25), sp: o.sp || .0125, k: o.k ?? K.BODY }); c.out(); } }

/* ---------- 茅膏菜 ---------- */
// 一片叶子躺在 (0,0,0)，柄从 -z 来，叶面朝上。long：勺子叶的那种
export function dewleaf(c, R, long = 0, { k = K.BODY, stalk = 1, hairs = 1 } = {}) { const ry = long ? R * .52 : R, rz = long ? R * 1.35 : R * .9, n = 90; for (let i = 0; i < n; i++) { const f = Math.sqrt((i + .5) / n), a = i * 2.4, q = rr(.9, 1.1); c.push(Math.cos(a) * f * ry, .10 * R * f * f, Math.sin(a) * f * rz, 0, 1, 0, 1, 0, 0, R * .13, R * .13, (150 + 40 * f) * q, (112 - 52 * f) * q, 62 * q, 0, k, 0); } if (hairs) for (let i = 0; i < 46; i++) { const f = i < 26 ? 1 : rr(.25, .85), a = i * 2.4, X = Math.cos(a), Z = Math.sin(a), l = R * (i < 26 ? .62 : .34), x = X * f * ry, z = Z * f * rz, up = i < 26 ? .55 : 1; for (let j = 0; j < 4; j++) { const g = (j + .5) / 4; c.push(x + X * l * g * (1.1 - up * .6), .08 * R + l * g * up, z + Z * l * g * (1.1 - up * .6), X, .5, Z, X, up, Z, l * .15, R * .030, 196, 46, 50, 0, k, 0); } const e = [x + X * l * (1.1 - up * .6), .08 * R + l * up, z + Z * l * (1.1 - up * .6)]; c.push(...e, 0, .8, .6, 1, 0, 0, R * .075, R * .075, 226, 62, 58, 0, k, 0); c.push(e[0], e[1] + R * .02, e[2] + R * .03, 0, .6, .8, 1, 0, 0, R * .040, R * .040, 255, 236, 224, 2, K.GLOW, 0); } if (stalk) for (let i = 0; i < 12; i++) { const f = (i + .5) / 12; c.push(0, -.02 * R * f, -rz - f * stalk, 0, 1, 0, 0, 0, 1, stalk / 12 * .7, R * .10, 168, 72, 56, 0, k, 0); } }
export function dewplant(c, x, y, z, R, n, long = 0) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rr(-.2, .2), S = long ? rr(.10, .16) : rr(.05, .12), d = S + R; c.in(x + Math.sin(a) * d, y + (long ? .035 : .014) + rnd() * .02, z + Math.cos(a) * d, a, long ? -.55 : -.12); dewleaf(c, R * rr(.8, 1.1), long, { stalk: S }); c.out(); } }

/* ---------- 水里的植物 ---------- */
// 狸藻：横着漂的细枝，一轮轮发丝一样的叶子，上面挂着小囊
export function wort(w, x, y, z, L, a, k = 1) { const S = Math.round(L / .030); let X = x, Y = y, Z = z; for (let i = 0; i < S; i++) { a += rr(-.12, .12); X += Math.cos(a) * .030; Z += Math.sin(a) * .030; Y += rr(-.006, .008); const f = i / S, sw = .12; w.push(X, Y, Z, 0, 1, 0, Math.cos(a), 0, Math.sin(a), .017, .0036, 128 * k, 138 * k, 62 * k, 1, K.GRASS, sw); for (let q = 0; q < 6; q++) { const b = q * 1.047 + i * .5, l = .055 * (1.1 - f * .6), up = Math.sin(b), s = Math.cos(b); w.push(X - Math.sin(a) * s * l * .6, Y + up * l * .6, Z + Math.cos(a) * s * l * .6, Math.cos(a), .4, Math.sin(a), -Math.sin(a) * s, up, Math.cos(a) * s, l * .62, .0030, 142 * k, 160 * k, 72 * k, 1, K.GRASS, sw); if (q % 3 === i % 3) w.push(X - Math.sin(a) * s * l * .5, Y + up * l * .5 - .004, Z + Math.cos(a) * s * l * .5, Math.cos(a) * .5, .7, Math.sin(a) * .5, 1, 0, 0, .0062, .0048, 74 * k, 52 * k, 58 * k, 1, K.LEAF, sw); } } }
// 水里的泥炭藓：一根根毛茸茸的绿尾巴
export function plume(w, x, z, L, c = [116, 146, 62], a = rr(0, 6.28), b = rr(.1, .5), y0) { const y = y0 ?? height(x, z), S = Math.round(L / .028); for (let i = 0; i < S; i++) { const f = (i + .5) / S, X = x + Math.cos(a) * b * L * f * f, Y = y + L * f, Z = z + Math.sin(a) * b * L * f * f, k = .62 + .5 * f; for (let q = 0; q < 3; q++) { const e = q * 2.094 + i * 1.3, r = .024 * (1.1 - .4 * f); w.push(X + Math.cos(e) * r * .6, Y, Z + Math.sin(e) * r * .6, Math.cos(e) * .7, .7, Math.sin(e) * .7, Math.cos(e), .3, Math.sin(e), r * .85, r * .42, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, Math.min(.5, f * L)); } } }
// 漂在水里的碎屑
export function motes(w, k, n = 420) { for (let i = 0; i < n; i++) { const [x, z] = XZ(rr(8.8, 20), rr(C(k) - 6.7, C(k) + 6.7)); w.push(x, rr(-1.3, -.35), z, 0, 1, 0, 1, 0, 0, rr(.005, .009), rr(.005, .009), 226, 176, 104, 0, K.MOTE, 0); } }
// 萍蓬草、莼菜的浮叶：贴着水面。y 是水面高度
export function pad(c, R, col, k = K.BODY, cut = 1) { for (let i = 0; i < 150; i++) { const f = Math.sqrt((i + .5) / 150), a = i * 2.39996; if (cut && Math.abs(((a + 1.571) % 6.283) - 3.1416) < .16 + .1 * (1 - f)) continue; const v = Math.pow(Math.abs(Math.sin(a * 6)), 8), q = rr(.93, 1.06) * (1 - .22 * v) * (f > .93 ? .8 : 1); c.push(Math.cos(a) * f * R * (cut ? .86 : .66), .004, Math.sin(a) * f * R, Math.cos(a) * .10, 1, Math.sin(a) * .10, 1, 0, 0, R * .105, R * .105, col[0] * q, col[1] * q, col[2] * q, 0, k, 0); } }
export { XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb, THREE };
/* ---------- 一块地的样子：大地势、铺苔藓，每块地在上面加自己的 ---------- */
export const inSpot = (S, u, v, k = 1.15) => S.some(p => p.moss !== 0 && Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
// 日子的两头：开春没化完的雪，九月晒白的洼地，十一月头一场薄雪。按全场的噪声一片一片地来，不撒点
export function* seasons(w, S, R, top = height) {
  const back = R[0] < -10, dot = (x, y, z, r, c, k) => { const a = rr(0, 6.28); w.push(x, y, z, rr(-.10, .10), 1, rr(-.10, .10), Math.cos(a), 0, Math.sin(a), r, r * .82, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, 0); };
  // 离近看的地方近的，片要小、要密，不然凑近了是一堆大圆饼。当中那一块不盖
  const far = (U, V) => { let d = 9; for (const p of S) d = Math.min(d, Math.hypot((U - p.u) / p.ru, (V - p.v) / p.rv)); return d; }, FAR = 2.5;
  function* sheet(gap, f) { let n = 0; for (let v = R[2]; v < R[3]; v += gap) { if (++n % 3 === 0) yield; for (let u = R[0]; u < R[1]; u += gap) { const U = u + rnd() * gap, V = v + rnd() * gap, [x, z] = XZ(U, V); if (far(U, V) < FAR) continue; f(x, z, top(x, z, U, V), 1); } }
    const g = gap * .42; for (const p of S) for (let v = p.v - p.rv * FAR; v < p.v + p.rv * FAR; v += g) { if (++n % 6 === 0) yield; for (let u = p.u - p.ru * FAR; u < p.u + p.ru * FAR; u += g) { const U = u + rnd() * g, V = v + rnd() * g, d = far(U, V), [x, z] = XZ(U, V); if (d >= FAR || d < 1.0 + .5 * noise(x * 3, 8, z * 3) || U < R[0] || U > R[1] || V < R[2] || V > R[3]) continue; f(x, z, top(x, z, U, V), .46); } } }
  // 开春：背阴的地方剩几摊，进了五月就没了（冷坑那块最后的雪另外画，留得更久）
  yield* sheet(.105, (x, z, y, s) => { const n = fbm(x * .42 + 90, 2, z * .42) + (noise(x * 2.6, 3, z * 2.6) - .5) * .07 - (back ? .585 : .62); if (y < .10 || n < 0) return; const t = Math.min(1, n * 14); w.when(0, .067); dot(x, y + .035 + .07 * t, z, (.074 + .050 * t) * s, [128, 139, 153], rr(.88, 1.06)); });
  // 九月：水退了，洼里的苔藓晒得发白
  yield* sheet(.074, (x, z, y, s) => { const n = .17 + (noise(x * 1.6, 5, z * 1.6) - .5) * .12 - y; if (n < 0 || y < -.25) return; w.when(.57 + .05 * rnd(), .80); dot(x, y + .036, z, .046 * s, mix([150, 138, 84], [182, 170, 126], sm(0, .10, n)), rr(.86, 1.06)); });
  // 十一月：薄薄一层，先落在高的地方，红的绿的还露着
  yield* sheet(.105, (x, z, y, s) => { const n = fbm(x * .5 + 80, 6, z * .5) + (noise(x * 2.8, 3, z * 2.8) - .5) * .09 + .10 * sm(.3, .8, y) - .575; if (y < .13 || n < 0) return; const t = Math.min(1, n * 14); w.when(lerp(.945, .90, t)); dot(x, y + .034 + .03 * t, z, (.072 + .046 * t) * s, [128, 140, 155], rr(.88, 1.06)); }); w.when();
}
export function* mossy(w, S, R, gap, ok = () => 1, col0 = moss) {
  // 颜色和疏密在离边两米里换成共用的
  const G = .066, q = (gap / G) ** 2, T = (x, z, u, v) => sm(.1, 2.0, inner(R, x, z, u, v)), col = col0 === moss ? moss : (x, y, z, u, v) => { const t = T(x, z, u, v); return t >= 1 ? col0(x, y, z, u, v) : mix(moss(x, y, z, u, v), col0(x, y, z, u, v), t); };
  yield* carpet(w, R, gap, (x, z, y, u, v) => inSpot(S, u, v) ? 0 : lerp(Math.min(1, q), ok(x, z, y, u, v), T(x, z, u, v)), col);
  if (q > 1) yield* carpet(w, R, G, (x, z, y, u, v) => inSpot(S, u, v) ? 0 : (1 - T(x, z, u, v)) * (1 - 1 / q), col);
  yield* scatter(R, 2600, 74, (x, z, y, u, v) => { if (y < .06 || inner(R, x, z, u, v) > 1.1 || inSpot(S, u, v)) return 0; if (rnd() < .55) sedge(w, x, z, rr(.7, .95), 7); else vine(w, x, z, rr(.4, .8), CRAN); return 1; });
  yield* seasons(w, S, R);
  for (const p of S) if (p.moss !== 0) yield* carpet(w, [p.u - p.ru * 1.2, p.u + p.ru * 1.2, p.v - p.rv * 1.2, p.v + p.rv * 1.2], p.gap || .029, (x, z, y, u, v) => inSpot([p], u, v) ? ok(x, z, y, u, v) : 0, col, .019); }
// 外面那排靠岸的一条：苔藓铺到水边，疏密跟苔毯一样，不另起一块
export function* bank(w, k, S = []) { const c = C(k); yield* carpet(w, [7, 10.6, c - 7, c + 7], .066, (x, z, y) => y > .02 ? 1 : 0, (x, y, z, u, v) => moss(x, y + .05, z, u, v)); yield* scatter([7, 9.6, c - 6.9, c + 6.9], 1500, 46, (x, z, y) => { if (y < .10) return 0; sedge(w, x, z, rr(.7, 1), 7); return 1; }); yield* seasons(w, S, [7, 9.6, c - 7, c + 7]); }
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], spots = o.spots.map(p => ({ ru: .55, rv: .8, h: 1.3, el: .72, ...p, v: c + p.v, stand: p.keep ? [p.stand[0], c + p.stand[1]] : [p.u + Math.min(1.1, p.stand[0] - p.u), c + p.v + (p.stand[1] < p.v ? -1 : 1) * ((p.h || 1.3) * .75 + .32)] })), R = all(k)[r], flat = [[...start, .7, 1.8, o.sy ?? [.60, .38, -1.35][r]], ...(o.flat || []).map(([u, v, ...q]) => [u, c + v, ...q])];
  const raw = (x, z, u, v) => { let h = r === 2 && !o.mat ? level(land(x, z, u, v), u, v, flat.slice(1)) : level(land(x, z, u, v), u, v, flat); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; };
  return { id, name, k, c, start, spots, lights: o.lights || [], raw, tint: (x, y, z, ny, lv, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; const b = o.tint(a, x, y, z, ny, u, v, v - c); return r < 2 ? mix(a, b, sm(.1, 2.0, inner(R, x, z, u, v))) : b; }, grain: o.grain || grain, dry: 1, fill: o.fill, dye: o.dye, lift: o.lift ?? [1.25, .55, .5][r], soft: r < 2 ? [92, 70, 48] : null, smoky: 1, bake: o.bake, sound: o.sound, R, build: (g, h, w) => o.build(g, h, w, c, R, spots) };
}
// 离这块地的边有多远，歪歪扭扭的。每块地自己的颜色、自己的草，到了边上都淡下去，换成全场共用的
export const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.4;
const whole = R => R[1] - R[0] > 13 && R[3] - R[2] > 13;
// 随手种一片：在 R 里试 n 次，最多 max 个，离观察点远一点
export const plant = (R, S, n, max, ok, f, gap = 1.1) => scatter(R, n, max, (x, z, y, u, v) => { if (whole(R) && inner(R, x, z, u, v) < 1.1 * rnd()) return 0; if (inSpot(S, u, v, gap) || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
export const clearOf = (S, st, u, v, d = 1.0) => !S.some(p => Math.hypot(u - p.u, v - p.v) < d + Math.max(p.ru, p.rv) * .6 || Math.hypot(u - p.stand[0], v - p.stand[1]) < d * .6 || (u > p.u && u < p.u + 1.6 && Math.abs(v - p.v) < p.rv + .25)) && Math.hypot(u - st[0], v - st[1]) > d;
