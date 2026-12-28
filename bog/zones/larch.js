// 落叶松带：春天嫩绿，十月金黄。根都浮在表面。
import { zone, mossy, plant, clearOf, shrub, SHRUB, larch, spruce, log, sedge, cotton, XZ, height, mix, lerp, rnd, rr, noise, sm, K, C, DEAD, frond } from '../base.js';
const c = C(1);
const spots = [
  { id: 'gold', name: '树冠', u: -16.2, v: .4, ru: .8, rv: 1.2, rim: 2.5, h: 2.4, el: .46, stand: [-13.6, .6], up: 1, moss: 0 },
  { id: 'twig', name: '一根低枝', u: -12.6, v: -3.6, ru: .4, rv: .6, rim: .98, h: .95, el: .52, stand: [-11.5, -3.1], up: 1, moss: 0 },
  { id: 'lfoot', name: '落叶松脚边', u: -11.6, v: 2.9, ru: .55, rv: .85, rim: .66, h: 1.3, el: .74, stand: [-10.4, 3.4], fine: 2 },
  { id: 'pair', name: '两棵小苗', u: -9.1, v: -.9, ru: .55, rv: .9, rim: .42, h: 1.25, el: .62, stand: [-8.0, -.3], fine: 2 }
];
export const TREES = [[-16.2, .4, 5.0], [-12.9, -3.8, 3.4], [-12.0, 2.7, 4.2], [-18.4, -4.0, 5.2], [-17.9, 4.6, 4.8], [-14.6, 5.6, 3.8], [-14.9, -5.9, 3.6], [-19.4, 1.6, 4.4], [-9.2, 5.8, 2.4]];
export default zone('larch', '落叶松带', 0, 1, { spots, start: [-9.6, 1.4], sy: .56, flat: [[-11.6, 2.9, .6, 1.3, .62]], raw: (h, x, z, u, v, b) => { const d = Math.hypot(u + 9.1, b + 1.35), e = Math.hypot(u + 9.1, b + .35); return lerp(lerp(h, .10, sm(.75, .3, d)), .56, sm(.55, .25, e)); },
  *build(g, h, w, c, R, S) {
    const st = [-9.6, c + 1.4]; yield* mossy(w, S, R, .069); for (const [u, b, H] of TREES) { larch(h, w, u, c + b, H); yield; } for (const [u, b, H] of [[-19.8, -1.6, 4.4], [-16.6, -2.4, 2.4], [-13.4, .2, .8], [-17.2, 2.4, 1.6]]) { spruce(h, w, u, c + b, H); yield; }
    yield* plant(R, S, 3000, 46, (x, z, y, u, v) => clearOf(S, st, u, v, .8) && noise(x * .7, 4, z * .7) > .42, (x, z) => shrub(w, x, z, rnd() < .5 ? SHRUB.leather : SHRUB.ledum, rr(.75, 1.1))); yield* plant(R, S, 900, 6, (x, z, y, u, v) => clearOf(S, st, u, v, 1.1) && u < -11, (x, z) => shrub(w, x, z, SHRUB.blue, rr(.7, .95)));
    yield* plant(R, S, 1800, 60, (x, z, y, u, v) => clearOf(S, st, u, v, .4), (x, z) => sedge(w, x, z, .85)); yield* plant(R, S, 1200, 12, (x, z, y, u, v) => clearOf(S, st, u, v, .7), (x, z) => cotton(w, x, z, .8, 4)); log(h, w, [-8.6, c + 3.6, .05], [-9.4, c + 6.2, .04], .09, DEAD, .8);
    // 秋天落了一地的针
    yield* plant(R, [], 14000, 5200, (x, z, y, u, v) => TREES.some(t => Math.hypot(u - t[0], v - c - t[1]) < t[2] * .32), (x, z, y) => { const a = rr(0, 6.28), k = rr(.85, 1.1); w.when(.80 + .10 * rnd()); w.push(x, y + .050, z, rr(-.2, .2), 1, rr(-.2, .2), Math.cos(a), 0, Math.sin(a), .020, .0055, 178 * k, 128 * k, 50 * k, 1, K.LEAF, 0); w.when(); });
  } });
