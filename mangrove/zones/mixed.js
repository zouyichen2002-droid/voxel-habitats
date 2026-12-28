// 混合林：红、黑、白三种红树凑在一起，到处是空枝和烂木头。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, redTree, blackTree, whiteTree, litter, pencils, scatter, fuzz, burrow, sprout, flatSpot, clamp, root, limb, bark, SOLID, batis } from '../base.js';
const C = 42;
const spots = [
  { id: 'xthree', name: '三棵树中间', u: -11.6, v: C - 1.6, ru: .6, rv: .9, rim: .92, h: 1.35, el: .58, stand: [-10.4, C - .4] },
  { id: 'xframe', name: '一米见方的框', u: -9.4, v: C + 2.6, ru: .7, rv: .9, rim: .64, h: 1.55, el: .74, stand: [-8.2, C + 3.8] },
  { id: 'xnet', name: '两圈网', u: -13.4, v: C + 3.9, ru: .7, rv: 1.0, rim: 1.05, h: 1.85, el: .44, stand: [-12.0, C + 5.2] },
  { id: 'xlog', name: '一根烂木头', u: -8.9, v: C - 3.8, ru: .5, rv: .7, rim: .68, h: 1.05, el: .56, stand: [-7.9, C - 2.9] },
  { id: 'xterm', name: '树干上的土路', up: 1, u: -14.6, v: C - 4.6, ru: .4, rv: .5, rim: 1.55, h: 1.15, el: .30, stand: [-13.3, C - 3.6] },
  { id: 'xtwig', name: '一根枯枝', u: -10.4, v: C + 4.8, ru: .4, rv: .6, rim: .72, h: .90, el: .58, stand: [-9.5, C + 5.4] }
];
export const TRUNK = [-14.75, C - 4.9];
const raw = (x, z, u, v) => { let h = lay(x, z, u, v, .7); h = flatSpot(h, u, v, spots[1], .60, 1.6, 1.0); return flatSpot(h, u, v, spots[3], .58, 1.6, .9); };
const tint = (x, y, z) => mix(soil(x, y, z, [[134, 98, 68], [90, 66, 48]], { film: .4 }), [160, 122, 80], sm(.58, .72, fbm(x * .9 + 12, 2, z * .9)) * .5);
const free = (u, v, r = .5) => !spots.some(p => !p.up && Math.hypot(u - p.u, v - p.v) < r);
const view = (u, v) => spots.some(p => v > p.v - .8 && v < p.v + 1.1 && u > p.u - .1 && u < p.stand[0] + .4);
function* build(g, h, w) {
  redTree(h, w, -13.6, C - 2.6, { H: 4.6, R: 1.15, list: [[-.6, -.2, .4, .95], [.1, .8, .2, .7], [-.9, -.9, .1, .75]] }); yield; blackTree(h, w, -13.8, C - .3, { H: 4.8, list: [[-.5, .2, .5, .95], [-.2, 1.0, .2, .75], [-1.0, -.4, .1, .75]] }); pencils(h, -13.8, C - .3, 15, 3.0, .12, { ok: (x, z, u, v) => free(u, v, .7) && v < C + 6.8, H: [.10, .2] }); yield; whiteTree(h, w, -12.6, C + 1.6, { H: 4.0, list: [[-.5, .2, .4, .9], [-.9, -.5, .2, .7], [-.3, .9, .1, .65]] }); yield;
  for (const [f, u, b, o] of [[redTree, -19.0, -5.6, { H: 5.0, R: 1.3 }], [whiteTree, -18.6, -2.4, { H: 4.6 }], [redTree, -18.8, 1.2, { H: 5.0, R: 1.3 }], [blackTree, -18.6, 4.6, { H: 5.2 }], [whiteTree, -16.0, 5.9, { H: 4.2 }], [redTree, -17.2, 3.2, { H: 4.4, R: 1.1 }], [whiteTree, -17.0, -6.3, { H: 4.4, r: .09 }]]) { f(h, w, u, C + b, o); yield; }
  // 有土路的那根树干、树上的白蚁巢
  { const [x, z] = XZ(...TRUNK), y = height(x, z); limb(h, [[x, y - .1, z], [x, y + 1.3, z], [x - .1, y + 2.6, z - .1], [x - .3, y + 3.8, z - .1]], .135, .070, bark.white, .030); SOLID.push({ x, z, r: .24 }); for (let i = 0; i < 900; i++) { const b = 1 - 2 * (i + .5) / 900, e = Math.sqrt(1 - b * b), a = i * 2.39996, X = Math.cos(a) * e, Z = Math.sin(a) * e, k = .7 + .6 * noise(X * 4, b * 4, Z * 4); h.push(x - .06 + X * .27, y + 2.75 + b * .34, z - .06 + Z * .27, X, b, Z, -Z, 0, X || 1, .024, .022, 128 * k, 92 * k, 62 * k, 0, K.HARD, 0); } } yield;
  // 倒木、断枝：满地都是
  for (const [u, b, a, L, r, bk] of [[-16.4, -2.6, .6, 2.4, .10, 'white'], [-10.6, .9, 1.5, 1.5, .07, 'red'], [-17.0, 2.8, 2.2, 2.0, .09, 'black'], [-8.2, -.9, .3, 1.3, .06, 'white'], [-11.2, -5.4, 1.1, 1.8, .08, 'red'], [-14.6, 2.6, .9, 1.4, .06, 'black']]) { const p = [0, .5, 1].map(f => { const [x, z] = XZ(u + Math.sin(a) * L * (f - .5), C + b + Math.cos(a) * L * (f - .5)); return [x, height(x, z) + r * .8 + .03 * Math.sin(f * 5), z]; }); limb(h, p, r, r * .7, { ...bark[bk], c: bark[bk].c.map(v => v * 1.15) }, .028); yield; }
  yield* scatter([-20.8, -7.2, C - 6.8, C + 6.8], 1500, 520, (x, z, y, u, v) => { if (!free(u, v, .6)) return 0; const a = rr(0, 6.28), L = rr(.18, .6), p = [0, .5, 1].map(f => { const X = x + Math.cos(a) * L * f, Z = z + Math.sin(a) * L * f; return [X, height(X, Z) + .015 + (f === .5 ? rr(0, .03) : 0), Z]; }), bk = [bark.white, bark.red, bark.black][rnd() * 3 | 0]; limb(h, p, rr(.008, .020), .007, { ...bk, c: bk.c.map(v => v * 1.2) }, .022); return 1; });
  yield* litter(h, [-21, -7, C - 7, C + 7], 26000, 14500, (x, z, y, u, v) => free(u, v, .5) && rnd() < .45 + fbm(x * .7, 4, z * .7), 1.05);
  yield* scatter([-20.8, -7.2, C - 6.8, C + 6.8], 1800, 420, (x, z, y, u, v) => { if (!free(u, v, .55)) return 0; burrow(h, x, z, rr(.012, .026), { balls: 6, chim: rnd() < .15 ? 2 : 0, col: [136, 102, 72] }); return 1; });
  yield* scatter([-20, -7.5, C - 6.4, C + 6.4], 700, 60, (x, z, y, u, v) => { if (!free(u, v, .95) || view(u, v)) return 0; sprout(h, w, u, v, rr(.28, .55)); return 1; });
  yield* batis(w, [-20.6, -7.4, C - 6.8, C + 6.8], 1500, 300, (x, z, y, u, v) => free(u, v, .8) && fbm(x * .55 + 60, 5, z * .55) > .58 ? .8 : 0);
}
export default { id: 'mixed', name: '混合林', start: [-9.6, C + .8], spots, lights: [], raw, tint, grain: softGrain, dry: 1, lift: 1.1, build };
