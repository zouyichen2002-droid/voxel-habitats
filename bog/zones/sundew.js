// 茅膏菜坪：贴着水边，一片片红色的小手掌。圆叶的长在高一点的苔藓上，勺子叶的贴着黑泥。
import { zone, mossy, plant, clearOf, shrub, SHRUB, sedge, cotton, vine, CRAN, dewplant, XZ, height, mix, lerp, rnd, rr, noise, fbm, sm, K, C, blade } from '../base.js';
const c = C(3); const MUD = [[1.0, .6, 1.5], [3.8, -2.4, 1.4], [-2.6, 3.6, 1.2], [-3.6, -4.2, 1.3], [4.4, 4.4, 1.3], [-5.0, .4, 1.0]];
const spots = [
  { id: 'dewa', name: '圆叶茅膏菜', u: -1.4, v: -2.2, ru: .4, rv: .62, rim: .50, h: .86, el: .66, stand: [-.2, -1.7], fine: 3, gap: .026 },
  { id: 'dewb', name: '黑泥边上', u: 1.4, v: 1.2, ru: .45, rv: .7, rim: .28, h: .98, el: .66, stand: [2.6, 1.7], fine: 3, gap: .026 },
  { id: 'dewc', name: '一片攥着的叶子', u: -2.2, v: 1.2, ru: .4, rv: .6, rim: .46, h: .82, el: .64, stand: [-1.0, 1.9], fine: 3, gap: .026 }
];
export default zone('sundew', '茅膏菜坪', 1, 3, { spots, start: [.2, -.4], sy: .38, flat: [[-1.4, -2.2, .5, 1.0, .45], [-2.2, 1.2, .5, 1.0, .41], [1.7, 1.2, .45, 1.0, .24]],
  raw: (h, x, z, u, v, b) => { h = lerp(h, .33, .5); const q = (fbm(x * 1.2, 2, z * 1.2) - .5) * .5; for (const [a, e, r] of MUD) h = lerp(h, .04 + q * .1, sm(1.05, .55, Math.hypot(u - a, b - e) / r + q * .8)); return h; },
  tint: (a, x, y, z, ny, u, v) => mix(a, [40, 30, 24], sm(.20, .08, y) * .8),
  *build(g, h, w, c, R, S) {
    const st = [.2, c - .4]; yield* mossy(w, S, R, .088, (x, z, y) => y < .16 ? .12 : 1, (x, y, z, u, v) => { const n = fbm(x * .7 + 5, 3, z * .7) + (noise(x * 5, 2, z * 5) - .5) * .16; return mix(mix([98, 114, 58], [144, 136, 78], sm(.16, .26, y)), mix(mix([106, 46, 52], [138, 62, 52], sm(.52, .62, n)), [150, 120, 72], sm(.46, .40, n)), sm(.20, .32, y)); });
    // 近处看不清的地方也种：一小朵一小朵的红
    yield* plant(R, S, 5200, 96, (x, z, y, u, v) => y > .14 && y < .55 && noise(x * 1.1, 6, z * 1.1) > .40, (x, z, y) => dewplant(w, x, y + .02, z, rr(.026, .036), 5, y < .27 ? 1 : 0), 1.0); yield;
    dewplant(w, ...XZ(-1.75, c - 2.65).flatMap((q, i) => i ? [.47, q] : [q]), .056, 6, 0); dewplant(w, ...XZ(-1.1, c - 1.75).flatMap((q, i) => i ? [.47, q] : [q]), .050, 6, 0); dewplant(w, ...XZ(-1.85, c - 1.85).flatMap((q, i) => i ? [.47, q] : [q]), .046, 5, 0); dewplant(w, ...XZ(1.15, c + 1.75).flatMap((q, i) => i ? [.24, q] : [q]), .050, 6, 1); dewplant(w, ...XZ(1.0, c + .75).flatMap((q, i) => i ? [.22, q] : [q]), .046, 6, 1);
    // 白喙刺子莞：细叶子，顶上一撮白
    yield* plant(R, S, 5000, 270, (x, z, y, u, v) => y > .08 && y < .4 && clearOf(S, st, u, v, .4), (x, z, y) => { for (let i = 0; i < 5; i++) { const a = rr(0, 6.28), [X, Y, Z] = blade(w, x + rr(-.03, .03), y, z + rr(-.03, .03), rr(.20, .36), .0042, a, rr(.15, .5), [104, 122, 58], [168, 168, 90], rr(.85, 1.1)); if (i < 3) { w.when(.36, .84); for (let q = 0; q < 3; q++) w.push(X + rr(-.008, .008), Y + .004 * q, Z + rr(-.008, .008), 0, .6, .4, rr(-.3, .3), 1, rr(-.3, .3), .012, .0062, 240, 232, 206, 1, K.LEAF, .4); w.when(); } } });
    yield* plant(R, S, 900, 16, (x, z, y, u, v) => clearOf(S, st, u, v, .8) && y > .3, (x, z) => shrub(w, x, z, rnd() < .5 ? SHRUB.leather : SHRUB.rosemary, rr(.6, .85))); yield* plant(R, S, 900, 26, (x, z, y, u, v) => clearOf(S, st, u, v, .5) && y > .25, (x, z) => cotton(w, x, z, .85, 5)); yield* plant(R, S, 1200, 60, (x, z, y) => y > .25, (x, z) => vine(w, x, z, rr(.4, .8), CRAN));
  } });
