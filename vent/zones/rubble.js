// 倒下的烟囱：断成几截的硫化物管子躺了一坡，断面一圈黄铜、一圈黑、一圈白。石缝里有章鱼，头上飘着小虾。
import { base, basalt, stain, sulfide, rough, mid, lobes, sm, noise, fbm, mix, stones, shards, dust, snow, shimmer, log, chimney, scatter, XZ, height, K, rnd, rr, spotter, marker, brittle, serpulid, solid, fuzz, carpet, smoke } from '../base.js';
export const [U, C] = mid(2, 0);
const FLAT = [[-.6, -1.9, .85], [1.6, .4, .8], [1.9, 3.3, .8], [-1.0, 3.6, .7]], calm = (u, v) => FLAT.reduce((k, [a, b, r]) => k * sm(r * .55, r * 1.1, Math.hypot(u - U - a, v - C - b)), 1);
const pile = (u, v) => sm(5.6, .6, Math.hypot(u - U + 3.0, (v - C) * .72) + (noise(u * .7, 3, v * .7) - .5) * 1.6);
const raw = (x, z, u, v) => { const k = pile(u, v); return base(x, z, u, v) + lobes(u, v, 1.4, .16, 111) * calm(u, v) + 1.5 * k + k * calm(u, v) * (.7 * (fbm(x * 1.5, 4, z * 1.5) - .5) + .10 * sm(.5, .62, noise(x * 3.4, 2, z * 3.4))); };
const S = spotter(raw, U, C);
export default {
  id: 'rubble', name: '倒下的烟囱', start: [U + 4.2, C + .4], lift: .4, raw, grain: rough, fine: .034,
  tint(x, y, z, ny, l, u, v) { const k = pile(u, v), n = noise(x * 1.1 + 4, y, z * 1.1); return mix(basalt(x, y, z, ny, .6), mix(sulfide(x, y, z, ny, .35), n > .5 ? [122, 78, 54] : [84, 64, 54], .5), sm(.04, .35, k + (n - .5) * .3)); },
  spots: [
    S('rcore', '一截断烟囱的断面', -.6, -1.9, { h: 1.6, el: .50, st: [1.4, -3.6], dy: .15 }),
    S('rscrape', '两块可以刮的石头', 1.6, .4, { h: 1.25, el: .68, st: [3.4, -1.3] }),
    S('rlimp', '石头上的帽贝', 1.9, 3.3, { h: 1.15, el: .68, st: [3.7, 5.0] }),
    S('rgap', '石缝和一团小虾', -1.0, 3.6, { h: 1.9, el: .54, st: [1.0, 5.4], dy: .2 })
  ],
  lights: [{ p: [0, 0, 0], c: [3.3, 2.9, 2.4], r: 6.0, on: (n, t, E) => E.mood === 'head' ? .9 : E.mood === 'red' ? .14 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + .6, C + .4); this.lights[0].p = [x, height(x, z) + 3.2, z]; }
    // 还剩半截没倒的根
    for (const [a, b, H, r0, r1, sd] of [[-3.6, .8, 1.5, .62, .42, 5], [-4.2, -2.6, 1.0, .52, .38, 19], [-3.8, 4.0, .8, .46, .34, 33]]) { chimney(g, U + a, C + b, H, r0, r1, sd, { sp: .034, rust: .5, hollow: .5 }); yield; }
    // 断成几截躺着的
    for (const [a, b, L, r, y, t] of [[-1.5, -.2, 1.9, .30, 1.0, .12], [-2.6, -3.4, 1.5, .27, .3, .18], [.5, -4.0, 1.2, .23, 2.2, .1], [.2, 1.9, 1.3, .25, .5, .12], [2.4, -2.0, .8, .18, 1.7, .05], [-2.2, 2.2, 1.2, .24, 2.6, .2], [3.0, 1.8, .7, .16, .2, .05], [1.0, 5.2, 1.0, .21, 1.2, .1], [-.4, 5.6, .8, .2, 2.4, .12], [3.6, -4.2, .6, .15, 2.7, .05], [.9, -1.4, .55, .14, 1.4, .05]]) { if (calm(U + a, C + b) < .3) continue; log(g, U + a, C + b, L, r, y, t, .5); if (r > .2) solid(U + a, C + b, r); yield; }
    yield* stones(g, [U - 6, U + 5, C - 6.4, C + 6.4], 9000, 900, (x, z, y, u, v) => pile(u, v) > .06 && calm(u, v) > .6 && noise(u * 1.3, 2, v * 1.3) > .36, .035, .24, .3, (x, y, z, b) => sulfide(x, y, z, .7 + .3 * b, .42));
    yield* stones(g, [U - 2, U + 6.6, C - 6.6, C + 6.6], 2600, 200, (x, z, y, u, v) => pile(u, v) < .06 && calm(u, v) > .6 && noise(u * .8, 6, v * .8) > .44, .03, .17, .6);
    // 白的硬石膏碎屑和黄铜亮片
    yield* scatter([U - 5, U + 4, C - 6, C + 6], 9000, 1300, (x, z, y, u, v) => { if (pile(u, v) < .08 || noise(x * 1.8, 5, z * 1.8) < .5) return 0; const s = rnd(), c = s < .5 ? [198, 192, 176] : s < .75 ? [190, 146, 60] : [44, 40, 42], k = rr(.8, 1.1); for (let q = 0; q < 2; q++) h.push(x + rr(-.03, .03), y + .012, z + rr(-.03, .03), rr(-.6, .6), 1, rr(-.6, .6), rr(-1, 1), 0, rr(-1, 1), rr(.014, .034), rr(.010, .022), c[0] * k, c[1] * k, c[2] * k, 0, K.HARD, 0); return 1; });
    // 头几年还有一处冒着一点
    h.when(0, .30); { const [x, z] = XZ(U - 2.9, C - 1.0); smoke(h, x, height(x, z) + .3, z, 10, 1.4, .08); for (let i = 0; i < 9; i++) { carpet(h, U + rr(-3.6, -1.6), C + rr(-2, 1.4), rr(.14, .34)); yield; } } h.when();
    yield* scatter([U - 2, U + 6.4, C - 6.4, C + 6.4], 1800, 80, (x, z, y, u, v) => { if (pile(u, v) > .4 || calm(u, v) < .6) return 0; h.when(rr(.08, .8)); rnd() < .45 ? brittle(h, x, z, rr(.10, .2)) : serpulid(h, x, z, 1.2); return 1; }); h.when();
    snow(w, this, 320); yield* dust(h, this, 4600, (x, z, y, u, v) => pile(u, v) < .3, .1); marker(h, U + 4.6, C - 1.6, 14);
  }
};
