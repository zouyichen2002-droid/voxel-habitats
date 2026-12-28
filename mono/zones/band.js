// 碱蝇的黑带：平缓的泥岸，几块矮石灰华伸到水里。水边一条不到一米宽的黑带，会动。
import { ground, skin, tufaCol, tufa, knob, lumps, foam, crust, saltgrass, motes, soft, col, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K, SOLID, front } from '../base.js';
import { pebbles, scatter } from '../../engine/growth.js';
import { at } from '../../engine/props.js';

const C = col(3);
export const ROCK = { u: 4.75, b: -2.55, H: .62, R: .50 }, DESK = { u: 1.35, b: 3.0 }, RIDGE = { u: 2.62, b: .1 }, PAN = { u: 3.95, b: 4.9 }, WOLF = { u: 1.7, b: -4.75 }, EDGE = { u: 3.35, b: .9 };
const spots = [
  { id: 'edge', name: '黑带', u: EDGE.u, v: C + EDGE.b, ru: .6, rv: .9, rim: .02, h: 1.45, el: .72, stand: [EDGE.u - 1.1, C + EDGE.b + .7], fine: 2 },
  { id: 'step', name: '伸进水里的石头', u: ROCK.u + .05, v: C + ROCK.b, ru: .6, rv: .7, rim: .02, h: 1.35, el: .52, stand: [ROCK.u - .75, C + ROCK.b + 1.2], fine: 2 },
  { id: 'bowls', name: '两只碗', u: DESK.u, v: C + DESK.b, ru: .5, rv: .7, rim: .62, h: 1.2, el: .80, stand: [DESK.u - .9, C + DESK.b + .5] },
  { id: 'windrow', name: '褐色的线', u: RIDGE.u, v: C + RIDGE.b - 1.2, ru: .5, rv: .7, rim: .17, h: 1.15, el: .78, stand: [RIDGE.u - .8, C + RIDGE.b - .6], fine: 2 },
  { id: 'tray', name: '柳条盘', u: PAN.u, v: C + PAN.b, ru: .55, rv: .6, rim: .05, h: 1.35, el: .78, stand: [PAN.u - .95, C + PAN.b - .4], fine: 2 },
  { id: 'dark', name: '夜里的沙滩', u: WOLF.u, v: C + WOLF.b, ru: .7, rv: .8, rim: .30, h: 1.7, el: .72, stand: [WOLF.u - .95, C + WOLF.b + .7], fine: 2 }
];
const T = [[ROCK.u, ROCK.b, ROCK.H, ROCK.R, 5.7, 5], [5.9, .9, .55, .42, 12.2, 4], [3.9, -5.2, .48, .40, 19.6, 4], [6.2, 3.4, .60, .40, 24.9, 4], [6.4, -4.9, .52, .42, 31.4, 3], [-1.8, 5.3, .70, .42, 37.1, 4], [-4.2, -3.4, .85, .40, 44.7, 4]];
const raw = (x, z, u, v) => { let h = ground(x, z, u, .7); const r = Math.abs(u - RIDGE.u - .25 * Math.sin((v - C) * .7) - (noise(v * .9, 3, 1) - .5) * .5); h += .06 * sm(.34, .06, r) + .045 * sm(.3, .05, Math.abs(u - 1.05 - .3 * Math.sin(v * .5))); for (const [a, b, , R] of T) h += .10 * sm(R * 2.4, R * .8, Math.hypot(u - a, v - C - b)); return h; };
const tint = (x, y, z, ny, lv, u, v) => {
  let c = skin(x, y, z, ny); const a = fbm(x * .8 + 4, 3, z * .8), b = noise(x * 4.2, 2, z * 4.2); c = mix(c, [104, 100, 82], sm(.45, .12, y + (a - .5) * .3) * sm(-.5, -.1, y) * .7); c = mix(c, b > .5 ? [98, 104, 62] : [78, 88, 58], sm(-.02, -.2, y) * .6);
  { const wet = sm(.62, .18, y + (a - .5) * .5) * sm(-.35, -.05, y), st = noise(u * 5 + a * 6, 9, v * .7); c = mix(c, mix([78, 72, 62], [58, 55, 50], sm(.35, .65, st)), wet * .88); c = mix(c, [150, 146, 134], sm(.66, .76, st) * wet * .35); }
  c = mix(c, [96, 70, 46], sm(.30, .06, Math.abs(u - RIDGE.u - .25 * Math.sin((v - C) * .7) - (noise(v * .9, 3, 1) - .5) * .5)) * .7); let d = 9; for (const [e, f, , R] of T) d = Math.min(d, Math.hypot(u - e, v - C - f) / R); return mix(c, tufaCol(x, y, z, 0, ny), sm(2.4, 1.2, d + (noise(x * 3, 6, z * 3) - .5) * 1.2) * .8);
};
export const SIDE = {};
function* build(g, h, w) {
  for (const [u, b, H, R, sd, n] of T) yield* tufa(g, u, C + b, H, R, sd, n, { top: .75 }); SIDE.f = y => front(g, ROCK.u, C + ROCK.b + .06, y, .04); SIDE.P = []; for (let y = .34; y > -.46; y -= .04) SIDE.P.push([SIDE.f(y), y]);
  // 岸上一道道蛹壳堆成的线
  yield* scatter([.4, 3.2, C - 7, C + 7], 26000, 5200, (x, z, y, u, v) => { const r = Math.abs(u - RIDGE.u - .25 * Math.sin((v - C) * .7) - (noise(v * .9, 3, 1) - .5) * .5), q = Math.abs(u - 1.05 - .3 * Math.sin(v * .5)); if (rnd() > Math.max(sm(.26, .02, r), sm(.18, .02, q) * .5)) return 0; const a = rr(0, 6.283), k = rr(.75, 1.15), C0 = [[142, 98, 56], [118, 80, 46], [168, 124, 76]][rnd() * 3 | 0], up = rr(.004, .022); h.push(x, y + up, z, rr(-.5, .5), 1, rr(-.5, .5), Math.cos(a), 0, Math.sin(a), .0150, .0068, C0[0] * k, C0[1] * k, C0[2] * k, 0, K.BODY, 0); return 1; });
  // 小桌子：两只碗搁在上面
  { at(h, DESK.u, C + DESK.b, 0); const wd = { c: [138, 118, 92], d: [104, 88, 68], grain: .16, f: 4 }; for (const [a, b] of [[-.42, -.22], [.42, -.22], [-.42, .22], [.42, .22]]) h.in(a, -.05, b).cyl(.022, .020, .42, wd, .022).out(); for (let i = 0; i < 4; i++) h.in(0, .36, -.21 + i * .14, 0, 0, rr(-.01, .01)).box(1.02, .028, .132, wd, .024, '+').out(); h.out(); const [x, z] = XZ(DESK.u, C + DESK.b); SOLID.push({ x: x + .2, z: z - .2, r: .3 }, { x: x - .2, z: z + .2, r: .3 }); yield; }
  yield* lumps(g, [-6.6, 6.7, C - 6.7, C + 6.7], 4200, 420, (x, z, y, u, v) => { let d = 9; for (const [a, b, , R] of T) d = Math.min(d, Math.hypot(u - a, v - C - b) / R); return d < 3.2 && d > .9 && rnd() < sm(3.2, 1.3, d); }, .025, .09);
  yield* saltgrass(w, [-7, -.6, C - 7, C + 7], 12000, 2600, (x, z, y) => { const q = fbm(x * .6 + 7, 8, z * .6); return q > .47 && y > .62 ? .7 + q * .6 : 0; });
  yield* crust(h, [-4, 1.6, C - 7, C + 7], 2600, 620, (x, z, y) => y > .28 && y < 1.1 && noise(x * .8 + 4, 3, z * .8) > .55 ? 1 : 0); yield* pebbles(h, [-7, 6.8, C - 7, C + 7], 3000, 420, (x, z) => noise(x * .9, 4, z * .9) > .55); yield* foam(w, [-7, 6.9, C - 7, C + 7], 7200); motes(w, { u0: -7, u1: 7, v0: C - 7, v1: C + 7 }, 260);
}
export default { id: 'band', name: '碱蝇的黑带', start: [.4, C + .2], raw, tint, spots, lights: [], build, soft, stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .030 };
