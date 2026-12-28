// 庞贝虫的墙：把一段烟囱外壁放大五倍铺成一面坡。灰白的管子一层叠一层，头凉尾热。
import { base, sulfide, stain, basalt, rough, mid, lobes, sm, noise, fbm, mix, stones, snow, shimmer, smoke, fuzz, solid, XZ, height, normal, put, tube, K, rr, rnd, spotter, lerp, scatter, stick, marker, dust } from '../base.js';
export const [U, C] = mid(1, 1);
export const face = (u, v) => sm(U + 1.6, U - 4.2, u + (noise(v * .5, 3, 1) - .5) * 1.6) * sm(6.6, 4.4, Math.abs(v - C));
const raw = (x, z, u, v) => base(x, z, u, v) + 2.5 * face(u, v) * sm(U - 6.9, U - 5.6, u) + .34 * (fbm(x * .9, 5, z * .9) - .5) * sm(.02, .3, face(u, v)) + lobes(u, v, 1.4, .13, 7) * (1 - face(u, v));
const S = spotter(raw, U, C);
// 管丛密不密：大片连着，中间露出黑石头
export const crowd = (u, v) => { const f = face(u, v); return sm(.06, .16, f) * sm(.98, .85, f) * sm(.36, .52, noise(u * .8 + 3, 4, v * .8) * .75 + noise(u * 2.3, 4, v * 2.3) * .25); };
const clearOf = (u, v, L) => L.every(([a, b, r]) => Math.hypot(u - U - a, v - C - b) > r);
const FREE = [[-.4, -2.6, .62], [-1.0, 1.4, .60], [1.7, .2, .5]];
export default {
  id: 'pompeii', name: '庞贝虫的墙', start: [U + 4.2, C - .4], lift: 1.1, raw, grain: rough, fine: .036,
  tint(x, y, z, ny, l, u, v) { const f = sm(.02, .2, face(u, v)); return stain(mix(basalt(x, y, z, ny, .4), sulfide(x, y, z, ny, .12), f), x, y, z, f * .12); },
  spots: [
    S('pmouth', '一根管口', -.4, -2.6, { h: 1.5, el: .62, st: [1.8, -4.4] }),
    S('pback', '露着背的一条', -1.0, 1.4, { h: 1.4, el: .62, st: [1.4, 3.5] }),
    S('pfoot', '墙脚', 1.7, .2, { h: 1.4, el: .70, st: [3.6, -1.8] })
  ],
  lights: [{ p: [0, 0, 0], c: [3.3, 2.7, 2.0], r: 5.4, on: (n, t, E) => E.mood === 'head' ? .8 : E.mood === 'red' ? .12 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + 1.2, C - .4); this.lights[0].p = [x, 3.1, z]; }
    const R = [U - 5.6, U + 2.0, C - 6.6, C + 6.6]; let n = 0;
    yield* scatter(R, 30000, 1500, (x, z, y, u, v) => {
      const d = crowd(u, v); if (rnd() > d || !clearOf(u, v, FREE)) return 0; const N = normal(x, z, .12), r = rr(.030, .050), L = rr(.13, .30), k = rr(.82, 1.08), C0 = [198 * k, 188 * k, 164 * k], D0 = [120 * k, 106 * k, 86 * k];
      stick(h, x, z, -.03, rr(0, 6.28), c => { c.in(0, 0, 0, 0, rr(-.35, .35), rr(-.35, .35)); const [p, q] = tube(c, 0, 0, 0, L, r, rr(0, 6), rr(0, .5), { sp: .024, ring: .16, c: C0, d: D0, dirt: .7 }); for (let i = 0; i < 5; i++) { const a = i * 1.257; c.push(p[0] + Math.cos(a) * r * .4, p[1] - .004, p[2] + Math.sin(a) * r * .4, q[0], q[1], q[2], 1, 0, 0, r * .62, r * .62, 34, 26, 24, 0, K.HARD, 0); } if (rnd() < .6) for (let i = 0; i < 8; i++) { const a = i * .785, m = i % 2 ? .5 : .95; c.push(p[0] + Math.cos(a) * r * m, p[1] + .022 + .010 * (i % 2), p[2] + Math.sin(a) * r * m, Math.cos(a) * .4, .8, Math.sin(a) * .4, Math.cos(a), .7, Math.sin(a), r * .62, r * .26, 206 * k, 62, 48, 0, K.HARD, 0); } c.out(); }); return 1;
    });
    // 管子缝里冒出来的黑烟和温水
    for (const [a, b, k] of [[-3.4, -1.4, 1], [-2.6, 3.2, 1], [-3.8, 1.2, 0], [-1.4, -4.6, 0], [-2.0, -.4, 1], [-.6, 4.0, 0]]) { const [x, z] = XZ(U + a, C + b), y = height(x, z); if (k) smoke(h, x, y, z, 18, 2.0, .11, { bits: 4 }); shimmer(h, x + .2, y, z, 6, 1.0, .11); }
    yield* stones(g, [U + .5, U + 6.6, C - 6.6, C + 6.6], 2600, 330, (x, z, y, u, v) => noise(u * .8, 6, v * .8) > .42 && clearOf(u, v, [[1.7, .2, .55]]), .03, .16, .4, (x, y, z, b) => sulfide(x, y, z, .7 + .3 * b, .55));
    yield* fuzz(w, [U - 5, U + 2.6, C - 6, C + 6], 12000, 900, (x, z, y, u, v) => face(u, v) > .02 && crowd(u, v) < .6 && noise(x * 2.4 + 8, 3, z * 2.4) > .55);
    // 旧管子：没人住了，一截截金黄色的
    for (let i = 0; i < 46; i++) { const u = U + rr(.9, 2.6), v = C + rr(-5, 5), [x, z] = XZ(u, v); if (!clearOf(u, v, FREE) || !clearOf(u, v, [[1.75, .1, .95]])) continue; h.in(x, height(x, z) + .03, z, rr(0, 6), 1.5, 0); tube(h, 0, 0, 0, rr(.12, .26), .034, 0, .05, { sp: .022, c: [214, 170, 80], d: [140, 104, 56] }); h.out(); if (i % 8 === 0) yield; }
    put(h, U + 3.3, C + 3.4, .0, .3); h.box(.05, .55, .05, { c: [150, 152, 156], k: K.HARD, f: 6 }, .02); h.in(0, .50, .01).box(.42, .20, .02, { c: [236, 230, 214], d: [214, 206, 188], k: K.HARD, f: 6 }, .018).out(); h.out(); snow(w, this, 300); yield* dust(h, this, 2200, (x, z, y, u, v) => face(u, v) < .02, .05, .8);
  }
};
