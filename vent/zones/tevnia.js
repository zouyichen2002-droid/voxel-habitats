// 细管虫：碎石坡，几道石缝里挤着手指粗的白管子。头一两年是它的，后来让给巨型管虫，旧管子倒在脚下。
import { base, basalt, stain, matted, rough, mid, lobes, sm, noise, fbm, mix, grove, stones, shards, dust, snow, shimmer, fuzz, carpet, mussels, XZ, height, put, tube, K, rnd, rr, M, tevnia, scatter, stick, spotter, marker, plume } from '../base.js';
export const [U, C] = mid(1, 3);
// 石缝：两道横的，一道斜的
export const crack = (u, v) => { const a = u - U, b = v - C; return Math.min(Math.abs(a + 1.5 + .55 * Math.sin(b * .8 + 1)) + 2 * sm(4.6, 6, Math.abs(b)), Math.abs(a - 1.1 - .4 * Math.sin(b * .9)) + 2 * sm(3.0, 4.2, Math.abs(b + .6)), Math.abs(b - 2.5 - .55 * a) * .87 + 2 * sm(1.7, 2.8, Math.abs(a - .4))); };
const raw = (x, z, u, v) => { const d = crack(u, v) + (noise(x * 4, 2, z * 4) - .5) * .10; return base(x, z, u, v) + lobes(u, v, 1.0, .22, 11) + .10 * sm(1.0, .25, d) - .34 * sm(.15, .02, d) + .5 * sm(U, U - 5, u) * sm(6.6, 4.8, Math.abs(v - C)); };
const S = spotter(raw, U, C), FREE = [[1.25, -1.35, .52], [1.35, 1.05, .45], [2.7, 2.6, .7], [2.9, -3.4, .6]], clear = (u, v) => FREE.every(([a, b, r]) => Math.hypot(u - U - a, v - C - b) > r);
export const crowd = (u, v) => clear(u, v) ? sm(.55, .08, crack(u, v)) * sm(.30, .5, noise(u * .9 + 5, 7, v * .9)) : 0;
export default {
  id: 'tevnia', name: '细管虫', start: [U + 4.1, C - .3], raw, grain: rough, fine: .034,
  tint(x, y, z, ny, l, u, v) { const e = sm(1.3, .1, crack(u, v) + (noise(x * 1.2, 2, z * 1.2) - .5) * .9); return matted(stain(basalt(x, y, z, ny, .2), x, y, z, e * .55), x, y, z, e * .4); },
  spots: [
    S('tclump', '最密的一丛', 1.25, -1.35, { h: 1.25, el: .58, st: [2.6, -3.0] }),
    S('tfoot', '管子脚下', 1.35, 1.05, { h: 1.0, el: .66, st: [2.9, -.4] }),
    S('tstone', '两块试验石', 2.7, 2.6, { h: 1.1, el: .66, st: [4.0, 4.0] }),
    S('tboard', '空地上的蟹', 2.9, -3.4, { h: 1.5, el: .62, st: [4.4, -5.2] })
  ],
  lights: [{ p: [0, 0, 0], c: [2.9, 2.5, 2.1], r: 4.8, on: (n, t, E) => E.mood === 'head' ? .7 : E.mood === 'red' ? .11 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + .9, C - .2); this.lights[0].p = [x, 2.8, z]; }
    const R = [U - 4, U + 3.4, C - 5.8, C + 5.8];
    // 头两年：一缝一缝的细管虫
    yield* tevnia(h, w, R, 950, crowd, { t: .07, dt: .09, end: .28, H: .34 });
    // 第三年起：巨型管虫顺着同一道缝长起来
    yield* grove(h, w, R, 190, (u, v) => crowd(u, v) * sm(U + 1.0, U - .4, u), { H1: 1.25, t: .22, dt: .22, end: .80 });
    yield* grove(h, w, R, 60, (u, v) => crowd(u, v) * sm(U + .2, U + 1, u), { H1: .7, t: .3, dt: .2 });
    // 倒在脚下的旧管子
    yield* scatter(R, 9000, 460, (x, z, y, u, v) => { if (crack(u, v) > .75 || !clear(u, v) || rnd() > .6) return 0; h.when(.28 + rr(0, .14), rr(.7, .98)); h.in(x, y + .012, z, rr(0, 6.28), rr(1.35, 1.6), 0); tube(h, 0, 0, 0, rr(.07, .22), .0095, 0, .05, { sp: .015, ring: .3, c: [176, 152, 112], d: [120, 92, 62] }); h.out(); return 1; }); h.when();
    yield* mussels(h, R, 9000, 460, (u, v) => clear(u, v) ? sm(.95, .3, crack(u, v)) * sm(.46, .60, noise(u * .8 + 20, 9, v * .8)) : 0, { t: .45, dt: .45 });
    for (let i = 0; i < 46; i++) { const u = U + rr(-3.4, 2.6), v = C + rr(-5, 5); if (crack(u, v) > .7) continue; h.when(i % 3 ? 0 : .02, i % 3 ? rr(.3, .6) : 0); carpet(h, u, v, rr(.16, .42), { ok: (x, z, y, u, v) => crack(u, v) > .10 }); yield; } h.when();
    yield* fuzz(w, R, 9000, 420, (x, z, y, u, v) => crack(u, v) > .1 && crack(u, v) < .7 && noise(x * 2.6 + 8, 3, z * 2.6) > .5);
    yield* stones(g, [U - 6.6, U + 6.6, C - 6.6, C + 6.6], 5200, 620, (x, z, y, u, v) => crack(u, v) > .22 && clear(u, v) && noise(u * .7, 6, v * .7) > .38, .03, .20, .2);
    yield* shards(h, [U - 6.6, U + 6.6, C - 6.6, C + 6.6], 1700, 460, (x, z, y, u, v) => crack(u, v) > .3 && noise(u * .8, 6, v * .8) < .55);
    for (const [a, b] of [[-1.7, -3.2], [-1.2, -.6], [-1.9, 2.0], [1.3, -2.4], [1.4, .4], [.6, 2.9]]) { const [x, z] = XZ(U + a, C + b); shimmer(h, x, height(x, z), z, 7, 1.0, .10); }
    snow(w, this, 320); yield* dust(h, this, 4200, (x, z, y, u, v) => crack(u, v) > .7, .3); marker(h, U + 4.4, C + 1.4, 3);
  }
};
