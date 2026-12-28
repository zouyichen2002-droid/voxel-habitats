// 卵石河底：急流底下一地圆石头。
import { cave, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, stones, scatter, bumpAt, K, CU, CV, SOLID, ON, lamp, lerp, bed , snow } from '../base.js';

const cu = CU(2), cv = CV(1), lights = [{ p: [0, 0, 0], c: [6.8, 6, 4.4], r: 5.8, on: ON(1) }];
const run = (u, v) => Math.abs(u - cu + .6 - 1.1 * Math.sin((v - cv) * .4));
export default cave({
  id: 'cobble', name: '卵石河底', r: 2, k: 1, start: [2.8, -2.6], lift: .5, lights,
  spots: [['stoneA', '第一块石头', -.8, -2.6, { h: 1.1, st: [1.1, .8] }], ['stoneB', '第二块石头', .4, 1.0, { h: 1.1, st: [1.1, .8] }], ['stoneC', '第三块石头', -1.9, 4.2, { h: 1.1, st: [1.1, -.8] }], ['gap', '石头缝', 2.0, 3.6, { h: 1.0, st: [.9, .8] }], ['face', '迎水的石面', -3.6, -.6, { h: 1.0, st: [1.0, .8] }]],
  shape: (h, x, z, u, v) => lerp(h, -1.42 + .12 * noise(x * .8, 3, z * .8), sm(3.4, 1.6, run(u, v)) * .85) + .16 * sm(.5, .7, noise(x * .9 + 6, 3, z * .9)) * sm(2, 3.6, run(u, v)), sand: (x, z, u, v) => .9 * sm(.46, .6, fbm(x * .8 + 9, 2, z * .8)),
  over: (c, x, y, z, ny, lv, u, v) => mix(c, [94, 88, 70], .35),
  *build(g, h, w, Z) {
    for (const a of [[-4.8, -4.6, .8, .6, .7, .05, 211], [-4.6, 3.0, .7, .5, .6, .05, 212], [4.4, -5.0, .7, .5, .6, .04, 213], [4.6, .8, .6, .45, .6, .04, 214], [3.8, 5.8, .7, .5, .6, .04, 215], [1.0, -5.4, .46, .36, .4, .03, 216], [-1.4, .9, .34, .26, .32, .03, 217], [-4.2, -.9, .5, .36, .44, .1, 218]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    const cols = [[150, 142, 130], [108, 104, 102], [172, 148, 110], [92, 96, 100], [138, 108, 84], [186, 176, 156]], K1 = (u, v, r) => Z.keep(u, v, r);
    yield* stones(h, [cu - 5.6, cu + 6.2, cv - 6.8, cv + 6.8], 26000, 560, (x, z, y, u, v) => K1(u, v, .7) && noise(x * .8, 4, z * .8) > .32, { r0: .09, r1: .20, flat: .66, sp: .040, cols }); yield* stones(h, [cu - 6.4, cu + 6.6, cv - 6.8, cv + 6.8], 30000, 1950, (x, z, y, u, v) => K1(u, v, .42) && noise(x * 1.2, 5, z * 1.2) > .34, { r0: .018, r1: .10, flat: .7, sp: .030, cols }); yield* stones(h, [cu - 5, cu + 4, cv - 6, cv + 6], 26000, 1900, (x, z, y, u, v) => !K1(u, v, .9), { r0: .008, r1: .03, flat: .7, sp: .014, cols });
    lights[0].p = lamp(h, cu + .9, cv - 1.4, .9); snow(w, { u0: cu - 7, u1: cu + 6, v0: cv - 7, v1: cv + 7 }, 420);
  }
});
