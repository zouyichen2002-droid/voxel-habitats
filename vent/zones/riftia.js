// 巨型管虫：整个场景里最高最红的一片。土包上一林子白管子，最冲的热水从中间的缝里上来。
import { base, basalt, stain, matted, rough, mid, lobes, sm, noise, mix, grove, stones, shards, dust, snow, shimmer, fuzz, mussels, solid, XZ, height, put, tube, plume, K, rnd, rr, M, tevnia, clamp } from '../base.js';
export const [U, C] = mid(1, 4);
// 林子有多密：1 是正中间
export const dens = (u, v) => sm(1.04, .25, Math.hypot((u - U + 1.7) / 2.5, (v - C + .2) / 4.4) + (noise(u * .9, 3, v * .9) - .5) * .5);
const patch = (u, v) => Math.max(sm(.8, .2, Math.hypot(u - U - 2.6, (v - C + 3.9) * .8)), sm(.9, .2, Math.hypot(u - U - 2.2, (v - C - 3.6) * .8)));
const raw = (x, z, u, v) => base(x, z, u, v) + lobes(u, v, 1.5, .20, 3) + .62 * sm(4.6, 1.2, Math.hypot(u - U + 1.6, (v - C) * .72));
const S = (id, name, a, b, q) => ({ id, name, u: U + a, v: C + b, ru: .6, rv: .8, h: 1.7, el: .62, rim: raw(...XZ(U + a, C + b), U + a, C + b) + .05, ...q, stand: [U + q.st[0], C + q.st[1]] });
export default {
  id: 'riftia', name: '巨型管虫', start: [U + 3.6, C - .4], lift: .9, raw, grain: rough,
  tint(x, y, z, ny, l, u, v) { const d = Math.max(dens(u, v), patch(u, v) * .8), e = sm(.05, .5, d + (noise(x * 1.2, 2, z * 1.2) - .5) * .4); return matted(stain(basalt(x, y, z, ny, .35), x, y, z, e), x, y, z, e * .55); },
  spots: [
    S('rfront', '林子边的管虫', 1.35, -.6, { h: 2.0, el: .50, st: [2.2, -2.9] }),
    S('rcut', '剖开的一条', 3.3, 2.0, { h: 1.3, el: .80, st: [3.6, 3.7] }),
    S('rmark', '套了记号的管子', 1.5, -4.4, { h: 1.9, el: .50, st: [3.6, -2.4] }),
    S('rwall', '管子上的住户', 1.6, 3.9, { h: 1.3, el: .52, st: [3.2, 5.6] })
  ],
  lights: [{ p: [0, 0, 0], c: [3.2, 2.7, 2.1], r: 4.6, on: (n, t, E) => E.mood === 'head' ? .8 : E.mood === 'red' ? .12 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + .8, C - 2.4); this.lights[0].p = [x, height(x, z) + 2.4, z]; }
    const R = [U - 5.4, U + 1.2, C - 6.2, C + 6.2], left = (u, v) => dens(u, v) * sm(C + 1.9, C + .8, v), right = (u, v) => dens(u, v) * sm(C + .8, C + 1.9, v), clear = (u, v) => Math.hypot(u - U - 1.45, v - C + .55) > .62 && Math.hypot(u - U - 1.5, v - C + 4.4) > .5;
    yield* grove(h, w, R, 430, (u, v) => clear(u, v) ? left(u, v) : 0, { H1: 1.85 });
    yield* grove(h, w, R, 230, (u, v) => right(u, v), { H1: 1.6, end: .74 });
    // 晚年：右半边矮下去，管子躺倒，挂上铁锈
    yield* grove(h, w, R, 130, (u, v) => right(u, v) * .55, { H1: .9, t: .74, dt: .18, red: [214, 138, 124], tube: { c: [176, 128, 84], d: [110, 70, 44], wob: .2 } });
    for (const [a, b] of [[2.6, -3.9], [2.2, 3.6]]) yield* grove(h, w, [U + a - .9, U + a + .9, C + b - 1, C + b + 1], 70, (u, v) => clear(u, v) ? patch(u, v) * .8 : 0, { H1: .75, t: .3 });
    yield* tevnia(h, w, R, 260, (u, v) => dens(u, v) * .8, { end: .30 });
    yield* fuzz(w, [U - 5, U + 3.4, C - 5.8, C + 5.8], 9000, 700, (x, z, y, u, v) => { const d = Math.max(dens(u, v), patch(u, v)); return d > .02 && d < .6 && noise(x * 2.6 + 8, 3, z * 2.6) > .52; });
    yield* mussels(h, [U - 4, U + 3, C - 5, C + 6], 9000, 325, (u, v) => { const d = dens(u, v); return d > .02 && d < .55 && clear(u, v) ? sm(.45, .62, noise(u * 1.3, 8, v * 1.3) + (v > C ? .12 : 0)) : 0; }, { t: .42, dt: .5 });
    yield* stones(g, [U - 6.6, U + 6.6, C - 6.6, C + 6.6], 2600, 240, (x, z, y, u, v) => dens(u, v) < .05 && noise(u * .8, 6, v * .8) > .45, .025, .13, .35);
    yield* shards(h, [U + 1, U + 6.6, C - 6.6, C + 6.6], 700, 130, (x, z, y, u, v) => noise(u * .8, 6, v * .8) > .5);
    for (const [a, b, r] of [[-2.2, -2.2, 1.6], [-2.2, .6, 1.6], [-2.0, 2.8, 1.3], [-.6, -1.3, 1.0], [-.6, 1.4, 1.0]]) solid(U + a, C + b, r);
    for (const [a, b] of [[-1.6, -1.8], [-1.2, .4], [-1.8, 2.0], [.4, -.9], [.6, 1.2], [1.3, -4.2], [1.6, 3.6], [2.4, -3.6]]) { const [x, z] = XZ(U + a, C + b); shimmer(h, x, height(x, z), z, 6, 1.3, .13); }
    snow(w, this); yield* dust(h, this, 5200, (x, z, y, u, v) => dens(u, v) < .04, .3);
  }
};
