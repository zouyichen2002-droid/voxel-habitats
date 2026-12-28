// 断了气的管虫丛：熔岩没盖到，热水却停了。管子先立着，后来一根根倒下、生锈、碎成一层褐绒。
import { base, basalt, stain, rough, mid, lobes, sm, noise, fbm, mix, stones, shards, dust, snow, fuzz, blotch, tube, bivalve, XZ, height, normal, put, K, rnd, rr, M, spotter, scatter, stick, brittle, clamp, solid, marker } from '../base.js';
export const [U, C] = mid(1, 6);
export const dens = (u, v) => sm(1.05, .3, Math.hypot((u - U + 1.5) / 2.8, (v - C + .3) / 4.8) + (noise(u * .8, 3, v * .8) - .5) * .6);
const FREE = [[1.5, -2.5, .6], [1.9, 1.0, .55], [2.8, 3.6, .6], [.3, -.6, .5]], clear = (u, v) => FREE.every(([a, b, r]) => Math.hypot(u - U - a, v - C - b) > r);
const raw = (x, z, u, v) => base(x, z, u, v) + lobes(u, v, 1.6, .26, 31) + .55 * sm(4.4, 1, Math.hypot(u - U + 1.6, (v - C) * .7)) + .06 * noise(x * 3, 2, z * 3) * dens(u, v);
const S = spotter(raw, U, C), GREY = { c: [182, 170, 146], d: [120, 98, 72] }, RUST = { c: [168, 112, 66], d: [104, 66, 42], dirt: .9, wob: .22 };
export default {
  id: 'dead', name: '断了气的管虫丛', start: [U + 4.0, C - .2], lift: .5, raw, grain: rough, fine: .036,
  tint(x, y, z, ny, l, u, v) { const e = dens(u, v); return stain(basalt(x, y, z, ny, .5), x, y, z, e * .75); },
  spots: [
    S('dtube', '还立着的空管子', .3, -.6, { h: 1.3, el: .56, st: [2.2, -2.4] }),
    S('drust', '生锈的管子', 1.5, -2.5, { h: 1.1, el: .66, st: [3.0, -4.2] }),
    S('dfluff', '一层褐绒', 1.9, 1.0, { h: 1.05, el: .68, st: [3.6, 2.6] }),
    S('dshell', '敞口的空壳', 2.8, 3.6, { h: 1.05, el: .68, st: [4.4, 5.2] })
  ],
  lights: [{ p: [0, 0, 0], c: [2.9, 2.5, 2.0], r: 5.0, on: (n, t, E) => E.mood === 'head' ? .75 : E.mood === 'red' ? .11 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + .8, C - .4); this.lights[0].p = [x, 3.1, z]; }
    const R = [U - 5, U + 2.4, C - 6.2, C + 6.2];
    // 立着的空管子：一年比一年少
    yield* scatter(R, 16000, 330, (x, z, y, u, v) => { const d = dens(u, v); if (d < .06 || rnd() > d + .1 || !clear(u, v)) return 0; const H = lerp2(.3, 1.45, d) * rr(.5, 1.1), t = rnd() < .16 ? rr(.4, .7) : rr(.05, .36), r = rr(.018, .027); h.when(0, t); const [p] = tube(h, x, y - .02, z, H, r, rr(0, 6.28), rr(.05, .45), { sp: .030, ...GREY }); for (let i = 0; i < 4; i++) h.push(p[0] + rr(-.4, .4) * r, p[1] - .004, p[2] + rr(-.4, .4) * r, 0, 1, 0, 1, 0, 0, r * .7, r * .7, 30, 26, 24, 0, K.HARD, 0); return 1; }); h.when();
    // 倒下的：先是灰的，后来挂锈，再碎
    yield* scatter(R, 16000, 420, (x, z, y, u, v) => { const d = dens(u, v); if (d < .04 || rnd() > d + .25 || !clear(u, v)) return 0; const a = rr(.04, .38), L = rr(.25, .95) * (.5 + .6 * d), n = normal(x, z); h.when(a, clamp(a + rr(.25, .55), 0, .97)); h.in(x, y + .022 + (rnd() < .3 ? .04 : 0), z, rr(0, 6.28), 1.57 + rr(-.10, .06) * (1.2 - n.y), 0); tube(h, 0, 0, 0, L, rr(.018, .026), 0, .06, { sp: .030, ...(rnd() < .7 ? RUST : GREY) }); h.out(); return 1; }); h.when();
    // 最后：一层褐绒，几截短管子
    for (let i = 0; i < 120; i++) { const u = U + rr(-4.6, 2.2), v = C + rr(-5.4, 5.4); if (dens(u, v) < .1) continue; h.when(rr(.16, .5)); blotch(h, u, v, rr(.2, .55), (x, y, z, e) => { const n = noise(x * 6, 3, z * 6); return n < .28 && e > .5 ? null : mix([138, 108, 74], n > .55 ? [172, 142, 100] : [104, 82, 62], .7); }, { n: 1700, s: .046, lift: .010 }); if (i % 5 === 0) yield; } h.when();
    for (const [a, b, n] of [[.18, 0, 460], [.34, 0, 620]]) { w.when(a, b); yield* fuzz(w, R, 12000, n, (x, z, y, u, v) => dens(u, v) > .08 && noise(x * 2 + 8, 3, z * 2) > .40, .022, .048, [104, 80, 56], [172, 144, 104]); } w.when();
    // 空壳：敞着口，内面发白
    yield* scatter([U - 4, U + 4.4, C - 5.6, C + 5.8], 9000, 230, (x, z, y, u, v) => { if (noise(u * .8 + 4, 3, v * .8) < .5 || !clear(u, v)) return 0; const L = rr(.09, .17), n = Math.round(L * 700); stick(h, x, z, L * .07, rr(0, 6.28), c => { for (const s of [-1, 1]) { c.in(s * L * .24, 0, 0, 0, 0, s * .3); for (let i = 0; i < n; i++) { const a = i * 2.39996, f = Math.sqrt(i / n), X = Math.cos(a) * f * L * .24, Z = Math.sin(a) * f * L * .5, k = f > .85 ? .6 : 1; c.push(X, L * .16 * f * f, Z, -Math.cos(a) * f * .7, 1, -Math.sin(a) * f * .5, 0, 0, 1, .017, .014, 184 * k, 176 * k, 168 * k, 0, K.HARD, 0); } c.out(); } }); return 1; });
    yield* stones(g, [U - 6.6, U + 6.6, C - 6.6, C + 6.6], 5200, 560, (x, z, y, u, v) => dens(u, v) < .5 && clear(u, v) && noise(u * .8, 6, v * .8) > .40, .03, .20, .5);
    yield* shards(h, [U - 6.6, U + 6.6, C - 6.6, C + 6.6], 900, 200, (x, z, y, u, v) => dens(u, v) < .1 && noise(u * .8, 6, v * .8) < .5);
    yield* scatter([U - 5, U + 6.4, C - 6.4, C + 6.4], 900, 26, (x, z, y, u, v) => { h.when(rr(.3, .9)); brittle(h, x, z, rr(.10, .20)); return 1; }); h.when();
    for (const [a, b, r] of [[-2, -2, 1.3], [-2, .8, 1.2]]) solid(U + a, C + b, r * .6); snow(w, this, 300); yield* dust(h, this, 5200, (x, z, y, u, v) => dens(u, v) < .3, .12, .9); marker(h, U + 3.8, C - .9, 19);
  }
};
const lerp2 = (a, b, t) => a + (b - a) * t;
