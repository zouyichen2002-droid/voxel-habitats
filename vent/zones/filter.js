// 滤食者的圈：缓坡上一圈白边。热水几乎到不了这里，龙介虫、茗荷、海葵、蒲公英，都举着网等饭漂过来。
import { base, basalt, stain, rough, mid, lobes, sm, noise, fbm, mix, stones, shards, dust, snow, scatter, serpulid, goose, polyp, XZ, height, K, rnd, rr, spotter, marker, brittle, lerp, crinoid } from '../base.js';
export const [U, C] = mid(2, 2);
// 圈：中间密，前后都稀
export const band = (u, v) => sm(3.0, .9, Math.abs(u - U + .4 - .7 * Math.sin((v - C) * .5) + (noise(u * .7, 3, v * .7) - .5) * 1.8));
const FLAT = [[1.05, -3.0, 1.05], [1.5, .1, .8], [.5, 2.9, .85], [3.0, -1.0, .75]], calm = (u, v) => FLAT.reduce((k, [a, b, r]) => k * sm(r * .55, r * 1.1, Math.hypot(u - U - a, v - C - b)), 1);
const raw = (x, z, u, v) => base(x, z, u, v) + (lobes(u, v, 1.25, .46, 131) + .14) * lerp(.35, 1, calm(u, v)) + .55 * sm(U + 1, U - 4, u) * sm(U - 7.6, U - 4.2, u);
const S = spotter(raw, U, C), free = (u, v) => FLAT.every(([a, b, r]) => Math.hypot(u - U - a, v - C - b) > r * .62);
export default {
  id: 'filter', name: '滤食者的圈', start: [U + 4.0, C + .6], raw, grain: rough, fine: .034,
  tint: (x, y, z, ny, l, u, v) => stain(basalt(x, y, z, ny, .72), x, y, z, .18 * sm(U - 2, U - 6, u)),
  spots: [
    S('gcomb', '一簇茗荷', .9, -3.0, { h: 1.1, el: .56, st: [2.8, -4.8] }),
    S('gtube', '石头上的白管子', 1.5, .1, { h: 1.1, el: .66, st: [3.4, -1.6] }),
    S('gball', '拴着的蒲公英', .5, 2.9, { h: 1.4, el: .52, st: [2.4, 4.7], dy: .15 }),
    S('gstone', '坡上的帽贝', 3.0, -.95, { h: .95, el: .68, st: [4.2, 1.0] })
  ],
  lights: [{ p: [0, 0, 0], c: [3.2, 2.9, 2.5], r: 6.0, on: (n, t, E) => E.mood === 'head' ? .8 : E.mood === 'red' ? .12 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + 1.6, C - .2); this.lights[0].p = [x, height(x, z) + 3.1, z]; }
    const R = [U - 5, U + 4.6, C - 6.5, C + 6.5];
    // 白管子：第二十二个月以后才有。一片一片的，越往后越厚
    yield* scatter(R, 30000, 1500, (x, z, y, u, v) => { const k = band(u, v) * sm(.40, .56, noise(u * .85 + 7, 3, v * .85)); if (rnd() > k || !free(u, v)) return 0; h.when(rr(.155, .62)); serpulid(h, x, z, rr(.8, 1.35)); return 1; }); h.when();
    // 茗荷：一簇一簇
    yield* scatter(R, 9000, 150, (x, z, y, u, v) => { if (rnd() > band(u, v) || !free(u, v) || noise(u * .85 + 7, 3, v * .85) > .52) return 0; const t = rr(.12, .5), s = rr(.9, 1.3); h.when(t); for (let i = 0, n = 4 + rnd() * 9 | 0; i < n; i++) goose(h, x + rr(-.09, .09), z + rr(-.09, .09), rr(.06, .15), s); return 1; }); h.when();
    yield* scatter(R, 6000, 130, (x, z, y, u, v) => { if (rnd() > band(u, v) + .1 || !free(u, v)) return 0; const t = Math.round(rr(.1, .5) * 15) / 15, r = rr(.03, .075), c = rnd() < .5; h.when(t); w.when(t); polyp(h, w, x, z, r, c ? [196, 150, 146] : [170, 110, 92], c ? [236, 214, 210] : [222, 170, 140]); return 1; }); h.when(); w.when();
    // 头一年：石头是光的，只有零星几个早来的
    yield* scatter(R, 1800, 40, (x, z, y, u, v) => { if (!free(u, v)) return 0; h.when(0, .3); for (let i = 0; i < 3; i++) goose(h, x + rr(-.05, .05), z + rr(-.05, .05), rr(.03, .05), .8); return 1; }); h.when();
    for (const [a, b, H, s] of [[.62, -2.95, .07, 1.1], [.66, -2.90, .05, .9], [.60, -2.88, .06, 1], [1.12, -3.38, .05, .9], [1.15, -3.33, .06, 1], [.35, -3.45, .06, 1.1]]) { const [x, z] = XZ(U + a, C + b); goose(h, x, z, H, s); }
    yield* scatter([U + 1, U + 6.4, C - 6.4, C + 6.4], 1200, 46, (x, z, y, u, v) => { if (!free(u, v)) return 0; const q = rnd(); if (q < .75) brittle(h, x, z, rr(.10, .2)); else { h.when(.3); w.when(.3); crinoid(h, w, x, z, .02, rr(.14, .22), [222, 180, 110]); h.when(); w.when(); } return 1; });
    yield* stones(g, [U - 6, U + 6.6, C - 6.6, C + 6.6], 6000, 460, (x, z, y, u, v) => calm(u, v) > .6 && noise(u * .8, 6, v * .8) > .44, .03, .20, .7);
    yield* shards(h, [U + 1, U + 6.6, C - 6.6, C + 6.6], 1400, 200, (x, z, y, u, v) => noise(u * .8, 6, v * .8) < .5);
    snow(w, this, 480); yield* dust(h, this, 5200, (x, z, y, u, v) => free(u, v), .05); marker(h, U + 4.2, C + 3.0, 15);
  }
};
