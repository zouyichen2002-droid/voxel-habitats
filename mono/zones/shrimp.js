// 卤虫群：中层的水，底下是灰绿的软泥。一团团橙粉的虾云，一只浮标垂着白盘，一台能摇月份的木架。
import { ground, silt, pit, skin, tufa, spire, tufaCol, lumps, motes, algal, table, col, row, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K, SOLID } from '../base.js';
import { scatter } from '../../engine/growth.js';
import { limb } from '../../engine/land.js';

const C = col(5);
export const CLOUD = { u: 14.4, b: -2.2, y: -1.05 }, WINCH = { u: 11.0, b: 1.4 }, BUOY = { u: 16.6, b: 2.6 }, DROPS = { u: 11.4, b: -4.6 }, JARS = { u: 17.6, b: -4.6 }, FALL = { u: 13.6, b: 5.0 };
const spots = [
  { id: 'cloud', name: '虾云', u: CLOUD.u, v: C + CLOUD.b, ru: 1.0, rv: 1.4, rim: CLOUD.y, h: 2.1, el: .60, stand: [CLOUD.u - 1.4, C + CLOUD.b + 1.7], up: 1 },
  { id: 'winch', name: '摇月份的架子', u: WINCH.u, v: C + WINCH.b, ru: .5, rv: .7, rim: -.62, h: 1.35, el: .50, stand: [WINCH.u - .7, C + WINCH.b + 1.2], up: 1 },
  { id: 'buoy', name: '浮标和白盘', u: BUOY.u, v: C + BUOY.b, ru: .8, rv: 1.0, rim: -1.0, h: 2.3, el: .42, stand: [BUOY.u - .9, C + BUOY.b + 1.6], up: 1 },
  { id: 'drops', name: '三面放大镜', u: DROPS.u, v: C + DROPS.b, ru: .6, rv: 1.0, rim: -.72, h: 1.55, el: .52, stand: [DROPS.u - .7, C + DROPS.b + 1.55], up: 1 },
  { id: 'brines', name: '三只大瓶', u: JARS.u, v: C + JARS.b, ru: .6, rv: .9, rim: -1.50, h: 1.4, el: .56, stand: [JARS.u - .8, C + JARS.b + 1.35] },
  { id: 'autumn', name: '开阔的水面', u: FALL.u, v: C + FALL.b, ru: 1.0, rv: 1.1, rim: -.8, h: 2.3, el: .46, stand: [FALL.u - 1.0, C + FALL.b - 1.4], up: 1 }
];
const raw = (x, z, u, v) => ground(x, z, u, .8) + pit(u, v, 2, 5, .52) + (noise(x * 1.1, 7, z * 1.1) - .5) * .10;
const tint = (x, y, z, ny, lv, u) => mix(skin(x, y, z, ny), silt(x, y, z, ny), sm(-.5, -.9, y));
function* build(g, h, w) {
  for (const [u, b, H, R, sd] of [[8.1, -6.0, 2.1, .46, 461], [8.2, 5.9, 1.8, .44, 467], [10.6, 5.6, 2.0, .46, 479]]) yield* spire(g, u, C + b, H, R, sd, 3);
  yield* tufa(g, 9.4, C - 1.6, .55, .40, 311, 4); yield* spire(g, 19.4, C - .9, 1.7, .46, 317, 4); yield* tufa(g, 18.8, C + 5.6, .60, .40, 323, 4); yield* tufa(g, 9.8, C + 5.4, .50, .38, 331, 4);
  // 摇月份的架子：两根桩，一块圆板（针和字在动物那边）
  { const [x, z] = XZ(WINCH.u, C + WINCH.b), y = height(x, z); h.in(x, y, z, Math.PI / 4); for (const s of [-1, 1]) h.in(s * .34, 0, -.05).cyl(.030, .026, -y - .52, { c: [120, 102, 80], d: [84, 72, 56], grain: .2, f: 5 }, .022).out(); h.in(0, -y - .56, -.05).box(.76, .05, .06, { c: [132, 112, 88], d: [92, 78, 60], grain: .16, f: 5 }, .022, '+').out(); h.out(); SOLID.push({ x, z, r: .25 }); }
  table(h, DROPS.u, C + DROPS.b, 1.75, .5, .36, [120, 108, 86]); table(h, JARS.u, C + JARS.b, 1.35, .5, .26, [120, 108, 86]);
  // 沉木和掉下来的细泥、虾蜕
  limb(h, [[...XZ(15.6, C - .4)].reduce((a, q, i) => i ? [a[0], height(a[0], q) + .05, q] : [q], []), (([x, z]) => [x, height(x, z) + .16, z])(XZ(16.4, C + .5)), (([x, z]) => [x, height(x, z) + .06, z])(XZ(17.6, C + .9))], .07, .035, { c: [112, 100, 80], d: [78, 72, 58], grain: .2, f: 6 }, .026);
  yield* scatter([7.3, 20.7, C - 6.8, C + 6.8], 7000, 1700, (x, z, y) => { if (noise(x * .7 + 8, 3, z * .7) < .46) return 0; const a = rr(0, 6.28), k = rr(.8, 1.1); h.push(x, y + .008, z, rr(-.3, .3), 1, rr(-.3, .3), Math.cos(a), 0, Math.sin(a), rr(.010, .022), rr(.004, .008), 206 * k, 178 * k, 142 * k, 0, K.HARD, 0); return 1; });
  yield* lumps(g, [7.3, 20.6, C - 6.7, C + 6.7], 3000, 260, (x, z) => noise(x * .8, 9, z * .8) > .54, .03, .11);
  yield* algal(w, [7.3, 20.6, C - 6.7, C + 6.7], 9000, 2300, (x, z) => { const q = fbm(x * .5 + 9, 4, z * .5); return q > .50 ? .7 + q : 0; });
  yield* scatter([7.3, 20.7, C - 6.8, C + 6.8], 2600, 900, (x, z, y, u, v) => { const q = noise(x * .9 + 30, 2, z * .9); if (q < .56) return 0; for (let i = 0; i < 16; i++) { const a = rr(0, 6.28), e = Math.sqrt(rnd()) * .10; w.push(x + Math.cos(a) * e, y + rr(.004, .035), z + Math.sin(a) * e, 0, 1, 0, 1, 0, 0, rr(.014, .026), rr(.012, .022), ...[126, 128, 100].map(c => c * rr(.8, 1.15)), 1, K.LEAF, .1); } return 1; });
  motes(w, { u0: 7, u1: 21, v0: C - 7, v1: C + 7 }, 700, [170, 206, 140]);
}
export default { id: 'shrimp', name: '卤虫群', start: [13.0, C + .6], raw, tint, spots, lights: [], build, stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .030 };
