// 幼虫石：二三十块拳头到西瓜大的石灰华散在软泥上，朝上的一面绿茸茸，朝下的一面密密的褐色。四只方框，一根往深处去的绳。
import { ground, silt, pit, skin, tufa, tufaCol, lumps, knob, motes, algal, table, col, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K, SOLID } from '../base.js';
import { scatter, pebbles } from '../../engine/growth.js';

const C = col(3);
export const FLIP = { u: 13.4, b: -1.9 }, QUAD = { u: 11.0, b: 2.6 }, GLASS = { u: 10.8, b: -4.4 }, LINE = { u0: 14.6, u1: 18.4, b: 1.4 }, JARS = { u: 16.4, b: -4.8 }, PUPA = { u: 16.0, b: 5.0 };
export const Q = [[0, -.99, '石灰华'], [0, -.33, '有草的泥'], [0, .33, '砾石'], [0, .99, '光沙']];
const spots = [
  { id: 'flip', name: '翻得动的石头', u: FLIP.u, v: C + FLIP.b, ru: .5, rv: .6, rim: -1.15, h: 1.25, el: .68, stand: [FLIP.u - .85, C + FLIP.b + .8], fine: 2 },
  { id: 'quads', name: '四只方框', u: QUAD.u, v: C + QUAD.b, ru: .6, rv: 1.3, rim: -.92, h: 1.9, el: .84, stand: [QUAD.u - 1.1, C + QUAD.b + .3], fine: 2 },
  { id: 'eggs', name: '两面放大镜', u: GLASS.u, v: C + GLASS.b, ru: .5, rv: .8, rim: -.52, h: 1.3, el: .56, stand: [GLASS.u - .7, C + GLASS.b + 1.25] },
  { id: 'hatch', name: '颜色最深的蛹', u: PUPA.u, v: C + PUPA.b, ru: .5, rv: .6, rim: -1.32, h: 1.1, el: .56, stand: [PUPA.u - .8, C + PUPA.b - .9], fine: 2 },
  { id: 'ropeline', name: '往下的绳子', u: 16.6, v: C + LINE.b, ru: 2.1, rv: .6, rim: -1.55, h: 2.4, el: .84, stand: [15.8, C + LINE.b - 1.3] },
  { id: 'saltjars', name: '三只养虫瓶', u: JARS.u, v: C + JARS.b, ru: .5, rv: .8, rim: -1.22, h: 1.25, el: .62, stand: [JARS.u - .75, C + JARS.b + 1.2] }
];
const raw = (x, z, u, v) => ground(x, z, u, .7) + pit(u, v, 2, 3, .30) * sm(12, 18, u) + (noise(x * 1.1, 7, z * 1.1) - .5) * .06;
const sandy = (x, z, u, v) => sm(15.5, 19.5, u + (v - C) * .25 + (noise(x * .6, 3, z * .6) - .5) * 2.4);
const tint = (x, y, z, ny, lv, u, v) => { const c = mix(skin(x, y, z, ny), silt(x, y, z, ny), sm(-.4, -.8, y)), r = Math.sin((u + fbm(x * .8, 2, z * .8) * 1.6) * 13); return mix(c, r > .4 ? [186, 176, 144] : [158, 148, 118], sandy(x, z, u, v) * .75); };
// 石头：朝上绿茸茸，朝下褐色
export const mossy = (x, y, z, d, b) => mix(mix([124, 102, 70], [176, 162, 126], sm(-.5, .1, b)), [96, 122, 50], sm(.15, .55, b + (noise(x * 9, y * 9, z * 9) - .5) * .7) * .85).map(v => v * (1 - d * .4));
function* build(g, h, w) {
  yield* tufa(g, 9.2, C - 1.2, .45, .36, 131, 4); yield* tufa(g, 19.0, C - 2.6, .6, .40, 137, 4); yield* tufa(g, 9.6, C + 6.0, .45, .34, 143, 3);
  let n = 0; yield* scatter([7.6, 18.6, C - 6.4, C + 6.4], 900, 46, (x, z, y, u, v) => { const b = v - C; if (sandy(x, z, u, v) > .5 || [[FLIP, .75], [QUAD, 1.5], [GLASS, 1.2], [JARS, 1.2], [PUPA, .7], [{ u: 14.6, b: 3.1 }, .9]].some(([p, r]) => Math.hypot(u - p.u, b - p.b) < r) || Math.abs(b - LINE.b) < .5 && u > 14) return 0; const r = rr(.09, .24); knob(g, x, y + r * .45, z, r * 1.15, r * .8, r, n++ * 7.7, mossy, .019); if (r > .16) SOLID.push({ x, z, r: r * .8 }); for (let i = 0; i < 26 * r / .15; i++) { const a = rr(0, 6.28), q = r * rr(.2, .95); w.push(x + Math.cos(a) * q, y + r * (1.15 - .4 * (q / r) ** 2) + rr(0, .03), z + Math.sin(a) * q, rr(-.4, .4), .9, rr(-.4, .4), Math.cos(a), .3, Math.sin(a), rr(.012, .026), rr(.005, .010), 112 * rr(.7, 1.1), 142 * rr(.7, 1.1), 52, 1, K.LEAF, .25); } return 1; });
  // 四只方框：石灰华、草、砾石、沙，框里的幼虫和蛹密度照 1986 年数的比例
  for (const [i, [a, b]] of Q.entries()) { const [x0, z0] = XZ(QUAD.u + a, C + QUAD.b + b), y0 = height(x0, z0), on = (e, f) => { const [x, z] = XZ(QUAD.u + a + f, C + QUAD.b + b + e); return [x, height(x, z), z]; }; for (const [p, q] of [[[-.29, -.29], [.29, -.29]], [[-.29, .29], [.29, .29]], [[-.29, -.29], [-.29, .29]], [[.29, -.29], [.29, .29]]]) for (let t = 0; t <= 1.001; t += 1 / 28) { const [x, y, z] = on(lerp(p[0], q[0], t), lerp(p[1], q[1], t)); h.push(x, Math.max(y, y0 - .02) + .035, z, 0, 1, .3, .7, 0, p[1] === q[1] ? -.7 : .7, .015, .011, 214, 196, 150, 0, K.HARD, 0); }
    if (i === 0) for (let j = 0; j < 20; j++) { const [x, y, z] = on(((j % 5) - 2) * .108 + rr(-.015, .015), (Math.floor(j / 5) - 1.5) * .135 + rr(-.015, .015)); knob(g, x, y + .02, z, .062, .042, .066, j * 5.1, tufaCol, .016); } if (i === 1) for (let j = 0; j < 240; j++) { const [x, y, z] = on(rr(-.25, .25), rr(-.25, .25)), t = rr(0, 6.28); h.push(x, y + rr(.006, .03), z, rr(-.3, .3), 1, rr(-.3, .3), Math.cos(t), rr(-.1, .3), Math.sin(t), rr(.02, .045), .0045, 142 * rr(.7, 1.1), 126 * rr(.7, 1.1), 84, 0, K.HARD, 0); } if (i === 2) for (let j = 0; j < 90; j++) { const [x, y, z] = on(rr(-.25, .25), rr(-.25, .25)), r = rr(.010, .024), k = rr(.7, 1.1); h.in(x, y + r * .4, z, rr(0, 6)).ball(r, r * .7, r * .85, { c: [128 * k, 122 * k, 110 * k], d: [90 * k, 86 * k, 78 * k], grain: .15, f: 20 }, .010).out(); } if (i === 3) for (let j = 0; j < 500; j++) { const [x, y, z] = on(rr(-.27, .27), rr(-.27, .27)), k = rr(.85, 1.08); h.push(x, y + .005, z, 0, 1, 0, 1, 0, 0, .017, .015, 196 * k, 184 * k, 150 * k, 0, K.HARD, 0); } yield; }
  table(h, GLASS.u, C + GLASS.b, 1.35, .5, .30, [122, 110, 88]); table(h, JARS.u, C + JARS.b, 1.15, .5, .26, [122, 110, 88]);
  // 一路往下的绳，隔一段打一个结
  for (let u = LINE.u0; u <= LINE.u1; u += .016) { const [x, z] = XZ(u, C + LINE.b), y = height(x, z), k = Math.abs((u * 2) % 1 - .5) < .04; h.push(x, y + .045, z, 0, 1, .2, .7, 0, .7, .013, k ? .017 : .0075, ...(k ? [206, 104, 70] : [206, 190, 146]), 0, K.HARD, 0); } 
  yield* lumps(g, [7.3, 16, C - 6.7, C + 6.7], 2600, 260, (x, z, y, u, v) => sandy(x, z, u, v) < .4 && noise(x * .8, 9, z * .8) > .46 && !(Math.hypot(u - QUAD.u, (v - C - QUAD.b) * .7) < 1), .02, .06);
  yield* algal(w, [7.3, 18.6, C - 6.7, C + 6.7], 9000, 2000, (x, z, y, u, v) => { const q = fbm(x * .5 + 60, 4, z * .5); return q > .48 && sandy(x, z, u, v) < .4 && Math.hypot(u - QUAD.u, (v - C - QUAD.b) * .7) > 1.0 ? .6 + q : 0; });
  yield* pebbles(h, [15, 20.6, C - 6.7, C + 6.7], 1600, 260, () => rnd() < .5); motes(w, { u0: 7, u1: 21, v0: C - 7, v1: C + 7 }, 600, [186, 206, 170]);
}
export default { id: 'nursery', name: '幼虫石', start: [14.6, C + 3.1], raw, tint, spots, lights: [], build, stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .030 };
