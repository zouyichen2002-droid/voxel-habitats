// 三齿蒿坡：一丛一丛灰绿的蒿子，中间露着沙土。坡上横着几道浅浅的平台，是一条条老岸线，1919 年那道最清楚。
import { ground, skin, land, tufaCol, lumps, shrub, tree, SAGE, RABBIT, BITTER, DEAD, block, knob, col, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K, SOLID, yOf } from '../base.js';
import { scatter, pebbles, grass } from '../../engine/growth.js';
import { flower } from '../../engine/land.js';

const C = col(2);
export const LINE = 2.45, LU = v => -11.5 + .35 * Math.sin(v * .7) + .2 * Math.sin(v * 1.9 + 1), LEAF = { u: -14.2, b: -2.2 }, GALL = { u: -9.6, b: -4.0 }, ANTS = { u: -13.6, b: 2.7 }, LIZ = { u: -9.0, b: 3.6 }, SNOW = { u: -18.6, b: -.6 }, STAKE = { u: -7.75, b: .6 };
const spots = [
  { id: 'sprig', name: '一枝蒿叶', u: LEAF.u, v: C + LEAF.b, ru: .5, rv: .6, rim: 3.20, h: 1.2, el: .52, stand: [LEAF.u + .95, C + LEAF.b + .95], up: 1 },
  { id: 'gall', name: '枝头的软球', u: GALL.u, v: C + GALL.b, ru: .5, rv: .6, rim: 2.62, h: 1.1, el: .52, stand: [GALL.u + .95, C + GALL.b + .9], up: 1 },
  { id: 'anthill', name: '收获蚁的土堆', u: ANTS.u, v: C + ANTS.b, ru: .7, rv: .8, rim: 2.86, h: 1.6, el: .72, stand: [ANTS.u + 1.0, C + ANTS.b - 1.0], fine: 2 },
  { id: 'lizardrock', name: '蒿子边上的石头', u: LIZ.u, v: C + LIZ.b, ru: .5, rv: .7, rim: 2.42, h: 1.25, el: .56, stand: [LIZ.u + .85, C + LIZ.b - 1.0] },
  { id: 'snowbank', name: '背阴处的残雪', u: SNOW.u, v: C + SNOW.b, ru: .8, rv: 1.1, rim: 3.42, h: 1.7, el: .66, stand: [SNOW.u + 1.0, C + SNOW.b + 1.75], fine: 2 }
];
// 老岸线：每一道都是上头陡一点、底下平一点
const bench = (u, v) => { let h = 0; for (const [u0, k] of [[LU(v), .17], [-14.9 + .3 * Math.sin(v * .6), .10], [-17.6 + .3 * Math.sin(v * .5 + 2), .08], [-9.4 + .25 * Math.sin(v * .8 + 1), .08]]) h += k * (sm(.18, -.18, u - u0) - .5) * sm(1.5, .3, Math.abs(u - u0)); return h; };
const raw = (x, z, u, v) => { const e = sm(0, 1.6, Math.min(v - C + 7, C + 7 - v)), s = Math.hypot((u - SNOW.u) * 1.2, v - C - SNOW.b), a = Math.hypot(u - ANTS.u, v - C - ANTS.b); return ground(x, z, u, .7) + bench(u, v) * e + (noise(x * 2.4, 5, z * 2.4) - .5) * .06 - .10 * sm(1.4, .5, s) + .17 * sm(.52, .08, a) - .02 * sm(1.05, .8, a) * sm(.5, .6, a); };
const tint = (x, y, z, ny, lv, u, v) => { const a = fbm(x * .8, 2, z * .8), b = noise(x * 3, 4, z * 3), w = u - LU(v) + (noise(x * 2, 7, z * 2) - .5) * .3; let up = mix([156, 130, 98], [126, 104, 78], sm(.38, .62, a)); up = mix(up, [172, 150, 116], sm(.55, .7, b) * .5); let dn = mix([188, 180, 160], [158, 148, 126], sm(.38, .62, a)); dn = mix(dn, [214, 210, 196], sm(.56, .72, b) * .55); let c = mix(up, dn, sm(-.12, .16, w)); const d = Math.hypot(u - ANTS.u, v - C - ANTS.b); c = mix(c, noise(x * 30, 2, z * 30) > .5 ? [196, 162, 118] : [160, 126, 90], sm(1.05, .75, d + (b - .5) * .3) * .75); const s = Math.hypot((u - SNOW.u) * 1.2, v - C - SNOW.b) + (noise(x * 1.8, 3, z * 1.8) - .5) * .7; c = mix(c, [104, 88, 70], sm(1.5, 1.0, s) * .6); c = mix(c, mix([232, 238, 244], [198, 212, 226], b), sm(1.02, .90, s)); return mix(c, skin(x, y, z, ny), sm(-8.2, -7, u) * .8); };
export const snowAt = (x, z, u, v) => Math.hypot((u - SNOW.u) * 1.2, v - C - SNOW.b) + (noise(x * 1.8, 3, z * 1.8) - .5) * .7;
const PINE = (b, q) => mix(mix([44, 62, 42], [86, 106, 66], sm(-.3, .8, b)), [116, 128, 84], sm(.6, .85, q) * .5), PINON = (b, q) => mix([62, 82, 66], [120, 138, 108], sm(-.3, .8, b));
const clear = (u, v, r = .85) => spots.some(p => Math.hypot(u - p.u, v - p.v) < r || Math.hypot(u - p.stand[0], v - p.stand[1]) < .6) || Math.abs(u - LU(v) - .1) < .42 || Math.hypot(u - STAKE.u, v - C - STAKE.b) < .8 || Math.hypot(u + 10.4, v - C - .3) < .8;
function* build(g, h, w) {
  yield* tree(h, w, -19.4, C + 4.9, 5.0, 1.35, PINE, { cone: 1, n: 14, s: .032, thick: .55, r: .15, bark: { c: [156, 104, 68], d: [96, 66, 48], grain: .3, f: 6 } });
  yield* tree(h, w, -19.7, C - 2.2, 2.7, 1.15, PINON, { n: 10, s: .028, thick: .6, r: .10, bark: { c: [118, 100, 82], d: [80, 68, 56], grain: .3, f: 7 } }); yield* tree(h, w, -20.0, C + 1.2, 2.3, 1.0, PINON, { n: 9, s: .028, thick: .6, r: .09, bark: { c: [118, 100, 82], d: [80, 68, 56], grain: .3, f: 7 } });
  const P = []; const place = (tries, max, f, gap) => { for (let i = 0, n = 0; i < tries && n < max; i++) { const u = rr(-20.6, -7.4), v = C + rr(-6.6, 6.6); if (clear(u, v) || P.some(p => Math.hypot(p[0] - u, p[1] - v) < gap) || Math.hypot(u + 19.4, v - C - 4.9) < .8) continue; P.push([u, v]); f(u, v); n++; } };
  const Q = []; place(900, 44, (u, v) => Q.push([u, v, rr(.32, .56), rr(.36, .62), SAGE, .95]), .98); place(600, 13, (u, v) => Q.push([u, v, rr(.28, .42), rr(.34, .5), RABBIT, 1]), .8); place(600, 7, (u, v) => Q.push([u, v, rr(.38, .55), rr(.5, .75), BITTER, .9]), .9); for (const [u, v, R, H, c, t] of Q) { shrub(h, w, u, v, R, H, c, { thick: t, solid: R > .4 ? 1 : 0 }); yield; }
  // 蹲着看的那几丛
  shrub(h, w, LEAF.u - .42, C + LEAF.b - .25, .50, .55, SAGE, { thick: 1.4, s: .017, solid: 0 }); yield; shrub(h, w, GALL.u - .42, C + GALL.b - .2, .46, .50, SAGE, { thick: 1.4, s: .017, solid: 0 }); shrub(h, w, LIZ.u - .75, C + LIZ.b + .15, .45, .5, SAGE, { solid: 0 }); yield;
  // 印第安稻草：细得像一团雾
  yield* grass(w, [-20.6, -7.3, C - 6.8, C + 6.8], 3000, 190, (x, z, y, u, v) => noise(x * .7 + 9, 5, z * .7) > .46 && !clear(u, v, .5), { L0: .20, L1: .42, n: 22, r: .05, c0: [150, 146, 96], c1: [226, 210, 154] });
  yield* scatter([-20.6, -7.3, C - 6.8, C + 6.8], 900, 60, (x, z, y, u, v) => { if (clear(u, v, .4) || snowAt(x, z, u, v) < 1.2) return 0; for (let i = 0; i < 5; i++) flower(w, x + rr(-.09, .09), z + rr(-.09, .09), rr(.08, .18), [[222, 120, 84], [150, 132, 196], [236, 208, 110]][(u * 3 + 99 | 0) % 3], .015, 5); return 1; });
  // 岸线以下掺着碎石灰，岸线以上只有砂石
  yield* scatter([-12.4, -7.1, C - 6.9, C + 6.9], 16000, 4200, (x, z, y, u, v) => { if (u < LU(v) + .02 || rnd() > sm(5, .2, u - LU(v)) + .15) return 0; const r = rr(.007, .026), k = rr(.86, 1.06); h.push(x, y + r * .3, z, rr(-.4, .4), 1, rr(-.4, .4), 1, 0, 0, r, r * .75, 234 * k, 230 * k, 216 * k, 0, K.HARD, 0); return 1; });
  yield* lumps(g, [-11.6, -7.2, C - 6.7, C + 6.7], 1500, 90, (x, z, y, u, v) => u > LU(v) + .1 && !clear(u, v, .3), .025, .08); yield* pebbles(h, [-20.8, -7.2, C - 6.8, C + 6.8], 9000, 1500, (x, z, y, u, v) => noise(x * .9, 4, z * .9) > .48);
  for (const [u, b, r, sd] of [[LIZ.u + .02, LIZ.b, .24, 5], [-16.8, -4.6, .34, 11], [-16.3, 5.8, .30, 17], [-12.6, -5.8, .22, 23], [-8.6, -1.6, .2, 29], [-17.4, 2.2, .26, 31]]) { const [x, z] = XZ(u, C + b); knob(g, x, height(x, z) + r * .28, z, r * 1.25, r * .72, r, sd, (X, Y, Z, d, e) => { const q = noise(X * 6, Y * 6, Z * 6), c = q > .6 ? [168, 150, 124] : [134, 122, 106]; return e > .3 && noise(X * 17, 3, Z * 17) > .70 ? [158, 142, 84] : c.map(t => t * (1 - d * .4)); }, .022); if (r > .25) SOLID.push({ x, z, r }); }
  // 一地干叶子和小枝
  yield* scatter([-20.8, -7.2, C - 6.8, C + 6.8], 16000, 5200, (x, z, y, u, v) => { if (noise(x * 1.1, 8, z * 1.1) < .42 || snowAt(x, z, u, v) < 1.05) return 0; const a = rr(0, 6.28), k = rr(.75, 1.15), t = rnd() < .25; h.push(x, y + .006, z, rr(-.3, .3), 1, rr(-.3, .3), Math.cos(a), 0, Math.sin(a), t ? rr(.025, .06) : rr(.008, .018), t ? .0034 : .0048, (t ? 120 : 162) * k, (t ? 102 : 158) * k, (t ? 82 : 132) * k, 0, K.HARD, 0); return 1; });
  // 残雪：一粒粒亮的
  yield* scatter([SNOW.u - 1.3, SNOW.u + 1.3, C + SNOW.b - 1.6, C + SNOW.b + 1.6], 12000, 3600, (x, z, y, u, v) => { const s = snowAt(x, z, u, v); if (s > .98) return 0; const k = rr(.9, 1.02), t = .10 * sm(1.0, .3, s); h.push(x, y + t + rr(0, .012), z, rr(-.3, .3), 1, rr(-.3, .3), 1, 0, 0, rr(.016, .034), rr(.014, .028), 228 * k, 236 * k, 246 * k, 0, K.HARD, 0); return 1; });
  // 1941 年的木桩
  { const [x, z] = XZ(STAKE.u, C + STAKE.b), y = height(x, z); h.in(x, y - .1, z, Math.PI / 4, 0, .05).box(.10, .95, .09, { c: [168, 152, 128], d: [112, 98, 82], grain: .3, f: 7 }, .022, '+').out(); h.in(x, y + .72, z, Math.PI / 4, 0, .05).in(0, 0, .055).box(.34, .15, .02, { c: [206, 192, 160], d: [160, 142, 112], grain: .15, f: 5 }, .020, '+').out().out(); for (const s of [-1, 0, 1]) for (let i = 0; i < 4; i++) { const [X, Z] = XZ(STAKE.u + .075, C + STAKE.b + s * .085 - .035); h.push(X, y + .69 + i * .022, Z, .7, 0, .7, 0, 1, 0, .013, .008, 70, 56, 44, 0, K.HARD, 0); } SOLID.push({ x, z, r: .10 }); }
  // 獾和郊狼的脚印
  for (const [u0, b0, u1, b1, s] of [[-19.4, -5.6, -14.8, -.2, .023], [-12.8, 5.9, -8.0, 1.9, .019]]) for (let i = 0; i < 30; i++) { const f = i / 29, [x, z] = XZ(lerp(u0, u1, f) + (i % 2) * .10, C + lerp(b0, b1, f) + .2 * Math.sin(i * .5)); for (const [p, q, r] of [[0, 0, 1], [.032, .012, .5], [.026, .032, .5], [.010, .040, .5], [-.010, .036, .5]]) h.push(x + p, height(x + p, z + q) + .005, z + q, 0, 1, 0, 1, 0, 0, s * r, s * r * .8, 92, 74, 56, 0, K.HARD, 0); }
}
export default { id: 'sage', name: '三齿蒿坡', start: [-10.4, C + .3], raw, tint, spots, lights: [], build, soft: [168, 146, 112], fine: .031, dry: 1, lift: 1.1, bake: [1.2, 8.4] };
