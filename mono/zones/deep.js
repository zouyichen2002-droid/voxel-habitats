// 没有氧气的深水：黑泥底，后头立着一面切开的水，从绿到灰绿到紫褐到黑。前头是一条往下放的绳、瓶架、卵泥、一盏接在泥里的小灯。
import { ground, silt, pit, skin, tufa, tufaCol, lumps, motes, table, col, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K, SOLID } from '../base.js';
import { scatter } from '../../engine/growth.js';
import { limb } from '../../engine/land.js';

const C = col(6);
export const WALL = { u: 10.6, v0: -4.2, v1: 2.4, y0: -2.15, y1: -.34 }, RACK = { u: 13.6, b: 4.4 }, EGG = { u: 14.8, b: -4.6 }, MUD = { u: 17.4, b: 1.2 }, LID = { u: 17.0, b: -2.4, y: -1.35 }, BENCH = { u: 17.4, b: 5.2 };
const spots = [
  { id: 'cutwall', name: '切开的水', u: WALL.u + .3, v: C - .9, ru: .5, rv: 2.0, rim: -1.0, h: 2.4, el: .30, stand: [WALL.u + 1.5, C + 1.3], up: 1 },
  { id: 'rack', name: '五只取样瓶', u: RACK.u, v: C + RACK.b, ru: .5, rv: .9, rim: -1.30, h: 1.5, el: .54, stand: [RACK.u - .8, C + RACK.b - 1.4] },
  { id: 'eggmud', name: '卵泥', u: EGG.u, v: C + EGG.b, ru: .6, rv: .9, rim: -1.45, h: 1.6, el: .60, stand: [EGG.u - .9, C + EGG.b + 1.3], fine: 2 },
  { id: 'mudlamp', name: '泥里的小灯', u: MUD.u, v: C + MUD.b, ru: .5, rv: .7, rim: -1.88, h: .95, el: .56, stand: [MUD.u - .62, C + MUD.b + .80], fine: 2 },
  { id: 'lid', name: '盖子', u: LID.u, v: C + LID.b, ru: .8, rv: 1.1, rim: LID.y, h: 2.0, el: .50, stand: [LID.u - 1.2, C + LID.b + 1.4], up: 1 },
  { id: 'inward', name: '往里拧的放大镜', u: BENCH.u, v: C + BENCH.b, ru: .5, rv: .8, rim: -1.52, h: 1.35, el: .54, stand: [BENCH.u - .75, C + BENCH.b - 1.2] }
];
const raw = (x, z, u, v) => ground(x, z, u, .7) + pit(u, v, 2, 6, .72) * lerp(1, .55, sm(12, 20, u)) + (noise(x * 1.1, 7, z * 1.1) - .5) * .07;
const tint = (x, y, z, ny) => { const a = fbm(x * .7 + 3, 2, z * .7), b = noise(x * 2.6, 5, z * 2.6); let c = mix(skin(x, y, z, ny), silt(x, y, z, ny), sm(-.4, -.8, y)); c = mix(c, [40, 44, 40], sm(-1.0, -1.7, y + (a - .5) * .5) * .85); c = mix(c, [78, 66, 70], sm(.55, .7, b) * sm(-1.2, -1.8, y) * .45); return mix(c, [26, 28, 28], sm(.40, .30, a) * sm(-1.2, -1.8, y) * .7); };
// 剖面上的颜色：f 从 0（水面）到 1（三十五米）
export const layerCol = f => { const P = [[0, [96, 172, 116]], [.18, [84, 150, 112]], [.36, [92, 128, 112]], [.44, [112, 116, 108]], [.52, [122, 86, 104]], [.66, [72, 52, 70]], [.82, [32, 30, 40]], [1, [16, 16, 22]]]; for (let i = 1; i < P.length; i++) if (f <= P[i][0]) return mix(P[i - 1][1], P[i][1], (f - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[7][1]; };
function* build(g, h, w) {
  // 一面切开的水：前头一片，右边一条厚度
  { const H = WALL.y1 - WALL.y0, sp = .030; for (let b = WALL.v0; b <= WALL.v1; b += sp) { const [x, z] = XZ(WALL.u, C + b); for (let y = 0; y <= H; y += sp) { const wv = (noise(b * 1.1, y * 3, 2) - .5) * .10 + .018 * Math.sin(b * 5 + y * 3), f = 1 - y / H + wv * (y < .04 || y > H - .04 ? 0 : 1), c = layerCol(Math.max(0, Math.min(1, f))), k = rr(.95, 1.05) * (.93 + .14 * noise(b * 2, y * 14, 5)); g.push(x, WALL.y0 + y, z, .707, 0, .707, .707, 0, -.707, sp * .92, sp * .92, c[0] * k * .82, c[1] * k * .82, c[2] * k * .82, 2, K.GLOW, 0); } if (Math.round(b / sp) % 24 === 0) yield; } const m = { c: [168, 146, 104], d: [118, 100, 70], grain: .16, f: 6 }; for (const b of [WALL.v0 - .06, WALL.v1 + .06]) { const [x, z] = XZ(WALL.u, C + b); h.in(x, height(x, z) - .05, z, Math.PI / 4).box(.07, WALL.y1 - height(x, z) + .12, .08, m, .024, '+').out(); } const [x, z] = XZ(WALL.u, C + (WALL.v0 + WALL.v1) / 2); h.in(x, WALL.y1 + .02, z, Math.PI / 4).box(WALL.v1 - WALL.v0 + .2, .06, .08, m, .026, '+').out(); for (let b = WALL.v0; b < WALL.v1; b += .5) { const [x, z] = XZ(WALL.u, C + b); SOLID.push({ x, z, r: .28 }); }
    // 边上一把尺：每五米一道
    for (let i = 0; i <= 7; i++) { const y = WALL.y1 - H * i / 7, [x, z] = XZ(WALL.u + .05, C + WALL.v1 - .10); for (let e = 0; e < (i % 2 ? 5 : 9); e++) g.push(x - e * .014 * .707, y, z + e * .014 * .707, .7, 0, .7, .707, 0, -.707, .010, .0055, 236, 226, 196, 2, K.GLOW, 0); } }
  yield* tufa(g, 20.0, C - 5.4, .7, .42, 211, 4); yield* tufa(g, 9.2, C + 5.6, .5, .36, 217, 4); yield* tufa(g, 19.8, C + 3.2, .5, .36, 223, 3);
  table(h, RACK.u, C + RACK.b, 1.75, .5, .34, [112, 104, 86]); table(h, BENCH.u, C + BENCH.b, 1.2, .5, .28, [112, 104, 86]);
  // 泥里一粒粒浅褐色的卵，一滩一滩的
  yield* scatter([11.6, 20.6, C - 6.6, C + 6.6], 26000, 7000, (x, z, y, u, v) => { const q = noise(x * 1.3 + 12, 4, z * 1.3), e = sm(1.2, .3, Math.hypot(u - EGG.u, (v - C - EGG.b) * .8)); if (rnd() > Math.max(sm(.58, .74, q) * .8, e) || y > -1.1) return 0; const k = rr(.8, 1.15); h.push(x, y + .007, z, 0, 1, .3, 1, 0, 0, rr(.0055, .0085), rr(.0055, .0085), 172 * k, 134 * k, 88 * k, 0, K.HARD, 0); return 1; });
  yield* scatter([7.3, 20.7, C - 6.8, C + 6.8], 9000, 2600, (x, z, y) => { const q = noise(x * .8 + 30, 2, z * .8); if (q < .52) return 0; const k = rr(.8, 1.12), dk = sm(-1.0, -1.8, y); for (let i = 0; i < 8; i++) { const a = rr(0, 6.28), e = Math.sqrt(rnd()) * .11, c = mix([116, 118, 92], [60, 56, 58], dk); w.push(x + Math.cos(a) * e, y + rr(.004, .024), z + Math.sin(a) * e, 0, 1, 0, 1, 0, 0, rr(.022, .040), rr(.018, .032), c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .08); } return 1; });
  // 泥里冒的小气泡孔，和沉下来的木头
  for (const [u, b, l] of [[14.8, -.4, 1.4], [18.8, -4.4, 1.2]]) limb(h, [0, .5, 1].map(f => { const [x, z] = XZ(u + f * l * .4, C + b + f * l); return [x, height(x, z) + .06 + .1 * Math.sin(f * 3), z]; }), .06, .03, { c: [92, 84, 72], d: [62, 58, 50], grain: .2, f: 6 }, .024);
  yield* lumps(g, [7.3, 20.6, C - 6.7, C + 6.7], 2200, 150, (x, z) => noise(x * .8, 9, z * .8) > .56, .03, .10); motes(w, { u0: 7, u1: 21, v0: C - 7, v1: C + 7 }, 520, [170, 178, 160]);
}
export default { id: 'deep', name: '没有氧气的深水', start: [13.6, C + 1.4], raw, tint, spots, lights: [], build, stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .030 };
