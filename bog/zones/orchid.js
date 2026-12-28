// 矮云杉与兰：最靠雨水的一角。树老了也只到膝盖，兰花还没有手指高。
import { zone, mossy, plant, clearOf, shrub, SHRUB, spruce, larch, sedge, cotton, vine, CRAN, XZ, height, mix, lerp, rnd, rr, noise, sm, K, C, m, limb } from '../base.js';
const c = C(6);
const spots = [
  { id: 'tway', name: '对叶兰', u: -10.6, v: -2.78, ru: .4, rv: .6, rim: .92, h: .66, el: .50, stand: [-9.5, -2.3], fine: 3 },
  { id: 'ring', name: '矮云杉的圈', u: -12.4, v: 1.6, ru: .8, rv: 1.2, rim: .85, h: 1.8, el: .62, stand: [-10.7, 2.0], fine: 2, gap: .036 },
  { id: 'sunny', name: '向阳的树干', u: -11.2, v: 4.8, ru: .4, rv: .6, rim: 1.0, h: 1.2, el: .52, stand: [-10.0, 4.7], up: 1, moss: 0 },
  { id: 'gauge', name: '水尺和残雪', u: -14.2, v: -3.6, ru: .7, rv: 1.0, rim: .50, h: 1.8, el: .66, stand: [-12.4, -4.0], moss: 0 }
];
export const HOLE = [-14.2, -4.2];
export default zone('orchid', '矮云杉与兰', 0, 6, { spots, start: [-9.0, .2], sy: .58, flat: [[-10.6, -2.8, .5, 1.1, .70], [-12.4, 1.6, 1.0, 1.9, .70], [-11.4, 4.8, .5, 1.1, .64]], raw: (h, x, z, u, v, b) => lerp(h, -.14, sm(.66, .46, Math.hypot(u - HOLE[0], b - HOLE[1]))),
  *build(g, h, w, c, R, S) {
    const st = [-9, c + .2]; yield* mossy(w, S, R, .060);
    for (const [u, b, H] of [[-11.8, 4.8, 2.6], [-15.8, 5.6, 2.2], [-16.8, 1.0, 2.6], [-18.6, 3.6, 3.2], [-15.4, -5.4, 2.8], [-18.0, -2.6, 3.0], [-19.6, -5.2, 3.6], [-19.8, .4, 3.4], [-14.4, 3.2, .7], [-13.4, -1.2, .6], [-9.2, -5.6, .8], [-15.0, -1.0, 1.0], [-8.6, 5.6, .7]]) { spruce(h, w, u, c + b, H, { wide: H < 1.2 ? 1.5 : 1 }); yield; } larch(h, w, -17.4, c - 4.4, 3.0); yield;
    yield* plant(R, S, 3600, 58, (x, z, y, u, v) => clearOf(S, st, u, v, .7) && noise(x * .8, 4, z * .8) > .40, (x, z) => shrub(w, x, z, [SHRUB.leather, SHRUB.kalmia, SHRUB.ledum, SHRUB.rosemary][rnd() * 4 | 0], rr(.6, .95))); yield* plant(R, S, 1600, 80, () => 1, (x, z) => vine(w, x, z, rr(.4, .8), CRAN)); yield* plant(R, S, 1200, 24, (x, z, y, u, v) => clearOf(S, st, u, v, .6), (x, z) => cotton(w, x, z, .8, 5)); yield* plant(R, S, 1200, 60, (x, z, y, u, v) => clearOf(S, st, u, v, .4), (x, z) => sedge(w, x, z, .8));
  } });
