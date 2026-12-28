// 根间光柱：树荫压得很低，几束光从根缝里漏进水里。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, redTree, litter, sprout, root, hang, fuzz, scatter, burrow, SP, lumpy, limb, bark, clamp, halimeda, brush, motes } from '../base.js';
import { banded } from './oyster.js';
const C = 14;
export const BEAM = [[2.8, -1.8, .34], [4.4, .6, .22], [1.2, 2.6, .26], [5.4, 4.6, .24], [.8, -4.8, .22]]; // 光柱：[u, 偏, 半径]
const spots = [
  { id: 'lbeam', name: '最亮的那道光', u: 2.8, v: C - 1.5, ru: .5, rv: .7, rim: -.34, h: 1.15, el: .42, stand: [3.9, C - .5] },
  { id: 'lgap', name: '根缝深处', u: 3.4, v: C + 3.4, ru: .5, rv: .7, rim: -.36, h: 1.20, el: .44, stand: [4.5, C + 4.5] },
  { id: 'lout', name: '林子里淌出来的水口', u: .4, v: C + .25, ru: .5, rv: .7, rim: -.24, h: .86, el: .50, stand: [1.3, C + 1.2] },
  { id: 'lsarg', name: '一团马尾藻', u: 5.0, v: C - 5.0, ru: .5, rv: .7, rim: -.24, h: 1.25, el: .48, stand: [5.9, C - 4.0] }
];
const raw = (x, z, u, v) => { const h = lay(x, z, u, v, .7), k = sm(-2.6, 1.6, u) * sm(7.0, 5.6, u), run = sm(.9, .3, Math.abs(v - C - .4)) * sm(-5.5, -3.5, u) * (1 - k); return lerp(h - .30 * run, -.74 + (noise(x * 1.2, 4, z * 1.2) - .5) * .12, k); };
const tint = (x, y, z, ny, lv, u, v) => { let c = mix(soil(x, y, z, P0.litter, { film: .5, wet: -.02 }), soil(x, y, z, [[142, 124, 94], [104, 92, 72]], { film: .35, fc: [90, 96, 56] }), sm(-.2, -.5, y)); for (const [a, b, r] of BEAM) c = mix(c, [255, 240, 178], sm(r * 1.15, r * .55, Math.hypot(u - a, v - C - b)) * .8); return c; };
const free = (u, v, r = .5) => !spots.some(p => Math.hypot(u - p.u, v - p.v) < r);
const view = (u, v) => spots.some(p => v > p.v - .75 && v < p.v + .9 && u > p.u + .1 && u < p.u + 1.9);
function* build(g, h, w) {
  for (const [u, b, o] of [[-5.4, -4.6, { H: 4.6, R: 1.35 }], [-5.2, -.9, { H: 4.4, R: 1.35 }], [-5.4, 3.6, { H: 4.6, R: 1.35 }], [-2.2, -3.0, { H: 4.0, R: 1.4, list: [[-.2, .2, .3, 1.0], [.7, .7, .1, .85], [.4, -.9, .1, .85]] }], [-1.8, 3.4, { H: 4.0, R: 1.4, list: [[-.2, .2, .3, 1.0], [.6, .8, .1, .85], [.5, -.9, .1, .85]] }], [-2.6, 6.2, { H: 3.8, R: 1.2 }]]) { redTree(h, w, u, C + b, { dens: 1.2, ...o }); yield; }
  // 压得低低的枝，垂着三十来条根
  for (const [a, b] of [[[-1.6, -5.8], [5.2, -2.6]], [[-1.4, 5.8], [5.6, 2.2]], [[.0, -1.0], [6.2, 1.8]]]) { const p = [0, .35, .7, 1].map(f => { const [x, z] = XZ(lerp(a[0], b[0], f), C + lerp(a[1], b[1], f)); return [x, 1.25 + .2 * Math.sin(f * 3), z]; }); limb(h, p, .055, .028, bark.red, .038); } yield;
  yield* scatter([.2, 6.6, C - 6.6, C + 6.6], 700, 40, (x, z, y, u, v) => { if (view(u, v) || !free(u, v, .55) || BEAM.some(([a, b, r]) => Math.hypot(u - a, v - C - b) < r + .2)) return 0; banded(h, u, v, y + rr(.06, .3), { r: rr(.018, .026) }); return 1; });
  // 光柱：水里一颗颗亮的浮尘，越往下越散
  for (const [a, b, r] of BEAM) { const n = r * 700 | 0; for (let i = 0; i < n; i++) { const f = rnd(), q = Math.sqrt(rnd()) * r * (.75 + .35 * f), t = rr(0, 6.28), [x, z] = XZ(a + Math.sin(t) * q, C + b + Math.cos(t) * q); w.push(x, lerp(-.05, -.70, f), z, 0, 1, 0, 1, 0, 0, rr(.004, .007), rr(.004, .007), 255, 240, 180, 0, K.MOTE, 0); } } yield;
  yield* litter(h, [-7, 7, C - 7, C + 7], 15000, 7800, (x, z, y, u, v) => free(u, v, .35) && fbm(x * .7, 4, z * .7) > .36);
  yield* scatter([-6.8, .8, C - 6.8, C + 6.8], 700, 130, (x, z, y, u, v) => { if (y < .02) return 0; burrow(h, x, z, rr(.012, .024), { balls: 5, col: [122, 100, 76] }); return 1; });
  yield* scatter([-6.6, 1, C - 6.6, C + 6.6], 700, 160, (x, z, y, u, v) => { if (y < -.2) return 0; const a = rr(0, 6.28), L = rr(.25, .7), p = [0, .5, 1].map(f => { const X = x + Math.cos(a) * L * f, Z = z + Math.sin(a) * L * f; return [X, height(X, Z) + (f === .5 ? rr(.02, .07) : -.02), Z]; }); root(h, p, rr(.010, .020), .009, undefined, .022); return 1; });
  yield* scatter([1, 6.8, C - 6.8, C + 6.8], 400, 50, (x, z, y, u, v) => { if (y > -.4 || !free(u, v, .5)) return 0; const n = rnd(); n < .45 ? lumpy(h, x, y + .02, z, rr(.05, .11), rr(.03, .07), rr(.05, .11), [SP.purple, SP.blue, SP.yellow, SP.green, SP.grey][rnd() * 5 | 0], { osc: 5, sp: .016 }) : n < .7 ? brush(w, x, z, rr(.06, .12)) : halimeda(w, x, z, 7, rr(.07, .13)); return 1; });
  yield* fuzz(w, [0, 7, C - 7, C + 7], 13000, 4600, (x, z, y, u, v) => y < -.10 && free(u, v, .35) && fbm(x * .9 + 9, 2, z * .9) > .44, { c0: [66, 74, 42], c1: [122, 128, 72], L: [.02, .055] });
  motes(w, { u0: this.u0 + 7, u1: this.u1, v0: this.v0, v1: this.v1 }, 300, -.65, -.18);
}
export default { id: 'shafts', name: '根间光柱', start: [4.4, C + 1.9], spots, lights: [{ p: (() => { const [x, z] = XZ(2.9, C - 1.7); return [x, .05, z]; })(), c: [3.4, 3.0, 1.9], r: 1.7, on: n => 1 - n }], raw, tint, grain: softGrain, lift: 1.0, build };
