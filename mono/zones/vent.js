// 湖底的泉：三座还在长的塔，口上冒着抖动的清水，新长的地方雪白，老的米黄带灰绿。边上一张矮桌，一只冷水桶。
import { ground, silt, pit, skin, tufa, spire, tufaCol, column, lumps, knob, motes, algal, table, bubbles, col, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K, SOLID } from '../base.js';
import { scatter } from '../../engine/growth.js';
import { limb } from '../../engine/land.js';

const C = col(2);
export const MOUTH = { u: 13.6, b: -2.6, H: .52, R: .52 }, WHITE = { u: 16.6, b: 1.9, H: .72, R: .40 }, TALL = { u: 10.0, b: 2.4, H: .62, R: .46 }, DESK = { u: 13.2, b: 4.6 }, BUCKET = { u: 17.6, b: -3.4 }, DROP = { u: 12.4, b: .5 };
const spots = [
  { id: 'mouth', name: '最大的泉口', u: MOUTH.u, v: C + MOUTH.b, ru: .6, rv: .8, rim: -.72, h: 1.5, el: .70, stand: [MOUTH.u - .9, C + MOUTH.b + 1.3], up: 1 },
  { id: 'whitetop', name: '新长的白尖', u: WHITE.u, v: C + WHITE.b, ru: .5, rv: .7, rim: -.86, h: 1.25, el: .62, stand: [WHITE.u - .8, C + WHITE.b + 1.2], up: 1 },
  { id: 'mixing', name: '矮桌上的杯子', u: DESK.u, v: C + DESK.b, ru: .5, rv: .7, rim: -.62, h: 1.1, el: .60, stand: [DESK.u - .75, C + DESK.b - 1.15] },
  { id: 'cold', name: '冷水桶', u: BUCKET.u, v: C + BUCKET.b, ru: .5, rv: .6, rim: -1.25, h: 1.25, el: .60, stand: [BUCKET.u - .75, C + BUCKET.b + 1.1] },
  { id: 'seabed', name: '泉边的泥底', u: DROP.u, v: C + DROP.b, ru: .6, rv: .7, rim: -1.0, h: 1.4, el: .72, stand: [DROP.u - .95, C + DROP.b + .7], fine: 2 }
];
const T = [[MOUTH.u, MOUTH.b, MOUTH.R], [WHITE.u, WHITE.b, WHITE.R], [TALL.u, TALL.b, TALL.R]];
const raw = (x, z, u, v) => { let h = ground(x, z, u, .8) + pit(u, v, 2, 2, .12) + (noise(x * 1.1, 7, z * 1.1) - .5) * .08; for (const [a, b, R] of T) h += .16 * sm(R * 3.2, R * .8, Math.hypot(u - a, v - C - b)); return h; };
const tint = (x, y, z, ny, lv, u, v) => { let c = mix(skin(x, y, z, ny), silt(x, y, z, ny), sm(-.4, -.8, y)), d = 9; for (const [a, b, R] of T) d = Math.min(d, Math.hypot(u - a, v - C - b) / R); const n = (noise(x * 2.2, 3, z * 2.2) - .5) * 1.6; c = mix(c, [176, 168, 140], sm(3.6, 1.6, d + n) * .8); return mix(c, [216, 212, 196], sm(2.3, 1.2, d + n) * .6); };
// 活塔的颜色：顶上雪白，往下米黄，再往下蒙一层灰绿
const live = (x, y, z, dent, ny, o) => { const a = fbm(x * 2.4, y * 1.8, z * 2.4), f = (y - o.y0) / o.H, c = mix([190, 178, 146], [128, 128, 98], sm(.7, .1, f + (a - .5) * .5)); return mix(c, [228, 226, 214], sm(.62, .92, f + (a - .5) * .35)).map(v => v * (1 - dent * .42)); };
function* build(g, h, w) {
  yield* tufa(g, MOUTH.u, C + MOUTH.b, MOUTH.H, MOUTH.R, 41.3, 7, { col: live, open: .13, top: .62 }); yield* tufa(g, WHITE.u, C + WHITE.b, WHITE.H, WHITE.R, 53.9, 6, { col: live }); yield* tufa(g, TALL.u, C + TALL.b, TALL.H, TALL.R, 60.2, 7, { col: live, open: .08, top: .55 });
  for (const [u, b, H, R, sd] of [[8.3, 5.9, 2.5, .50, 401], [8.1, -5.7, 2.1, .46, 409], [7.9, -1.0, 1.7, .40, 419], [10.9, -5.7, 2.0, .46, 431], [17.6, 6.1, 1.9, .44, 433]]) yield* spire(g, u, C + b, H, R, sd, 3);
  yield* tufa(g, 18.9, C + 5.2, .70, .44, 66.6, 5); yield* tufa(g, 9.2, C - 5.2, .42, .36, 71.4, 4); yield* tufa(g, 19.4, C - 5.8, .6, .4, 76.3, 4);
  // 泉口底下落的一圈白疙瘩
  for (const [a, b, R] of T) for (let i = 0; i < 46; i++) { const q = R * rr(1.05, 2.1), t = rr(0, 6.28), [x, z] = XZ(a + Math.cos(t) * q, C + b + Math.sin(t) * q), r = rr(.02, .07); knob(g, x, height(x, z) + r * .3, z, r, r * .75, r, i * 3.3 + a, (x, y, z, d) => mix([214, 210, 194], [170, 160, 130], noise(x * 5, y * 5, z * 5)).map(v => v * (1 - d * .35))); if (i % 12 === 0) yield; }
  table(h, DESK.u, C + DESK.b, 1.1, .5, .34, [124, 112, 90]);
  // 冷水桶，边上几块碎冰
  { const [x, z] = XZ(BUCKET.u, C + BUCKET.b), y = height(x, z); for (let e = 0; e < .30; e += .02) { const r = .19 + e * .16, n = Math.round(6.283 * r / .021); for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = (Math.floor(a * 7) % 2 ? .92 : 1.05) * (Math.abs(e - .06) < .011 || Math.abs(e - .24) < .011 ? .55 : 1); h.push(x + Math.cos(a) * r, y + e, z + Math.sin(a) * r, Math.cos(a), 0, Math.sin(a), 0, 1, 0, .015, .015, 126 * k, 140 * k, 146 * k, 0, K.HARD, 0); } } for (let i = 0; i < 90; i++) { const q = Math.sqrt((i + .5) / 90) * .17, a = i * 2.4; h.push(x + Math.cos(a) * q, y + .12, z + Math.sin(a) * q, 0, 1, 0, 1, 0, 0, .020, .018, 96, 140, 156, 0, K.HARD, 0); } SOLID.push({ x, z, r: .24 }); }
  // 沉在水里的树枝，也裹了壳
  for (const [u, b, l, s] of [[11.6, -5.4, 1.5, 1], [15.2, 4.9, 1.2, -1], [18.6, .4, 1.4, 1]]) { const p = [0, .35, .7, 1].map(f => { const [x, z] = XZ(u + s * f * l * .5, C + b + f * l * .8); return [x, height(x, z) + .05 + .10 * Math.sin(f * 3), z]; }); limb(h, p, .034, .018, { c: [190, 182, 158], d: [132, 126, 104], grain: .3, f: 9 }, .022); limb(h, [p[1], [p[1][0] + .2, p[1][1] + .18, p[1][2] - .1], [p[1][0] + .34, p[1][1] + .20, p[1][2] - .2]], .016, .008, { c: [196, 188, 166], d: [140, 132, 110], grain: .3, f: 9 }, .018); yield; }
  yield* lumps(g, [7.3, 20.6, C - 6.7, C + 6.7], 3800, 330, (x, z) => noise(x * .8, 9, z * .8) > .50, .03, .11);
  yield* algal(w, [7.3, 20.6, C - 6.7, C + 6.7], 9000, 1900, (x, z, y, u, v) => { let d = 9; for (const [a, b, R] of T) d = Math.min(d, Math.hypot(u - a, v - C - b) / R); const q = fbm(x * .5 + 40, 4, z * .5); return q > .50 && d > 2.2 ? .7 + q : 0; });
  for (const [a, b, R] of T) { const [x, z] = XZ(a, C + b); bubbles(h, x, height(x, z) + .5, z, 22, .06, 1.2); }
  motes(w, { u0: 7, u1: 21, v0: C - 7, v1: C + 7 }, 600, [186, 214, 196]);
}
export default { id: 'vent', name: '湖底的泉', start: [15.0, C - .3], raw, tint, spots, lights: [], build, stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .030, smoky: 1 };
