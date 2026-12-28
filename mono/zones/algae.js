// 藻毯和绿球：宽阔的软泥底，黄绿、墨绿、褐色一片片的毯子，上头滚着大大小小的深绿绒球。
import { ground, silt, pit, skin, tufa, spire, tufaCol, lumps, knob, motes, algal, table, col, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K, SOLID } from '../base.js';
import { scatter } from '../../engine/growth.js';

const C = col(4);
export const BALL = { u: 13.8, b: -2.0 }, FLOC = { u: 16.4, b: 1.6 }, TANKS = { u: 10.9, b: 2.4 }, BENCH = { u: 11.0, b: -4.8 }, TRACK = { u: 16.6, b: -4.4 };
const spots = [
  { id: 'greenballs', name: '绿绒球', u: BALL.u, v: C + BALL.b, ru: .7, rv: .9, rim: -1.28, h: 1.6, el: .66, stand: [BALL.u - 1.0, C + BALL.b + 1.1], fine: 2 },
  { id: 'flocmud', name: '松松的絮泥', u: FLOC.u, v: C + FLOC.b, ru: .6, rv: .7, rim: -1.60, h: 1.4, el: .64, stand: [FLOC.u - .9, C + FLOC.b + .9], fine: 2 },
  { id: 'fourtanks', name: '四箱水', u: TANKS.u, v: C + TANKS.b, ru: .5, rv: 1.1, rim: -.62, h: 1.75, el: .60, stand: [TANKS.u - .9, C + TANKS.b + 1.7] },
  { id: 'algbench', name: '矮桌', u: BENCH.u, v: C + BENCH.b, ru: .5, rv: .8, rim: -.55, h: 1.35, el: .56, stand: [BENCH.u - .7, C + BENCH.b + 1.3] },
  { id: 'grazed', name: '啃过的毯子', u: TRACK.u, v: C + TRACK.b, ru: .6, rv: .8, rim: -1.60, h: 1.4, el: .82, stand: [TRACK.u - .95, C + TRACK.b + .9], fine: 2 }
];
const raw = (x, z, u, v) => ground(x, z, u, .7) + pit(u, v, 2, 4, .12) + (noise(x * 1.1, 7, z * 1.1) - .5) * .09;
const patch = (x, z) => [fbm(x * .42 + 2, 3, z * .42), fbm(x * .5 + 33, 6, z * .5)];
const tint = (x, y, z, ny, lv, u) => { const [a, b] = patch(x, z), f = noise(x * 5, 2, z * 5); let c = mix(skin(x, y, z, ny), silt(x, y, z, ny), sm(-.4, -.8, y)); c = mix(c, [112, 124, 46], sm(.46, .56, a) * .8); c = mix(c, [58, 78, 38], sm(.58, .66, a) * .85); c = mix(c, [124, 92, 48], sm(.52, .62, b) * .8); return mix(c, [c[0] * 1.22, c[1] * 1.2, c[2] * 1.1], sm(.55, .7, f) * .6); };
// 一颗绒球：四面长着短丝
export const fuzz = (w, x, y, z, R, sd, kind = K.LEAF, k0 = 1) => { const n = Math.round(R * R * 34000 * k0); for (let i = 0; i < n; i++) { const b = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - b * b), a = i * 2.39996, X = Math.cos(a) * q, Z = Math.sin(a) * q, e = .86 + .24 * noise(X * 3 + sd, b * 3, Z * 3), k = rr(.7, 1.15) * (.62 + .5 * (b * .5 + .5)), t = rr(-.5, .5); w.push(x + X * R * e, y + b * R * e, z + Z * R * e, X, b + .2, Z, -Z + t, t, X, rr(.016, .028), rr(.0045, .008), 74 * k, 116 * k, 46 * k, kind === K.LEAF ? 1 : 0, kind, 0); } };
function* build(g, h, w) {
  for (const [u, b, H, R, sd] of [[8.2, 5.8, 2.3, .48, 443], [8.0, -2.6, 1.9, .44, 449], [8.1, -5.9, 1.6, .40, 457], [10.3, -.9, 2.0, .46, 461], [17.2, 6.1, 1.9, .44, 463]]) yield* spire(g, u, C + b, H, R, sd, 3);
  yield* tufa(g, 9.0, C - 1.4, .4, .34, 171, 4); yield* tufa(g, 19.4, C + 4.6, .6, .40, 177, 4); yield* tufa(g, 19.0, C - 6.0, .5, .36, 183, 4);
  let n = 0; yield* scatter([7.6, 20.4, C - 6.5, C + 6.5], 2400, 120, (x, z, y, u, v) => { const b = v - C; if (noise(x * .7 + 5, 2, z * .7) < .46 || [[BALL, 1.15], [FLOC, .95], [TANKS, 1.7], [BENCH, 1.1], [TRACK, 1.0]].some(([p, r]) => Math.hypot(u - p.u, b - p.b) < r)) return 0; const R = rr(.04, .15) * (rnd() < .12 ? 1.5 : 1); fuzz(w, x, y + R * .86, z, R, n++ * 3.1); return 1; });
  // 毯子：厚的地方一层层鼓起来，边上翘着
  yield* algal(w, [7.3, 20.7, C - 6.8, C + 6.8], 14000, 5200, (x, z, y, u, v) => { const [a, b] = patch(x, z); if (Math.hypot(u - TRACK.u, v - C - TRACK.b) < .95 || Math.hypot(u - FLOC.u, v - C - FLOC.b) < .8) return 0; return a > .47 ? .7 + a : b > .56 ? .8 : 0; }, [[112, 130, 46], [78, 100, 40], [132, 104, 54], [92, 118, 44]]);
  yield* scatter([7.3, 20.7, C - 6.8, C + 6.8], 9000, 900, (x, z, y) => { const [a] = patch(x, z); if (Math.abs(a - .50) > .03) return 0; const t = rr(0, 6.28), k = rr(.8, 1.15); for (let i = 0; i < 9; i++) { const f = i / 8 - .5; w.push(x + Math.cos(t) * f * .12, y + .02 + .03 * (1 - 4 * f * f) + rr(0, .01), z + Math.sin(t) * f * .12, 0, 1, .3, Math.cos(t), 0, Math.sin(t), .014, .016, 104 * k, 126 * k, 48 * k, 1, K.LEAF, .15); } return 1; });
  // 絮泥那一片
  yield* scatter([FLOC.u - 1, FLOC.u + 1, C + FLOC.b - 1.1, C + FLOC.b + 1.1], 6000, 3400, (x, z, y, u, v) => { const d = Math.hypot(u - FLOC.u, (v - C - FLOC.b) * .9) + (noise(x * 3, 5, z * 3) - .5) * .4; if (d > .95) return 0; const k = rr(.94, 1.04) * lerp(.62, 1.05, sm(.3, .7, fbm(x * 3.2, 8, z * 3.2))); w.push(x, y + rr(.004, .030) + .05 * sm(.45, .7, fbm(x * 3.2, 8, z * 3.2)), z, rr(-.2, .2), 1, rr(-.2, .2), 1, 0, 0, rr(.030, .052), rr(.026, .042), 122 * k, 122 * k, 92 * k, 1, K.LEAF, .05); return 1; });
  // 啃的那片绿毯，平平的一层
  yield* scatter([TRACK.u - 1.1, TRACK.u + 1.1, C + TRACK.b - 1.2, C + TRACK.b + 1.2], 5200, 3600, (x, z, y, u, v) => { if (Math.hypot(u - TRACK.u, (v - C - TRACK.b) * .85) > 1 + .15 * noise(x * 3, 2, z * 3)) return 0; const k = rr(.72, 1.12), a = rr(0, 6.28); w.push(x, y + rr(.003, .010), z, rr(-.2, .2), 1, rr(-.2, .2), Math.cos(a), 0, Math.sin(a), rr(.018, .030), rr(.010, .018), 92 * k, 122 * k, 46 * k, 1, K.LEAF, .03); return 1; });
  table(h, BENCH.u, C + BENCH.b, 1.35, .5, .32, [118, 108, 84]); table(h, TANKS.u, C + TANKS.b, 1.95, .52, .22, [118, 108, 84]);
  yield* lumps(g, [7.3, 20.6, C - 6.7, C + 6.7], 2200, 130, (x, z) => noise(x * .8, 9, z * .8) > .58, .03, .09); motes(w, { u0: 7, u1: 21, v0: C - 7, v1: C + 7 }, 650, [176, 206, 150]);
}
export default { id: 'algae', name: '藻毯和绿球', start: [14.0, C + .4], raw, tint, spots, lights: [], build, stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .030 };
