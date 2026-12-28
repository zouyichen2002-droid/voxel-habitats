// 杜鹃灌丛：地桂、山月桂、喇叭茶、仙女越橘、蓝莓，全是同一家的，脚底下都住着真菌。
import { zone, mossy, plant, clearOf, shrub, SHRUB, spruce, larch, sedge, vine, CRAN, cotton, XZ, height, mix, rnd, rr, noise, fbm, sm, K, C } from '../base.js';
const c = C(1);
const spots = [
  { id: 'laurel', name: '沼泽山月桂', u: -2.6, v: -3.2, ru: .45, rv: .7, rim: .82, h: .85, el: .55, stand: [-1.4, -2.8], up: 1, moss: 0 },
  { id: 'tea', name: '格陵兰喇叭茶', u: .6, v: -.9, ru: .45, rv: .7, rim: .72, h: .95, el: .58, stand: [1.7, -.5], moss: 0 },
  { id: 'roots', name: '灌木脚下', u: 2.3, v: 3.5, ru: .5, rv: .8, rim: .48, h: 1.15, el: .66, stand: [3.5, 3.9], fine: 2 },
  { id: 'bells', name: '开花的枝头', u: -3.0, v: 2.3, ru: .5, rv: .8, rim: 1.0, h: 1.1, el: .52, stand: [-1.8, 2.7], up: 1, moss: 0 }
];
const KIND = ['leather', 'kalmia', 'ledum', 'rosemary', 'leather'];
export default zone('heath', '杜鹃灌丛', 1, 1, { spots, start: [-.4, 1.0], sy: .50, raw: (h, x, z, u, v) => h + .09 * sm(5, 2, Math.abs(u)), flat: [[2.3, 3.5, .5, 1.2, .44], [-2.6, -3.2, .5, 1.1, .44], [.6, -.9, .4, 1.0, .44], [-3, 2.3, .4, 1, .46]],
  *build(g, h, w, c, R, S) {
    const st = [-.4, c + 1]; yield* mossy(w, S, R, .078);
    // 一种一片，不混着撒
    yield* plant(R, S, 16000, 188, (x, z, y, u, v) => clearOf(S, st, u, v, .62) && y > .14 && !(Math.abs(u - 1.6 - .8 * Math.sin(v)) < .45), (x, z, y, u, v) => { const n = fbm(x * .33 + 20, 1, z * .33), i = n < .40 ? 0 : n < .47 ? 1 : n < .54 ? 2 : n < .60 ? 3 : 4; shrub(w, x, z, SHRUB[rnd() < .85 ? KIND[i] : KIND[rnd() * 4 | 0]], rr(.75, 1.15)); }); yield;
    shrub(w, ...XZ(-3.15, c - 3.6), SHRUB.kalmia, 1); shrub(w, ...XZ(.1, c - 1.5), SHRUB.ledum, 1.05); shrub(w, ...XZ(-3.6, c + 3.1), SHRUB.blue, 1.0); shrub(w, ...XZ(-3.5, c + 1.6), SHRUB.leather, 1.2);
    yield* plant(R, S, 900, 5, (x, z, y, u, v) => clearOf(S, st, u, v, 1.3) && u < -2, (x, z) => shrub(w, x, z, SHRUB.blue, rr(.8, 1.05))); yield* plant(R, S, 900, 40, () => 1, (x, z) => vine(w, x, z, rr(.4, .8), CRAN)); yield* plant(R, S, 900, 26, (x, z, y, u, v) => clearOf(S, st, u, v, .4), (x, z) => cotton(w, x, z, .85, 5));
    larch(h, w, -5.4, c - 5.4, 2.4); spruce(h, w, -5.6, c + 5.3, 1.8); larch(h, w, 3.6, c - 5.6, 1.2);
  } });
