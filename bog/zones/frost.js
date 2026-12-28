// 冷坑：沼泽里最高最干的几座丘，和丘中间最冷的一个洼。
import { zone, mossy, plant, clearOf, shrub, SHRUB, spruce, larch, sedge, vine, CRAN, XZ, height, mix, lerp, rnd, rr, noise, fbm, sm, K, C } from '../base.js';
const c = C(5); export const HUM = [[-12.8, -2.2, 1.7, 1.12], [-11.6, 3.4, 1.5, 1.05], [-16.2, 1.4, 2.0, 1.25], [-17.4, -4.6, 1.8, 1.15], [-9.4, -5.0, 1.2, .92], [-16.0, 5.6, 1.6, 1.1]], PIT = [-10.6, .7];
const spots = [
  { id: 'pit', name: '丘和洼底', u: -11.4, v: -.6, ru: .9, rv: 1.4, rim: .62, h: 2.2, el: .74, stand: [-9.4, -.6], fine: 2, gap: .036 },
  { id: 'lichen', name: '丘顶上', u: -11.6, v: 3.5, ru: .55, rv: .9, rim: 1.05, h: 1.2, el: .70, stand: [-10.0, 3.6], fine: 2 },
  { id: 'snow', name: '最后的雪', u: -13.9, v: -3.0, ru: .5, rv: .9, rim: .85, h: 1.5, el: .66, stand: [-12.0, -4.4], moss: 0 }
];
export const LICH = [[-11.7, 3.3, .42], [-12.2, 4.0, .3], [-12.9, -1.6, .4], [-13.2, -2.6, .45], [-16.0, 1.0, .6], [-16.6, 2.0, .5], [-17.6, -4.2, .5], [-9.5, -5.2, .35], [-11.2, 4.1, .22]];
// 一丛石蕊：灰白的小枝杈堆成一个球
export function lichen(w, x, y, z, R, k = 1) { const n = Math.round(R * R * 5600); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), q = Math.sqrt(rnd()) * R, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, l = Math.sqrt(1 - (q / R) ** 2) * .07 * (.6 + .8 * noise(X * 9, 2, Z * 9)) + .01, p = (.62 + .42 * rnd()) * k * (.8 + .3 * noise(X * 12, 5, Z * 12)), b = rr(0, 6.28); w.push(X, y + l * rr(.3, 1), Z, rr(-.4, .4), .85, rr(-.4, .4), Math.cos(b) * .7, .7, Math.sin(b) * .7, .0165, .0088, 164 * p, 168 * p, 146 * p, 1, K.LEAF, 0); } }
export default zone('frost', '冷坑', 0, 5, { spots, start: [-8.9, 1.4], sy: .46, flat: [[-9.2, -.8, .4, 1.0, .42]],
  raw: (h, x, z, u, v, b) => { h = lerp(h, .50, .5); for (const [a, e, r, y] of HUM) { const d = Math.hypot(u - a, b - e) / r + (fbm(x * 1.2, 2, z * 1.2) - .5) * .5; h = Math.max(h, lerp(h, y + (noise(x * 2.4, 4, z * 2.4) - .5) * .10, sm(1.0, .42, d))); } return lerp(h, .32, sm(1.3, .5, Math.hypot(u - PIT[0], (b - PIT[1]) * .9))); },
  tint: (a, x, y, z, ny, u, v, b) => y > .7 ? mix(a, [142, 104, 62], .35) : a,
  *build(g, h, w, c, R, S) {
    const st = [-8.9, c + 1.4]; yield* mossy(w, S, R, .061, (x, z, y, u, v) => LICH.some(l => Math.hypot(u - l[0], v - c - l[1]) < l[2] * .92) ? 0 : 1); for (const [u, b, r] of LICH) { const [x, z] = XZ(u, c + b); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * .62 * Math.sqrt(i / 9), X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; lichen(w, X, height(X, Z), Z, r * rr(.34, .52)); } yield; }
    // 南边树影里那一排黑云杉：雪就藏在它们脚下
    for (const [u, b, H] of [[-15.0, -3.2, 3.4], [-14.7, -5.8, 2.4], [-18.6, -2.0, 3.8], [-19.2, 2.8, 3.0], [-17.8, 6.0, 2.6], [-14.2, 4.6, 1.4], [-19.6, -5.8, 3.4], [-13.4, 1.2, .7], [-8.6, 5.8, 1.1]]) { spruce(h, w, u, c + b, H); yield; }
    yield* plant(R, S, 3600, 62, (x, z, y, u, v) => clearOf(S, st, u, v, .7) && noise(x * .8, 4, z * .8) > .40, (x, z) => shrub(w, x, z, [SHRUB.leather, SHRUB.kalmia, SHRUB.ledum, SHRUB.rosemary][rnd() * 4 | 0], rr(.6, .95))); yield* plant(R, S, 1600, 60, (x, z, y, u, v) => y > .5, (x, z) => vine(w, x, z, rr(.4, .8), CRAN)); yield* plant(R, S, 1500, 60, (x, z, y, u, v) => y < .55 && clearOf(S, st, u, v, .4), (x, z) => sedge(w, x, z, .85));
    // 十月底的霜：洼里先白
    yield* plant(R, [], 26000, 11000, (x, z, y) => rnd() < sm(1.0, .4, y) + .12, (x, z, y) => { const a = rr(0, 6.28); w.when(.86 + .10 * rnd()); w.push(x, y + rr(.03, .06), z, rr(-.4, .4), .8, rr(-.4, .4), Math.cos(a), rr(0, .6), Math.sin(a), .014, .006, 176, 186, 194, 1, K.LEAF, 0); w.when(); });
  } });
