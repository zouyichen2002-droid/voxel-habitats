// 盐滩：岛心最高最干的一块光地，水洼一晒就咸，一圈圈白印子。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, blackTree, litter, pencils, batis, scatter, fuzz, burrow, limb, bark, clamp, SOLID } from '../base.js';
const C = -42;
const spots = [
  { id: 'zpool', name: '水洼边的白圈', u: -11.6, v: C - 1.6, ru: .6, rv: .9, rim: .74, h: 1.55, el: .70, stand: [-10.5, C - .3] },
  { id: 'zheat', name: '从树荫到太阳底下', u: -14.6, v: C + 2.4, ru: .5, rv: .9, rim: .84, h: 1.50, el: .72, stand: [-13.5, C + 3.6] },
  { id: 'zleaf', name: '黑红树的叶子', up: 1, u: -16.6, v: C - 2.6, ru: .4, rv: .6, rim: 1.92, h: .95, el: .44, stand: [-15.4, C - 1.6] },
  { id: 'zfly', name: '水线边的小黑点', u: -9.4, v: C + 3.4, ru: .5, rv: .7, rim: .68, h: 1.10, el: .70, stand: [-8.4, C + 4.3] }
];
export const PANS = [[-11.7, -2.0, 1.25, .95], [-14.5, 1.75, .8, .62], [-9.7, 3.0, .95, .75], [-17.6, 4.4, 1.0, .7], [-15.6, -5.4, .7, .5]]; // 水洼：[u, 偏, 横半径, 竖半径]
export const pan = (u, v) => { let q = 9; for (const [a, b, rv, ru] of PANS) q = Math.min(q, Math.hypot((u - a) / ru, (v - C - b) / rv) + .16 * (noise(u * 1.1, 2, v * 1.1) - .5)); return q; };
const raw = (x, z, u, v) => { const h = lay(x, z, u, v, .35), q = pan(u, v); return h - .085 * sm(1.0, .35, q) + .012 * sm(1.35, 1.0, q) * sm(.9, 1.05, q); };
const edge = (u, v) => Math.hypot((u + 14) / 6.6, (v - C) / 6.6) + .22 * (fbm(u * .5, 3, v * .5) - .5); // 1 就是草边
const tint = (x, y, z, ny, lv, u, v) => { const q = pan(u, v), e = edge(u, v); let c = soil(x, y, z, [[176, 158, 128], [142, 124, 100]], { film: 0 }); c = mix(c, [96, 112, 62], sm(.72, .98, e) * sm(.35, .6, fbm(x * .9 + 3, 2, z * .9)) * .8); const cr = Math.abs(noise(x * 2.1, 5, z * 2.1) - .5) < .022 && q > 1.4; if (cr) c = mix(c, [92, 78, 62], .7); for (const r of [1.06, 1.26, 1.50, 1.82]) c = mix(c, [238, 232, 214], sm(.075, .025, Math.abs(q - r)) * (1.95 - r) * .95); if (q < 1) c = mix(c, [150, 140, 96], .5); return mix(c, [226, 218, 196], sm(.62, .74, noise(x * 1.3 + 8, 1, z * 1.3)) * sm(1.2, 2.2, q) * .55); };
const free = (u, v, r = .5) => !spots.some(p => !p.up && Math.hypot(u - p.u, v - p.v) < r) && pan(u, v) > 1.05;
function* build(g, h, w) {
  blackTree(h, w, -17.1, C + 1.2, { H: 4.4, r: .15, list: [[.1, .3, .3, 1.0], [.7, -.8, .1, .8], [-.6, .9, .2, .85]] }); yield; for (const [u, b, o] of [[-19.6, -5.4, { H: 4.6 }], [-20.0, .2, { H: 4.8 }], [-19.7, 5.8, { H: 4.4 }], [-9.0, -6.1, { H: 3.0, r: .09 }], [-11.6, 6.2, { H: 3.2, r: .09 }]]) { blackTree(h, w, u, C + b, o); yield; }
  for (const [u, b] of [[-17.1, 1.2], [-19.6, -5.4], [-20.0, .2], [-19.7, 5.8], [-9.0, -6.1], [-11.6, 6.2]]) { pencils(h, u, C + b, 13, 2.6, .12, { ok: (x, z, u, v) => u > -20.8 && u < -7.2 && v > C - 6.8 && v < C + 6.8 && free(u, v, .55), H: [.07, .16] }); yield; }
  // 肉乎乎的草边、盐草
  yield* batis(w, [-20.8, -7.2, C - 6.9, C + 6.9], 12000, 3000, (x, z, y, u, v) => { const e = edge(u, v); return e > .80 && free(u, v, .6) && fbm(x * .7 + 5, 2, z * .7) > .40 ? .7 + (e - .80) * 1.2 : 0; });
  yield* scatter([-20.8, -7.2, C - 6.9, C + 6.9], 5200, 1100, (x, z, y, u, v) => { const e = edge(u, v); if (e < .66 || !free(u, v, .55) || rnd() > sm(.62, .9, e)) return 0; for (let b = 0; b < 7; b++) { const a = rr(0, 6.28), X = x + rr(-.04, .04), Z = z + rr(-.04, .04), l = rr(.10, .24), k = rr(.8, 1.15); for (let i = 0; i < 3; i++) { const f = (i + .5) / 3; w.push(X + Math.cos(a) * l * f * .45, y + l * f, Z + Math.sin(a) * l * f * .45, -Math.sin(a), .3, Math.cos(a), Math.cos(a) * .5, 1, Math.sin(a) * .5, l * .22, .0052, (126 + 50 * f) * k, (138 + 34 * f) * k, (66 + 20 * f) * k, 1, K.GRASS, l * f); } } return 1; });
  // 晒白的枯木、裂开的泥皮、盐粒
  for (const [u, b, a, L] of [[-13.2, -5.0, .5, 1.6], [-8.8, .2, 1.9, 1.3], [-18.2, -2.6, 1.0, 1.4]]) { const p = [0, .5, 1].map(f => { const [x, z] = XZ(u + Math.sin(a) * L * f, C + b + Math.cos(a) * L * f); return [x, height(x, z) + .04 + .05 * Math.sin(f * 5), z]; }); limb(h, p, .05, .018, { c: [196, 184, 164], d: [150, 138, 120], grain: .12, f: 3 }, .028); yield; }
  yield* scatter([-20, -7.4, C - 6.6, C + 6.6], 16000, 7600, (x, z, y, u, v) => { const q = pan(u, v), e = edge(u, v), rim = q > 1 && q < 2 && noise(q * 9, 1, 2) > .4; if (q < 1 || e > .95 || (!rim && noise(x * 1.7, 9, z * 1.7) < .55)) return 0; const k = rr(.86, 1.05); h.push(x, y + .004, z, rr(-.3, .3), .9, rr(-.3, .3), 1, 0, rr(-1, 1), rr(.005, .010), rr(.004, .008), 240 * k, 234 * k, 218 * k, 0, K.HARD, 0); return 1; });
  yield* scatter([-19, -7.6, C - 6.2, C + 6.2], 800, 150, (x, z, y, u, v) => { if (!free(u, v, .5) || edge(u, v) < .5) return 0; burrow(h, x, z, rr(.012, .022), { balls: 6, col: [168, 150, 120] }); return 1; });
  yield* fuzz(w, [-20.8, -7.2, C - 6.9, C + 6.9], 9000, 2600, (x, z, y, u, v) => pan(u, v) < .98 && pan(u, v) > .55 || (edge(u, v) > .7 && free(u, v, .5) && fbm(x * .9 + 3, 2, z * .9) > .5), { c0: [96, 104, 56], c1: [150, 152, 84], L: [.010, .03] });
  yield* litter(h, [-21, -7, C - 7, C + 7], 6000, 1600, (x, z, y, u, v) => edge(u, v) > .82 && free(u, v, .5), .8);
}
export default { id: 'flat', name: '盐滩', start: [-9.6, C + .6], spots, lights: [], raw, tint, grain: softGrain, lift: .9, build };
