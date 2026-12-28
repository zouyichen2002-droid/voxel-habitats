// 老湖底：几乎是平的软泥，灰绿到黑，一层薄薄的白皮。前头一条窄泥脊通向黑山岛的方向，湖面够低才露出来。左边两张旧木桌。
import { ground, skin, lumps, foam, crust, saltgrass, motes, table, tufa, tufaCol, col, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K, dialOf } from '../base.js';
import { pebbles, scatter } from '../../engine/growth.js';

const C = col(5);
export const SCOPE = { u: .2, b: -3.7 }, BOOK = { u: -2.6, b: .4 }, TUBES = { u: .5, b: 3.4 }, SPOON = { u: 2.7, b: -1.3 }, BLACK = { u: 2.5, b: 1.6 }, NECK = 2.2;
const spots = [
  { id: 'spoon', name: '一勺泥', u: SPOON.u, v: C + SPOON.b, ru: .5, rv: .6, rim: .13, h: 1.25, el: .66, stand: [SPOON.u - .85, C + SPOON.b + .7], fine: 2 },
  { id: 'scope', name: '放大镜', u: SCOPE.u, v: C + SCOPE.b, ru: .5, rv: .9, rim: .95, h: 1.4, el: .62, stand: [SCOPE.u - .95, C + SCOPE.b + 1.0] },
  { id: 'black', name: '黑泥', u: BLACK.u, v: C + BLACK.b, ru: .5, rv: .6, rim: .13, h: 1.2, el: .72, stand: [BLACK.u - .85, C + BLACK.b + .6], fine: 2 },
  { id: 'tubes3', name: '三支试管', u: TUBES.u, v: C + TUBES.b, ru: .5, rv: .7, rim: .92, h: 1.15, el: .56, stand: [TUBES.u - .8, C + TUBES.b + .9] },
  { id: 'paper', name: '论文夹', u: BOOK.u, v: C + BOOK.b, ru: .5, rv: .6, rim: 1.12, h: 1.1, el: .84, stand: [BOOK.u - .85, C + BOOK.b + .6] }
];
const neck = (x, z, u, v) => Math.abs(v - C - NECK - .5 * Math.sin(u * .8) - (noise(x * .8, 2, z * .8) - .5) * .5);
const raw = (x, z, u, v) => { const g = ground(x, z, u, .55), f = sm(2.6, 4.4, u) * sm(1.35, .55, neck(x, z, u, v)); let h = g + (noise(x * 2.6, 3, z * 2.6) - .5) * .05; h = lerp(h, Math.max(h, -.385 + (noise(x * 2, 6, z * 2) - .5) * .03), f); const cr = Math.abs(noise(x * 1.9, 4, z * 1.9) - .5); return h - .022 * sm(.035, .008, cr) * sm(-.1, .1, g) * sm(1.0, .6, g); };
const tint = (x, y, z, ny, lv, u, v) => {
  const a = fbm(x * .9 + 6, 2, z * .9), b = noise(x * 3.1, 5, z * 3.1), cr = Math.abs(noise(x * 1.9, 4, z * 1.9) - .5); let c = mix(skin(x, y, z, ny), mix([122, 124, 104], [84, 88, 74], sm(.35, .65, a)), sm(1.1, .5, y) * .85);
  c = mix(c, [58, 58, 52], sm(.56, .70, b) * sm(.7, .2, y) * .6); c = mix(c, [186, 182, 168], sm(.50, .66, fbm(x * .7 + 19, 1, z * .7)) * sm(.02, .16, y) * sm(1.4, .7, y) * .75); { const bare = sm(.7, 1.5, Math.min(Math.hypot(u - BLACK.u, v - C - BLACK.b), Math.hypot(u - SPOON.u, v - C - SPOON.b)) + (a - .5) * .8), land = sm(-.12, .04, y) * sm(1.25, .75, y + (a - .5) * .7), wet = noise(u * 2.2 + a * 3, 11, v * .55), salt = fbm(x * .55 + 31, 6, z * .55) + (b - .5) * .10; c = mix(c, mix([34, 34, 33], [54, 52, 47], b), land * .92); c = mix(c, [122, 140, 146], sm(.54, .60, wet) * land * sm(.95, .5, y) * .58 * bare); c = mix(c, [226, 224, 216], sm(.590, .612, salt + (noise(x * 9, 7, z * 9) - .5) * .05) * sm(.05, .2, y) * sm(1.7, 1.1, y) * .92 * bare); }
  return mix(c, [40, 40, 37], sm(.05, .012, cr) * sm(-.05, .1, y) * sm(1.0, .6, y) * .8);
};
function* build(g, h, w) {
  yield* tufa(g, -5.2, C - 4.6, .9, .45, 71.2, 4); yield* tufa(g, -4.6, C + 5.2, 1.15, .5, 77.7, 5); yield* tufa(g, 5.6, C - 5.4, .55, .4, 83.1, 4); yield* tufa(g, 5.0, C + 5.9, .5, .36, 88.4, 3);
  table(h, SCOPE.u, C + SCOPE.b, 1.5, .6, .36); table(h, TUBES.u, C + TUBES.b, 1.05, .52, .36); table(h, BOOK.u, C + BOOK.b, .95, .62, .30);
  // 干裂翘起来的泥皮，一片一片朝上卷
  yield* scatter([-4.4, 2.6, C - 6.8, C + 6.8], 9000, 1500, (x, z, y, u, v) => { if (y < .12 || y > 1.05 || noise(x * .8 + 3, 6, z * .8) < .50) return 0; const R = rr(.035, .085), t = rr(0, 6.28), k0 = rr(.78, 1.05); for (let i = 0; i < 12; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / 12), e = 1 + .35 * Math.cos(a * 3 + t), X = Math.cos(a) * q * R * e, Z = Math.sin(a) * q * R * e; h.push(x + X, y + .006 + q ** 3 * R * .38, z + Z, -X / R * q, 1, -Z / R * q, 1, 0, 0, R * .34, R * .30, 172 * k0, 168 * k0, 148 * k0, 0, K.HARD, 0); } return 1; });
  // 郊狼的脚印，顺着泥脊往前
  h.when(dialOf(1977.5), dialOf(1983)); for (let i = 0; i < 34; i++) { const f = i / 33, u = lerp(1.6, 6.8, f), b = NECK + .5 * Math.sin(u * .8) + (i % 2 ? .07 : -.07) + .1 * Math.sin(i), [x, z] = XZ(u, C + b), y = height(x, z); for (const [p, q, r] of [[0, -.012, .021], [.024, .018, .011], [.010, .032, .011], [-.010, .032, .011], [-.024, .018, .011]]) { const X = x + (p + q) * .707, Z = z + (q - p) * .707; h.push(X, height(X, Z) + .005, Z, 0, 1, 0, .7, 0, .7, r, r * .85, 48, 46, 40, 0, K.HARD, 0); } } h.when();
  yield* lumps(g, [-6.6, 6.7, C - 6.7, C + 6.7], 2600, 170, (x, z, y, u, v) => (u < -3.2 || u > 4.2) && neck(x, z, u, v) > 1.1 && noise(x * .8, 9, z * .8) > .5, .025, .09);
  yield* saltgrass(w, [-7, -2.2, C - 7, C + 7], 9000, 1700, (x, z, y) => { const q = fbm(x * .6 + 47, 8, z * .6); return q > .48 ? .8 + q * .5 : 0; });
  yield* crust(h, [-4, 2.4, C - 7, C + 7], 3000, 620, (x, z, y) => y > .14 && y < 1.1 && noise(x * .8 + 4, 3, z * .8) > .54 ? 1 : 0); yield* pebbles(h, [-7, 6.8, C - 7, C + 7], 1600, 160, (x, z) => noise(x * .9, 4, z * .9) > .62); yield* foam(w, [-7, 6.9, C - 7, C + 7], 6400); motes(w, { u0: -7, u1: 7, v0: C - 7, v1: C + 7 }, 220);
}
export default { id: 'mud', name: '老湖底', start: [-.9, C + 1.9], raw, tint, spots, lights: [], build, soft: [120, 118, 98], stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .030 };
