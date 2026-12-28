// 桥前深水：桥影子里的一片深水。几块掉下来的大花岗石，几排老木桩，桩子和石头上挂着一团一团果冻一样的苔藓虫。
import { motes, plant, bank, XZ, height, mix, lerp, rnd, rr, noise, fbm, sm, K, C, log, SOLID, YAW } from '../base.js';
import { bottom, cobbles, tape, litter, rock, front, stump } from '../life/props2.js';
const c = C(6), B = K.BODY; export const SHADE = v => 12.1 + .35 * Math.sin((v - c) * .5); // 桥的影子盖到哪个 u
// 木桩：[u, 偏右几米, 顶在多高, 半径]
export const PILES = [[8.6, -5.4, .22, .15], [8.7, -4.0, -.30, .16], [8.6, -2.6, .10, .15], [8.7, 1.2, .26, .16], [8.6, 2.6, -.12, .15], [8.7, 4.0, .16, .16], [8.6, 5.4, -.45, .15], [10.7, 5.55, -.22, .15], [11.3, -.55, -.42, .17], [15.55, 3.25, -.86, .17], [12.9, 5.6, -.55, .15]];
const STONES = [[10.0, -4.9, 1.7, .95, 1.0, .25, .10], [11.6, -3.7, 1.5, .62, .9, -.35, .16], [10.2, -3.3, 1.2, .8, .85, .9, -.1], [12.0, -5.4, 1.1, .5, .8, 1.3, .2], [9.6, .1, 1.3, .7, .8, .15, .1], [14.0, .9, 1.0, .5, .75, -.5, .12], [17.6, -4.6, 1.15, .5, .8, .6, .14], [18.4, 1.6, .9, .42, .65, -.2, -.1]];
export default bottom('deep', '桥前深水', 6, {
  start: [14.9, -1.6],
  spots: [
    { id: 'deblk', name: '大石头底下的缝', u: 12.55, v: -3.55, ru: .5, rv: .85, h: 1.45, el: .52 },
    { id: 'debry', name: '挂着果冻的木桩', u: 11.55, v: -.45, ru: .5, rv: .8, h: 1.45, el: .44 },
    { id: 'desha', name: '桥影的边上', u: 12.1, v: 3.4, ru: .55, rv: .9, h: 1.6, el: .60 },
    { id: 'depil', name: '两截木桩', u: 15.9, v: 3.5, ru: .5, rv: .8, h: 1.4, el: .56 }
  ],
  raw: (h, x, z, u, v, b) => lerp(h, h - .30, sm(8, 11, u) * sm(19.5, 15, u) * sm(6.4, 4, Math.abs(b))) + (noise(x * 1.2, 4, z * 1.2) - .5) * .14,
  tint: (a, x, y, z, ny, u, v, b) => { const n = noise(x * 5, 2, z * 5), d = sm(SHADE(v) + .08, SHADE(v) - .08, u + (noise(x * 3, 6, z * 3) - .5) * .3), q = mix(mix(a, [122, 112, 88], .5), n > .56 ? [146, 134, 104] : [92, 84, 64], .4); return mix(q, [38, 42, 40], d * .84); },
  *build(g, h, w, c, R, S) {
    yield* bank(w, 6, S); const Q = [7.4, 20.6, c - 6.9, c + 6.9];
    // 掉下来的劈面花岗石：方方正正，面上坑坑洼洼
    for (const [u, b, W, H, Dp, a, t] of STONES) { const [x, z] = XZ(u, c + b), y = height(x, z), sp = .048, dk = u < 12.1 ? .62 : 1; h.in(x, y - .10, z, YAW + a, t, t * .5); const face = (X, Y, Z, nx, ny, nz, tx, ty, tz) => { const e = noise(X * 5 + u, Y * 5, Z * 5), f = noise(X * 14, Y * 14 + u, Z * 14), al = ny > .5 && noise(X * 2 + u, 3, Z * 2) > .44 ? 1 : 0, k = rr(.92, 1.08) * (f > .62 ? 1.14 : f < .36 ? .80 : 1) * dk, q = al ? [104, 112, 66] : e > .5 ? [176, 164, 146] : [156, 138, 124], r = (e - .5) * .09; h.push(X + nx * r, Y + ny * r, Z + nz * r, nx, ny, nz, tx, ty, tz, sp * .62, sp * .62, q[0] * k, q[1] * k, q[2] * k, 0, B, 0); }; for (let X = -W / 2; X <= W / 2; X += sp) { for (let Z = -Dp / 2; Z <= Dp / 2; Z += sp) face(X, H, Z, 0, 1, 0, 1, 0, 0); for (let Y = 0; Y < H; Y += sp) { face(X, Y, Dp / 2, 0, 0, 1, 1, 0, 0); face(X, Y, -Dp / 2, 0, 0, -1, 1, 0, 0); } } for (let Z = -Dp / 2; Z <= Dp / 2; Z += sp) for (let Y = 0; Y < H; Y += sp) { face(W / 2, Y, Z, 1, 0, 0, 0, 0, 1); face(-W / 2, Y, Z, -1, 0, 0, 0, 0, 1); } h.out(); SOLID.push({ x, z, r: Math.min(W, Dp) * .55 }); if (W > 1.3) for (const q of [-1, 1]) { const [X, Z2] = XZ(u - Math.sin(a) * q * W * .3, c + b + Math.cos(a) * q * W * .3); SOLID.push({ x: X, z: Z2, r: Dp * .45 }); } yield; }
    // 老木桩：水面上那截烂了，水底下的还硬
    for (const [u, b, top, r] of PILES) { const [x, z] = XZ(u, c + b), y = height(x, z) - .1; stump(h, x, y, z, top - y, (a, f) => r * (1 - .12 * f) * (1 + .07 * Math.sin(a * 9)) * (top > -.05 && f > .9 ? .72 : 1), (Y, g, a) => { const v = Math.sin(a * 14 + Y * 2) > .4, k = u < 12 ? .72 : 1; return (Y > -.10 ? (v ? [92, 74, 56] : [138, 116, 88]) : g > .60 ? [104, 100, 60] : v ? [98, 72, 50] : [140, 106, 72]).map(q => q * k); }, .038); SOLID.push({ x, z, r: r + .06 }); yield; }
    // 横着的一根旧梁
    log(h, w, [8.75, c - 5.6, .75], [8.75, c - 2.2, .85], .10, { c: [104, 82, 58], d: [70, 56, 42], grain: .2, f: 4 }, 0, 0); log(h, w, [17.0, c + 5.6, .06], [15.6, c + 5.0, .10], .12, { c: [110, 88, 62], d: [74, 60, 44], grain: .2, f: 4 });
    // 桩子、石头上的苔藓虫：一团团半透明的冻，面上一朵朵小花
    const blob = (x, y, z, r, a) => { const N = Math.round(r * r * 9000); for (let i = 0; i < N; i++) { const e = 1 - 2 * (i + .5) / N, s = Math.sqrt(1 - e * e), A = i * 2.4, X = Math.cos(A) * s, Z = Math.sin(A) * s, w0 = .62 + .75 * noise(X * 1.7 + x, e * 2.2, Z * 1.7), k = rr(.88, 1.1), q = i % 5 === 0 ? [146, 118, 82] : noise(X * 5, e * 5 + x, Z * 5) > .52 ? [98, 92, 60] : [76, 76, 52]; h.push(x + X * r * w0, y + e * r * 1.45 * w0, z + Z * r * w0, X, e, Z, 1, 0, 0, .030, .028, q[0] * k, q[1] * k, q[2] * k, 0, B, 0); } };
    h.when(.30, .80); for (const [u, b, y, r, side] of [[8.7, 1.2, -.55, .20, .16], [8.6, 2.6, -.45, .17, .15], [8.7, -4.0, -.62, .22, .16], [8.6, 5.4, -.75, .18, .15], [10.7, 5.55, -.60, .19, .15], [12.9, 5.6, -.95, .20, .15], [11.0, -3.1, -.80, .17, 0], [9.9, .75, -.75, .18, 0], [14.5, .75, -1.05, .15, 0]]) { const [x, z] = XZ(u + side + r * .25, c + b); blob(x, y, z, r); } h.when(); yield;
    // 桥上滑下来的碎石
    yield* cobbles(h, Q, 5200, .02, .085, (x, z, u, v) => front(S, u, v, 0) ? .12 : (u < SHADE(v) ? .20 : .34), [98, 106, 66], .15); yield* cobbles(h, [8, 16, c - 6.5, c + 6.5], 150, .10, .24, (x, z, u, v) => front(S, u, v, .2) || S.some(p => Math.hypot(u - p.u, v - p.v) < 1.1) ? 0 : u < SHADE(v) ? .25 : .6, [98, 106, 66], .3); yield;
    yield* plant([13.5, 20.6, c - 6.9, c + 6.9], S, 2600, 190, (x, z, y, u, v) => !front(S, u, v) && noise(x * .6, 9, z * .6) > .45, (x, z) => tape(w, x, z, 9, rr(.3, .9), rnd() < .8 ? [92, 136, 68] : [136, 136, 70]));
    yield* plant(Q, S, 4600, 1300, () => 1, (x, z, y) => litter(h, x, y, z, [[132, 98, 58], [92, 74, 48], [156, 116, 60]][rnd() * 3 | 0], 1.1), .8); motes(w, 6, 620);
  }
});
