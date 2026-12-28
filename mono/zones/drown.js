// 淹掉的盐草地：1970 年代末是活的盐草滩，1983 年水涨回来，只剩一片灰褐的枯草垫子，草茎结着白壳，茎上挂着褐色的蛹。
import { ground, silt, pit, skin, tufaCol, lumps, motes, algal, foam, col, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K, dialOf } from '../base.js';
import { scatter } from '../../engine/growth.js';

const C = col(1);
export const TUFT = { u: 11.6, b: -2.6 }, STEM = { u: 13.8, b: 2.0 }, EDGE = { u: 10.4, b: 4.2 }, BIRDS = { u: 16.4, b: -2.0 }, FOAM = b => 14.9 + .7 * Math.sin(b * .55 + 1) - .12 * b;
const spots = [
  { id: 'deadmat', name: '一把草', u: TUFT.u, v: C + TUFT.b, ru: .6, rv: .8, rim: -.42, h: 1.4, el: .62, stand: [TUFT.u + .55, C + TUFT.b + 1.35], fine: 2 },
  { id: 'stems', name: '几根草茎', u: STEM.u, v: C + STEM.b, ru: .5, rv: .8, rim: -.52, h: 1.15, el: .46, stand: [STEM.u - .3, C + STEM.b + 1.35] },
  { id: 'matedge', name: '草垫的边上', u: EDGE.u, v: C + EDGE.b, ru: .7, rv: .8, rim: -.36, h: 1.6, el: .72, stand: [EDGE.u - .9, C + EDGE.b - 1.0], fine: 2 },
  { id: 'surface', name: '水面上', u: BIRDS.u, v: C + BIRDS.b, ru: .8, rv: 1.2, rim: .0, h: 1.8, el: .52, stand: [BIRDS.u - 1.2, C + BIRDS.b + 1.5], up: 1 }
];
const raw = (x, z, u, v) => ground(x, z, u, .7) - pit(u, v, 2, 1, .42) + (noise(x * 1.4, 7, z * 1.4) - .5) * .08;
export const thick = (x, z) => sm(.42, .56, fbm(x * .45 + 11, 4, z * .45));
const tint = (x, y, z, ny) => { const c = mix(skin(x, y, z, ny), silt(x, y, z, ny), sm(-.4, -.8, y)), t = thick(x, z); return mix(c, mix([98, 84, 62], [66, 60, 46], noise(x * 5, 3, z * 5)), t * .7); };
// 一丛盐草：dead 是枯的，裹着白壳
function tuft(w, x, z, n, L, dead, gold = 0) { const y0 = height(x, z), T = rr(.85, 1.1); for (let b = 0; b < n; b++) { const a = rr(0, 6.283), q = Math.sqrt(rnd()) * .10, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, l = L * rr(.6, 1.25), ln = dead ? rr(.35, 1.1) : rr(.1, .35), dx = Math.cos(a) * ln, dz = Math.sin(a) * ln, S = dead ? 5 : 4; for (let i = 0; i < S; i++) { const f = (i + .5) / S, k = T * rr(.85, 1.1); let c; if (dead) { const wh = sm(.15, .8, f + (rnd() - .5) * .5); c = gold ? mix([146, 112, 58], [240, 212, 142], wh) : mix([124, 100, 62], [214, 198, 154], wh); } else c = mix([78, 98, 52], [150, 164, 92], f); w.push(X + dx * l * f, y0 + l * f * (dead ? .82 : 1), Z + dz * l * f, -dx, 1, -dz, dx, 1, dz, l / S * .72, dead ? .0062 : .0056, c[0] * k, c[1] * k, c[2] * k, dead ? 1 : 1, K.GRASS, f * l); if (!dead && i) w.push(X + dx * l * f + rr(-.02, .02), y0 + l * f + .01, Z + dz * l * f + rr(-.02, .02), 0, 1, 0, rr(-1, 1), .8, rr(-1, 1), .018, .0042, c[0] * k, c[1] * k, c[2] * k, 1, K.GRASS, f * l); } } }
function* build(g, h, w) {
  const D0 = dialOf(1983.2);
  for (const dead of [0, 1]) { dead ? w.when(D0, 0) : w.when(dialOf(1974), D0 + .015); yield* scatter([7.3, 19.6, C - 6.8, C + 6.8], 9000, dead ? 1500 : 760, (x, z, y, u, v) => { if (rnd() > thick(x, z) * sm(20, 17, u) || Math.hypot(u - TUFT.u, v - C - TUFT.b) < .3) return 0; tuft(w, x, z, dead ? 9 : 10, rr(.14, .26), dead); return 1; }); for (let i = 0; i < 9; i++) { const [x, z] = XZ(TUFT.u + rr(-.22, .22), C + TUFT.b + rr(-.25, .25)); tuft(w, x, z, 12, .26, dead, 1); } yield; }
  w.when();
  // 盘在泥面上的死根，一条条白里带褐，1983 年以后
  h.when(D0, 0); yield* scatter([7.4, 19.6, C - 6.7, C + 6.7], 7000, 900, (x, z, y, u, v) => { if (rnd() > thick(x, z)) return 0; const a = rr(0, 6.28), L = rr(.15, .4), n = Math.round(L / .026), k = rr(.75, 1.05), bd = rr(-1.5, 1.5); let X = x, Z = z, A = a; for (let i = 0; i < n; i++) { A += bd * .06; X += Math.cos(A) * .026; Z += Math.sin(A) * .026; h.push(X, height(X, Z) + .012, Z, 0, 1, 0, Math.cos(A), 0, Math.sin(A), .017, .0062, 178 * k, 162 * k, 128 * k, 0, K.HARD, 0); } return 1; });
  // 挂在草上的蛹
  yield* scatter([7.4, 19.4, C - 6.7, C + 6.7], 9000, 1300, (x, z, y, u, v) => { if (rnd() > thick(x, z)) return 0; const a = rr(0, 6.28), Y = y + rr(.03, .16), k = rr(.75, 1.1); h.push(x, Y, z, rr(-.5, .5), .8, .5, Math.cos(a), rr(-.4, .6), Math.sin(a), .0145, .0062, 146 * k, 98 * k, 54 * k, 0, K.HARD, 0); h.push(x, Y + .004, z, 0, 1, .3, Math.cos(a), 0, Math.sin(a), .008, .0036, 182 * k, 134 * k, 84 * k, 0, K.HARD, 0); return 1; }); h.when();
  // 午后聚起来的泡沫线，贴着今天的水面
  for (let i = 0; i < 1500; i++) { const b = rr(-6.6, 6.6), e = rr(-1, 1), u = FOAM(b) + e * Math.abs(e) * .20, [x, z] = XZ(u, C + b), q = rr(.86, 1); w.push(x, .004 + rr(-.004, .006), z, 0, 1, 0, .7, 0, -.7, rr(.020, .060), rr(.010, .024), 240 * q, 240 * q, 230 * q, 0, K.FLOW, .05); if (i % 200 === 0) yield; }
  yield* lumps(g, [7.3, 20.6, C - 6.7, C + 6.7], 2600, 200, (x, z) => noise(x * .8, 9, z * .8) > .56 && thick(x, z) < .4, .03, .09); yield* algal(w, [7.3, 20.6, C - 6.7, C + 6.7], 7000, 1500, (x, z) => thick(x, z) < .5 && fbm(x * .5 + 90, 4, z * .5) > .48 ? 1.1 : 0); motes(w, { u0: 7, u1: 21, v0: C - 7, v1: C + 7 }, 480, [190, 202, 164]);
}
export default { id: 'drown', name: '淹掉的盐草地', start: [12.6, C - .4], raw, tint, spots, lights: [], build, soft: [140, 134, 106], stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .030 };
