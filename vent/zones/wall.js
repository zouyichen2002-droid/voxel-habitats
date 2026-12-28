// 没盖到的一角：谷壁脚下，新熔岩停在贻贝跟前。左边亮黑，右边是蒙灰的老石头，老住户一直都在。
import { base, basalt, stain, matted, rough, mid, lobes, plates, sm, noise, fbm, mix, stones, shards, dust, snow, shimmer, fuzz, carpet, crust, grove, mussels, scatter, stick, boulder, XZ, height, K, rnd, rr, spotter, marker, brittle, solid, serpulid } from '../base.js';
export const [U, C] = mid(0, 5);
// 新熔岩的边：小于 0 是新的（左、前），大于 0 是老的
export const edge = (u, v) => (v - C - .42) - .55 * (u - U - .4) + 1.0 * Math.sin((u - U) * .9 + 1) * .5 + .5 * (noise(u * 1.3, 3, v * 1.3) - .5);
const raw = (x, z, u, v) => { const e = edge(u, v), k = sm(.22, -.10, e), cl = sm(U - 2.8, U - 5.2, u + (noise(v * .7, 4, u * .5) - .5) * 1.6); return base(x, z, u, v) + k * (.40 + lobes(u, v, 1.15, .32, 91)) * (1 - cl) + (1 - k) * lobes(u, v, 1.8, .14, 93) + cl * 1.5 + cl * (fbm(x * 1.1, 3, z * 1.1) - .5) * 1.4; };
const S = spotter(raw, U, C);
export const nest = (u, v) => sm(1.0, .3, Math.hypot((u - U - .3) / 2.3, (v - C - 2.6) / 2.6) + (noise(u * .9, 3, v * .9) - .5) * .5) * sm(.35, .7, edge(u, v));
const clear = (u, v) => [[1.0, 1.35, .55], [1.7, 3.6, .55]].every(([a, b, r]) => Math.hypot(u - U - a, v - C - b) > r);
export default {
  id: 'wall', name: '没盖到的一角', start: [U + 4.6, C + .8], lift: .5, raw, grain: rough, fine: .036,
  tint(x, y, z, ny, l, u, v) { const e = edge(u, v), k = sm(.15, -.05, e), n = nest(u, v); return mix(matted(stain(basalt(x, y, z, ny, .75), x, y, z, n * .7), x, y, z, n * .3), basalt(x, y, z, ny, .0).map(q => q * .82), k); },
  spots: [
    S('wedge', '新熔岩停住的边', .95, 1.2, { h: 1.7, el: .62, st: [2.8, -.7] }),
    S('wnest', '老贻贝丛边', 1.7, 3.6, { h: 1.25, el: .66, st: [3.4, 5.2] }),
    S('wfoot', '崖脚', -2.1, 4.0, { h: 1.9, el: .46, st: [-.2, 5.7], dy: .3 }),
    S('wmid', '谷中间', 2.6, -2.8, { h: 2.2, el: .54, st: [4.4, -4.6], far: 1 })
  ],
  lights: [{ p: [0, 0, 0], c: [3.2, 2.8, 2.3], r: 6.0, on: (n, t, E) => E.mood === 'head' ? .85 : E.mood === 'red' ? .13 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + 1.4, C + 1.4); this.lights[0].p = [x, 3.4, z]; }
    const R = [U - 2.6, U + 3.4, C - 1, C + 6.2];
    yield* mussels(h, R, 26000, 560, (u, v) => clear(u, v) ? nest(u, v) * sm(.25, .5, noise(u * 1.1 + 9, 4, v * 1.1) + nest(u, v) * .22) : 0, { t: 0, dt: 0, L0: .10, L1: .20, sp: .023 });
    yield* grove(h, w, [U - 2.4, U + 1, C + .8, C + 5], 170, (u, v) => clear(u, v) ? nest(u, v) * sm(U + .5, U - .8, u) : 0, { H1: 1.25, t: 0, dt: 0 });
    for (let i = 0; i < 24; i++) { const u = U + rr(-1.8, 2.4), v = C + rr(.6, 5); if (nest(u, v) < .15) continue; carpet(h, u, v, rr(.16, .4)); yield; }
    // 崖上塌下来的石块
    for (let i = 0; i < 32; i++) { const u = U + rr(-4.6, -1.4), v = C + rr(-6.4, 6.4), [x, z] = XZ(u, v), r = rr(.14, .50) * sm(-1.0, -3.6, u - U + 0) + .10, sd = rr(0, 90); if (Math.hypot(u - U + 2.1, v - C - 4.0) < .7) continue; boulder(g, x, height(x, z) + r * .2, z, r * rr(.8, 1.3), r * rr(.6, 1), r * rr(.8, 1.3), .038, sd, (a, b, d) => basalt(x + a * r * 3, b * r * 3, z + d * r * 3, .55 + .45 * b, .5)); if (r > .3) solid(u, v, r); yield; }
    yield* stones(g, [U - 5, U - .6, C - 6.6, C + 6.6], 4200, 260, (x, z, y, u, v) => nest(u, v) < .1, .05, .24, .55);
    yield* stones(g, [U - 1, U + 6.6, C - 6.6, C + 6.6], 3600, 300, (x, z, y, u, v) => nest(u, v) < .1 && clear(u, v) && Math.abs(edge(u, v)) > .3 && noise(u * .8, 6, v * .8) > .44, .03, .18, .3);
    // 新熔岩的前沿：一排凝住的脚趾，亮皮
    for (let i = 0; i < 26; i++) { const u = U + rr(-3, 6), v = C + rr(-6.4, 3); if (edge(u, v) > -.8 || u < U - 2.4) continue; crust(g, u, v, rr(.5, 1.1), rr(.4, .9), rr(.03, .07), { yaw: rr(0, 6), rx: rr(-.3, .3), rz: rr(-.3, .3), dy: .03, age: 0 }); yield; }
    yield* shards(h, [U - 2.5, U + 6.6, C - 6.6, C + 4], 5200, 1000, (x, z, y, u, v) => edge(u, v) < -.05);
    yield* fuzz(w, R, 9000, 380, (x, z, y, u, v) => nest(u, v) > .06 && noise(x * 2.4 + 8, 3, z * 2.4) > .54);
    yield* scatter([U - 1, U + 6.4, C + .4, C + 6.4], 900, 60, (x, z, y, u, v) => { if (edge(u, v) < .4 || nest(u, v) > .3 || !clear(u, v)) return 0; serpulid(h, x, z, 1.2); return 1; });
    for (const [a, b] of [[-.6, 2.4], [-.9, 3.6], [.6, 3.0]]) { const [x, z] = XZ(U + a, C + b); shimmer(h, x, height(x, z), z, 7, 1.0, .10); }
    snow(w, this, 340); yield* dust(h, this, 5200, (x, z, y, u, v) => nest(u, v) < .1, .15); marker(h, U + 4.2, C + 3.0, 21);
  }
};
