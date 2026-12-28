// 石灰华塔林：在湖底长起来的石头塔，水退了才看得见。1941 年只有最高几座露个尖。
import { ground, skin, tufaCol, tufa, spire, arch, front, knob, lumps, foam, crust, saltgrass, motes, bubbles, soft, col, XZ, height, mix, sm, fbm, noise, rnd, rr, K, SOLID } from '../base.js';
import { pebbles } from '../../engine/growth.js';
import { stick } from '../../engine/coast.js';

const C = col(2);
export const PIPE = { u: -1.55, b: -3.5, H: .66, R: .46, open: .15 }, SPRING = { u: 4.05, b: 1.05 }, LONE = { u: 5.35, b: -3.1, H: 2.75, R: .54 }, HOLES = { u: -2.5, b: 1.35, H: 3.4, R: .84 }, OLD = { u: -5.5, b: 4.6, H: 1.15, R: .62 };
const top = o => ground(...XZ(o.u, C + o.b), o.u) + o.H;
export const XT = [[-.30, .50, .3], [-.05, .60, -.4], [.22, .52, .9], [.34, .72, -.9], [-.18, .78, 1.3], [.08, .84, .1]], HO = [[0, 0], [-.24, .20], [.26, -.13], [.05, .36], [-.17, -.24]], FRONT = { x: [], h: [] };
const spots = [
  { id: 'pipe', name: '断了顶的塔', u: PIPE.u, v: C + PIPE.b, ru: .4, rv: .4, rim: 1.27, h: 1.15, el: .92, stand: [PIPE.u + .95, C + PIPE.b + .55], fine: 1 },
  { id: 'seep', name: '塔脚的水', u: SPRING.u, v: C + SPRING.b, ru: .7, rv: .9, rim: -.02, h: 1.75, el: .82, stand: [SPRING.u - .2, C + SPRING.b + 1.35], fine: 3 },
  { id: 'holes', name: '塔腰上的窟窿', u: HOLES.u + .7, v: C + HOLES.b, ru: .6, rv: .7, rim: 1.35, h: 2.3, el: .48, stand: [HOLES.u + 1.55, C + HOLES.b + 1.5], up: 1 },
  { id: 'nest', name: '独塔顶上的树枝堆', u: LONE.u, v: C + LONE.b, ru: .6, rv: .7, rim: 2.55, h: 2.6, el: .46, stand: [LONE.u - .1, C + LONE.b + 1.7], up: 1 },
  { id: 'old', name: '高处的老塔', u: OLD.u + .5, v: C + OLD.b, ru: .5, rv: .6, rim: 1.95, h: 1.35, el: .60, stand: [OLD.u + .6, C + OLD.b - 1.55], up: 1 },
  { id: 'flank', name: '塔身', u: .95, v: C - .55, ru: .5, rv: .5, rim: 1.0, h: 1.25, el: .56, stand: [1.35, C + .75], up: 1 }
];
// [u, 离正中多远, 高, 粗, 随机数, 几根小的]
const T = [[HOLES.u, HOLES.b, HOLES.H, HOLES.R, 3.1, 5], [.35, -.6, 2.35, .52, 8.4, 5], [LONE.u, LONE.b, LONE.H, LONE.R, 14.2, 3], [2.05, 4.1, 1.95, .44, 21.5, 4], [3.1, -5.5, 1.55, .42, 33.8, 4], [-.9, 5.6, 2.75, .56, 39.4, 4], [5.7, 3.9, 2.3, .46, 45.1, 3], [6.2, -5.9, 1.9, .42, 52.6, 3], [2.55, -2.15, .72, .30, 58.2, 2], [6.3, .3, .58, .34, 63.9, 2], [-4.4, 2.3, .60, .30, 69.5, 2]];
// 后头连成一片的墙：高高矮矮挤着，中间留一个拱门
const W = [[-5.1, -6.3, 2.2, .50, 101, 3], [-4.8, -5.5, 3.1, .60, 113, 4], [-5.0, -4.6, 3.9, .68, 127, 4], [-4.7, -3.0, 3.5, .64, 139, 4], [-5.0, -2.15, 2.7, .54, 151, 3], [-4.6, -1.4, 1.7, .44, 163, 3], [-6.5, 2.9, 2.5, .54, 171, 3], [-6.45, 5.9, 2.9, .58, 183, 4]];
T.push(...W);
const raw = (x, z, u, v) => { let h = ground(x, z, u); for (const [a, b, , R] of T) { const d = Math.hypot(u - a, v - C - b); if (d < R * 3) h += .16 * sm(R * 2.6, R * .8, d) * (.6 + .8 * noise(x * 3, 2, z * 3)); } const s = Math.hypot(u - SPRING.u, v - C - SPRING.b); return h - .10 * sm(.55, .15, s); };
const tint = (x, y, z, ny, lv, u, v) => { let c = skin(x, y, z, ny), d = 9; for (const [a, b, , R] of T) d = Math.min(d, Math.hypot(u - a, v - C - b) / R); c = mix(c, tufaCol(x, y, z, noise(x * 9, 3, z * 9) > .62 ? .5 : 0, ny), sm(3.0, 1.3, d + (noise(x * 2.2, 6, z * 2.2) - .5) * 1.4) * .85); return mix(c, [206, 214, 196], sm(.42, .1, Math.hypot(u - SPRING.u, v - C - SPRING.b)) * .5); };
function* build(g, h, w) {
  for (const [u, b, H, R, sd, n] of T) yield* H > 1.5 ? spire(g, u, C + b, H, R, sd, n) : tufa(g, u, C + b, H, R, sd, n);
  { const y = (u, b, k) => height(...XZ(u, C + b)) + k; yield* arch(g, [-4.75, C - 4.25, y(-4.75, -4.25, 1.75)], [-4.6, C - 3.25, y(-4.6, -3.25, 1.7)], .42, .24, 7.3); yield* arch(g, [-2.35, C + 2.0, y(-2.35, 2, 1.55)], [-1.9, C + 3.05, y(-1.9, 3.05, .05)], .55, .20, 21.9); yield* arch(g, [5.65, C + 4.3, y(5.6, 4.3, 1.15)], [5.9, C + 5.35, y(5.9, 5.35, .05)], .5, .17, 33.1); SOLID.push({ x: XZ(-1.9, C + 3.05)[0], z: XZ(-1.9, C + 3.05)[1], r: .25 }); }
  yield* tufa(g, PIPE.u, C + PIPE.b, PIPE.H, PIPE.R, 77.7, 4, { open: PIPE.open, top: .72 });
  yield* tufa(g, OLD.u, C + OLD.b, OLD.H, OLD.R, 88.1, 5, { top: .7 });
  { const f = (o, L, y0) => L.map(([b, y]) => front(g, o.u, C + o.b + b, y0 + y)); FRONT.x = f(OLD, XT, height(...XZ(OLD.u, C + OLD.b))); FRONT.h = f(HOLES, HO, 1.42); }
  { // 倒了的一截塔，躺在水边
    const [x, z] = XZ(2.5, C + 1.55); for (let i = 0; i < 16; i++) { const t = i / 15, X = x + t * .84 + rr(-.04, .04), Z = z - t * .56 + rr(-.05, .05), r = rr(.13, .21) * (1 - t * .3); knob(g, X, height(X, Z) + r * .5, Z, r * 1.2, r, r, i * 5.3 + 2); } SOLID.push({ x: x + .15, z: z - .1, r: .22 }, { x: x + .6, z: z - .4, r: .2 }); yield;
  }
  { // 独塔顶上的窝：一堆枯枝
    const [x, z] = XZ(LONE.u, C + LONE.b), y = height(x, z) + LONE.H - .16; for (let i = 0; i < 150; i++) { const a = rr(0, 6.283), r = rr(.10, .40), l = rr(.16, .36), t = a + 1.57 + rr(-.5, .5), X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, Y = y + rr(0, .20) * (1 - r * .8) + r * .22; h.seg([X - Math.cos(t) * l / 2, Y + rr(-.02, .03), Z - Math.sin(t) * l / 2], [X + Math.cos(t) * l / 2, Y + rr(-.02, .05), Z + Math.sin(t) * l / 2], .009, .006, { c: [142, 122, 98], d: [104, 86, 68], f: 6 }, .022, true); } yield; }
  yield* lumps(g, [-6.6, 6.6, C - 6.7, C + 6.7], 5200, 360, (x, z, y, u, v) => { let d = 9; for (const [a, b, , R] of T) d = Math.min(d, Math.hypot(u - a, v - C - b) / R); return d < 3.6 && d > .9 && Math.hypot(u - SPRING.u, v - C - SPRING.b) > .4 && rnd() < sm(3.6, 1.4, d); }, .025, .10);
  yield* pebbles(h, [-7, 6.8, C - 7, C + 7], 5000, 700, (x, z, y) => noise(x * .9, 4, z * .9) > .5);
  yield* saltgrass(w, [-7, -2.6, C - 7, C + 7], 9000, 1000, (x, z, y, u) => { const q = fbm(x * .7, 8, z * .7); return q > .53 && y > .75 ? .7 + q * .5 : 0; });
  yield* crust(h, [-5, 2.8, C - 7, C + 7], 2600, 500, (x, z, y) => y > .16 && y < 1.2 && noise(x * .8 + 4, 3, z * .8) > .6 ? 1 : 0);
  yield* foam(w, [-7, 6.8, C - 7, C + 7], 5200);
  { const [x, z] = XZ(SPRING.u, C + SPRING.b); bubbles(h, x, height(x, z), z, 26, .05, .3); }
  motes(w, { u0: -7, u1: 7, v0: C - 7, v1: C + 7 }, 300);
}
export default { id: 'grove', name: '石灰华塔林', start: [1.0, C + .95], raw, tint, spots, lights: [], build, soft, stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .036, lift: 1.35, liftDive: .8, bake: [-1.0, 5.6] };
export { top, T };
