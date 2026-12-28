// 林中水塘：一汪热水，底下是一米厚的软絮。四周一圈支柱根，水边一圈小苗。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, redTree, litter, scatter, fuzz, burrow, sprout, flatSpot, clamp, root, hang, limb, bark, SP, SOLID } from '../base.js';
const C = 0;
export const LV = .40; // 塘水的高度
export const shore = (u, v) => Math.hypot((u + 13.2) / 3.5, (v - C - .1) / 4.7) + .14 * (noise(u * .6, 3, v * .6) - .5); // 1 是水边
const spots = [
  { id: 'qmid', name: '塘水，又热又咸', u: -10.9, v: C - .9, ru: .5, rv: .7, rim: .40, h: 1.20, el: .62, stand: [-9.1, C + .1] },
  { id: 'qfloc', name: '摸不到底的软絮', u: -11.0, v: C + 2.3, ru: .5, rv: .7, rim: .40, h: 1.35, el: .52, stand: [-9.3, C + 3.3] },
  { id: 'qroot', name: '塘边的悬根', u: -11.6, v: C - 3.2, ru: .5, rv: .7, rim: .34, h: 1.05, el: .42, stand: [-9.8, C - 2.8] },
  { id: 'qfish', name: '贴着根停着的鱼', u: -12.3, v: C + .8, ru: .6, rv: .8, rim: .28, h: 1.45, el: .56, stand: [-9.2, C + 1.6] },
  { id: 'qbelt', name: '塘边的新林子', u: -8.6, v: C + 5.2, ru: .5, rv: .8, rim: .48, h: 1.45, el: .62, stand: [-7.6, C + 6.2] }
];
const raw = (x, z, u, v) => { const s = shore(u, v), h = Math.max(lay(x, z, u, v, .5), .435) + .05 * sm(1.15, 1.5, s); return lerp(h, -.16 + .06 * noise(x * .8, 2, z * .8), sm(1.06, .72, s)); };
const tint = (x, y, z, ny, lv, u, v) => { const s = shore(u, v), c = soil(x, y, z, P0.litter, { film: .5 }), f = mix([152, 96, 66], [112, 72, 54], sm(.3, .7, fbm(x * .9, 3, z * .9))); return mix(mix(c, [70, 56, 46], sm(1.25, 1.05, s) * .7), mix(f, [178, 128, 84], sm(.6, .75, noise(x * 2, 5, z * 2)) * .5), sm(1.02, .84, s)); };
const free = (u, v, r = .5) => !spots.some(p => Math.hypot(u - p.u, v - p.v) < r);
const path = (u, v) => spots.some(p => v > p.v - .85 && v < p.v + 1.3 && u > p.u - .1 && u < p.stand[0] + .7);
function* build(g, h, w) {
  for (const [u, b, o] of [[-18.6, -5.2, { H: 4.8, R: 1.3 }], [-19.0, -1.4, { H: 5.0, R: 1.35 }], [-18.8, 2.4, { H: 4.9, R: 1.35 }], [-18.4, 5.8, { H: 4.7, R: 1.3 }], [-14.8, -6.2, { H: 4.4, R: 1.15 }], [-14.4, 6.2, { H: 4.4, R: 1.15 }], [-9.2, -5.9, { H: 3.2, R: 1.0, list: [[-.3, -.4, .3, .85], [.2, .5, .1, .6]] }]]) { redTree(h, w, u, C + b, o); yield; }
  // 塘边一圈支柱根，伸进水里
  for (let i = 0; i < 74; i++) { const a = i / 74 * 6.283, R = rr(1.02, 1.14), u = -13.2 + Math.sin(a) * 3.5 * R, v = C + .1 + Math.cos(a) * 4.7 * R; if (path(u, v) || (u > -10.6 && rnd() < .55)) continue; const [x, z] = XZ(u, v), [x2, z2] = XZ(lerp(-13.2, u, .80), lerp(C + .1, v, .80)), y = height(x, z), H = rr(.35, .75); root(h, [[x, y - .05, z], [lerp(x, x2, .25), y + H, lerp(z, z2, .25)], [lerp(x, x2, .7), y + H * .5, lerp(z, z2, .7)], [x2, height(x2, z2) - .03, z2]], rr(.022, .034), .018); if (i % 8 === 0) yield; }
  // 低枝和悬根，根上大半是空的
  for (const [a, b] of [[[-17.4, -4.6], [-13.6, -2.4]], [[-17.6, 3.2], [-13.8, 1.8]], [[-17.8, -.8], [-14.4, .2]]]) { const p = [0, .35, .7, 1].map(f => { const [x, z] = XZ(lerp(a[0], b[0], f), C + lerp(a[1], b[1], f)); return [x, 1.35 + .15 * Math.sin(f * 3), z]; }); limb(h, p, .05, .024, bark.red, .034); }
  for (const [u, b] of [[-14.0, -2.6], [-14.8, -3.2], [-15.6, -3.7], [-14.2, 1.9], [-15.0, 2.3], [-16.0, 2.7], [-14.6, .2], [-15.6, -.2], [-16.4, -.5], [-13.4, -2.2], [-13.2, 3.4], [-12.6, -1.6], [-13.8, 4.0]]) { const [x, z] = XZ(u, C + b); hang(h, x, z, 1.4, rr(-.02, .18), { r: rr(.016, .024), wob: .06, enc: rnd() < .35 ? [[.30, .12, [SP.olive, SP.purple][rnd() * 2 | 0], .045]] : [] }); } yield;
  // 小苗围一圈，再外头才是大树
  yield* scatter([-20, -7.3, C - 6.7, C + 6.7], 4000, 200, (x, z, y, u, v) => { const s = shore(u, v); if (s < 1.10 || s > 1.55 || path(u, v) || !free(u, v, .8) || rnd() > sm(1.55, 1.15, s)) return 0; sprout(h, w, u, v, rr(.25, .6)); return 1; });
  yield* litter(h, [-21, -7, C - 7, C + 7], 17000, 8200, (x, z, y, u, v) => shore(u, v) > 1.03 && free(u, v, .5) && rnd() < .35 + fbm(x * .7, 4, z * .7));
  // 水面上漂着的落叶
  for (let i = 0; i < 620; i++) { const u = rr(-17, -9.4), v = C + rr(-5, 5.2); if (shore(u, v) > .98 || rnd() > .25 + noise(u * .9, 3, v * .9)) continue; const [x, z] = XZ(u, v), a = rr(0, 6.28), L = rr(.030, .044), c0 = [[206, 164, 62], [170, 104, 50], [122, 74, 48], [150, 150, 66]][rnd() * 4 | 0], tx = Math.cos(a), tz = Math.sin(a); for (const [f, g] of [[-.62, .30], [0, .46], [.62, .30]]) h.push(x + tx * L * f, LV + .012 + Math.abs(f) * .006, z + tz * L * f, 0, 1, 0, tx, 0, tz, L * (f ? .52 : .66), L * g, ...c0.map(v => v * rr(.92, 1.08)), 0, K.HARD, 0); }
  // 塘底：一团团红褐的絮
  yield* scatter([-17.4, -9, C - 5.2, C + 5.3], 24000, 9500, (x, z, y, u, v) => { if (shore(u, v) > .97) return 0; const n = fbm(x * 1.1, 6, z * 1.1), k = rr(.8, 1.2), r = rr(.012, .026); h.push(x, y + rr(.005, .04), z, rr(-.5, .5), .8, rr(-.5, .5), 1, 0, rr(-1, 1), r, r * .8, lerp(176, 118, n) * k, lerp(116, 74, n) * k, lerp(76, 54, n) * k, 0, K.HARD, 0); return 1; });
  yield* scatter([-20.8, -7.2, C - 6.8, C + 6.8], 900, 150, (x, z, y, u, v) => { if (shore(u, v) < 1.12 || !free(u, v, .5)) return 0; burrow(h, x, z, rr(.012, .024), { balls: 5, col: [122, 100, 76] }); return 1; });
  yield* scatter([-20.8, -7.2, C - 6.8, C + 6.8], 900, 210, (x, z, y, u, v) => { if (shore(u, v) < 1.10 || !free(u, v, .5)) return 0; const a = rr(0, 6.28), L = rr(.25, .7), p = [0, .5, 1].map(f => { const X = x + Math.cos(a) * L * f, Z = z + Math.sin(a) * L * f; return [X, height(X, Z) + (f === .5 ? rr(.02, .07) : -.02), Z]; }); root(h, p, rr(.010, .020), .009, undefined, .022); return 1; });
  yield* fuzz(w, [-17.6, -9, C - 5.4, C + 5.6], 9000, 2600, (x, z, y, u, v) => shore(u, v) < 1.0 && fbm(x * .9 + 9, 2, z * .9) > .54, { c0: [96, 92, 48], c1: [150, 140, 76], L: [.015, .045] });
}
export default { id: 'pond', name: '林中水塘', start: [-8.7, C + .9], spots, lights: [], raw, tint, grain: softGrain, lift: 1.0, fill: (u, v) => shore(u, v) < 1.25 ? LV : -9, dye: () => [128, 96, 52, 70], build };
