// 外缘沙边：林子的最外面，沙白水清。粗根扎进沙里，枝上挂着绿棍子。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, redTree, litter, sprout, root, hang, fuzz, scatter, burrow, SP, lumpy, limb, bark, halimeda, brush, flatSpot, bush, green, pipes } from '../base.js';
import { turtle } from './bottom.js';
import { banded } from './oyster.js';
const C = 42;
const spots = [
  { id: 'ebranch', name: '挂着苗的枝', up: 1, u: 3.6, v: C - 2.6, ru: .5, rv: .7, rim: .62, h: 1.75, el: .28, stand: [4.9, C - 1.5] },
  { id: 'efloat', name: '漂着的一根苗', u: 4.0, v: C + 1.6, ru: .7, rv: 1.0, rim: -.12, h: 1.65, el: .70, stand: [5.0, C + 2.6] },
  { id: 'estrand', name: '漂上来的草线', u: .2, v: C + 3.6, ru: .5, rv: .8, rim: .36, h: 1.10, el: .70, stand: [1.2, C + 4.4] },
  { id: 'etie', name: '悬着的根和扎着的根', u: 3.2, v: C + 4.9, ru: .5, rv: .7, rim: -.02, h: 1.20, el: .36, stand: [4.4, C + 5.3] },
  { id: 'ecoral', name: '根上的珊瑚', u: 5.6, v: C - 5.0, ru: .5, rv: .6, rim: -.38, h: .95, el: .40, stand: [6.5, C - 4.0] }
];
const raw = (x, z, u, v) => { let h = lay(x, z, u, v, .7) - .10 * sm(1.6, 4.2, u) * sm(7.0, 5.8, u); h = flatSpot(h, u, v, spots[3], -.54, 1.7, .9); h = flatSpot(h, u, v, spots[4], -.80, 1.7, .9); return flatSpot(h, u, v, spots[2], .33, 1.8, 1.0); };
const line = v => .15 + .35 * Math.sin((v - C) * .7) + .25 * Math.sin((v - C) * 1.9);
const tint = (x, y, z, ny, lv, u, v) => { const s = soil(x, y, z, [[176, 166, 140], [146, 134, 108]], { film: .12, fc: [150, 146, 104] }); return mix(s, soil(x, y, z, P0.litter, { film: .3 }), sm(-2.6, -4.6, u + .8 * (noise(x, 2, z) - .5))); };
const free = (u, v, r = .5) => !spots.some(p => !p.up && Math.hypot(u - p.u, v - p.v) < r);
function* build(g, h, w) {
  for (const [u, b, o] of [[-5.0, -4.2, { H: 6.0, R: 1.4, air: 3, r: .10 }], [-5.2, 1.0, { H: 6.2, R: 1.4, air: 3, r: .10 }], [-4.8, 5.6, { H: 5.8, R: 1.35, air: 3, r: .10 }], [.9, -2.9, { H: 4.6, R: 1.05, lift: .95, n: 18, list: [[-.8, -.2, .4, .95], [-.3, .9, .2, .8], [-.6, -1.2, .2, .8]] }], [1.2, 6.0, { H: 3.6, R: .95, lift: .8, list: [[-.4, .1, .3, .85], [-.6, -.8, .1, .65]] }]]) { redTree(h, w, u, C + b, o); yield; }
  // 挂着苗的那根枝，和枝上的叶子
  { const at = (u, b, y) => { const [x, z] = XZ(u, C + b); return [x, y, z]; }; limb(h, [at(1.0, -2.9, 1.9), at(2.2, -3.2, 1.72), at(3.3, -3.0, 1.46), at(3.75, -2.5, 1.40), at(3.9, -1.9, 1.46)], .042, .016, bark.red, .030); for (const [u, b, y] of [[3.3, -3.5, 1.66], [3.9, -1.7, 1.62], [2.6, -3.5, 1.86]]) { const p = at(u, b, y); bush(w, ...p, .34, .18, .34, 170, .046, green.red, .18, -.4); } } yield;
  // 短粗的根，直直扎进沙里
  for (const [u, b] of [[2.2, -5.6], [2.8, -4.6], [2.4, .2], [3.0, 1.0], [2.0, 2.4], [3.4, -.4], [4.0, -6.2], [2.6, 6.4], [4.3, 3.4]]) { const [x, z] = XZ(u, C + b); hang(h, x, z, 1.3, height(x, z) - .04, { r: rr(.026, .036), wob: .05, tip: 0 }); } yield;
  for (const [u, b] of [[4.8, -1.0], [4.4, .6], [5.9, -2.6], [5.6, 4.4], [4.9, -3.9], [6.2, .2], [2.6, 3.0], [6.2, 5.9], [4.6, 6.2]]) { banded(h, u, C + b, height(...XZ(u, C + b)) + rr(.08, .25)); yield; }
  // 漂上来的草线：枯海草一条一条叠着
  yield* scatter([-1.4, 1.6, C - 6.9, C + 6.9], 30000, 5200, (x, z, y, u, v) => { const d = Math.abs(u - line(v)); if (rnd() > sm(.55, .10, d) || Math.hypot(u - .3, v - C - 3.3) < .42) return 0; const a = rr(-.7, .7) + .3, L = rr(.05, .13), k = rr(.7, 1.15), c = [[112, 92, 62], [82, 66, 50], [140, 126, 84], [60, 52, 46]][rnd() * 4 | 0]; for (const f of [-.5, .5]) h.push(x + Math.sin(a) * L * f, y + rr(.006, .035), z + Math.cos(a) * L * f, rr(-.3, .3), .9, rr(-.3, .3), Math.sin(a), rr(-.1, .1), Math.cos(a), L * .55, .0075, c[0] * k, c[1] * k, c[2] * k, 0, K.HARD, 0); return 1; });
  yield* litter(h, [-7, 1.5, C - 7, C + 7], 9000, 4600, (x, z, y, u, v) => rnd() < sm(0, -4, u) + .06 && free(u, v, .5));
  yield* scatter([-3.6, 7, C - 7, C + 7], 16000, 5600, (x, z, y, u, v) => { const k = rr(.86, 1.08); h.push(x, y + .004, z, rr(-.3, .3), .9, rr(-.3, .3), 1, 0, rr(-1, 1), rr(.006, .011), rr(.005, .009), 232 * k, 224 * k, 200 * k, 0, K.HARD, 0); return 1; });
  yield* scatter([-5.5, 1.6, C - 6.4, C + 6.4], 500, 40, (x, z, y, u, v) => { if (!free(u, v, .8) || noise(x * .5, 7, z * .5) < .46) return 0; sprout(h, w, u, v, rr(.3, .6)); return 1; });
  yield* scatter([-5, 2.6, C - 6.8, C + 6.8], 400, 70, (x, z, y, u, v) => { if (!free(u, v, .6) || y < .05) return 0; burrow(h, x, z, rr(.014, .028), { balls: 7, col: [206, 192, 160] }); return 1; });
  yield* scatter([3.6, 6.9, C - 6.8, C + 6.8], 9000, 1300, (x, z, y, u, v) => { if (y > -.34 || !free(u, v, .55) || fbm(x * .42 + 20, 6, z * .42) > .54) return 0; turtle(w, x, z, y, 4, rr(.14, .26), 1, .28); return 1; });
  yield* scatter([3.4, 6.8, C - 6.8, C + 6.8], 500, 60, (x, z, y, u, v) => { if (y > -.32 || !free(u, v, .55)) return 0; rnd() < .5 ? brush(w, x, z, rr(.06, .12)) : halimeda(w, x, z, 7, rr(.07, .13)); return 1; });
}
export default { id: 'edge', name: '外缘沙边', start: [3.4, C + .8], spots, lights: [], raw, tint, grain: softGrain, lift: 1.2, build };
