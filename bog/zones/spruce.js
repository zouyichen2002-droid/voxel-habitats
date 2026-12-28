// 黑云杉林：又黑又瘦的树，低处的枝条压进苔藓里就生根。
import { lichen } from './frost.js';
import { zone, broomAt, fbm, mossy, plant, clearOf, shrub, SHRUB, larch, spruce, sedge, vine, SNOWB, XZ, height, mix, lerp, rnd, rr, noise, sm, K, C, limb, SOLID } from '../base.js';
const c = C(2);
const spots = [
  { id: 'layer', name: '压在苔里的枝条', u: -11.0, v: -3.4, ru: .6, rv: 1.0, rim: .72, h: 1.35, el: .70, stand: [-9.8, -2.6], fine: 2 },
  { id: 'mistle', name: '枝上的小果', u: -12.4, v: 1.0, ru: .4, rv: .6, rim: 1.05, h: .90, el: .50, stand: [-11.2, 1.5], up: 1, moss: 0 },
  { id: 'broom', name: '树上的乱枝', u: -15.6, v: 3.6, ru: .7, rv: 1.0, rim: 2.7, h: 2.3, el: .46, stand: [-13.2, 3.7], up: 1, moss: 0 },
  { id: 'trunk', name: '树干', u: -10.3, v: 4.3, ru: .5, rv: .7, rim: .95, h: 1.5, el: .56, stand: [-9.1, 4.4] }
];
export const TREES = [[-12.9, 1.0, 3.6], [-15.6, 3.6, 4.6], [-10.9, 4.3, 3.8], [-11.7, -4.2, 3.0], [-14.2, -1.6, 4.4], [-16.6, -4.2, 5.0], [-17.8, .4, 4.8], [-18.6, 5.2, 5.0], [-13.4, 5.9, 3.2], [-19.4, -2.2, 4.4], [-19.9, 3.0, 4.6], [-16.0, 1.4, 2.6], [-14.6, -5.8, 2.8], [-9.0, 6.0, 1.6], [-13.6, -3.0, 1.4],
  // 后来添的，细高的，挤着站
  [-14.9, .2, 4.0], [-17.0, 2.2, 5.2], [-15.8, 5.6, 4.6], [-18.2, -1.0, 5.3], [-15.2, -3.2, 4.3], [-17.6, -5.8, 4.6], [-19.6, 1.0, 5.0], [-17.4, 4.3, 4.2], [-13.2, -5.8, 3.6], [-20.2, -4.6, 5.0], [-13.5, 2.9, 3.0], [-20.3, 5.0, 4.6], [-16.3, -1.6, 3.8]];
const LICHEN = [[-9.6, -1.4, .55], [-10.4, 1.7, .45], [-12.0, 3.6, .50], [-9.4, 3.4, .35], [-12.6, -1.6, .55], [-8.2, -4.6, .5], [-14.2, 4.6, .5], [-8.4, 4.9, .4]], near = (u, b) => { let d = 9; for (const t of TREES) d = Math.min(d, Math.hypot(u - t[0], b - t[1])); return d; };
export default zone('spruce', '黑云杉林', 0, 2, { spots, start: [-9.0, .6], sy: .58, flat: [[-11.0, -3.4, .8, 1.5, .66], [-10.5, 4.3, .5, 1.2, .62]],
  tint: (a, x, y, z, ny, u, v) => mix(a, [72, 58, 40], sm(-9, -13, u) * .35),
  *build(g, h, w, c, R, S) {
    const st = [-9, c + .6]; // 地上三样：羽藓黄绿发亮，一片一片盖着；树脚边是黑褐的落针；空的地方一垫一垫灰白的鹿蕊
    yield* mossy(w, S, R, .094, (x, z, y, u, v) => LICHEN.some(l => Math.hypot(u - l[0], v - c - l[1]) < l[2] * .8) ? 0 : near(u, v - c) < .42 ? .25 : 1, (x, y, z, u, v) => { const n = fbm(x * .5 + 12, 4, z * .5) + (noise(x * 4, 2, z * 4) - .5) * .12, t = near(u, v - c); return mix(mix([82, 88, 42], [106, 102, 48], sm(.42, .62, n)), mix([82, 44, 42], [70, 78, 48], sm(.40, .32, n)), Math.max(sm(.46, .38, n), sm(.9, .3, t) * .7)); });
    for (const [u, b, r] of LICHEN) { const [x, z] = XZ(u, c + b); for (let i = 0; i < 7; i++) { const a = i * 2.4, q = r * .62 * Math.sqrt(i / 7), X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; lichen(w, X, height(X, Z), Z, r * rr(.36, .52), .92); } } yield;
    // 羽藓：扁扁的小羽毛，一层叠一层
    yield* plant(R, S, 9000, 1000, (x, z, y, u, v) => fbm(x * .5 + 12, 4, z * .5) > .49 && y > .25, (x, z, y) => { const a = rr(0, 6.28), k = rr(.82, 1.1), X = Math.cos(a), Z = Math.sin(a); for (let q = 0; q < 3; q++) for (const e of [-1, 1]) w.push(x + X * .022 * q - Z * e * .012, y + .045 - .006 * q, z + Z * .022 * q + X * e * .012, X * .2, .95, Z * .2, X * .6 - Z * e, 0, Z * .6 + X * e, .018 - .003 * q, .0062, 110 * k, 106 * k, 50 * k, 1, K.LEAF, .02); }); yield;
    for (const [i, [u, b, H]] of TREES.entries()) { const old = i < 15, at = spruce(h, w, u, c + b, H, { k: rr(.62, .80), wide: old ? .85 : .68, r: old ? undefined : .016 + H * .010 }); if (H > 2.5 && i !== 1 && (i % 3 !== 1)) { broomAt(h, w, at(rr(.88, .95)), H * rr(.054, .076), .8); if (i % 3 === 0) { const f = rr(.55, .75), p = at(f), a = rr(0, 6.28); broomAt(h, w, [p[0] + Math.cos(a) * H * .05, p[1], p[2] + Math.sin(a) * H * .05], H * rr(.040, .054), .8); } } yield; } larch(h, w, -18.2, c - 6.0, 4.6); yield;
    for (const [u, b] of [[-11.6, -4.9], [-12.6, -4.5], [-12.4, -3.4], [-10.9, -4.7]]) spruce(h, w, u, c + b, rr(.5, .9), { free: 1, bare: 0 }); // 老树脚边那一圈小的
    yield* plant(R, S, 3000, 40, (x, z, y, u, v) => clearOf(S, st, u, v, .8) && noise(x * .7, 4, z * .7) > .44, (x, z) => shrub(w, x, z, rnd() < .5 ? SHRUB.ledum : SHRUB.kalmia, rr(.75, 1.1))); yield* plant(R, S, 2400, 90, (x, z, y, u, v) => clearOf(S, st, u, v, .3) && u < -9, (x, z) => vine(w, x, z, rr(.4, .9), SNOWB)); yield* plant(R, S, 1600, 70, (x, z, y, u, v) => clearOf(S, st, u, v, .4), (x, z) => sedge(w, x, z, .8));
  } });
