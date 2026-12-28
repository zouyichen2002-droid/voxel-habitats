// 泉水草地：中间一汪浅水塘，塘边一圈鲜绿的灯心草，往外是灰绿的盐草，再往外地面泛白。左后头一眼小泉，顺着细沟流下来。
import { silk, froth, ground, skin, saltgrass, crust, shrub, GREASE, lumps, tufaCol, col, XZ, height, mix, lerp, clamp, sm, fbm, noise, rnd, rr, K, SOLID } from '../base.js';
import { scatter, pebbles, grass } from '../../engine/growth.js';
import { turf, flower, limb } from '../../engine/land.js';

const C = col(1);
export const POND = { u: -12.6, b: -.9, a: 1.75, c: 2.55, y: 2.30 }, SPRING = { u: -18.0, b: -3.3, y: 3.02 }, SOFT = { u: -9.5, b: .9 }, SALT = { u: -8.6, b: -3.6 }, SOD = { u: -11.2, b: 4.4 }, PIT = { u: -9.0, b: 4.2 }, EDGE = { u: -10.95, b: -1.7 }, FLIES = { u: -12.2, b: 2.55 };
const rill = t => [lerp(SPRING.u, POND.u - 1.2, t), lerp(SPRING.b, POND.b - .9, t) + .45 * Math.sin(t * 5.2)];
export const RILL = rill(.52), RY = 2.80;
const spots = [
  { id: 'rillspot', name: '泉沟', u: RILL[0], v: C + RILL[1], ru: .5, rv: .6, rim: RY + .16, h: 1.05, el: .56, stand: [RILL[0] + .75, C + RILL[1] - 1.05], up: 1 },
  { id: 'pondedge', name: '塘边', u: EDGE.u - .55, v: C + EDGE.b, ru: .6, rv: .8, rim: POND.y, h: 1.4, el: .66, stand: [EDGE.u + .45, C + EDGE.b - .9], dep: .16, fine: 2 },
  { id: 'pondflies', name: '塘边的湿泥', u: FLIES.u, v: C + FLIES.b, ru: .6, rv: .8, rim: 2.44, h: 1.5, el: .70, stand: [FLIES.u + .25, C + FLIES.b + 1.5], fine: 2 },
  { id: 'softsoil', name: '塘边的松土', u: SOFT.u, v: C + SOFT.b, ru: .5, rv: .6, rim: 2.18, h: 1.15, el: .62, stand: [SOFT.u + .75, C + SOFT.b - .95], fine: 2 },
  { id: 'saltleaf', name: '一株盐草', u: SALT.u, v: C + SALT.b, ru: .4, rv: .5, rim: 2.20, h: .95, el: .52, stand: [SALT.u + .75, C + SALT.b + .85] },
  { id: 'sod', name: '一块草皮', u: SOD.u, v: C + SOD.b, ru: .5, rv: .6, rim: 2.44, h: 1.15, el: .66, stand: [SOD.u - .2, C + SOD.b - 1.2], fine: 2 },
  { id: 'digpit', name: '泛白的草地', u: PIT.u, v: C + PIT.b, ru: .5, rv: .6, rim: 2.10, h: 1.05, el: .74, stand: [PIT.u + .45, C + PIT.b - 1.05], fine: 2 }
];
export const pondD = (x, z, u, v) => Math.hypot((u - POND.u) / POND.a, (v - C - POND.b) / POND.c) + (noise(x * .9, 3, z * .9) - .5) * .30;
const rillD = (u, v) => { let d = 9, t0 = 0; for (let i = 0; i <= 40; i++) { const t = i / 40, [a, b] = rill(t), q = Math.hypot(u - a, v - C - b); if (q < d) { d = q; t0 = t; } } const [a, b] = rill(t0), [e, f] = rill(t0 + .02), g = e - a, k = f - b; return [d, clamp(t0 + Math.max(-.0125, Math.min(.0125, ((u - a) * g + (v - C - b) * k) / (g * g + k * k) * .02)))]; };
const rillY = t => lerp(SPRING.y, POND.y + .02, sm(0, 1, t)), stepY = t => rillY(t) + .012;
export const rillS = (u, v) => stepY(wob(rillD(u, v)[1], u, v));
const wob = (t, u, v) => t + (noise(u * 2, 3, v * 3.4) - .5) * .09;
const near = (u, v) => u < POND.u + .4 && u > SPRING.u - 1.2 && v < C + POND.b + 1.2 && v > C + SPRING.b - 1.4;
const raw = (x, z, u, v) => { let h = ground(x, z, u, .7), p = pondD(x, z, u, v); h = lerp(h, POND.y + .09 + .10 * sm(1.1, 1.8, p) + Math.max(0, POND.u - u) * .05, sm(1.95, 1.2, p)); h = lerp(h, POND.y - .30 * (1 - Math.min(1, p) ** 2) - .015, sm(1.06, .98, p)); if (near(u, v)) { const [d, t] = rillD(u, v), W = .24 + .16 * sm(.12, 0, t) + (noise(x * 3, 2, z * 3) - .5) * .1, y = rillY(t); if (d < W + .8 && p > .95) { h = lerp(h, y + .07, sm(W + .8, W + .1, d)); if (d < W) h = y - .12 * (1 - (d / W) ** 2) - .01; } } h += (noise(x * 3, 5, z * 3) - .5) * .045 * sm(1, 1.3, p); const s = Math.hypot(u - PIT.u, v - C - PIT.b); return h - .16 * sm(.24, .15, s); };
const fill = (u, v) => { const [x, z] = XZ(u, v), p = pondD(x, z, u, v); if (p < 1.04) return POND.y; if (near(u, v)) { const [d, t] = rillD(u, v); if (d < .44 && p > 1) return Math.max(POND.y, Math.floor(rillS(u, v) / .004) * .004); } return -9; };
const wetness = (x, z, u, v) => { let d = pondD(x, z, u, v) - 1; if (near(u, v)) d = Math.min(d, (rillD(u, v)[0] - .28) * .8); return d; };
const tint = (x, y, z, ny, lv, u, v) => { const d = wetness(x, z, u, v), a = fbm(x * .8, 2, z * .8), b = noise(x * 3.2, 4, z * 3.2); let c = mix([150, 138, 112], [122, 112, 88], sm(.38, .62, a)); c = mix(c, [220, 216, 204], sm(.8, 1.7, d) * sm(.44, .60, noise(x * 1.1 + 5, 3, z * 1.1)) * .85); c = mix(c, [88, 92, 56], sm(.75, .1, d) * .8); c = mix(c, [54, 50, 40], sm(.12, -.04, d)); if (d < 0) c = mix([66, 64, 48], [102, 104, 66], sm(.4, .66, b)); if (d < .02 && near(u, v)) c = mix(c, mix([196, 178, 132], [150, 142, 100], sm(.35, .7, b)), sm(.34, .16, rillD(u, v)[0]) * sm(1.0, 1.12, pondD(x, z, u, v)) * .9); const s = Math.hypot(u - PIT.u, v - C - PIT.b); c = mix(c, [36, 34, 30], sm(.23, .17, s)); return mix(c, skin(x, y, z, ny), sm(-8.0, -7, u) * .8); };
const keep = (u, v, r = .5) => spots.some(p => Math.hypot(u - p.u, v - p.v) < r || Math.hypot(u - p.stand[0], v - p.stand[1]) < .45);
// 香蒲：宽叶子，褐色的棒
function cattail(h, w, u, v, H) { const [x, z] = XZ(u, v), y = height(x, z); for (let i = 0; i < 7; i++) { const a = i * 2.4, l = H * rr(.75, 1.05), dx = Math.cos(a) * rr(.08, .26), dz = Math.sin(a) * rr(.08, .26), S = Math.round(l / .06), k = rr(.86, 1.1); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(x + dx * f * f * l, y + l * f * (1 - .1 * f), z + dz * f * f * l, .7, .1, .7, dx * f, 1, dz * f, l / S * .62, .0125 * (1.1 - f * .7), lerp(66, 142, f) * k, lerp(96, 160, f) * k, lerp(46, 84, f) * k, 1, K.GRASS, Math.min(.9, f * l)); } } const T = H * 1.02; limb(h, [[x, y, z], [x + .01, y + T * .6, z], [x + .02, y + T * 1.08, z]], .0055, .004, { c: [140, 140, 86], d: [110, 110, 66] }, .03); h.in(x + .015, y + T * .86, z).cyl(.021, .021, .16, { c: [112, 72, 44], d: [84, 54, 34], grain: .2 }, .015).out(); }
function* build(g, h, w) {
  // 灯心草：贴着水的一圈，密密的
  yield* grass(w, [-18.8, -8.6, C - 5.4, C + 4.4], 26000, 800, (x, z, y, u, v) => { const d = wetness(x, z, u, v); return d > -.02 && d < .62 && rnd() < sm(.62, .05, d) && !keep(u, v, .58); }, { L0: .26, L1: .50, n: 30, r: .075, c0: [48, 78, 36], c1: [116, 148, 66] });
  // 泉沟：水浅，透得见底，面上只有几根顺着淌的亮丝
  for (let i = 0; i < 2600; i++) { const t = rnd(), [a, b] = rill(t), [e, f] = rill(t + .02), dx = e - a, dy = f - b, m = Math.hypot(dx, dy), q = rr(-1, 1) * .24, u = a - dy / m * q, v = C + b + dx / m * q, [x, z] = XZ(u, v); if (pondD(x, z, u, v) < 1.06 || rillD(u, v)[0] > .27 || noise(u * 3, 5, v * 6) < .42 || height(x, z) > rillS(u, v) - .015) continue; const k = rr(.7, 1.05), c = rnd() < .5 ? [120 * k, 142 * k, 126 * k] : [184 * k, 202 * k, 188 * k]; silk(w, u, v, rillS, dx, dy, rr(.016, .055), rr(.0010, .0022), c, rr(.04, .12)); } yield;
  for (let i = 0; i < 26; i++) { const t = rr(.06, .94), [a, b] = rill(t), [e, f] = rill(t + .02), dx = e - a, dy = f - b, m = Math.hypot(dx, dy), q = rr(-.17, .17), u = a - dy / m * q, v = C + b + dx / m * q, [x, z] = XZ(u, v), r = rr(.018, .042), k = rr(.75, 1.05); if (pondD(x, z, u, v) < 1.1) continue; h.in(x, height(x, z) + r * .4, z, rr(0, 6)).ball(r * 1.2, r * .8, r, { c: [142 * k, 134 * k, 112 * k], d: [104 * k, 98 * k, 82 * k], grain: .16, f: 12 }, .0095).out(); if (height(x, z) + r > rillS(u, v) - .03) froth(w, u, v, r, rillS, dx, dy, 6); }
  // 水葱和香蒲，站在水里
  yield* grass(w, [-14.4, -11.2, C - 3.4, C + 1.8], 3000, 34, (x, z, y, u, v) => { const p = pondD(x, z, u, v); return p > .55 && p < .95 && (v - C) > -.6 && !keep(u, v, .7); }, { L0: .55, L1: .85, n: 16, r: .12, c0: [54, 84, 52], c1: [112, 140, 78] });
  yield* scatter([-14.6, -11, C - 3.6, C + 2], 900, 26, (x, z, y, u, v) => { const p = pondD(x, z, u, v); if (p < .72 || p > 1.05 || u > POND.u + .3 || keep(u, v, .7)) return 0; cattail(h, w, u, v, rr(.75, 1.1)); return 1; });
  // 盐草和白壳
  yield* saltgrass(w, [-20.8, -7.1, C - 6.9, C + 6.9], 26000, 4500, (x, z, y, u, v) => { const d = wetness(x, z, u, v), q = fbm(x * .7, 8, z * .7); return d > .35 && q > .44 && !keep(u, v, .26) && rnd() < sm(3.6, .8, d) + .25 ? .75 + q * .5 : 0; });
  yield* crust(h, [-20.8, -7.1, C - 6.9, C + 6.9], 9000, 1150, (x, z, y, u, v) => wetness(x, z, u, v) > .9 && noise(x * 1.1 + 5, 3, z * 1.1) > .50 ? 1 : 0);
  yield* turf(w, [-19.6, -8.6, C - 5.5, C + 4.6], 9000, 1200, (x, z, y, u, v) => { const d = wetness(x, z, u, v); return d > .02 && d < 1.0 && !keep(u, v, .3); }, { L: .11, c0: [62, 88, 42], c1: [142, 158, 82] });
  // 水牛果：灰绿的高丛，枝上一粒粒红的
  for (const [u, b, R, H] of [[-19.6, 1.6, .62, 1.15], [-19.0, 3.4, .55, .95], [-16.6, 5.6, .55, .9], [-19.8, -5.6, .6, 1.05], [-15.4, -5.9, .5, .8], [-17.4, 3.0, .42, .7]]) { shrub(h, w, u, C + b, R, H, (e, q) => mix([98, 114, 88], [168, 178, 150], sm(-.3, .8, e)), { n: 6 }); const [x, z] = XZ(u, C + b), y = height(x, z); for (let i = 0; i < 70; i++) { const a = rr(0, 6.28), e = rr(.5, 1.0) * R, k = rr(.85, 1.1); w.push(x + Math.cos(a) * e, y + H * rr(.4, 1.0), z + Math.sin(a) * e, 0, .5, .7, 1, 0, 0, .0125, .0115, 196 * k, 62 * k, 44 * k, 1, K.LEAF, .15); } yield; }
  for (const [u, b] of [[-14.2, 4.6], [-8.4, 6.1], [-7.9, 2.0], [-8.2, -6.0], [-17.6, -6.3]]) { shrub(h, w, u, C + b, rr(.3, .42), rr(.34, .46), GREASE, { solid: 0 }); yield; }
  // 水里的细草和浮萍一样的绿点，水面上几片叶子
  yield* scatter([-14.8, -10.6, C - 3.6, C + 1.9], 9000, 2100, (x, z, y, u, v) => { if (pondD(x, z, u, v) > .97 || noise(x * 1.6, 7, z * 1.6) < .45) return 0; const a = rr(0, 6.28), k = rr(.75, 1.15), l = rr(.03, .09); w.push(x, y + l * .6, z, .4, .5, .4, Math.cos(a) * .5, 1, Math.sin(a) * .5, l, .0075, 92 * k, 122 * k, 54 * k, 1, K.LEAF, .3); return 1; });
  yield* scatter([-14.8, -10.6, C - 3.6, C + 1.9], 6000, 420, (x, z, y, u, v) => { const p = pondD(x, z, u, v); if (p > .98 || p < .62 || noise(x * 1.8 + 8, 2, z * 1.8) < .52) return 0; const k = rr(.8, 1.1), a = rr(0, 6); w.push(x, POND.y + .006, z, 0, 1, 0, Math.cos(a), 0, Math.sin(a), rr(.010, .022), rr(.008, .013), 132 * k, 156 * k, 72 * k, 0, K.FLOW, .03); return 1; });
  yield* scatter([-19.6, -8.8, C - 5.4, C + 4.6], 1500, 60, (x, z, y, u, v) => { const d = wetness(x, z, u, v); if (d < .1 || d > 1.2 || keep(u, v, .4)) return 0; for (let i = 0; i < 4; i++) flower(w, x + rr(-.1, .1), z + rr(-.1, .1), rr(.12, .26), u * 7 % 2 > -1 ? [232, 216, 96] : [170, 140, 200], .015, 5, [82, 112, 56]); return 1; });
  yield* pebbles(h, [-18.6, -13.6, C - 5, C - .8], 6000, 340, (x, z, y, u, v) => near(u, v) && rillD(u, v)[0] < .5); yield* pebbles(h, [-20.8, -7.2, C - 6.8, C + 6.8], 2400, 300, (x, z, y, u, v) => wetness(x, z, u, v) > 1.2); yield* lumps(g, [-9.4, -7.2, C - 6.7, C + 6.7], 900, 46, (x, z, y, u, v) => !keep(u, v, .4), .03, .09);
}
export default { id: 'meadow', name: '泉水草地', start: [-8.9, C - 1.2], raw, tint, spots, lights: [], build, fill, dry: 1, soft: [140, 132, 106], stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .031, bake: [1.2, 6.0] };
