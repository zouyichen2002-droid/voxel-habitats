// 浮毯的边：苔毯和黑水的交界。地桂的枝条伸到水面上，苔藓跟着铺过去。
import { zone, bank, matEdge, plant, carpet, moss, clearOf, shrub, SHRUB, wort, plume, motes, sedge, XZ, height, mix, lerp, rnd, rr, noise, sm, K, C, m, limb, dewplant, vine, CRAN } from '../base.js';
const c = C(1); export const lineU = b => lerp(8.35 + .35 * Math.sin(b * .8 + 1) + .15 * Math.sin(b * 2.3), matEdge(c + b), sm(4.8, 6.9, Math.abs(b))); // 毯子到哪儿为止
const spots = [
  { id: 'edgea', name: '伸出去的枝条', u: 9.0, v: -3.4, ru: .55, rv: .9, rim: .06, h: 1.5, el: .66, stand: [7.6, -4.6], moss: 0 },
  { id: 'edgeb', name: '水边的尺子', u: 8.8, v: .5, ru: .55, rv: .9, rim: .10, h: 1.5, el: .64, stand: [7.5, -.7], moss: 0 },
  { id: 'edgec', name: '水边的草茎', u: 8.9, v: 4.1, ru: .5, rv: .8, rim: .32, h: 1.15, el: .46, stand: [7.6, 2.9], moss: 0 }
];
export default zone('edge', '浮毯的边', 2, 1, { spots, start: [14.2, .6], mat: 1, sy: -1.35,
  raw: (h, x, z, u, v, b) => { const q = lineU(b); return u < 7.2 ? h : lerp(lerp(h, .27 + (noise(x * 2, 1, z * 2) - .5) * .10, sm(7.1, 7.5, u)), Math.min(h, lerp(-.42, -1.35, sm(q, q + 3.6, u))), sm(q - .05, q + .75, u)); },
  tint: (a, x, y, z, ny, u, v) => y > -.35 && y < .12 ? mix(a, [72, 52, 34], .5) : a,
  *build(g, h, w, c, R, S) {
    yield* bank(w, 1, S); yield;
    yield* plant([7, 9.2, c - 6.9, c + 6.9], S, 1600, 44, (x, z, y, u, v) => y > .1 && !S.some(p => Math.hypot(u - p.stand[0], v - p.stand[1]) < .55), (x, z) => shrub(w, x, z, SHRUB.leather, rr(.6, .95)), 1.0); yield* plant([7, 9.2, c - 6.9, c + 6.9], S, 900, 60, (x, z, y) => y > .1, (x, z) => sedge(w, x, z, rr(.7, 1), 8)); yield* plant([7, 9, c - 6.9, c + 6.9], S, 900, 60, (x, z, y) => y > .1, (x, z, y) => dewplant(w, x, y + .02, z, .022, 5, 1));
    // 贴着水面漂的那层亮绿苔藓：水里一根根的尾巴
    yield* plant([8.2, 11.6, c - 6.9, c + 6.9], [], 20000, 1900, (x, z, y, u) => y < .02 && rnd() < sm(11.6, 8.8, u), (x, z, y) => plume(w, x, z, rr(.12, .34), [116, 148, 62])); yield;
    // 伸进水里的枝条，新的老的叠在一起
    const bk = { c: [112, 78, 56], d: [78, 56, 42], grain: .16, f: 6 }; for (let i = 0; i < 18; i++) { const b = rr(-6.4, 6.4), u = lineU(b) - .2, [x, z] = XZ(u, c + b), [X, Z] = XZ(u + rr(.5, 1.3), c + b + rr(-.4, .4)), y = height(x, z); limb(h, [[x, y + .02, z], [(x + X) / 2, y - .12, (z + Z) / 2], [X, y - rr(.25, .6), Z]], .009, .004, bk, .013); if (i % 10 === 0) yield; }
    yield* plant([10, 20, c - 6.7, c + 6.7], S, 2600, 150, (x, z, y) => y < -.6 && noise(x * .7, 2, z * .7) > .44, (x, z, y) => wort(w, x, y + rr(.15, .8), z, rr(.4, .9), rr(0, 6.28), rr(.8, 1.05))); yield* plant([10, 19, c - 6.8, c + 6.8], S, 9000, 900, (x, z, y) => y > -1.6 && noise(x * .8, 5, z * .8) > .48, (x, z) => plume(w, x, z, rr(.10, .24), [138, 132, 66])); motes(w, 1);
  } });
