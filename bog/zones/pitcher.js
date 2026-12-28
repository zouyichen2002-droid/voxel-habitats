// 瓶子草丛：莫莉沼泽的瓶子草，东北角靠水的地方最密。
import { zone, mossy, plant, clearOf, shrub, SHRUB, sedge, cotton, vine, CRAN, rosette, flower, jug, XZ, height, mix, lerp, rnd, rr, noise, fbm, sm, K, C, m } from '../base.js';
const c = C(5);
const spots = [
  { id: 'lip', name: '瓶口', u: -1.6, v: -2.7, ru: .4, rv: .65, rim: .62, h: .92, el: .62, stand: [-.4, -2.1], fine: 2 },
  { id: 'brolly', name: '瓶子草的花', u: -2.8, v: 1.8, ru: .4, rv: .65, rim: .88, h: 1.05, el: .46, stand: [-1.6, 2.2], up: 1 },
  { id: 'fake', name: '四根假瓶子', u: 2.2, v: 2.6, ru: .5, rv: .8, rim: .52, h: 1.15, el: .60, stand: [3.4, 3.0], fine: 2 },
  { id: 'feed', name: '施过肥的那棵', u: 1.6, v: -2.0, ru: .5, rv: .8, rim: .48, h: 1.15, el: .66, stand: [2.8, -1.5], fine: 2 }
];
export const CLUMP = [[-4.6, -1.0, 9, 0.46], [-4.9, 4.2, 8, 0.43], [-.6, .4, 7, 0.38], [3.8, .9, 7, 0.36], [4.8, -3.9, 7, 0.38], [-5.6, -4.6, 8, 0.45], [.2, 5.2, 8, 0.41], [4.6, 5.2, 6, 0.35], [-2.4, -5.2, 8, 0.43], [-3.6, -3.0, 6, 0.35], [-.8, -4.4, 6, 0.38], [1.2, 1.0, 5, 0.32], [-3.3, 3.2, 6, 0.36]];
export default zone('pitcher', '瓶子草丛', 1, 5, { spots, start: [.8, -.4], sy: .38, flat: [[-1.6, -2.7, .5, 1.1, .38], [-2.8, 1.8, .5, 1.1, .38], [2.2, 2.6, .6, 1.2, .36], [1.6, -2.0, .6, 1.2, .36]], raw: (h, x, z) => lerp(h, .34 + (fbm(x * .7, 2, z * .7) - .5) * .25, .6),
  *build(g, h, w, c, R, S) {
    const st = [.8, c - .4]; yield* mossy(w, S, R, .060, () => 1, (x, y, z, u, v) => { const n = fbm(x * .6 + 15, 3, z * .6) + (noise(x * 5, 2, z * 5) - .5) * .16; return mix(mix([140, 142, 80], [152, 122, 72], sm(.36, .46, n)), mix([108, 48, 54], [140, 64, 54], sm(.52, .64, n)), sm(.46, .54, n)); });
    for (const [u, b, n, L] of CLUMP) { const [x, z] = XZ(u, c + b), y = height(x, z); rosette(h, x, y, z, n, L, { sp: .0150, hue: rr(.35, .8) }); for (let i = 0; i < 2; i++) { const [X, Z] = XZ(u + rr(-.12, .12), c + b + rr(-.12, .12)); h.when(.18, .44); h.in(X, height(X, Z), Z, rr(0, 6.28)); flower(h, rr(.62, .80)); h.out(); h.when(.44); h.in(X, height(X, Z), Z, rr(0, 6.28)); flower(h, rr(.62, .80), { petals: 0 }); h.out(); h.when(); } yield; }
    yield* plant(R, S, 1500, 26, (x, z, y, u, v) => clearOf(S, st, u, v, .8) && !CLUMP.some(q => Math.hypot(u - q[0], v - c - q[1]) < .6), (x, z) => shrub(w, x, z, [SHRUB.leather, SHRUB.rosemary, SHRUB.kalmia][rnd() * 3 | 0], rr(.55, .8))); yield* plant(R, S, 2600, 170, (x, z, y, u, v) => clearOf(S, st, u, v, .4), (x, z) => sedge(w, x, z, rr(.7, 1), 8)); yield* plant(R, S, 1600, 110, () => 1, (x, z) => vine(w, x, z, rr(.4, .9), CRAN)); yield* plant(R, S, 700, 12, (x, z, y, u, v) => clearOf(S, st, u, v, .6), (x, z) => cotton(w, x, z, .9, 6));
  } });
