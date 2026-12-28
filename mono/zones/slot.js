// 黑点的裂缝：平顶的黑褐小山，一层层火山灰，三道窄缝直切到底。缝都朝着镜头，走得进去。
import { cliff, ground, skin, tufaCol, lumps, knob, block, shrub, SAGE, saltgrass, col, XZ, height, mix, lerp, clamp, sm, fbm, noise, rnd, rr, K, SOLID, table } from '../base.js';
import { scatter, pebbles, grass } from '../../engine/growth.js';

const C = col(3);
// 三道缝：[离正中多远, 弯多少, 半宽, 走到哪为止]
export const SL = [[-3.7, .30, .40, -18.6], [.3, .34, .36, -19.4], [4.0, .26, .62, -17.6]];
export const mid = (i, u) => SL[i][0] + SL[i][1] * Math.sin(u * .85 + i * 2.2), half = (i, u) => SL[i][2] * (1 + .34 * Math.sin(u * 1.3 + i * 1.7)) * sm(SL[i][3], SL[i][3] + 1.4, u) - (sm(SL[i][3] + .1, SL[i][3], u) > .5 ? 1 : 0);
export const FRONT = -9.35, NARROW = -12.6;
export const LAY = { u: FRONT, b: 1.95 }, WHITE = { u: FRONT, b: -1.75 }, FIT = { u: FRONT, b: -3.7 }, SAND = { u: -8.0, b: 4.9 }, UP = { u: -11.6, b: mid(2, -11.6) };
const spots = [
  { id: 'layers', name: '一层一层的墙', u: LAY.u + .15, v: C + LAY.b, ru: .4, rv: .9, rim: 3.05, h: 2.3, el: .40, stand: [LAY.u + 1.2, C + LAY.b + 1.3], up: 1 },
  { id: 'whitewall', name: '墙上那片白', u: WHITE.u + .15, v: C + WHITE.b, ru: .4, rv: .8, rim: 2.95, h: 1.7, el: .42, stand: [WHITE.u + 1.15, C + WHITE.b + 1.15], up: 1 },
  { id: 'twowalls', name: '缝口的两面墙', u: FIT.u + .15, v: C + FIT.b, ru: .4, rv: 1.4, rim: 2.95, h: 2.2, el: .42, stand: [FIT.u + 1.4, C + FIT.b - 1.4], up: 1 },
  { id: 'twosands', name: '两把沙', u: SAND.u, v: C + SAND.b, ru: .4, rv: .7, rim: 2.42, h: 1.15, el: .58, stand: [SAND.u - .2, C + SAND.b - 1.15] },
  { id: 'slotfloor', name: '缝底', u: UP.u, v: C + UP.b, ru: .8, rv: .6, rim: 2.35, h: 2.7, el: .98, stand: [UP.u + .75, C + mid(2, UP.u + .75)] }
];
const slotD = (x, z, u, v) => { let d = 9; for (let i = 0; i < 3; i++) { const w = half(i, u); if (w > 0) d = Math.min(d, Math.abs(v - C - mid(i, u) + (noise(x * 2.2, 3 + i, z * 2.2) - .5) * .16) - w); } return d; };
// 山体：顶是平的，前后左右都往回收
export const hill = (x, z, u, v) => { const n = (noise(x * .9, 4, z * .9) - .5) * .55 + (noise(x * 2.6, 8, z * 2.6) - .5) * .18, b = Math.abs(v - C); return sm(.10, -.10, u - FRONT + n * .8 + .22 * Math.sin((v - C) * 1.1)) * sm(6.75, 6.0, b + n * .4) * sm(-21, -19.8, u); };
const raw = (x, z, u, v) => { const g = ground(x, z, u, .6), t = hill(x, z, u, v), s = slotD(x, z, u, v), top = 4.05 + (fbm(x * .8, 3, z * .8) - .5) * .34; let h = lerp(g, top, t); const fl = lerp(1.98, 2.35, sm(-9.5, -18, u)) + (noise(x * 2, 5, z * 2) - .5) * .06; if (t > .01) h = lerp(Math.min(h, Math.max(fl, Math.min(g, fl + .05))), h, sm(-.02, .13, s)); return h; };
// 灰层的颜色：看高度，每层厚薄不一，还微微斜着
const ASH = [[78, 73, 68], [152, 132, 98], [96, 89, 82], [64, 61, 60], [176, 156, 118], [104, 94, 82], [128, 108, 80], [74, 69, 66], [98, 90, 80], [140, 126, 104]];
export function ash(x, y, z, v) { const b = v - C, fold = .10 * Math.exp(-(((b + 3.7) / .8) ** 2)) + .05 * Math.sin(b * .9), j = (y + fold + b * .018 + (noise(x * 1.6, y * 2, z * 1.6) - .5) * .05) * 13, w = j + 1.4 * Math.sin(j * .7), i = Math.floor(w), f = w - i; let c = ASH[((i % 10) + 10) % 10]; c = mix(c, c.map(q => q * .62), sm(.14, 0, f)); return mix(c, noise(x * 6, y * 6, z * 6) > .45 ? [172, 154, 120] : [66, 62, 60], sm(.66, .82, noise(x * 11, y * 15, z * 11)) * .5); }
const tint = (x, y, z, ny, lv, u, v) => { const s = slotD(x, z, u, v), t = hill(x, z, u, v), a = fbm(x * .8, 2, z * .8); let sand = mix([74, 70, 66], [104, 98, 88], sm(.35, .65, a)); sand = mix(sand, skin(x, y, z, ny), sm(-8.4, -7.1, u) * .9); if (y < 3.2 && ny > .8) return sand; if (ny < .82) { const c = ash(x, y, z, v).map(q => Math.min(245, q * 1.42)); return s < .3 && u < FRONT - .4 ? c.map(q => q * .86) : c; } let c = mix([124, 108, 82], [92, 82, 68], sm(.4, .62, a)); c = mix(c, [148, 134, 104], sm(.55, .7, noise(x * 2.2, 6, z * 2.2)) * .5); return mix(c, sand, sm(3.6, 3.0, y)); };
// 白疙瘩皮：贴在墙上，一片一片。墙在背阴里，做成会动的那一层（life/slot.js），免得被墙的暗角压灰
export function whiteCrust(h) {
  const XZW = (b, y) => { let u = FRONT + .9; for (; u > FRONT - 1.2; u -= .02) if (height(...XZ(u, C + b)) > y) break; return XZ(u + .010, C + b); };
  for (const [b0, y0, R, n] of [[WHITE.b, 2.92, .52, 1500], [1.0, 2.5, .24, 260], [5.4, 3.1, .3, 380], [-5.6, 2.8, .34, 440]]) { for (let i = 0; i < n; i++) { const a = rr(0, 6.283), e = rnd() ** .62, edge = .52 + .75 * noise(Math.cos(a) * 2.2 + b0, 3, Math.sin(a) * 2.2), q = e * R * edge, b = b0 + Math.cos(a) * q * 1.35 + rr(-.02, .02), y = y0 + Math.sin(a) * q * .8; if (y < 2.2) continue; const lace = noise(b * 9, y * 13, 4), far = e * 1.1 - .25; if (lace < .30 + far * .42) continue; const [x, z] = XZW(b, y), k = (.94 + .16 * noise(b * 22, y * 22, 7)) * (1 - .10 * far), W = [310 * k, 230 * k, 194 * k].map(q => Math.min(255, q)), push = (dx, dy, dz, r, r2, c) => h.push(x + dx, y + dy, z + dz, .4, .85, .4, .7071, 0, -.7071, r, r2 * 1.15, ...c, 0, K.BODY, 0);
      if (i % 3) { push(0, 0, 0, rr(.010, .030) * (1.2 - far * .6), rr(.007, .017), W.map(q => q * .86)); continue; } // 贴着墙的一层薄皮
      const r = (.006 + .030 * rnd() ** 3) * (1.15 - far * .5), m = r > .018 ? 11 : r > .010 ? 7 : 4; for (let j = 0; j < m; j++) { const t = j * 2.4, s = Math.sqrt(j / m) * r, up = Math.sin(t) * s, o = Math.sqrt(Math.max(0, r * r - s * s)) * .8, sh = .74 + .30 * (up / r * .5 + .5) + .05 * (j === 0); push(Math.cos(t) * s * .7071 + o * .7071, up, -Math.cos(t) * s * .7071 + o * .7071, r * .62, r * .50, W.map(q => Math.min(255, q * sh * 1.12))); } } }
}
function* build(g, h, w) {
  // 正面那堵墙后头垫一层大一点的面片，把缝补上
  cliff(h, FRONT - .9, FRONT + .9, C - 6.9, C + 6.9, (x, y, z) => ash(x, y, z, (x - z) * .70711).map((q, i) => q * [1.10, 1.16, 1.14][i]), { s: .048, off: -.012, steep: 1.0 }); yield;
  const F = (b, y, d = .06) => { let u = FRONT + .9; for (; u > FRONT - 1.2; u -= .02) if (height(...XZ(u, C + b)) > y) break; return [...XZ(u + d, C + b), u + d]; };
  // 掉下来的石头，有两块卡在缝里
  for (const [u, b, r, sd] of [[-8.6, -5.6, .30, 3], [-8.3, -.6, .20, 9], [-8.5, 3.0, .24, 14], [-7.9, 6.0, .22, 21], [-8.0, -2.9, .15, 27]]) { const [x, z] = XZ(u, C + b); knob(g, x, height(x, z) + r * .4, z, r * 1.2, r * .8, r, sd, (X, Y, Z, d) => ash(X, Y * 1.6, Z, 0).map(q => q * (1.35 - d * .6)), .024); SOLID.push({ x, z, r: r * .95 }); }
  for (const [i, u, y, r] of [[1, -15.6, 3.45, .34], [2, -14.4, 3.25, .46], [0, -13.0, 3.5, .30]]) { const [x, z] = XZ(u, C + mid(i, u)); knob(g, x, y, z, r * 1.05, r * .8, r * 1.1, i * 7 + 2, (X, Y, Z, d) => ash(X, Y * 1.6, Z, 0).map(q => q * (1.3 - d * .6)), .024, K.BODY); } yield;
  // 山肚子里垫一层黑灰：镜头把挡眼的墙让开的时候，露出来的是土
  for (const s of [-1, 1]) for (let i = 0; i < 9000; i++) { const u = rr(UP.u - 2.6, FRONT - .25), b = mid(2, u) + s * (.30 + 2.0 * rnd() ** 1.3), [x, z] = XZ(u, C + b), y = 2.02 + .30 * sm(-9.5, -13, u) + .7 * sm(.45, 1.6, Math.abs(b - mid(2, u))); if (height(x, z) < y + .35) continue; const c = ash(x, y * 1.4 + fbm(x * 1.2, 2, z * 1.2) * .7, z, C + b), k = rr(.8, 1.05); h.push(x, y + rr(-.02, .02), z, rr(-.2, .2) + .3, 1, rr(-.2, .2) + .3, 1, 0, 0, rr(.04, .07), rr(.03, .05), c[0] * k, c[1] * k, c[2] * k, 2, K.GLOW, 0); } yield;
  // 缝底和山脚的黑沙，粗一点的粒
  yield* scatter([-20.5, -7.05, C - 6.8, C + 6.8], 60000, 21000, (x, z, y, u, v) => { if (y > 2.75 || (u > FRONT && rnd() < sm(-8.2, -7.1, u))) return 0; const k = rr(.6, 1.35), t = rnd(); h.push(x, y + .004, z, rr(-.3, .3), 1, rr(-.3, .3), 1, 0, 0, rr(.007, .017), rr(.006, .013), (t < .1 ? 168 : 66) * k, (t < .1 ? 150 : 62) * k, (t < .1 ? 118 : 60) * k, 0, K.HARD, 0); return 1; });
  // 墙上一粒粒凸出来的碎石
  yield* scatter([FRONT - 1, FRONT + .8, C - 6.4, C + 6.4], 60000, 5200, (x, z, y, u, v) => { if (y < 2.2 || y > 3.95) return 0; const e = .05, gu = height(...XZ(u + e, v)) - height(...XZ(u - e, v)); if (gu > -.09) return 0; const r = rr(.008, .026), c = ash(x * 3, y * 5, z * 3, v), k = rr(1.1, 1.6); h.push(x + .01, y, z + .01, .6, .3, .6, .7, 0, -.7, r, r * .75, Math.min(240, c[0] * k), Math.min(236, c[1] * k), Math.min(226, c[2] * k), 0, K.HARD, 0); return 1; });
  for (const [u, b] of [[-17.8, -1.7], [-16.2, 2.0], [-13.8, -2.0], [-18.4, 5.6], [-12.2, 1.9], [-14.9, -5.6], [-11.2, -5.4], [-10.6, 5.6], [-18.9, -5.4], [-15.6, 5.7]]) { shrub(h, w, u, C + b, rr(.28, .42), rr(.3, .44), SAGE, { solid: 0 }); yield; }
  yield* grass(w, [-20.5, -9.6, C - 6.4, C + 6.4], 6000, 460, (x, z, y) => y > 3.8 && fbm(x * .8, 3, z * .8) > .46, { L0: .10, L1: .24, n: 20, r: .08, c0: [126, 118, 80], c1: [196, 180, 126] });
  yield* pebbles(h, [-20.5, -7.1, C - 6.8, C + 6.8], 9000, 1500, (x, z, y) => y > 3.8 || y < 2.7); yield* lumps(g, [-9, -7.1, C - 6.7, C + 6.7], 900, 60, (x, z) => noise(x, 5, z) > .5, .03, .08);
  table(h, SAND.u, C + SAND.b, 1.0, .46, .30);
}
export default { id: 'slot', name: '黑点的裂缝', start: [-7.9, C + .5], raw, tint, spots, lights: [], build, soft: [70, 66, 62], stone: (x, y, z, ny) => ash(x, y, z, (x - z) * .70711).map(q => q * 1.3), fine: .030, lift: 1.3, dry: 1, bake: [1.2, 5.4] };
