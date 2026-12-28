// 蔓越莓毯：细藤铺满的一块浮毯，走上去会晃。粉兰花、小蝴蝶都在这儿。
import { zone, mossy, plant, clearOf, shrub, SHRUB, sedge, cotton, vine, CRAN, larch, XZ, height, mix, lerp, rnd, rr, noise, fbm, sm, K, C, m, blade } from '../base.js';
const c = C(4);
const spots = [
  { id: 'cran', name: '蔓越莓', u: -1.0, v: -2.6, ru: .45, rv: .75, rim: .44, h: .74, el: .64, stand: [.2, -2.1], fine: 2 },
  { id: 'pinkor', name: '美髯兰', u: -2.6, v: 2.26, ru: .45, rv: .7, rim: .76, h: .54, el: .48, stand: [-1.4, 2.8], up: 1 },
  { id: 'puddle', name: '一汪水', u: 2.7, v: -.6, ru: .55, rv: .85, rim: .10, h: 1.3, el: .72, stand: [4.0, -.2], fine: 2 },
  { id: 'poke', name: '会晃的地', u: 1.9, v: 3.5, ru: .8, rv: 1.1, rim: .44, h: 2.0, el: .62, stand: [3.6, 3.9], fine: 2, gap: .038 }
];
export const HOLE = [1.4, 2.6];
// 秋天那汪水：一个弯弯的浅坑，底比九月的水高，比十一月的水低，所以水来了才满
const pond = (x, z, u, b) => sm(1.0, .62, Math.hypot((u - 2.9 - .22 * Math.sin(b * 1.3)) / 1.0, (b + .55) / 1.75) + (fbm(x * 1.2, 3, z * 1.2) - .5) * .9);
export function grasspink(w, x, z, H, n = 3) { const y = height(x, z); w.when(.28, .56); blade(w, x, y, z, H * .8, .0085, rr(0, 6.28), .3, [104, 134, 66], [146, 160, 82]); for (let q = 0; q < 9; q++) w.push(x, y + H * (q + .5) / 9, z, 0, .4, 0, 0, 1, 0, H / 14, .0048, 126, 96, 78, 1, K.GRASS, H * q / 9); for (let i = 0; i < n; i++) { const a = i * 2.4 + .6, Y = y + H * (.74 + .13 * i), X = x + Math.cos(a) * .02, Z = z + Math.sin(a) * .02; for (let q = 0; q < 5; q++) { const b = q * 1.257 + a; w.push(X + Math.cos(b) * .018, Y + Math.sin(q) * .004, Z + Math.sin(b) * .018, Math.cos(b) * -.2, .8, Math.sin(b) * -.2, Math.cos(b), .25, Math.sin(b), .019, .0105, 226, 98, 162, 1, K.LEAF, H); } w.push(X, Y + .022, Z, 0, .4, .7, 0, 1, 0, .014, .009, 244, 206, 120, 1, K.LEAF, H); } w.when(); }
export default zone('cranberry', '蔓越莓毯', 1, 4, { spots, start: [.4, .6], sy: .38, flat: [[-1.0, -2.6, .5, 1.1, .40], [1.9, 3.7, .8, 1.6, .38]], raw: (h, x, z, u, v, b) => lerp(lerp(lerp(h, .36, .5), .02, pond(x, z, u, b)), -.5, sm(.26, .16, Math.hypot(u - HOLE[0], b - HOLE[1]))),
  *build(g, h, w, c, R, S) {
    const st = [.4, c + .6]; yield* mossy(w, S, R, .066, (x, z, y, u, v) => y < .08 ? .12 : 1); yield* plant(R, [], 9000, 520, (x, z, y, u, v) => y > .16 && noise(x * .8, 4, z * .8) > .34 && !(Math.hypot(u - HOLE[0], v - c - HOLE[1]) < .3), (x, z) => vine(w, x, z, rr(.4, 1.0), CRAN)); yield;
    // 果子和花
    // 果子一片一片地聚在藤多的地方，远看是成片的红点
    yield* plant(R, S.filter(p => p.id === 'cran'), 26000, 2400, (x, z, y) => y > .10 && noise(x * .8, 4, z * .8) + (noise(x * 3, 1, z * 3) - .5) * .25 > .585, (x, z, y) => { const k = rr(.88, 1.12), r = rr(.021, .030); w.when(.58 + .06 * rnd()); for (const [dx, dy, dz, s] of [[0, 0, 0, 1], [.03, .24, .03, .74], [.02, .52, .10, .20]]) w.push(x + dx * r, y + .044 + dy * r, z + dz * r, .58, .60, .58, .7, 0, -.7, r * s, r * s, (s < .5 ? 214 : s < 1 ? 150 : 104) * k, (s < .5 ? 150 : s < 1 ? 28 : 16) * k, (s < .5 ? 136 : s < 1 ? 34 : 24) * k, 1, K.LEAF, 0); w.when(); }); yield;
    yield* plant(R, S.filter(p => p.id === 'cran'), 9000, 700, (x, z, y) => y > .18 && noise(x * .8, 4, z * .8) > .42, (x, z, y) => { const k = rr(.85, 1.1), r = rr(.0095, .0135); w.when(.60); for (const [dx, dy, dz, s] of [[0, 0, 0, 1], [.35, .5, .5, .55]]) w.push(x + dx * r, y + .034 + dy * r, z + dz * r, dx, 1, dz, 1, 0, 0, r * s, r * s, (s < 1 ? 236 : 186) * k, (s < 1 ? 112 : 38) * k, (s < 1 ? 96 : 42) * k, 1, K.LEAF, 0); w.when(.36, .52); for (let q = 0; q < 4; q++) { const a = q * 1.571; w.push(x + Math.cos(a) * .008, y + .062, z + Math.sin(a) * .008, Math.cos(a), .5, Math.sin(a), Math.cos(a), .8, Math.sin(a), .010, .0045, 240, 178, 192, 1, K.LEAF, .1); } w.when(); });
    yield* plant(R, S, 3000, 90, (x, z, y, u, v) => clearOf(S, st, u, v, .4) && y > .2 && noise(x * .7, 8, z * .7) > .48, (x, z) => grasspink(w, x, z, rr(.28, .42), 1 + rnd() * 3 | 0)); yield* plant(R, S, 1800, 180, (x, z, y, u, v) => clearOf(S, st, u, v, .4), (x, z) => sedge(w, x, z, rr(.7, 1), 8)); yield* plant(R, S, 900, 20, (x, z, y, u, v) => clearOf(S, st, u, v, .9) && y > .3, (x, z) => shrub(w, x, z, [SHRUB.leather, SHRUB.rosemary][rnd() * 2 | 0], rr(.6, .85))); yield* plant(R, S, 700, 14, (x, z, y, u, v) => clearOf(S, st, u, v, .6), (x, z) => cotton(w, x, z, .9, 6)); larch(h, w, -5.2, c - 5.2, 1.5); larch(h, w, -5.4, c + 4.8, 2.0);
  } });
