// 芦苇脚下：靠岸半浮着一张芦苇垫子，上头是两米来高的芦苇，底下垂着一整面根的帘子，黄白的地下茎从里头戳出来。
import { motes, plant, bank, reed, XZ, height, mix, lerp, rnd, rr, noise, fbm, sm, K, C, log, SOLID } from '../base.js';
import { bottom, tape, litter, front, cobbles } from '../life/props2.js';
const c = C(4), B = K.BODY; export const edge = b => 10.4 + .25 * Math.sin(b * .8 + .6) + .15 * Math.sin(b * 2.3); // 垫子的前沿在哪个 u
const RH = { c: [206, 178, 112], d: [168, 136, 84], grain: .16, f: 8 }, WET = { c: [96, 76, 50], d: [64, 52, 38], grain: .2, f: 5 };
// 一根地下茎：一节一节的，节上一圈须根
export const rhizome = (q, P, r, sp = .02) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = b.map((v, j) => v - a[j]), l = Math.hypot(...d), n = Math.ceil(l / sp), m = Math.max(8, Math.round(r * 6.28 / sp)), ux = [d[2] / (Math.hypot(d[0], d[2]) || 1), 0, -d[0] / (Math.hypot(d[0], d[2]) || 1)], w = [(d[1] * ux[2]) / l, (d[2] * ux[0] - d[0] * ux[2]) / l, -(d[1] * ux[0]) / l]; for (let j = 0; j < n; j++) { const f = (j + .5) / n, nd = Math.abs(((f * l + i * .07) / .16) % 1 - .5) > .43; for (let k = 0; k < m; k++) { const A = k / m * 6.283, X = Math.cos(A), Y = Math.sin(A), R = r * (nd ? 1.25 : 1), N = [0, 1, 2].map(t => ux[t] * X + w[t] * Y), g = rr(.9, 1.08), C0 = nd ? [146, 112, 70] : [214, 188, 122]; q.push(a[0] + d[0] * f + N[0] * R, a[1] + d[1] * f + N[1] * R, a[2] + d[2] * f + N[2] * R, ...N, d[0] / l, d[1] / l, d[2] / l, sp * .75, sp * .75, C0[0] * g, C0[1] * g, C0[2] * g, 0, B, 0); } } } };
export default bottom('reedfoot', '芦苇脚下', 4, {
  start: [13.0, -.2],
  spots: [
    { id: 'rfcur', name: '根的帘子', u: 10.72, v: -2.6, ru: .5, rv: .8, rim: -.52, h: 1.45, el: .40, up: 1 },
    { id: 'rfmat', name: '断了的芦苇杆', u: 10.66, v: 2.1, ru: .5, rv: .8, rim: -.06, h: 1.45, el: .58, up: 1 },
    { id: 'rfbed', name: '烂叶子堆', u: 14.9, v: -2.4, ru: .5, rv: .8, h: 1.3, el: .60 },
    { id: 'rfegg', name: '一根沉着的芦苇', u: 15.0, v: 3.2, ru: .5, rv: .8, h: 1.25, el: .56 }
  ],
  raw: (h, x, z, u, v, b) => lerp(h, -1.12, sm(11.6, 10.4, u) * .9) + (noise(x * 1.3, 4, z * 1.3) - .5) * .14,
  tint: (a, x, y, z, ny, u, v, b) => { const n = noise(x * 5, 2, z * 5), k = fbm(x * .8, 3, z * .8); return mix(mix(a, [92, 72, 46], .55), n > .56 ? [126, 100, 62] : [62, 50, 36], .35 + .4 * sm(.4, .6, k)); },
  *build(g, h, w, c, R, S) {
    const M = [6.7, 10.9, c - 6.6, c + 6.6], inM = (u, v) => u < edge(v - c), low = (u, v) => S.some(p => p.id === 'rfmat' && Math.abs(v - p.v) < 1.15 && u > 9.1);
    // 垫子：上面是烂叶子和泥，侧面全是缠在一起的根
    for (let v = M[2]; v < M[3]; v += .062) { if (Math.round(v * 16) % 6 === 0) yield; const e = edge(v - c); for (let u = 6.8; u < e; u += .062) { const [x, z] = XZ(u + rr(-.02, .02), v), n = noise(x * 3, 2, z * 3), k = rr(.82, 1.15), y = .07 * n - .02 + .06 * sm(e, e - 1.5, u), q = n > .55 ? [150, 122, 74] : n > .4 ? [112, 88, 56] : [82, 66, 46]; h.push(x, y, z, 0, 1, 0, 1, 0, 0, .046, .044, q[0] * k, q[1] * k, q[2] * k, 0, B, 0); if (u > e - 1.4) h.push(x, -.40 - .10 * n, z, 0, -1, 0, 1, 0, 0, .046, .044, 74 * k, 58 * k, 40 * k, 0, B, 0); } for (let y = -.42; y < .05; y += .05) { const [x, z] = XZ(e + .10 * noise(v * 4, y * 6, 1) - .03, v), n = noise(v * 9, y * 16, 5), k = rr(.8, 1.15), q = n > .58 ? [168, 132, 80] : n > .4 ? [116, 86, 54] : [76, 58, 42]; h.push(x, y, z, .7, .1, .7, .7, 0, -.7, .042, .040, q[0] * k, q[1] * k, q[2] * k, 0, B, 0); } }
    for (let b = -6.3; b < 6.4; b += .7) { const [x, z] = XZ(9.4, c + b); SOLID.push({ x, z, r: .5 }); }
    // 垂下来的根帘子
    for (let i = 0; i < 1500; i++) { if (i % 60 === 0) yield; const v = rr(M[2], M[3]), d = rnd() ** 1.6, u = edge(v - c) - .04 - d * 1.0 + .06 * rnd(), [x, z] = XZ(u, v), at = S.some(p => p.id === 'rfcur' && Math.abs(v - p.v) < .55) && d < .3; if (at) continue; const L = rr(.18, .62) * (.6 + .8 * noise(v * 1.4, 2, 7)), n = Math.round(L / .045), T = rr(.7, 1.15), a = rr(-.12, .12), c0 = rnd() < .3 ? [216, 184, 128] : rnd() < .5 ? [168, 122, 74] : [122, 86, 56]; for (let j = 0; j < n; j++) { const f = (j + .5) / n; w.push(x + a * f * L + .02 * Math.sin(f * 8 + i), -.36 - f * L, z - a * f * L, .5, .1, .5, a, -1, -a, .030, i % 6 ? .0085 : .016, c0[0] * T, c0[1] * T, c0[2] * T, 1, K.GRASS, .10 * f); if (i % 4 === 0 && j % 2) w.push(x + a * f * L + .03 * Math.cos(j), -.36 - f * L, z - a * f * L + .03 * Math.sin(j), .5, .1, .5, Math.cos(j), -.4, Math.sin(j), .022, .006, c0[0] * T, c0[1] * T, c0[2] * T, 1, K.GRASS, .10 * f); } }
    // 从垫子边上戳出来的地下茎
    for (let i = 0; i < 15; i++) { const b = -6.1 + i * .88 + rr(-.2, .2), v = c + b; if (S.some(p => Math.abs(v - p.v) < .85 && p.u < 12)) continue; const e = edge(b), L = rr(.35, .8), P = [[e - .5, -.22, 0], [e + L * .4, -.26, .06], [e + L, -.34 + rr(-.10, .10), rr(-.25, .25)]].map(([u, y, d]) => { const [x, z] = XZ(u, v + d); return [x, y, z]; }); rhizome(h, P, rr(.030, .042), .026); const p = P[2]; for (let j = 0; j < 16; j++) h.push(p[0] + .02 * j * .707, p[1] + .004 * j, p[2] + .02 * j * .707, .3, 1, .3, 1, 0, 1, .030 * (1 - j / 20), .030 * (1 - j / 20), 236, 216, 160, 0, B, 0); } yield;
    // 上头的芦苇：绿的和去年的枯秆
    yield* plant(M, [], 3600, 250, (x, z, y, u, v) => u < edge(v - c) - .25 && !low(u, v), (x, z) => reed(w, x, z, rr(1.7, 2.7), { y: .04, dead: rnd() < .22 }), .5); yield;
    // 剩下的半截杆子
    for (let i = 0; i < 70; i++) { const b = rr(-6.2, 6.2), u = edge(b) - rr(.05, .9), v = c + b; if (S.some(p => Math.abs(v - p.v) < .7)) continue; const [x, z] = XZ(u, v), H = rr(.15, .5), n = Math.round(H / .05); for (let j = 0; j < n; j++) h.push(x, .03 + j * .05, z, .5, .1, .5, 0, 1, 0, .032, .017, 196 - 30 * (j % 3 === 0), 170 - 26 * (j % 3 === 0), 112, 0, B, 0); }
    // 沉在底下的断秆和烂叶
    for (let i = 0; i < 90; i++) { const u = rr(10.8, 19.5), v = rr(c - 6.4, c + 6.4); if (front(S, u, v, .1) || rnd() < (u - 10) / 13) continue; const [x, z] = XZ(u, v), a = rr(0, 6.28), L = rr(.5, 1.6), n = Math.round(L / .05), k = rr(.7, 1.05); for (let j = 0; j < n; j++) { const X = x + Math.cos(a) * j * .05, Z = z + Math.sin(a) * j * .05; h.push(X, height(X, Z) + .03, Z, 0, 1, 0, Math.cos(a), 0, Math.sin(a), .032, .020, (j % 5 ? 178 : 126) * k, (j % 5 ? 150 : 102) * k, (j % 5 ? 96 : 66) * k, 0, B, 0); } } yield;
    yield* plant([10.6, 20.2, c - 6.7, c + 6.7], S, 9000, 5200, (x, z, y, u, v) => noise(x * 1.3, 3, z * 1.3) > .30 + (u - 10) * .022, (x, z, y) => litter(h, x, y, z, [[176, 146, 90], [136, 104, 62], [92, 70, 46]][rnd() * 3 | 0], 1.25), .75);
    yield* plant([12, 20.4, c - 6.8, c + 6.8], S, 2600, 170, (x, z, y, u, v) => !front(S, u, v) && noise(x * .6, 9, z * .6) > .46, (x, z) => tape(w, x, z, 9, rr(.3, .85)));
    log(h, w, [17.2, c + .6, .06], [16.4, c - 1.4, .05], .09, WET); yield* cobbles(h, [14, 20.4, c - 6.8, c + 6.8], 700, .02, .05, (x, z, u, v) => front(S, u, v) ? 0 : .4, [104, 108, 62], .3); motes(w, 4);
  }
});
