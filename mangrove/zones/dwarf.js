// 矮红树地：几十年的树，只长到胸口。脚踝深的水，浅褐色的硬泥炭。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, dwarf, litter, scatter, fuzz, burrow, sprout, flatSpot, clamp, root, batis } from '../base.js';
const C = -14;
const spots = [
  { id: 'vsmall', name: '最矮的一棵', u: -12.8, v: C - 2.8, ru: .6, rv: .8, rim: .82, h: 1.75, el: .36, stand: [-11.6, C - 1.7] },
  { id: 'vfert', name: '撒肥的两棵', u: -12.4, v: C + 2.2, ru: .7, rv: 1.1, rim: .95, h: 2.15, el: .40, stand: [-11.0, C + 3.6] },
  { id: 'vroot', name: '泡在水里的根', u: -9.4, v: C - .6, ru: .5, rv: .7, rim: .44, h: 1.05, el: .48, stand: [-8.4, C + .3] },
  { id: 'vframe', name: '一米见方的框', u: -9.4, v: C - 4.6, ru: .7, rv: .9, rim: .46, h: 1.55, el: .74, stand: [-8.2, C - 3.4] },
  { id: 'vleaf', name: '两根枝子', u: -9.5, v: C + 4.7, ru: .5, rv: .7, rim: .72, h: 1.10, el: .60, stand: [-8.5, C + 5.6] }
];
const raw = (x, z, u, v) => { let h = lay(x, z, u, v, .5) + .05 * (noise(x * .9, 5, z * .9) - .5); h -= .10 * sm(.52, .66, fbm(x * .55 + 14, 3, z * .55)); return flatSpot(h, u, v, spots[3], .43, 1.6, 1.0); };
const tint = (x, y, z) => { const c = soil(x, y, z, [[150, 122, 88], [112, 88, 64]], { film: .5, fc: [112, 116, 58], wet: .38 }); return mix(c, [176, 150, 108], sm(.6, .74, noise(x * 1.5, 7, z * 1.5)) * .5); };
const free = (u, v, r = .5) => !spots.some(p => Math.hypot(u - p.u, v - p.v) < r);
export const TREES = [[-19.8, -5.4, 1.4], [-19.2, -2.2, 1.5], [-19.9, .8, 1.35], [-19.0, 3.4, 1.5], [-19.7, 6.0, 1.4], [-17.0, -4.3, 1.3], [-16.6, -.8, 1.4], [-16.9, 2.0, 1.25], [-16.4, 5.2, 1.4], [-14.6, -5.7, 1.3], [-14.3, .2, 1.25], [-14.4, 5.9, 1.35], [-11.8, .4, 1.15], [-11.5, 6.2, 1.3], [-10.8, -6.2, 1.25], [-7.9, 2.3, 1.0], [-7.8, -6.0, 1.1], [-18.0, 6.3, 1.3], [-14.9, 3.2, 1.2], [-15.2, -2.6, 1.3], [-17.8, -6.4, 1.2]];
function* build(g, h, w) {
  for (const [u, b, H] of TREES) { dwarf(h, w, u, C + b, H, { n: 11, dens: 1.7 }); yield; }
  yield* scatter([-20.6, -7.3, C - 6.7, C + 6.7], 700, 70, (x, z, y, u, v) => { if (!free(u, v, 1.2) || spots.some(p => v > p.v - .9 && v < p.v + 1.1 && u > p.u && u < p.u + 1.5)) return 0; sprout(h, w, u, v, rr(.22, .42)); return 1; });
  // 拱在泥上的细根，纠成一片网
  yield* scatter([-20.8, -7.2, C - 6.8, C + 6.8], 1800, 620, (x, z, y, u, v) => { if (!free(u, v, .72)) return 0; const a = rr(0, 6.28), L = rr(.2, .55), p = [0, .5, 1].map(f => { const X = x + Math.cos(a) * L * f, Z = z + Math.sin(a) * L * f; return [X, height(X, Z) + (f === .5 ? rr(.02, .08) : -.02), Z]; }); root(h, p, rr(.007, .013), .006, () => [150, 122, 96], .020); return 1; });
  yield* scatter([-20.8, -7.2, C - 6.8, C + 6.8], 1800, 420, (x, z, y, u, v) => { if (!free(u, v, .75)) return 0; burrow(h, x, z, rr(.011, .022), { balls: 6, col: [156, 130, 98] }); return 1; });
  yield* litter(h, [-21, -7, C - 7, C + 7], 9000, 4200, (x, z, y, u, v) => free(u, v, .62) && fbm(x * .7, 4, z * .7) > .42, .9);
  // 浅水里的小绿棒
  yield* fuzz(w, [-20.9, -7.1, C - 7, C + 7], 30000, 10500, (x, z, y, u, v) => y < .47 && free(u, v, .55) && fbm(x * .9 + 9, 2, z * .9) > .42, { c0: [74, 104, 46], c1: [136, 168, 74], L: [.02, .055], W: .007 });
}
export default { id: 'dwarf', name: '矮红树地', start: [-10.4, C + 1.8], spots, lights: [], raw, tint, grain: softGrain, dry: 1, lift: .8, build };
