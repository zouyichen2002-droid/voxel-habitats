// 小潮沟：三四步宽的一条水，涨潮进，退潮出。两岸拱根，弯道里挂着根。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, redTree, litter, sprout, root, hang, fuzz, scatter, burrow, SP, lumpy, limb, bark, clamp, halimeda, brush, flatSpot } from '../base.js';
import { dressed } from './hang.js';
const C = 0;
export const mid = u => C + 1.55 * Math.sin(u * .52 + .5) - .2; // 沟心在哪
export const half = u => 1.55 + .35 * Math.sin(u * .9 + 2) + .5 * sm(3, 7, u);
const spots = [
  { id: 'kmouth', name: '沟口，两种水碰头', u: 5.0, v: mid(5.0) - .3, ru: .7, rv: 1.0, rim: -.14, h: 1.65, el: .62, stand: [6.0, mid(5.0) + 1.0] },
  { id: 'kflow', name: '流出来的水', u: 1.6, v: mid(1.6) - .2, ru: .5, rv: .7, rim: -.18, h: 1.10, el: .58, stand: [2.5, mid(1.6) + .8] },
  { id: 'kbend', name: '弯道里挂着的根', u: -1.6, v: mid(-1.6) + .62, ru: .5, rv: .7, rim: -.24, h: 1.05, el: .44, stand: [-.6, mid(-1.6) + 1.65] },
  { id: 'kleaf', name: '两片落叶', u: -4.6, v: mid(-4.6) + 2.3, ru: .5, rv: .8, rim: .20, h: 1.05, el: .66, stand: [-3.7, mid(-4.6) + 3.2] }
];
const KB = spots[2];
export const depth = (u, v) => { const d = Math.abs(v - mid(u)) / half(u); return sm(1.12, .42, d) * sm(-7.0, -5.4, u); };
const raw = (x, z, u, v) => { const h = lay(x, z, u, v, .8), k = depth(u, v), bot = lerp(-.50, -.44, sm(5.6, 7, u)) + (noise(x * 1.3, 4, z * 1.3) - .5) * .08, bank = .10 * sm(1.6, 1.15, Math.abs(v - mid(u)) / half(u)) * (1 - k); return lerp(h + bank, Math.min(bot, h), k); };
const tint = (x, y, z, ny) => { const c = soil(x, y, z, P0.litter, { film: .5, wet: -.02 }), p = [70, 50, 38], b = soil(x, y, z, [[120, 100, 74], [82, 70, 54]], { film: .3, fc: [80, 86, 50] }); return mix(mix(c, p, sm(.92, .70, ny) * .8), b, sm(-.28, -.44, y)); };
const dry = (u, v, r = .5) => !spots.some(p => Math.hypot(u - p.u, v - p.v) < r);
function* build(g, h, w) {
  for (const [u, b, o] of [[-5.2, -5.0, { H: 5.0, R: 1.3 }], [-5.0, 4.6, { H: 5.0, R: 1.3 }], [-1.5, -4.8, { H: 4.6, R: 1.25, list: [[-.4, .4, .4, .95], [.3, -.8, .1, .75], [-.6, 1.0, .1, .7]] }], [-.6, 5.6, { H: 4.5, R: 1.2, list: [[-.4, -.2, .4, .95], [.2, .6, .1, .7], [-.7, -.9, .1, .75]] }], [3.4, -4.6, { H: 3.6, R: 1.1, list: [[-.5, -.4, .3, .85], [.1, .6, .1, .65]] }], [3.6, 4.9, { H: 3.6, R: 1.1, list: [[-.5, .5, .3, .85], [.1, -.4, .1, .65]] }]]) { redTree(h, w, u, C + b, o); yield; }
  // 沟边一排根帘：从岸上的横枝垂进水里
  for (const s of [-1, 1]) for (let u = -5.4; u < 6.4; u += rr(.42, .75)) { const v = mid(u) + s * half(u) * rr(.62, .92); if (!dry(u, v, .95) || (s < 0 && u > .1 && u < 3.2) || spots.some(p => Math.abs(v - p.stand[1]) < .5 && Math.abs(u - p.stand[0]) < .5) || (spots.some(p => v > p.v - .8 && v < p.v + 1.0 && u > p.u && u < p.u + 1.8))) continue; const [x, z] = XZ(u, v), yb = height(x, z) + rr(.04, .3); rnd() < .5 ? hang(h, x, z, 1.35, yb, { r: rr(.014, .022), wob: .08, enc: yb < -.30 ? [[-.28, yb + .04, [SP.grey, SP.cream, SP.olive, SP.blue][rnd() * 4 | 0], .05]] : [] }) : dressed(h, u, v, yb, { full: .5 }); if (rnd() < .4) yield; }
  for (const s of [-1, 1]) for (const [a, b] of [[-5.6, -1.4], [-2.2, s < 0 ? .2 : 2.4], [s < 0 ? 3.1 : 1.6, 6.2]]) { const p = [0, .35, .7, 1].map(f => { const u = lerp(a, b, f), [x, z] = XZ(u, mid(u) + s * half(u) * .82); return [x, 1.35 + .12 * Math.sin(f * 4), z]; }); limb(h, p, .040, .022, bark.red, .034); } yield;
  yield* litter(h, [-7, 7, C - 7, C + 7], 17000, 9200, (x, z, y, u, v) => dry(u, v, .4) && rnd() < .25 + fbm(x * .7, 4, z * .7) * (y > -.1 ? 1 : .55));
  yield* scatter([-6.8, 6.6, C - 6.8, C + 6.8], 900, 210, (x, z, y, u, v) => { if (y < .02 || !dry(u, v, .5)) return 0; burrow(h, x, z, rr(.012, .024), { balls: 5, col: [122, 100, 76] }); return 1; });
  yield* scatter([-6.4, 6.0, C - 6.4, C + 6.4], 500, 44, (x, z, y, u, v) => { if (y < .06 || !dry(u, v, 1) || (u > KB.u && u < KB.u + 2.6 && Math.abs(v - KB.v) < 1) || noise(x * .5, 7, z * .5) < .46) return 0; sprout(h, w, u, v, rr(.28, .55)); return 1; });
  yield* scatter([-6.8, 6.8, C - 6.8, C + 6.8], 900, 190, (x, z, y, u, v) => { if (y < -.05 || !dry(u, v, .5)) return 0; const a = rr(0, 6.28), L = rr(.25, .7), p = [0, .5, 1].map(f => { const X = x + Math.cos(a) * L * f, Z = z + Math.sin(a) * L * f; return [X, height(X, Z) + (f === .5 ? rr(.02, .07) : -.02), Z]; }); root(h, p, rr(.010, .020), .009, undefined, .022); return 1; });
  yield* fuzz(w, [-6, 7, C - 7, C + 7], 15000, 5200, (x, z, y) => y < -.05 && fbm(x * .9 + 9, 2, z * .9) > .42, { c0: [62, 74, 40], c1: [112, 126, 66], L: [.02, .06] });
}
export default { id: 'creek', name: '小潮沟', start: [2.6, mid(2.6) + .3], spots, lights: [], raw, tint, grain: softGrain, lift: 1.0, build };
