// 倒立水母塘：一湾静水，灰白的细泥，底下躺满翻着身的水母。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, scatter, fuzz, motes, litter, brush, halimeda, hang, SP, root, lumpy, flatSpot } from '../base.js';
const C = -42;
const spots = [
  { id: 'jbig', name: '最大的那只水母', u: 11.6, v: C - 1.8, ru: .5, rv: .7, rim: -1.05, h: 1.05, el: .72, stand: [12.5, C - .8] },
  { id: 'jgroup', name: '一群小水母', u: 14.6, v: C + 1.9, ru: .6, rv: .8, rim: -1.10, h: 1.25, el: .68, stand: [15.6, C + 2.9] },
  { id: 'jleaf', name: '烂掉的叶子', u: 10.2, v: C + 3.4, ru: .5, rv: .7, rim: -1.08, h: .95, el: .72, stand: [11.1, C + 4.3] },
  { id: 'jdye', name: '水母边上的泥', u: 16.4, v: C - 2.6, ru: .5, rv: .7, rim: -1.12, h: 1.0, el: .66, stand: [17.2, C - 1.7] }
];
const raw = (x, z, u, v) => { let h = lay(x, z, u, v, .7) + .10 * sm(.62, .75, noise(x * 1.1 + 4, 2, z * 1.1)); for (const p of spots) h = flatSpot(h, u, v, p, p.rim - .03, 1.6, .9); return h; };
const tint = (x, y, z) => { const c = soil(x, y, z, [[176, 170, 142], [140, 136, 112]], { film: .42, fc: [118, 124, 72] }); return mix(c, [118, 92, 64], sm(.56, .72, fbm(x * .8 + 25, 2, z * .8)) * .6); };
const near1 = (u, v, r) => spots.some(p => Math.hypot(u - p.u, v - p.v) < r);
function* build(g, h, w) {
  yield* litter(h, [7, 20, C - 6, C + 7], 12000, 4600, (x, z, y, u, v) => fbm(x * .8 + 25, 2, z * .8) > .47 && !near1(u, v, .55), 1.2);
  // 一座座小沙包：底下的虫和虾堆的
  yield* scatter([7.8, 19.2, C - 5.6, C + 6.8], 300, 24, (x, z, y, u, v) => { if (near1(u, v, .95)) return 0; const R = rr(.10, .2), H = R * .55, n = Math.round(R * R * 9000); for (let i = 0; i < n; i++) { const f = Math.sqrt((i + .5) / n), a = i * 2.39996, X = x + Math.cos(a) * f * R, Z = z + Math.sin(a) * f * R, k = rr(.92, 1.06), hole = f < .13; h.push(X, height(X, Z) + H * Math.pow(1 - f, 1.3) - (hole ? .012 : 0), Z, Math.cos(a) * .5, .85, Math.sin(a) * .5, -Math.sin(a), 0, Math.cos(a), .015, .014, (hole ? 60 : 188) * k, (hole ? 54 : 180) * k, (hole ? 44 : 152) * k, 0, K.HARD, 0); } return 1; });
  yield* scatter([7.4, 19.6, C - 6, C + 6.9], 4200, 620, (x, z, y, u, v) => { if (noise(x * .55 + 3, 8, z * .55) < .47 || near1(u, v, .6)) return 0; rnd() < .72 ? brush(w, x, z, rr(.07, .15)) : halimeda(w, x, z, 7, rr(.08, .16)); return 1; });
  yield* fuzz(w, [7, 20, C - 6, C + 7], 26000, 6500, (x, z, y, u, v) => fbm(x * .9 + 70, 2, z * .9) > .43 && !near1(u, v, .5), { c0: [104, 108, 58], c1: [158, 158, 92], L: [.015, .05] });
  // 岸边垂下来的根，光秃秃的，挂着一点泥
  for (let i = 0; i < 22; i++) { const u = rr(7.3, 9.0), v = C - 5.4 + i * .55 + rr(-.2, .2), [x, z] = XZ(u, v); hang(h, x, z, .8, height(x, z) + rr(.05, .4), { r: rr(.014, .022), enc: rnd() < .4 ? [[-.45, -.62, [SP.olive, SP.purple, SP.green][i % 3], .04]] : [] }); } yield;
  motes(w, this, 700, -1.1, -.3);
}
export default { id: 'jelly', name: '倒立水母塘', start: [13.4, C + .3], spots, lights: [], raw, tint, grain: softGrain, soft: [150, 146, 122], build };
