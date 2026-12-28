// 丘和洼：这块地的主角就是苔藓。贴水的亮绿，往上黄绿、赭黄、酒红、大红，丘顶是褐色。
import { zone, mossy, plant, clearOf, shrub, SHRUB, sedge, cotton, vine, CRAN, spruce, XZ, height, mix, lerp, rnd, rr, noise, fbm, sm, K, C, SP } from '../base.js';
const c = C(2); export const HUM = [[-1.9, -2.5, 1.5, 1.05], [-4.6, 1.2, 1.9, 1.15], [2.6, 4.0, 1.4, .82], [-4.8, -4.8, 1.6, 1.0], [3.6, -4.2, 1.5, .85], [-2.4, 5.2, 1.3, .92], [5.0, .6, 1.2, .66]], HOL = [[.4, -2.2, 1.35, .02], [2.0, .8, 1.5, -.02], [-1.7, 2.9, 1.3, .03], [-3.0, -.9, .8, .10], [4.6, 2.6, 1.1, .0], [1.6, -5.4, 1.2, .02], [-6.0, 3.6, 1.0, .06]];
const spots = [
  { id: 'hump', name: '一座丘和一个洼', u: -.6, v: -2.4, ru: 1.0, rv: 1.4, rim: .50, h: 2.2, el: .72, stand: [1.7, -3.2], fine: 2, gap: .034 },
  { id: 'cup', name: '一杯清水', u: .9, v: 3.4, ru: .5, rv: .8, rim: .50, h: 1.15, el: .62, stand: [2.1, 4.0], fine: 2 },
  { id: 'hollow', name: '洼里', u: 2.1, v: .7, ru: .8, rv: 1.1, rim: .10, h: 1.7, el: .76, stand: [3.4, 1.2], fine: 2, gap: .034 },
  { id: 'cap', name: '丘顶的小圆球', u: -4.5, v: 1.3, ru: .5, rv: .8, rim: 1.16, h: 1.0, el: .52, stand: [-2.7, 1.2], fine: 3 }
];
export default zone('hummock', '丘和洼', 1, 2, { spots, start: [3.2, -1.2], sy: .36, flat: [[.9, 3.4, .5, 1.1, .46], [-2.7, 1.2, .2, .7, .55]],
  raw: (h, x, z, u, v, b) => { h = lerp(h, .36, .45); const q = (fbm(x * 1.1, 2, z * 1.1) - .5) * .5; for (const [a, e, r, y] of HOL) h = lerp(h, y + q * .08, sm(1.05, .55, Math.hypot(u - a, b - e) / r + q * .8)); for (const [a, e, r, y] of HUM) h = Math.max(h, lerp(h, y + (noise(x * 2.6, 4, z * 2.6) - .5) * .12, sm(1.0, .38, Math.hypot(u - a, b - e) / r + q * .5))); return h; },
  *build(g, h, w, c, R, S) {
    const st = [3.2, c - 1.2]; yield* mossy(w, S, R, .064); yield* plant(R, S, 1600, 46, (x, z, y, u, v) => clearOf(S, st, u, v, .6) && y > .5, (x, z) => shrub(w, x, z, [SHRUB.leather, SHRUB.rosemary, SHRUB.kalmia][rnd() * 3 | 0], rr(.55, .85))); yield* plant(R, S, 1500, 60, (x, z, y, u, v) => y > .3 && y < .8, (x, z) => vine(w, x, z, rr(.4, .9), CRAN)); yield* plant(R, S, 2200, 115, (x, z, y, u, v) => y < .5 && clearOf(S, st, u, v, .4), (x, z) => sedge(w, x, z, rr(.7, 1), 8)); yield* plant(R, S, 700, 14, (x, z, y, u, v) => y > .4 && clearOf(S, st, u, v, .7), (x, z) => cotton(w, x, z, .9, 6)); spruce(h, w, -5.4, c - 4.2, 1.1); spruce(h, w, -5.9, c + .9, 1.5);
  } });
