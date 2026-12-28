// 野花坡：半人高的野花，一片紫、一片白、一片黄，中间一条割出来的小道。每一季换一种颜色。
import { XZ, height, zone, park, plant, tree, C, D, rr, rnd, noise, fbm, sm, mix, K, SOLID, YAW, onPath, limb, bench, m, lerp, SHRUB, shrub, forb, FORB, WOOD } from '../base.js';
import { P3, lf, daisy, stalk, STICK } from '../life/props0.js';
const spots = [
  { id: 'meada', name: '一枝黄花', u: -12.3, v: -4.6, ru: .5, rv: .8, rim: 1.72, h: 1.15, el: .46, stand: [-11.2, -3.6] },
  { id: 'meadb', name: '粉紫的佩兰', u: -12.4, v: -1.5, ru: .5, rv: .8, rim: 1.80, h: 1.2, el: .48, stand: [-11.3, -.6] },
  { id: 'meadc', name: '草茎和乳草', u: -12.2, v: 1.6, ru: .5, rv: .8, rim: 1.60, h: 1.15, el: .46, stand: [-11.1, 2.6] },
  { id: 'meadd', name: '乳草的果子', u: -12.4, v: 4.6, ru: .5, rv: .9, rim: 1.70, h: 1.25, el: .44, stand: [-11.3, 5.5] }
];
// 割出来的小道
const mown = (u, b) => Math.abs(b - (1.2 * Math.sin((u + 10) * .42) - .05)) < .42 && u < -11 && u > -20.5 && Math.abs(b) < 9;
const susan = (w, x, z, H) => { const y = height(x, z), g = D(5, 1) + rnd() * .04, t = D(10, 12) + rnd() * .04; for (let i = 0; i < 4; i++) { const a = rr(0, 6.28), h = H * rr(.7, 1.05), X = x + Math.cos(a) * .10, Z = z + Math.sin(a) * .10; w.when(g, t); stalk(w, [[x, y, z], [X, y + h, Z]], .009, [104, 134, 72]); for (let j = 1; j < 5; j++) lf(w, lerp(x, X, j / 6), y + h * j / 6, lerp(z, Z, j / 6), .06, .022, a + j * 2.4, .4, [92, 132, 66]); w.when(D(6, 22) + rnd() * .05, D(9, 20) + rnd() * .04); daisy(w, X, y + h, Z, .070, 10, [240, 184, 44], [78, 48, 36], rr(0, 6), .25); } w.when(); };
const cone = (w, x, z, H) => { const y = height(x, z), g = D(5, 1) + rnd() * .04, t = D(10, 12) + rnd() * .04; for (let i = 0; i < 3; i++) { const a = rr(0, 6.28), h = H * rr(.75, 1.05), X = x + Math.cos(a) * .10, Z = z + Math.sin(a) * .10; w.when(g, t); stalk(w, [[x, y, z], [X, y + h, Z]], .010, [110, 132, 76]); for (let j = 1; j < 5; j++) lf(w, lerp(x, X, j / 6), y + h * j / 6, lerp(z, Z, j / 6), .07, .026, a + j * 2.4, .4, [86, 126, 64]); w.when(D(6, 18) + rnd() * .05, D(9, 5) + rnd() * .04); daisy(w, X, y + h, Z, .078, 11, [216, 112, 168], [186, 92, 44], rr(0, 6), .1); w.push(X, y + h + .03, Z, 0, 1, 0, 1, 0, 0, .030, .030, 206, 104, 44, 1, K.LEAF, .3); } w.when(); };
export default zone('meadow', '野花坡', 0, 1, {
  spots, start: [-10.7, .4],
  tint: (a, x, y, z, ny, u, v, b) => { if (onPath(u, v, 1.05)) return a; const n = fbm(x * .8, 2, z * .8); return mown(u, b) ? mix(a, [146, 168, 88], .6) : mix(a, mix([112, 126, 68], [96, 98, 58], n), sm(-10.6, -11.6, u) * .8); },
  *build(g, h, w, c, R, S) {
    yield* park(w, S, R, { gap: .095, L: .10, leaves: 5, ok: (x, z, y, u, v) => u > -11.0 ? .8 : mown(u, v - c) ? .55 : 1.9 });
    const free = (u, v) => u < -10.9 && !mown(u, v - c) && Math.hypot(u + 10.7, v - c - .4) > 1.1, low = u => Math.min(1.15, .62 + (-10.9 - u) * .20);
    // 六种花，一片一片地长
    const drift = [['joe', .1, 1.15], ['bone', 2.3, .95], ['golden', 4.1, 1.0], ['milk', 6.6, .85], ['aster', 8.2, .8], ['susan', 10.4, .72], ['cone', 12.9, .85]];
    yield* plant(R, S, 6400, 720, (x, z, y, u, v) => free(u, v) && !S.some(p => u > p.u - .1 && Math.abs(v - p.v) < .72), (x, z, y, u, v) => { let best = 0, q = -1; drift.forEach(([, s], i) => { const n = noise(x * .42 + s * 7, s, z * .42) + rnd() * .16 + (i > 4 ? .07 : i < 2 ? .03 : 0); if (n > q) { q = n; best = i; } }); const [k, , H] = drift[best], hh = H * rr(.8, 1.15) * low(u); k === 'susan' ? susan(w, x, z, hh) : k === 'cone' ? cone(w, x, z, hh) : forb(w, x, z, hh, FORB[k]); }, .9);
    // 高草，夏末抽穗，冬天站着
    for (let i = 0; i < 620; i++) { if (i % 200 === 0) yield; const u = rr(-20.6, -11.2), v = c + rr(-6.7, 6.7); if (!free(u, v) || S.some(p => Math.hypot(u - p.u, v - p.v) < 1.05 || (u > p.u && Math.abs(v - p.v) < 1.0))) continue; const [x, z] = XZ(u, v), y = height(x, z), H = rr(.5, .95) * low(u), a = rr(0, 6.28), b = rr(.05, .2), P = [0, .35, .7, 1].map(f => [x + Math.cos(a) * b * f * f, y + H * f, z + Math.sin(a) * b * f * f]); for (const [A, B, q, s] of [[D(4, 25), D(9, 20), [138, 164, 84], [186, 172, 120]], [D(9, 20), 0, [206, 158, 90], [226, 192, 132]]]) { w.when(A + rnd() * .03, B ? B + rnd() * .04 : 0); stalk(w, P, .008, q); w.push(...P[3], 0, .3, 1, Math.cos(a) * .4, 1, Math.sin(a) * .4, .05, .013, ...s, 1, K.LEAF, .4); } } w.when(); yield;
    // 蓝鸲的巢箱、劈开的木栏杆、长椅
    { const [x, y, z] = P3(-15.4, c + 3.3); limb(h, [[x, y - .1, z], [x, y + .8, z], [x, y + 1.55, z]], .036, .036, STICK, .034); h.in(x, y + 1.70, z, YAW).box(.22, .34, .20, { c: [196, 156, 106], d: [160, 124, 82], grain: .16, f: 5 }, .030).in(0, .20, .02).box(.28, .04, .28, m([112, 92, 74]), .030).out().in(0, .05, .105).ball(.032, .032, .012, m([36, 28, 24]), .014).out().out(); SOLID.push({ x, z, r: .15 }); }
    for (let i = 0; i < 6; i++) { const b = -6.6 + i * 2.64, [x, y, z] = P3(-20.2, c + b); limb(h, [[x, y - .1, z], [x, y + .5, z], [x, y + 1.05, z]], .06, .05, STICK, .036); if (i < 5) for (const e of [.45, .85]) { const [X, Y, Z] = P3(-20.2, c + b + 2.64); limb(h, [[x, y + e, z], [(x + X) / 2, (y + Y) / 2 + e - .03, (z + Z) / 2], [X, Y + e, Z]], .042, .036, STICK, .036); } } yield;
    bench(h, -7.75, c + 2.6, 3.1416); tree(h, w, -19.0, c + 5.2, 4.2, { crown: 1.5, leaf: [122, 154, 70], fall: [236, 176, 62], fall2: [222, 128, 48], bark: { c: [206, 200, 188], d: [150, 144, 136], grain: .2, f: 6 } }); yield; for (const [u, b, k] of [[-19.4, -5.7, 'elder'], [-19.0, -2.6, 'dogwood']]) { const [x, z] = XZ(u, c + b); shrub(w, x, z, SHRUB[k], .85); yield; }
  }
});
