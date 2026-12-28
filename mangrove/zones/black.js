// 黑红树林：根不露在外面，满地都是从泥里竖起来的呼吸根。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, blackTree, litter, pencils, pencil, batis, scatter, flatSpot, burrow, limb, bark, fuzz, SOLID } from '../base.js';
const C = 28;
const spots = [
  { id: 'bpen', name: '呼吸根最密的地方', u: -13.0, v: C - 2.6, ru: .9, rv: 1.1, rim: .24, h: 1.75, el: .78, stand: [-11.8, C - 1.9] },
  { id: 'buci', name: '拳头大的洞', u: -11.2, v: C + 1.7, ru: .6, rv: .8, rim: .32, h: 1.35, el: .74, stand: [-10.3, C + 2.5] },
  { id: 'bcut', name: '剖开的蟹洞', u: -12.6, v: C + 4.9, ru: .4, rv: .6, rim: .58, h: 1.0, el: .42, stand: [-11.6, C + 5.85] },
  { id: 'bseed', name: '种子堆', u: -9.9, v: C - 4.9, ru: .5, rv: .7, rim: .34, h: 1.15, el: .74, stand: [-9.1, C - 4.2] }
];
export const FOOT = [-15.3, C - 2.6];
const TREES = [[-19.3, -5.0, { H: 5.4 }], [-18.7, 1.0, { H: 5.8, r: .15 }], [-19.2, 5.4, { H: 5.2 }], [-15.3, -2.6, { H: 5.0, lean: [-.7, -.2] }], [-15.6, 3.2, { H: 4.6, lean: [-.6, .5] }], [-10.4, 6.0, { H: 3.4, r: .09, lean: [-.4, .2], list: [[-.2, .1, .4, .8], [-.6, .3, .1, .6]] }]];
const raw = (x, z, u, v) => { let h = lay(x, z, u, v, .8); h = flatSpot(h, u, v, spots[0], .20); h = flatSpot(h, u, v, spots[1], .30); h = flatSpot(h, u, v, spots[2], .30); return flatSpot(h, u, v, spots[3], .33); };
const tint = (x, y, z, ny, lv, u, v) => { const c = soil(x, y, z, [[108, 100, 86], [74, 68, 62]], { film: .55, fc: [72, 86, 50], wet: .30 }); return mix(c, [120, 92, 62], sm(.55, .7, fbm(x * .9 + 12, 2, z * .9)) * .5); };
const clearOf = (u, v, r = .5) => spots.every((p, i) => i === 0 || Math.hypot((u - p.u) / 1, v - p.v) > r);
function* build(g, h, w) {
  for (const [u, b, o] of TREES) { blackTree(h, w, u, C + b, o); yield; }
  const ok = (x, z, u, v) => u > -20.8 && u < -7.2 && v > C - 6.9 && v < C + 6.9 && clearOf(u, v, .62) && Math.hypot(u - spots[0].u, v - spots[0].v - .9) > .45;
  for (const [u, b] of TREES) { pencils(h, u, C + b, 19, 5.6, .105, { ok, a0: u }); yield; }
  // 最密的那一丛
  for (let i = 0; i < 330; i++) { const a = rr(0, 6.28), q = Math.sqrt(rnd()) * .62, [x, z] = XZ(-13.0 + Math.sin(a) * q * .9, C - 3.2 + Math.cos(a) * q); pencil(h, x, z, rr(.12, .22)); } yield;
  yield* batis(w, [-20.8, -7.2, C - 6.8, C + 6.8], 5200, 1500, (x, z, y, u, v) => { const n = fbm(x * .55 + 60, 5, z * .55); return n > .54 && clearOf(u, v, .8) && Math.hypot(u + 13, v - C + 2.6) > 1.5 ? .7 + (n - .54) * 3 : 0; });
  yield* litter(h, [-21, -7, C - 7, C + 7], 9000, 4200, (x, z, y, u, v) => fbm(x * .8 + 4, 1, z * .8) > .46, .8);
  yield* scatter([-20.6, -7.4, C - 6.8, C + 6.8], 700, 110, (x, z, y, u, v) => { if (!clearOf(u, v, .6)) return 0; burrow(h, x, z, rr(.012, .022), { col: [104, 96, 80] }); return 1; });
  for (const [u, b, r] of [[-14.6, 0.9, .055], [-16.8, -.6, .06], [-9.0, 3.8, .05], [-17.4, 4.2, .055]]) { const [x, z] = XZ(u, C + b); burrow(h, x, z, r, { balls: 16, chim: 2, col: [98, 88, 72] }); }
  // 倒在地上的枯枝
  for (const [u, b, a, L] of [[-10.6, -1.2, .4, 1.5], [-16.9, 2.2, 2.0, 1.9], [-8.6, 1.0, 1.1, 1.2]]) { const p = [0, .5, 1].map(f => { const [x, z] = XZ(u + Math.sin(a) * L * f, C + b + Math.cos(a) * L * f); return [x, height(x, z) + .04 + .03 * Math.sin(f * 5), z]; }); limb(h, p, .045, .022, bark.black, .032); yield; }
  yield* scatter([-20.8, -7.2, C - 6.8, C + 6.8], 900, 260, (x, z, y, u, v) => { if (!clearOf(u, v, .55)) return 0; const a = rr(0, 6.28), L = rr(.2, .6), p = [0, .5, 1].map(f => { const X = x + Math.cos(a) * L * f, Z = z + Math.sin(a) * L * f; return [X, height(X, Z) + (f === .5 ? .018 : -.012), Z]; }); limb(h, p, .012, .008, bark.black, .024); return 1; });
  yield* fuzz(w, [-21, -7, C - 7, C + 7], 9000, 2400, (x, z, y) => y < .30 && fbm(x * .8 + 30, 2, z * .8) > .50, { c0: [62, 74, 42], c1: [104, 122, 66], L: [.015, .04] });
}
export default { id: 'black', name: '黑红树林', start: [-10.8, C - .6], spots, lights: [], raw, tint, grain: softGrain, dry: 1, lift: 1.0, build };
