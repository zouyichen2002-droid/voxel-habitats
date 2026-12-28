// 支柱根林下：外缘的大红树，树干踩着二十来条拱起来的根。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, bumps, soil, softGrain, C as P0, redTree, litter, sprout, root, hang, fuzz, scatter, flatSpot, burrow, normal, SP } from '../base.js';
const C = -28;
const spots = [
  { id: 'ptrunk', name: '树干背面', up: 1, u: -1.4, v: C - 2.4, ru: .5, rv: .6, rim: 1.62, h: 1.25, el: .46, stand: [-.45, C - 1.35] },
  { id: 'proot', name: '拱根的水线', u: 2.7, v: C + 1.2, ru: .5, rv: .7, rim: .42, h: .95, el: .62, stand: [3.5, C + 2.0] },
  { id: 'pleaf', name: '高处的叶子', up: 1, u: -1.9, v: C + 3.4, ru: .5, rv: .6, rim: 1.78, h: 1.05, el: .46, stand: [-.9, C + 4.1] },
  { id: 'pgon', name: '红腿蟹的根缝', u: 1.7, v: C - 4.7, ru: .6, rv: .8, rim: .26, h: 1.30, el: .72, stand: [2.6, C - 4.0] }
];
export const TREES = [[-1.4, -2.4, { H: 4.4, lean: [-.7, .1], r: .092, lift: 1.05, solid: .34, n: 20, list: [[-.4, 0, .4, 1.0], [.5, .8, .1, .75], [-1.0, -.9, .1, .85], [-.9, .9, .2, .8]] }], [-5.4, -5.1, { H: 4.9, air: 4 }], [-5.0, .8, { H: 5.1, lean: [-.4, .3], air: 5 }], [-5.6, 5.2, { H: 4.8, air: 4 }], [-2.6, 4.6, { H: 4.0, lean: [-.8, .3], list: [[-.3, .4, .35, .9], [.3, 1.1, .1, .7], [-1.1, -.4, .1, .8]] }], [2.6, -6.0, { H: 3.1, R: 1.0, lift: .8, list: [[-.3, -.3, .3, .8], [.3, .4, .1, .6]] }], [3.0, 5.6, { H: 3.2, R: 1.0, lift: .85, list: [[-.4, .3, .3, .8], [.2, -.4, .1, .55]] }]];
const raw = (x, z, u, v) => { let h = lay(x, z, u, v); h = flatSpot(h, u, v, spots[1], .06); return flatSpot(h, u, v, spots[3], .24); };
const tint = (x, y, z, ny, lv, u, v) => { let c = soil(x, y, z, P0.litter, { film: .45, wet: .05 }); return mix(c, [92, 96, 62], sm(.10, -.15, y) * .45); };
function* build(g, h, w) {
  for (const [u, b, o] of TREES) { redTree(h, w, u, C + b, { colr: undefined, ...o }); yield; }
  // 横在水线上的一条大拱根：滨螺在上头刮
  const [x0, z0] = XZ(2.7, C + .3), [x1, z1] = XZ(2.7, C + 2.2), [xm, zm] = XZ(2.62, C + 1.2); root(h, [[x0, height(x0, z0) - .06, z0], [lerp(x0, xm, .5), .36, lerp(z0, zm, .5)], [xm, .46, zm], [lerp(x1, xm, .5), .34, lerp(z1, zm, .5)], [x1, height(x1, z1) - .06, z1]], .048, .042, undefined, .022); yield;
  // 树蟹待的那根矮枝、叶子
  { const at = (b, y, u) => { const [x, z] = XZ(u, C + b); return [x, y, z]; }; root(h, [at(-2.45, 2.05, -1.5), at(-2.7, 1.74, -1.22), at(-3.0, 1.62, -1.15), at(-3.35, 1.68, -1.15)], .026, .016, () => [138, 118, 100], .020); root(h, [at(4.5, 2.35, -2.5), at(3.9, 2.02, -2.0), at(3.3, 1.92, -1.9), at(2.8, 2.0, -1.9)], .024, .013, () => [138, 118, 100], .020); root(h, [at(3.75, 2.0, -1.97), at(3.62, 1.6, -1.9), at(3.7, 1.0, -1.86), at(3.6, .1, -1.8)], .021, .019, undefined, .020); }
  yield; yield* litter(h, [-7, 7, C - 7, C + 7], 16000, 12000, (x, z, y, u, v) => rnd() < .25 + 1.1 * fbm(x * .7, 4, z * .7) && y > -.12 && !spots.some(p => !p.up && Math.hypot(u - p.u, v - p.v) < .5));
  yield* scatter([-6.6, 6, C - 6.6, C + 6.6], 500, 34, (x, z, y, u, v) => { if (spots.some(p => Math.hypot(u - p.u, v - p.v) < 1) || noise(x * .5, 7, z * .5) < .5) return 0; sprout(h, w, u, v, rr(.3, .55)); return 1; });
  yield* scatter([-6.8, 6.8, C - 6.8, C + 6.8], 900, 130, (x, z, y, u, v) => { if (spots.some(p => !p.up && Math.hypot(u - p.u, v - p.v) < .7)) return 0; burrow(h, x, z, rr(.012, .024), { balls: 4, col: [122, 100, 76] }); return 1; });
  // 泥里横着冒出来又钻回去的细根，铺满一地
  yield* scatter([-6.8, 6.8, C - 6.8, C + 6.8], 700, 230, (x, z, y, u, v) => { if (spots.some(p => !p.up && Math.hypot(u - p.u, v - p.v) < .55)) return 0; const a = rr(0, 6.28), L = rr(.25, .7), p = [0, .5, 1].map(f => { const X = x + Math.cos(a) * L * f, Z = z + Math.sin(a) * L * f; return [X, height(X, Z) + (f === .5 ? rr(.02, .07) : -.02), Z]; }); root(h, p, rr(.010, .020), .009, undefined, .022); return 1; });
  yield* fuzz(w, [0, 7, C - 7, C + 7], 9000, 2600, (x, z, y) => y < .16 && fbm(x * .9 + 9, 2, z * .9) > .48, { c0: [70, 78, 44], c1: [120, 132, 74], L: [.02, .055] });
}
export default { id: 'prop', name: '支柱根林下', start: [1.0, C + 3.0], spots, lights: [], raw, tint, grain: softGrain, lift: 1.1, build };
