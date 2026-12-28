// 溪水漂在湖上：溪在这里散开，细沙舌头一条条伸进湖里。水面上有一道看得见的线，里头是溪水，外头是湖水。
import { ground, skin, carve, brook, brookLv, riffles, tufaCol, lumps, foam, saltgrass, motes, willow, soft, col, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K } from '../base.js';
import { pebbles, scatter, grass } from '../../engine/growth.js';
import { limb } from '../../engine/land.js';

const C = col(0);
export const MOUTH = { u: 4.4, b: .4 }, PLUME = { u: 4.2, b: -2.6 }, DUCKS = { u: 5.0, b: 3.6 }, TIGER = [[-1.6, 2.2], [-.2, 3.3], [1.1, 2.3], [2.0, 3.6], [1.0, 4.9]];
const spots = [
  { id: 'twowaters', name: '两层水的地方', u: MOUTH.u, v: C + MOUTH.b, ru: .6, rv: .7, rim: .30, h: 1.3, el: .52, stand: [MOUTH.u - 1.0, C + MOUTH.b + 1.0] },
  { id: 'plumespot', name: '溪口的水面', u: PLUME.u, v: C + PLUME.b, ru: .8, rv: 1.0, rim: .02, h: 2.2, el: .56, stand: [PLUME.u - 1.3, C + PLUME.b + 1.0] },
  { id: 'ducks', name: '水面上那道线', u: DUCKS.u, v: C + DUCKS.b, ru: .8, rv: 1.2, rim: .02, h: 2.3, el: .54, stand: [DUCKS.u - 1.9, C + DUCKS.b - 1.2] }
];
// 沙舌：从溪口往外散开的几条
const lobe = (x, z, u, v) => { const a = Math.atan2(v - C + .5, u + 3.6), r = Math.hypot(v - C + .5, u + 3.6); return sm(.30, .85, Math.sin((a + (noise(x * .5, 3, z * .5) - .5) * .35) * 8.5 + .8) * .5 + .5) * sm(1.4, 3.0, r) * sm(10.6, 7.2, r) * sm(6.9, 5, Math.abs(v - C)); };
const raw = (x, z, u, v) => { const l = lobe(x, z, u, v); let h = ground(x, z, u, .7) + (l * .17 - .05) * sm(-3, -.5, u) * sm(7, 5.6, u); return carve(h, x, z, u, v, sm(4.8, 3.2, u)); };
const tint = (x, y, z, ny, lv, u, v) => { const l = lobe(x, z, u, v), d = brook.d(u, v), r = Math.sin((u * .9 + v * .25 + fbm(x * .8, 2, z * .8) * 1.4) * 17); let c = mix(skin(x, y, z, ny), r > .2 ? [184, 170, 138] : [160, 146, 116], sm(.1, .6, l) * .85 * sm(-4, -2, u)); c = mix(c, [112, 104, 84], sm(.16, .02, y) * sm(-.2, 0, y) * .5); return mix(c, noise(x * 7, 4, z * 7) > .5 ? [112, 106, 86] : [150, 140, 116], sm(1.2, .5, d) * sm(2.4, .5, u) * .8); };
function* build(g, h, w) {
  yield* riffles(w, -6.95, 2.2, 2400);
  yield* pebbles(h, [-7, 2.5, C - 2.6, C + 2.2], 9000, 1700, (x, z, y, u, v) => brook.d(u, v) < 1.5); yield* pebbles(h, [-7, 6.8, C - 6.8, C + 6.8], 3000, 420, (x, z, y, u, v) => lobe(x, z, u, v) < .3 && noise(x * .9, 4, z * .9) > .5);
  const P = (u, b, dy) => { const [x, z] = XZ(u, C + b); return [x, height(x, z) + dy, z]; }, W = { c: [168, 156, 138], d: [118, 108, 94], grain: .26, f: 7 }; limb(h, [P(.2, -4.9, .08), P(1.1, -3.9, .12), P(2.4, -3.5, .06)], .10, .05, W, .024); limb(h, [P(1.1, -3.9, .14), P(1.3, -4.4, .40), P(1.0, -4.8, .55)], .032, .014, W, .022); limb(h, [P(-2.2, 5.0, .05), P(-1.6, 5.9, .09), P(-1.7, 6.6, .05)], .06, .03, W, .024); yield;
  yield* scatter([-6.8, .4, C - 6.6, C + 6.6], 900, 58, (x, z, y, u, v) => { const d = brook.d(u, v); if (d < 1.3 || noise(x * .6 + 3, 2, z * .6) < .5 || Math.hypot(u + 3, v - C - 1.4) < .9 || TIGER.some(q => Math.hypot(u - q[0], v - C - q[1]) < .7)) return 0; willow(h, w, u, v, rr(.35, .8), 5 + (rnd() * 4 | 0)); return 1; });
  yield* grass(w, [-7, .2, C - 7, C + 7], 6000, 480, (x, z, y, u, v) => brook.d(u, v) > 1.0 && fbm(x * .7 + 15, 3, z * .7) > .48 && rnd() < sm(.6, -3, u) && !TIGER.some(q => Math.hypot(u - q[0], v - C - q[1]) < .6), { L0: .16, L1: .36, n: 26, r: .09, c0: [74, 100, 48], c1: [156, 168, 92] });
  yield* saltgrass(w, [-7, .6, C - 7, C + 7], 9000, 1900, (x, z, y, u, v) => brook.d(u, v) > 1.0 && fbm(x * .6 + 7, 8, z * .6) > .46 && rnd() < sm(1.0, -2, u) ? .9 : 0, { c0: [76, 100, 54], c1: [138, 156, 92] });
  // 冲下来的柳叶和小树枝，排在今天水边的一道线上
  yield* scatter([.5, 3.7, C - 6.8, C + 6.8], 26000, 1700, (x, z, y, u, v) => { if (Math.abs(y - .10 - .05 * noise(x, 3, z)) > .018 && Math.abs(y - .03) > .012) return 0; const a = rr(0, 6.28), k = rr(.7, 1.1), D = [[172, 144, 76], [124, 100, 62], [150, 146, 82], [94, 78, 56]][rnd() * 4 | 0], t = rnd() < .2; h.push(x, y + .010, z, rr(-.2, .2), 1, rr(-.2, .2), Math.cos(a), 0, Math.sin(a), t ? rr(.04, .08) : rr(.018, .034), t ? .006 : .0085, D[0] * k, D[1] * k, D[2] * k, 0, K.HARD, 0); return 1; });
  yield* lumps(g, [3.6, 6.7, C - 6.7, C + 6.7], 1600, 70, (x, z, y, u, v) => lobe(x, z, u, v) < .2, .025, .07); yield* foam(w, [-7, 6.9, C - 7, C + 7], 3600); motes(w, { u0: 2, u1: 7, v0: C - 7, v1: C + 7 }, 260, [196, 206, 176]);
  // 沙上的波纹，再撒一层亮沙
  yield* scatter([-1, 6.8, C - 6.7, C + 6.7], 9000, 5200, (x, z, y, u, v) => { if (lobe(x, z, u, v) < .35) return 0; const k = rr(.82, 1.1); h.push(x, y + .003, z, 0, 1, 0, 1, 0, 0, rr(.008, .018), rr(.006, .012), 196 * k, 180 * k, 146 * k, 0, K.HARD, 0); return 1; });
}
export default { id: 'delta', name: '溪水漂在湖上', start: [-2.6, C + 1.5], raw, tint, spots, lights: [], build, fill: brookLv, soft, stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .031 };
