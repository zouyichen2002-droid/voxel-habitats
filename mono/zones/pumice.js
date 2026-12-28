// 浮石滩：几乎是平的一片白砂和碎浮石，风吹出浅浅的波纹。贴地的银叶子和黄花，几块黑曜石。右后角一截帕纳姆火山口的坡。
import { cliff, ground, skin, block, pumiceCol, lumps, knob, table, shrub, BITTER, SAGE, col, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K, SOLID } from '../base.js';
import { scatter, pebbles, grass } from '../../engine/growth.js';
import { flower, mat } from '../../engine/land.js';

const C = col(4);
export const BASIN = { u: -10.2, b: -2.6 }, LUP = { u: -12.2, b: 1.3 }, STAR = { u: -9.8, b: 3.2 }, SCOR = { u: -13.6, b: -3.6 }, CUT = { u: -15.4, b: 2.4 }, HOP = [[-11.4, -.4], [-9.6, .5], [-11.0, 2.6]];
const spots = [
  { id: 'basin', name: '一盆水', u: BASIN.u, v: C + BASIN.b, ru: .5, rv: .8, rim: 2.62, h: 1.3, el: .66, stand: [BASIN.u - .2, C + BASIN.b + 1.25] },
  { id: 'lupine', name: '贴地的银叶子', u: LUP.u, v: C + LUP.b, ru: .5, rv: .6, rim: 2.62, h: 1.15, el: .72, stand: [LUP.u + .85, C + LUP.b - .75], fine: 1 },
  { id: 'starflower', name: '星花', u: STAR.u, v: C + STAR.b, ru: .5, rv: .6, rim: 2.48, h: 1.3, el: .52, stand: [STAR.u + .95, C + STAR.b - .95] },
  { id: 'flatrock', name: '一块平石头', u: SCOR.u, v: C + SCOR.b, ru: .5, rv: .6, rim: 2.78, h: 1.05, el: .72, stand: [SCOR.u + .9, C + SCOR.b + .7], fine: 2 },
  { id: 'cutface', name: '挖开的小断面', u: CUT.u + .1, v: C + CUT.b, ru: .4, rv: .9, rim: 2.80, h: 1.35, el: .42, stand: [CUT.u + 1.15, C + CUT.b - 1.15], up: 1 }
];
const cutD = (u, v) => sm(CUT.u - .05, CUT.u + .07, u) * sm(CUT.u + 2.0, CUT.u + .7, u) * sm(1.35, .9, Math.abs(v - C - CUT.b));
const cone = (u, v) => sm(5.4, 1.2, Math.hypot(u + 21.5, (v - C - 7.2) * .85)) * sm(7, 5.6, v - C);
const raw = (x, z, u, v) => { const rp = Math.sin((u * .8 - v * .5 + fbm(x * .5, 2, z * .5) * 3) * 9) * .008; return ground(x, z, u, .7) + rp + .9 * cone(u, v) - .62 * cutD(u, v) + (noise(x * 3, 5, z * 3) - .5) * .03; };
// 断面：上头细沙，中间碎石，底下厚厚一层白
export const cutCol = (x, y, z) => { const t = height(...XZ(CUT.u - .25, C + CUT.b)) - y + (noise(x * 3, 2, z * 3) - .5) * .04; if (t < .13) return mix([170, 150, 118], [146, 126, 98], noise(x * 9, y * 14, z * 9)); if (t < .29) return noise(x * 15, y * 15, z * 15) > .52 ? [104, 100, 98] : [150, 140, 126]; return mix([232, 228, 216], [206, 200, 186], noise(x * 10, y * 10, z * 10)); };
const tint = (x, y, z, ny, lv, u, v) => { if (cutD(u, v) > .04 && ny < .8) return cutCol(x, y, z).map((q, i) => Math.min(255, q * [1.5, 1.38, 1.16][i])); const a = fbm(x * .7 + 4, 1, z * .7), b = noise(x * 3, 3, z * 3), rp = Math.sin((u * .8 - v * .5 + fbm(x * .5, 2, z * .5) * 3) * 9); let c = mix([182, 175, 160], [152, 144, 128], sm(.36, .64, a)); c = mix(c, rp > 0 ? [198, 192, 178] : [140, 132, 116], .35); c = mix(c, [150, 136, 112], sm(.56, .72, b) * .45); c = mix(c, [122, 114, 104], cone(u, v) * .8); return mix(c, skin(x, y, z, ny), sm(-8.4, -7, u) * .8); };
const STARS = [[STAR.u, STAR.b], [-8.8, 4.4], [-10.8, 4.9], [-12.8, 5.2], [-8.6, -.9], [-11.6, -5.2], [-9.0, -5.5], [-14.6, -1.2], [-16.8, -4.7], [-17.4, .2], [-13.4, 3.6]], LUPS = [[LUP.u - .7, LUP.b + .6], [-12.9, -1.2], [-10.7, 1.5], [-15.2, -2.6], [-14.4, .9], [-8.4, 1.9], [-17.9, -2.5], [-18.6, 2.2], [-9.4, -4.1], [-16.4, -.9], [-12.5, -5.6], [-19.2, -5.0], [-11.2, 5.9], [-8.2, -3.2]];
export const SILVER = (b, q) => mix(mix([96, 112, 92], [160, 176, 156], sm(0, .9, b)), [186, 196, 180], sm(.55, .8, q) * .6);
// 莫诺羽扇豆：银毛的掌状叶子贴着地，几穗淡紫的花
export function lupin(w, u, v, R, n) { const [X, Z] = XZ(u, v); for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / n) * R, x = X + Math.cos(a) * q, z = Z + Math.sin(a) * q, y = height(x, z) + .03 + .05 * (1 - q / R), k = rr(.86, 1.12), t0 = rr(0, 6); for (let j = 0; j < 6; j++) { const t = t0 + j * 1.047, c = SILVER(.5 + .5 * rnd(), rnd()); w.push(x + Math.cos(t) * .018, y + .004, z + Math.sin(t) * .018, Math.cos(t) * -.3, 1, Math.sin(t) * -.3, Math.cos(t), .25, Math.sin(t), .020, .0085, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .05); } } for (let s = 0; s < Math.round(n / 14); s++) { const a = s * 2.1 + u, q = R * rr(.2, .8), x = X + Math.cos(a) * q, z = Z + Math.sin(a) * q, y = height(x, z) + .06; for (let i = 0; i < 15; i++) { const b = i * 2.4, f = i / 15; w.push(x + Math.cos(b) * .014, y + .03 + f * .09, z + Math.sin(b) * .014, Math.cos(b), .4, Math.sin(b), 0, 1, 0, .0115, .0095, lerp(172, 206, f), lerp(144, 186, f), lerp(196, 214, f), 1, K.LEAF, .1); } } }
function* build(g, h, w) {
  const B = [[-18.4, -4.6, .62, .40, .50, 3], [-17.0, 4.4, .50, .34, .42, 9], [-14.8, -5.7, .42, .28, .36, 15], [-11.4, -3.9, .30, .20, .26, 21], [-9.0, .9, .26, .18, .24, 27], [-16.2, -2.0, .34, .24, .30, 33], [-19.0, -.6, .46, .32, .38, 39], [-13.8, 5.6, .36, .24, .30, 45], [-8.5, 5.9, .32, .22, .28, 51], [-12.6, -.1, .20, .14, .18, 57], [-8.2, -5.0, .28, .20, .24, 63], [-10.4, 6.3, .22, .16, .20, 69]];
  for (const [u, b, rx, ry, rz, sd] of B) { block(g, u, C + b, rx, ry, rz, sd, { coat: 0 }); yield; }
  // 碎浮石：大大小小，铺了一地
  yield* scatter([-20.9, -7.05, C - 6.95, C + 6.95], 30000, 4700, (x, z, y, u, v) => { if (cutD(u, v) > .02 || noise(x * .8 + 9, 3, z * .8) < .34 || spots.some(p => Math.hypot(u - p.u, v - p.v) < .34)) return 0; const r = rnd() < .05 ? rr(.035, .075) : rr(.008, .026), c = pumiceCol(x * 3, y, z * 3, rnd() * .25), k = rr(1.12, 1.5), C0 = c.map(e => Math.min(240, e * k)); h.in(x, y + r * .28, z, rr(0, 6)); h.ball(r, r * rr(.6, .8), r * rr(.7, 1), { c: C0, d: C0.map(e => e * .8), grain: .2, f: 26 }, Math.max(.0092, r * .34)); h.out(); return 1; });
  // 黑曜石：黑的，棱上反光
  yield* scatter([-20.8, -7.2, C - 6.8, C + 6.8], 2600, 120, (x, z, y, u, v) => { if (noise(x * .6 + 40, 2, z * .6) < .46 && cone(u, v) < .3) return 0; const r = rr(.025, .085), sd = rnd() * 99; knob(g, x, y + r * .3, z, r, r * .7, r * .9, sd, (X, Y, Z, d, b) => { const q = noise(X * 22 + sd, Y * 22, Z * 22); return q > .66 ? [150, 156, 166] : q > .5 ? [52, 54, 60] : [24, 24, 28]; }, .016); return 1; });
  // 亮一点的细砂，一粒一粒
  yield* scatter([-20.9, -7.05, C - 6.95, C + 6.95], 24000, 11500, (x, z, y) => { const k = rr(.78, 1.12), t = rnd(); h.push(x, y + .003, z, rr(-.3, .3), 1, rr(-.3, .3), 1, 0, 0, rr(.006, .013), rr(.005, .010), (t < .08 ? 60 : 214) * k, (t < .08 ? 60 : 208) * k, (t < .08 ? 64 : 194) * k, 0, K.HARD, 0); return 1; });
  for (const [u, b] of LUPS) { lupin(w, u, C + b, rr(.22, .42), 90); yield; }
  for (const [u, b] of STARS) star(w, u, C + b, u === STAR.u ? 1.25 : rr(.8, 1.1)); yield;
  // 荞麦草：一蓬蓬灰毛的小垫子，顶着小球花
  yield* scatter([-20.6, -7.2, C - 6.7, C + 6.7], 1600, 46, (x, z, y, u, v) => { if (spots.some(p => Math.hypot(u - p.u, v - p.v) < .7 || Math.hypot(u - p.stand[0], v - p.stand[1]) < .5) || cutD(u, v) > .01) return 0; mat(w, x, z, rr(.10, .2), 150, .06, (f, q) => mix([128, 126, 100], [178, 174, 146], f * .7 + q * .3), .020); for (let i = 0; i < 7; i++) flower(w, x + rr(-.12, .12), z + rr(-.12, .12), rr(.09, .16), rnd() < .5 ? [232, 206, 176] : [222, 160, 140], .013, 6, [150, 132, 98]); return 1; });
  for (const [u, b, R, H] of [[-19.4, 4.9, .5, .55], [-18.0, 2.9, .44, .5], [-20.0, -3.0, .5, .5], [-16.0, 6.1, .4, .45], [-15.8, -6.2, .42, .5]]) { shrub(h, w, u, C + b, R, H, u < -18 ? BITTER : SAGE, { solid: 0 }); yield; }
  yield* grass(w, [-20.5, -7.2, C - 6.8, C + 6.8], 3000, 150, (x, z, y, u, v) => noise(x * .7 + 3, 5, z * .7) > .56 && cutD(u, v) < .01, { L0: .14, L1: .30, n: 20, r: .06, c0: [146, 138, 96], c1: [214, 200, 146] }); yield* pebbles(h, [-20.8, -7.2, C - 6.8, C + 6.8], 3000, 420, () => rnd() > .3);
  table(h, BASIN.u, C + BASIN.b, 1.25, .72, .16);
  cliff(h, CUT.u - .3, CUT.u + .5, C + CUT.b - 1.36, C + CUT.b + 1.36, (x, y, z) => cutCol(x, y, z).map((q, i) => q * [1, 1.05, .94][i])); yield;
  // 断面顶上插的一根标签
  { const [x, z] = XZ(CUT.u - .12, C + CUT.b + 1.0), y = height(x, z); h.in(x, y - .05, z, Math.PI / 4).cyl(.010, .010, .34, { c: [196, 176, 138], d: [160, 140, 106] }, .016).out(); }
}
// 星花：灰绿带刺毛的叶子围一圈，中间几朵黄的
export function star(w, u, v, s) { const [X, Z] = XZ(u, v), y = height(X, Z); for (let i = 0; i < 26; i++) { const a = i * 2.4, l = s * rr(.10, .19), up = .3 + .5 * (i / 26); for (let j = 0; j < 7; j++) { const f = (j + .5) / 7, x = X + Math.cos(a) * l * f, z = Z + Math.sin(a) * l * f, k = rr(.88, 1.1); w.push(x, y + .015 + l * up * f, z, -Math.cos(a) * .5, 1, -Math.sin(a) * .5, Math.cos(a), up, Math.sin(a), l / 7 * .9, .0095 * (1.3 - f) * (j % 2 ? 1.5 : 1), 128 * k, 146 * k, 104 * k, 1, K.LEAF, .08); } } for (let i = 0; i < 6; i++) { const a = i * 1.05 + u, q = i ? .07 * s : 0; flower(w, X + Math.cos(a) * q, Z + Math.sin(a) * q, s * rr(.12, .20), [240, 212, 92], .026 * s, 8, [142, 152, 108]); } }
export default { id: 'pumice', name: '浮石滩', start: [-11.2, C + .3], raw, tint, spots, lights: [], build, soft: [204, 198, 186], stone: (x, y, z) => cutCol(x, y, z), fine: .030, dry: 1 };
