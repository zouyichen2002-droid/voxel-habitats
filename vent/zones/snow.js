// 雪片口：喷发后头几个月，白絮从石缝里往上喷，倒着下雪。往后雪停了，只剩缝边一圈毯子。
import { base, basalt, stain, rough, mid, plates, cell, W, sm, noise, fbm, mix, stones, shards, snow, shimmer, fuzz, flakes, carpet, blotch, solid, XZ, height, K, rr, rnd, spotter, marker, dust, grove, mussels, M, tevnia } from '../base.js';
export const [U, C] = mid(1, 2);
// 三道石缝：离最近的一道有多远
export const crack = (u, v) => Math.min(Math.abs(v - C + 2.2 - .7 * Math.sin((u - U) * .7)) + (u < U - 5 || u > U + 3 ? 9 : 0), Math.abs(u - U + 1.6 - .6 * Math.sin((v - C) * .8)) + (v < C - 2.4 || v > C + 5 ? 9 : 0), Math.abs(v - C - 2.6 - .4 * Math.sin((u - U) * .9)) + (u < U - 2 || u > U + 3.4 ? 9 : 0));
const raw = (x, z, u, v) => { const d = crack(u, v) + (noise(x * 4, 2, z * 4) - .5) * .12; return base(x, z, u, v) + plates(u, v, 1.1, .30, 9) * sm(.05, .8, d) + .14 * sm(.7, .16, d) - .55 * sm(.17, .03, d); };
const S = spotter(raw, U, C);
export default {
  id: 'snow', name: '雪片口', start: [U + 4.0, C + .3], raw, grain: rough, fine: .034,
  tint(x, y, z, ny, l, u, v) { const d = crack(u, v); return mix(stain(basalt(x, y, z, ny, .05), x, y, z, sm(.9, .2, d) * .55), [18, 18, 20], sm(.12, .02, d) * .9); },
  spots: [
    S('sbig', '最大的雪片口', -1.6, -2.4, { h: 1.9, el: .56, st: [.6, -4.6] }),
    S('smat', '白毯子', .7, -2.35, { h: 1.3, el: .74, st: [2.7, -3.9] }),
    S('swarm', '冒温水的缝', .9, 2.7, { h: 1.4, el: .66, st: [3.2, 4.2] })
  ],
  lights: [{ p: [0, 0, 0], c: [2.8, 2.7, 2.5], r: 4.4, on: (n, t, E) => E.mood === 'head' ? .6 : E.mood === 'red' ? .10 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + .2, C - .8); this.lights[0].p = [x, 2.6, z]; }
    const near = [[-1.6, -2.55], [.2, -2.0], [-3.4, -2.4], [-1.5, .6], [-1.2, 2.6], [.8, 2.75], [2.2, 2.9], [1.8, -2.1]];
    // 头一年：雪往上喷，地上铺满白毯
    for (const [i, [a, b]] of near.entries()) { const [x, z] = XZ(U + a, C + b); h.when(0, [.13, .20, .13, .15, .20, .13, .13, .20][i]); flakes(h, x, height(x, z), z, i ? 190 : 460, i ? 2.4 : 3.6, i ? .16 : .26); yield; }
    h.when(0, .20); for (let i = 0; i < 46; i++) { const u = U + rr(-5, 4.6), v = C + rr(-5.6, 5.8); if (crack(u, v) < 2.4) carpet(h, u, v, rr(.3, .85), { ok: (x, z, y, u, v) => crack(u, v) > .13 }); yield; }
    h.when(0, .13); for (let i = 0; i < 70; i++) { blotch(h, U + rr(-6, 6), C + rr(-6, 6), rr(.10, .32), () => [198, 200, 190], { n: 420, s: .034 }); if (i % 6 === 0) yield; }
    // 往后：缝边一圈，黄白相间
    h.when(); for (let i = 0; i < 60; i++) { const u = U + rr(-5, 3.4), v = C + rr(-5, 5); if (crack(u, v) < .55) carpet(h, u, v, rr(.14, .34), { ok: (x, z, y, u, v) => crack(u, v) > .11 }); if (i % 8 === 0) yield; }
    w.when(0, .20); yield* fuzz(w, [U - 5, U + 4, C - 5.6, C + 5.6], 9000, 620, (x, z, y, u, v) => crack(u, v) > .13 && crack(u, v) < 1.5 && noise(x * 2.2 + 8, 3, z * 2.2) > .48); w.when(); yield* fuzz(w, [U - 5, U + 4, C - 5.6, C + 5.6], 9000, 520, (x, z, y, u, v) => crack(u, v) > .12 && crack(u, v) < .42);
    const clear = (u, v) => Math.hypot(u - U + 1.6, v - C + 2.4) > .9 && Math.hypot(u - U - .7, v - C + 2.35) > .7 && Math.hypot(u - U - .9, v - C - 2.7) > .7;
    yield* tevnia(h, w, [U - 4.5, U + 3, C - 4, C + 4.5], 300, (u, v) => clear(u, v) ? sm(.5, .12, crack(u, v)) * sm(.45, .6, noise(u * .9, 7, v * .9)) : 0, { end: .36 });
    yield* grove(h, w, [U - 4.5, U + 2, C - 4, C + 4.5], 130, (u, v) => clear(u, v) ? sm(.45, .12, crack(u, v)) * sm(.52, .66, noise(u * .8, 9, v * .8)) : 0, { H1: 1.0, t: .3 });
    yield* mussels(h, [U - 4.5, U + 3.5, C - 5, C + 5], 9000, 230, (u, v) => clear(u, v) ? sm(.7, .2, crack(u, v)) * sm(.5, .62, noise(u * .8 + 20, 9, v * .8)) : 0, { t: .5, dt: .4 });
    yield* stones(g, [U - 6.6, U + 6.6, C - 6.6, C + 6.6], 2600, 230, (x, z, y, u, v) => crack(u, v) > .3 && noise(u * .8, 6, v * .8) > .42, .03, .17, .05);
    yield* shards(h, [U - 6.6, U + 6.6, C - 6.6, C + 6.6], 1600, 620, (x, z, y, u, v) => crack(u, v) > .2);
    for (const [i, [a, b]] of near.entries()) { const [x, z] = XZ(U + a, C + b); h.when(i % 2 ? 0 : .05); shimmer(h, x, height(x, z) + .3, z, 6, 1.0, .11); } h.when(); snow(w, this, 300); yield* dust(h, this, 4000, (x, z, y, u, v) => crack(u, v) > .5, .3); marker(h, U + 2.9, C - .9);
  }
};
