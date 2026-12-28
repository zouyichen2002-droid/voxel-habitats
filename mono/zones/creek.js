// 切下去的溪口：一条溪从后往前穿过去，两边各两级台地。上头那级是 1941 年的河滩，站着枯树桩；下头是新切出来的卵石滩，长满细条的沙洲柳。
import { brookS, cliff, UV, ground, skin, carve, brook, brookLv, riffles, DRY, tree, willow, shrub, COTTON, SAGE, BITTER, DEAD, tufaCol, soft, col, XZ, height, mix, lerp, clamp, sm, fbm, noise, rnd, rr, K, SOLID } from '../base.js';
import { scatter, pebbles, grass } from '../../engine/growth.js';
import { bush, limb, turf } from '../../engine/land.js';

const C = col(0);
const bv = u => brook.v(u) - C;
export const FACE = { u: -12.85, b: 3.0 }, BED = { u: -10.9, b: bv(-10.9) }, RIFF = { u: -8.8, b: bv(-8.8) }, STUMPS = { u: -16.6, b: 3.9 }, WIL = { u: -9.6, b: 2.6 }, WEB = { u: -14.9, b: bv(-14.9) };
const spots = [
  { id: 'terrace', name: '台地的断面', u: FACE.u, v: C + FACE.b, ru: .5, rv: 1.2, rim: 2.95, h: 2.0, el: .46, stand: [FACE.u + 1.15, C + FACE.b - 1.5], up: 1 },
  { id: 'bed', name: '溪床的石头缝', u: BED.u, v: C + BED.b, ru: .6, rv: .7, rim: 2.16, h: 1.35, el: .74, stand: [BED.u - .1, C + BED.b + 1.35], fine: 2 },
  { id: 'riffle', name: '溪里一块扁石头', u: RIFF.u, v: C + RIFF.b, ru: .5, rv: .6, rim: 1.90, h: 1.05, el: .72, stand: [RIFF.u + .1, C + RIFF.b + 1.3], fine: 2 },
  { id: 'stumps', name: '枯树桩', u: STUMPS.u, v: C + STUMPS.b, ru: .9, rv: 1.2, rim: 3.75, h: 2.3, el: .58, stand: [STUMPS.u + 1.35, C + STUMPS.b - .9], up: 1 },
  { id: 'willow', name: '沙洲柳', u: WIL.u, v: C + WIL.b, ru: .5, rv: .6, rim: 2.6, h: 1.5, el: .50, stand: [WIL.u + .9, C + WIL.b - .9], up: 1 },
  { id: 'web', name: '溪上的草叶', u: WEB.u, v: C + WEB.b, ru: .6, rv: .8, rim: 3.10, h: 1.5, el: .44, stand: [WEB.u + .55, C + WEB.b + 1.5], up: 1 }
];
// 上面一级台地：朝镜头的一面是陡的，往两边慢慢落回去
const lip = (x, z, v) => { const b = v - C; return (b > 0 ? -12.95 : -14.4) + (noise(x * .9, 3, z * .9) - .5) * .5 + .3 * Math.sin(b * .8); };
export const upper = (x, z, u, v) => { const b = v - C; return sm(.03, -.12, u - lip(x, z, v)) * sm(1.35, 1.95, brook.d(u, v)) * sm(6.9, 5.2, Math.abs(b)) * sm(-21, -18.6, u); };
const raw = (x, z, u, v) => { const t = upper(x, z, u, v); let h = ground(x, z, u, .8) + .10 * sm(1.0, 1.6, brook.d(u, v)) * sm(-7, -8.5, u); h += .60 * t + (noise(x * 3, 2, z * 3) - .5) * .05 * (1 - t); return carve(h, x, z, u, v); };
const COB = [[176, 168, 150], [142, 134, 120], [116, 112, 106], [190, 178, 154], [150, 124, 100]];
const tint = (x, y, z, ny, lv, u, v) => {
  const d = brook.d(u, v), t = upper(x, z, u, v), a = fbm(x * .8, 4, z * .8); let c = mix([150, 132, 104], [118, 104, 82], sm(.4, .62, a)); c = mix(c, [128, 130, 100], t * sm(.42, .56, a) * .55);
  if (ny < .86) { const j = (y - land0(u)) * 11 + (noise(x * 1.4, 2, z * 1.4) - .5) * 1.4, i = Math.floor(j), f = j - i; c = mix([[232, 206, 162], [176, 150, 116], [248, 234, 202], [204, 172, 130], [150, 134, 110]][((i % 5) + 5) % 5], [88, 76, 62], sm(.12, .0, f)); if (noise(x * 13, y * 15, z * 13) > .66) c = COB[Math.floor(noise(x * 5, y * 9, z * 5) * 5) % 5].map(e => Math.min(250, e * 1.35)); } 
  c = mix(c, [158, 148, 126], sm(1.7, .8, d) * .7); c = mix(c, noise(x * 7, 4, z * 7) > .5 ? [104, 100, 82] : [140, 132, 108], sm(.95, .6, d)); return c;
};
const land0 = u => brook.y(u);
const dryBed = (x, z, y, u, v) => brook.d(u, v) < .9;
function* build(g, h, w) {
  // 溪床和滩上的卵石。大的记下来，后头要拖白沫
  const ROCKS = [];
  yield* scatter([-20.9, -7.1, C - 3.6, C + 3.6], 16000, 1600, (x, z, y, u, v) => { const d = brook.d(u, v); if (d > 2.0 || upper(x, z, u, v) > .3 || rnd() < sm(.7, 2.0, d) * .8) return 0; const r = rnd() < .16 ? rr(.05, .13) : rr(.018, .05), k = COB[rnd() * 5 | 0], q = rr(.8, 1.08) * (d < .8 ? .86 : 1); if (r > .042 && d < .74 && y + r * .75 > brookS(u, v) - .06) ROCKS.push([u, v, r]); h.in(x, y + r * .22, z, rr(0, 6)); h.ball(r, r * rr(.45, .65), r * rr(.7, 1), { c: k.map(e => e * q), d: k.map(e => e * q * .78), grain: .16, f: 9 }, Math.max(.012, r * .34)); h.out(); return 1; });
  yield* riffles(w, -20.9, -7.05, 3600, ROCKS);
  for (const s of [-1, 1]) { cliff(h, -15.6, -12.2, C + (s < 0 ? -6.4 : 1.2), C + (s < 0 ? -1.2 : 6.4), (x, y, z) => { const [u, v] = UV(x, z); return tint(x, y, z, .3, 0, u, v).map((q, i) => q * [.84, .95, .84][i]); }, { s: .026 }); yield; }
  h.when(...DRY); yield* scatter([-20.9, -7.1, C - 3, C + 3], 6000, 1300, (x, z, y, u, v) => { if (!dryBed(x, z, y, u, v)) return 0; const a = rr(0, 6.28), k = rr(.75, 1.1), L = rr(.02, .042); h.push(x, y + .02 + rr(0, .02), z, rr(-.4, .4), 1, rr(-.4, .4), Math.cos(a), 0, Math.sin(a), L, L * .42, 172 * k, 138 * k, 82 * k, 0, K.HARD, 0); return 1; }); yield* scatter([-20.9, -7.1, C - 3, C + 3], 9000, 2600, (x, z, y, u, v) => { if (!dryBed(x, z, y, u, v)) return 0; const k = rr(.88, 1.05); h.push(x, y + .012, z, rr(-.3, .3), 1, rr(-.3, .3), 1, 0, 0, rr(.016, .03), rr(.014, .026), 204 * k, 200 * k, 188 * k, 0, K.HARD, 0); return 1; }); h.when();
  // 三个枯树桩和两截倒木，全在上面那级台地上
  for (const [u, b, r, H] of [[STUMPS.u - .35, STUMPS.b - .75, .24, .42], [STUMPS.u + .1, STUMPS.b + .15, .30, .34], [STUMPS.u - .5, STUMPS.b + 1.0, .21, .52], [-18.4, -3.9, .26, .5], [-17.0, -4.8, .20, .36]]) stump(h, u, C + b, r, H); yield;
  { const P = (u, b, dy) => { const [x, z] = XZ(u, C + b); return [x, height(x, z) + dy, z]; }, W = { c: [152, 142, 126], d: [104, 96, 84], grain: .26, f: 7 }; limb(h, [P(-18.9, 1.5, .12), P(-18.3, 2.7, .15), P(-18.2, 4.0, .10)], .15, .09, W, .026); limb(h, [P(-15.6, -3.4, .10), P(-15.4, -4.5, .13), P(-15.7, -5.6, .08)], .12, .06, W, .026); limb(h, [P(-9.2, -4.4, .06), P(-8.4, -3.7, .10), P(-7.9, -2.9, .06)], .06, .03, W, .024); } yield;
  // 黑杨，都在后头和两边；新长的一小丛在滩上
  for (const [u, b, H, R] of [[-20.2, -5.4, 4.4, 1.35], [-20.3, 5.5, 4.0, 1.25], [-19.6, -2.5, 3.6, 1.1], [-12.0, -5.6, 3.3, 1.05], [-19.9, 2.2, 3.1, .95], [-10.2, 5.8, 2.7, .9], [-15.6, 6.0, 3.0, .95]]) yield* tree(h, w, u, C + b, H, R, COTTON, { thick: .36, n: 7, s: .047 });
  // 沙洲柳：贴着溪两边，一溜细条子
  yield* scatter([-20.5, -7.3, C - 5, C + 5], 1400, 44, (x, z, y, u, v) => { const d = brook.d(u, v); if (d < 1.15 || d > 2.9 || upper(x, z, u, v) > .6 || spots.some(p => Math.hypot(u - p.u, v - p.v) < .75 || Math.hypot(u - p.stand[0], v - p.stand[1]) < .55) || Math.hypot(u + 11.4, v - C - 1.2) < .9) return 0; willow(h, w, u, v, rr(.5, 1.15), 5 + (rnd() * 5 | 0)); return 1; });
  willow(h, w, WIL.u - .42, C + WIL.b + .30, .95, 7); willow(h, w, WIL.u - .30, C + WIL.b - .42, .8, 6); willow(h, w, STUMPS.u - 1.5, C + STUMPS.b + .3, .9, 7); yield;
  // 山地蔷薇
  for (const [u, b] of [[-13.6, 5.3], [-11.0, 4.6], [-8.4, 4.6], [-10.6, -4.2], [-13.2, -4.0]]) { const [x, z] = XZ(u, C + b), y = height(x, z); shrub(h, w, u, C + b, .42, .62, (e, q) => mix([64, 84, 44], [116, 134, 70], sm(-.3, .8, e)), { solid: 0 }); for (let i = 0; i < 26; i++) { const a = rr(0, 6.28), q = rr(.15, .42), X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, Y = y + rr(.30, .68); for (let j = 0; j < 5; j++) { const t = j * 1.2566; w.push(X + Math.cos(t) * .013, Y, Z + Math.sin(t) * .013, 0, 1, .3, Math.cos(t), 0, Math.sin(t), .014, .011, 216, 128, 148, 1, K.LEAF, .08); } w.push(X, Y + .006, Z, 0, 1, .3, 1, 0, 0, .007, .007, 232, 196, 96, 1, K.LEAF, .08); } yield; }
  for (const [u, b] of [[-17.6, -6.2], [-14.2, 6.4], [-8.0, 6.2], [-8.8, -6.2], [-12.4, -6.6]]) { shrub(h, w, u, C + b, rr(.35, .5), rr(.4, .55), SAGE, { solid: 0 }); yield; }
  yield* grass(w, [-21, -7, C - 7, C + 7], 6000, 240, (x, z, y, u, v) => brook.d(u, v) > 1.3 && fbm(x * .7 + 5, 3, z * .7) > .5 && !spots.some(p => Math.hypot(u - p.u, v - p.v) < .55), { L0: .14, L1: .34, n: 24, r: .09, c0: [84, 100, 54], c1: [176, 172, 108] });
  yield* turf(w, [-21, -7, C - 7, C + 7], 12000, 800, (x, z, y, u, v) => brook.d(u, v) > 1.2 && fbm(x * .5 + 31, 3, z * .5) > .46 && !spots.some(p => Math.hypot(u - p.u, v - p.v) < .4));
}
// 一个枯树桩：年轮朝上，树皮裂着
function stump(h, u, v, r, H) { const [x, z] = XZ(u, v), y = height(x, z), sd = u * 7 + v, sp = .024; const R = (a, t) => r * (1 + .35 * (1 - t) ** 3) * (.86 + .3 * noise(Math.cos(a) * 2 + sd, t, Math.sin(a) * 2)), top = a => H * (.72 + .5 * noise(Math.cos(a) * 1.4 + sd, 7, Math.sin(a) * 1.4)); for (let t = 0; t < 1; t += sp / H) for (let i = 0, n = Math.round(6.283 * r * 1.2 / sp); i < n; i++) { const a = i / n * 6.283, q = R(a, t), cr = noise(a * 9 + sd, t * 1.2, 1), k = (cr > .62 ? .5 : .82 + .3 * noise(a * 16, t * 4, sd)); h.push(x + Math.cos(a) * q, y - .03 + t * top(a), z + Math.sin(a) * q, Math.cos(a), .15, Math.sin(a), 0, 1, 0, sp * 1.25, sp * 1.05, 158 * k, 148 * k, 130 * k, 0, K.HARD, 0); } for (let q = .02; q < 1; q += sp / r) for (let i = 0, n = Math.max(4, Math.round(6.283 * r * q / sp)); i < n; i++) { const a = i / n * 6.283, k = Math.sin(q * r * 210) > 0 ? 1 : .78, e = R(a, 1) * q; h.push(x + Math.cos(a) * e, y - .03 + top(a) * (.86 + .14 * q) - .02 * (1 - q), z + Math.sin(a) * e, 0, 1, 0, -Math.sin(a), 0, Math.cos(a), sp * 1.15, sp * .95, 176 * k, 160 * k, 132 * k, 0, K.HARD, 0); } SOLID.push({ x, z, r: r * 1.05 }); }
export default { id: 'creek', name: '切下去的溪口', start: [-9.9, C + .95], raw, tint, spots, lights: [], build, fill: brookLv, soft, stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .032, lift: 1.25, bake: [1.2, 8.0] };
