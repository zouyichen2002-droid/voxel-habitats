// 沙丘和刺茎藜：四五个长着灌木的沙包，迎风坡光溜溜，背风坡堆着枯叶。右前头切开一刀，露出兔刷的根，一直到湿沙那层。
import { cliff, ground, skin, shrub, GREASE, RABBIT, DEAD, saltgrass, crust, lumps, col, XZ, height, mix, lerp, clamp, sm, fbm, noise, rnd, rr, K, SOLID, dialOf } from '../base.js';
import { scatter, pebbles, grass } from '../../engine/growth.js';
import { limb, bush } from '../../engine/land.js';

const C = col(5);
// 沙包：[u, 离正中多远, 高, 半径, 上头长什么]
export const M = [[-17.6, -4.2, 1.10, 1.9, 0], [-12.6, -2.9, .85, 1.55, 0], [-16.6, 1.0, .95, 1.8, 1], [-12.9, 3.7, 1.35, 1.85, 1], [-18.6, 5.2, .9, 1.7, 0], [-9.2, -5.0, .55, 1.2, 1]];
export const FACE = { u: -11.75, b: 3.7, y0: 1.52 }, BUSH = { u: -11.2, b: -2.7 }, LEAF = { u: -9.7, b: -1.1 }, DEADP = { u: -15.2, b: -1.6 }, HOLE = { u: -14.9, b: 1.5 }, TRAIL = [[-8.6, -3.2], [-9.6, 1.0], [-12.6, .75], [-14.5, 1.35]];
const spots = [
  { id: 'rootface', name: '根的剖面', u: FACE.u + .1, v: C + FACE.b, ru: .4, rv: 1.0, rim: 2.35, h: 2.6, el: .34, stand: [FACE.u + 1.5, C + FACE.b - 1.5], up: 1 },
  { id: 'underbush', name: '刺茎藜底下', u: BUSH.u, v: C + BUSH.b, ru: .8, rv: .9, rim: 2.55, h: 2.0, el: .60, stand: [BUSH.u + .9, C + BUSH.b + 1.3], up: 1 },
  { id: 'saltleaf2', name: '一片肉叶子', u: LEAF.u, v: C + LEAF.b, ru: .4, rv: .5, rim: 2.42, h: 1.0, el: .52, stand: [LEAF.u + .75, C + LEAF.b + .85], up: 1 },
  { id: 'deadpatch', name: '一片兔刷', u: DEADP.u, v: C + DEADP.b, ru: 1.1, rv: 1.3, rim: 3.05, h: 3.0, el: .62, stand: [DEADP.u + 1.5, C + DEADP.b + 1.3], up: 1 },
  { id: 'burrow', name: '洞口', u: HOLE.u + .25, v: C + HOLE.b, ru: .5, rv: .7, rim: 2.98, h: 1.35, el: .60, stand: [HOLE.u + 1.1, C + HOLE.b - 1.1], up: 1 }
];
const trench = (u, v) => sm(FACE.u - .10, FACE.u + .12, u) * sm(-8.7, -9.8, u) * sm(1.6, 1.15, Math.abs(v - C - FACE.b));
const mound = (x, z, u, v) => { let h = 0; const wu = u + (fbm(x * .5, 2, z * .5) - .5) * .7, wv = v + (fbm(x * .5 + 9, 2, z * .5) - .5) * .7; for (const [a, b, H, R] of M) { const du = wu - a, dv = (wv - C - b) * (wv - C - b > 0 ? 1.18 : .86), d = Math.hypot(du, dv) / R; h = Math.max(h, H * (1 - sm(.05, 1.12, d))); } return h; };
export const rip = (x, z, u, v) => Math.sin((v * 1.05 + u * .22 + fbm(x * .45, 2, z * .45) * 2.4) * 15);
const raw = (x, z, u, v) => { const h = ground(x, z, u, .55) + mound(x, z, u, v) + rip(x, z, u, v) * .009, t = trench(u, v), d = Math.hypot((u - HOLE.u) * .9, v - C - HOLE.b); return lerp(h, Math.min(h, FACE.y0 + (noise(x * 2, 5, z * 2) - .5) * .04), t) - .13 * sm(.15, .07, d) + .05 * sm(.4, .2, d) * sm(.14, .22, d); };
// 剖面：干沙，白的一层，再是越来越深的湿沙
export const wall = (x, y, z) => { const j = y + (noise(x * 1.6, 3, z * 1.6) - .5) * .10, f = Math.sin(j * 46 + noise(x * 3, y * 5, z * 3) * 2) > .5 ? 1 : .92; let c = [226, 192, 140]; c = mix(c, [236, 230, 214], sm(2.22, 2.16, j) * sm(1.98, 2.04, j)); c = mix(c, [178, 146, 104], sm(2.02, 1.94, j)); c = mix(c, [112, 90, 66], sm(1.82, 1.68, j)); return c.map(q => q * f); };
const tint = (x, y, z, ny, lv, u, v) => { if (trench(u, v) > .02 && ny < .84) return wall(x, y, z).map((q, i) => Math.min([255, 214, 176][i], q * [1.42, 1.12, .98][i])); if (trench(u, v) > .8) return mix([120, 98, 72], [96, 78, 58], noise(x * 3, 2, z * 3)); const a = fbm(x * .7, 2, z * .7), r = rip(x, z, u, v), m = mound(x, z, u, v); let c = mix([204, 176, 130], [182, 152, 108], sm(.38, .62, a)); c = mix(c, r > .2 ? [218, 192, 148] : [168, 140, 100], .40); c = mix(c, [176, 162, 134], sm(.25, .03, m) * .7); c = mix(c, [142, 118, 84], sm(.54, .68, fbm(x * .9 + 8, 3, z * .9)) * sm(.2, .6, m) * .5); const d = Math.hypot((u - HOLE.u) * .9, v - C - HOLE.b); c = mix(c, [46, 36, 28], sm(.14, .08, d)); return mix(c, skin(x, y, z, ny), sm(-8.4, -7, u) * .8); };
// 兔刷的死期：小的先死，1985 年以后一棵新苗也没立住
export const RB = [[-15.9, -2.6, .26, 1988.4], [-15.5, -.7, .30, 1989.2], [-14.6, -2.3, .24, 1987.9], [-14.5, -1.0, .34, 1990.6], [-15.2, -1.6, .46, 2100], [-16.0, -1.6, .44, 2100], [-14.2, -.2, .42, 2100], [-13.8, -1.6, .28, 1991.2], [-14.9, -3.1, .40, 2100]];
const keep = (u, v, r = .5) => spots.some(p => Math.hypot(u - p.u, v - p.v) < r || Math.hypot(u - p.stand[0], v - p.stand[1]) < .5) || TRAIL.some((p, i) => i && Math.abs((p[0] - TRAIL[i - 1][0]) * (v - C - p[1]) - (p[1] - TRAIL[i - 1][1]) * (u - p[0])) / Math.hypot(p[0] - TRAIL[i - 1][0], p[1] - TRAIL[i - 1][1]) < .3 && u > -15 && v - C < 2.2);
function* build(g, h, w) {
  // 沙包顶上的灌木，一包一丛大的带几丛小的
  for (const [a, b, H, R, t] of M) { const n = t ? 4 : 5; for (let i = 0; i < n; i++) { const e = i * 2.4 + a, d = i ? R * rr(.35, .62) : 0, u = a - .15 + Math.cos(e) * d, v = C + b + Math.sin(e) * d; if (trench(u, v) > 0 || (keep(u, v, .55) && i) || Math.hypot(u - HOLE.u, v - C - HOLE.b) < .8 || RB.some(q => Math.hypot(u - q[0], v - C - q[1]) < .5)) continue; shrub(h, w, u, v, i ? rr(.32, .5) : .68, i ? rr(.4, .6) : .85, t ? RABBIT : GREASE, { solid: i ? 0 : 1, thick: i ? 1 : .85 }); yield; } }
  // 刺茎藜底下堆着的落叶
  yield* scatter([-20.8, -7.2, C - 6.8, C + 6.8], 60000, 15000, (x, z, y, u, v) => { const m = mound(x, z, u, v); if (trench(u, v) > 0 || m < .22 || rnd() > sm(.2, .75, m) * (noise(x * 1.3, 6, z * 1.3) > .42 ? 1 : .2)) return 0; const a = rr(0, 6.28), k = rr(.7, 1.12), D = [[158, 134, 92], [120, 100, 72], [178, 160, 118], [98, 84, 62]][rnd() * 4 | 0]; h.push(x, y + rr(.004, .02), z, rr(-.4, .4), 1, rr(-.4, .4), Math.cos(a), 0, Math.sin(a), rr(.010, .024), .0056, D[0] * k, D[1] * k, D[2] * k, 0, K.HARD, 0); return 1; });
  // 亮沙粒
  yield* scatter([-20.9, -7.05, C - 6.95, C + 6.95], 30000, 20000, (x, z, y, u, v) => { if (trench(u, v) > .01) return 0; const k = rr(.8, 1.15); h.push(x, y + .003, z, rr(-.3, .3), 1, rr(-.3, .3), 1, 0, 0, rr(.006, .013), rr(.005, .010), 212 * k, 184 * k, 138 * k, 0, K.HARD, 0); return 1; });
  // 大披碱草
  yield* grass(w, [-20.6, -7.3, C - 6.8, C + 6.8], 3000, 90, (x, z, y, u, v) => trench(u, v) < .01 && !keep(u, v, 1.0) && noise(x * .6 + 3, 5, z * .6) > .52, { L0: .45, L1: .85, n: 42, r: .12, c0: [126, 132, 84], c1: [216, 198, 138] });
  yield* grass(w, [-20.6, -7.3, C - 6.8, C + 6.8], 3000, 170, (x, z, y, u, v) => trench(u, v) < .01 && !keep(u, v, .8) && noise(x * .8 + 13, 5, z * .8) > .48, { L0: .14, L1: .30, n: 20, r: .06, c0: [142, 136, 92], c1: [212, 194, 138] });
  yield* saltgrass(w, [-10.4, -7.1, C - 6.9, C + 6.9], 5000, 700, (x, z, y, u, v) => trench(u, v) < .01 && !keep(u, v, .3) && fbm(x * .7, 8, z * .7) > .5 ? .8 : 0); yield* crust(h, [-10.6, -7.1, C - 6.9, C + 6.9], 1600, 170, (x, z, y, u, v) => trench(u, v) < .01 && mound(x, z, u, v) < .05 && noise(x * 1.1 + 5, 3, z * 1.1) > .54 ? 1 : 0);
  // 那一片兔刷：活的，到了年份就换成枯的
  for (const [u, b, R, D] of RB) { const v = C + b, d = dialOf(D); if (D < 2030) { h.when(-.1, d); w.when(-.1, d); shrub(h, w, u, v, R, R * 1.15, RABBIT, { solid: 0, thick: 1.2 }); h.when(d, 1.2); w.when(d, 1.2); shrub(h, w, u, v, R, R * 1.1, DEAD, { solid: 0, bare: 1 }); h.when(); w.when(); } else shrub(h, w, u, v, R, R * 1.2, RABBIT, { solid: 0, thick: 1.1 }); yield; }
  // 剖面顶上那棵兔刷，和它一直往下的根
  cliff(h, FACE.u - .3, FACE.u + .5, C + FACE.b - 1.62, C + FACE.b + 1.62, (x, y, z) => wall(x, y, z)); yield;
  { const f = b => { let u = FACE.u + .5; for (; u > FACE.u - .6; u -= .02) if (height(...XZ(u, C + b)) > 2.4) break; return u; }, Y = height(...XZ(FACE.u - .25, C + FACE.b)), P = [], n = 9; for (let i = 0; i <= n; i++) { const t = i / n, b = FACE.b + .10 * Math.sin(t * 5) - .05, [x, z] = XZ(FACE.u + .085, C + b); P.push([x, lerp(Y - .02, FACE.y0 + .04, t), z]); } const W = { c: [164, 122, 82], d: [116, 82, 56], grain: .28, f: 7 }; limb(h, P, .042, .012, W, .020); for (const [i, s, l] of [[1, 1, .5], [2, -1, .55], [3, 1, .42], [5, -1, .3], [7, 1, .22], [8, -1, .2]]) { const q = P[i], e = k => [q[0] + s * k * .707, q[1] - k * .35, q[2] - s * k * .707]; limb(h, [q, e(l * .5), [e(l)[0], e(l)[1] - .04, e(l)[2]]], .014, .004, W, .020); } shrub(h, w, FACE.u - .32, C + FACE.b, .52, .72, RABBIT, { solid: 0, thick: 1.2 }); void f; } yield;
  shrub(h, w, BUSH.u - .55, C + BUSH.b + .1, .66, .75, GREASE, { thick: 1.1, s: .018, solid: 0 }); yield;
  // 风滚草，卡在背风的地方
  for (const [u, b, r] of [[-10.2, 1.5, .26], [-19.4, 1.9, .30], [-8.4, 5.9, .24], [-14.4, -5.7, .28], [-8.2, -2.2, .2]]) { const [x, z] = XZ(u, C + b), y = height(x, z) + r * .85; for (let i = 0; i < 1000; i++) { const e = 1 - 2 * rnd(), q = Math.sqrt(1 - e * e), a = rr(0, 6.28), k = rr(.55, 1), X = Math.cos(a) * q, Z = Math.sin(a) * q, c = rr(.75, 1.12); h.push(x + X * r * k, y + e * r * k, z + Z * r * k, X, e, Z, -Z + rr(-.6, .6), rr(-.6, .6), X + rr(-.6, .6), rr(.020, .045), .0042, 176 * c, 146 * c, 100 * c, 0, K.HARD, 0); } yield; }
  // 夜里留下的脚印：一对一对，隔一尺一跳，到草底下乱成一片，再进洞
  { const seg = []; for (let i = 1; i < TRAIL.length; i++) { const [a, b] = [TRAIL[i - 1], TRAIL[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / .24); for (let j = 0; j < n; j++) seg.push([lerp(a[0], b[0], j / n) + .05 * Math.sin(j * 1.3), lerp(a[1], b[1], j / n) + .05 * Math.cos(j * 1.7), b[0] - a[0], b[1] - a[1]]); } const pt = (u, b, r) => { const [x, z] = XZ(u, C + b); h.push(x, height(x, z) + .006, z, 0, 1, 0, .7, 0, .7, r * 1.35, r, 118, 92, 62, 0, K.HARD, 0); }; for (const [u, b, du, dv] of seg) { const l = Math.hypot(du, dv), a = -dv / l * .026, c = du / l * .026; pt(u + a, b + c, .015); pt(u - a, b - c, .015); } for (let i = 0; i < 40; i++) pt(-12.6 + rr(-.35, .35), .75 + rr(-.35, .35), .012); }
  { const [x, z] = XZ(-12.75, C + .55), y = height(x, z); void y; yield* grass(w, [-13.05, -12.75, C + .35, C + .75], 60, 6, () => true, { L0: .3, L1: .5, n: 26, r: .08, c0: [150, 144, 98], c1: [222, 204, 150] }); }
  yield* pebbles(h, [-20.8, -7.2, C - 6.8, C + 6.8], 1800, 170, (x, z, y, u, v) => mound(x, z, u, v) < .1 && trench(u, v) < .01); yield* lumps(g, [-9.4, -7.2, C - 6.7, C + 6.7], 500, 24, (x, z, y, u, v) => trench(u, v) < .01, .03, .08);
}
export default { id: 'dune', name: '沙丘和刺茎藜', start: [-9.2, C - 1.4], raw, tint, spots, lights: [], build, soft: [196, 168, 124], stone: (x, y, z) => wall(x, y, z), fine: .031, dry: 1, lift: .9, bake: [1.0, 6.2] };
