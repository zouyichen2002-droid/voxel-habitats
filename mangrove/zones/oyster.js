// 牡蛎根：同一条根上，绒毛、扁牡蛎、海绵、海鞘，一段一段地换。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, redTree, litter, sprout, root, hang, fuzz, scatter, burrow, SP, lumpy, pipes, limb, bark, clamp, motes, halimeda, SOLID } from '../base.js';
const C = 28;
const spots = [
  { id: 'otop', name: '水线上下', u: 3.3, v: C - 2.4, ru: .5, rv: .7, rim: .02, h: 1.40, el: .30, stand: [4.5, C - 1.2] },
  { id: 'oclump', name: '一簇扁牡蛎', u: 2.6, v: C + 1.0, ru: .5, rv: .6, rim: .06, h: .95, el: .40, stand: [3.6, C + 1.9] },
  { id: 'osun', name: '露出水的海绵', u: 3.8, v: C + 4.2, ru: .5, rv: .7, rim: -.16, h: 1.05, el: .40, stand: [4.8, C + 5.2] },
  { id: 'otip', name: '两条根尖', u: 4.6, v: C - 5.2, ru: .5, rv: .6, rim: -.38, h: .85, el: .40, stand: [5.6, C - 4.3] }
];
const raw = (x, z, u, v) => { const h = lay(x, z, u, v, .8); return h - .52 * sm(.6, 3.2, u) * sm(7.0, 5.6, u); };
const tint = (x, y, z) => mix(soil(x, y, z, P0.litter, { film: .5, wet: -.05 }), soil(x, y, z, P0.silt, { film: .4, fc: [90, 98, 56] }), sm(-.10, -.45, y));
// 一片扁牡蛎：薄薄一片，一层层的边
export function flatOyster(q, x, y, z, R, a, t, k = K.HARD, gape = 0) { const cs = Math.cos(a), sn = Math.sin(a); for (const s of gape ? [-1, 1] : [1]) { const n = Math.max(12, Math.round(R * R * 13000)); for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n), b = i * 2.39996, X = Math.cos(b) * r * R * .82, Y = -Math.sin(b) * r * R - R * .55, ring = Math.sin(r * 15 + noise(X * 30, Y * 30, 2) * 3) > .2, e = rr(.88, 1.1) * (ring ? 1.12 : .82), c = r > .88 ? [206, 190, 158] : ring ? [128, 108, 104] : [92, 74, 78], d = s * (.004 + gape * -Y * .35) + (1 - r) * .010 * s; q.push(x + cs * X + sn * d + sn * Y * t * .3, y + Y, z + sn * X * -1 + cs * d + cs * -Y * t, sn * s, .15, cs * s, cs, 0, -sn, R * .17, R * .15, c[0] * e, c[1] * e, c[2] * e, 0, k, 0); } } }
// 一条完整的根：绒毛、牡蛎、海绵、橙海鞘
export function banded(h, u, v, yb, { k = 1, r = .026, bare = 0 } = {}) { const [x, z] = XZ(u, v), P = [SP.purple, SP.blue, SP.yellow, SP.grey, SP.green, SP.fire, SP.pink], enc = [], o = hang(h, x, z, 1.6, yb, { r, wob: .05, enc: bare ? [] : [[-.30, Math.max(yb + .1, -.30 - rr(.10, .24)), P[rnd() * 7 | 0], rr(.045, .08)], [-.56, yb + .10, P[rnd() * 7 | 0], rr(.04, .07)], [yb + .10, yb - .01, SP.tun, .034]].filter(e => e[0] > e[1] + .03) }); moss(h, o.on, r, .34, .04, k); if (!bare) for (let i = 0; i < 13; i++) { const y = rr(-.24, .10), p = o.on(y), a = rr(0, 6.28); flatOyster(h, p[0] + Math.cos(a) * r * 1.4, y + .04, p[2] + Math.sin(a) * r * 1.4, rr(.045, .082), Math.PI / 2 - a, .25); } return o; }
// 暗紫的绒毛：一圈短须
export function moss(h, on, r, y0, y1, k = 1, kind = K.HARD, L = .05, c0 = [70, 42, 56], c1 = [118, 76, 90]) { const n = (y0 - y1) * 720 * k | 0; for (let i = 0; i < n; i++) { const y = lerp(y0, y1, rnd()), p = on(y), a = rr(0, 6.28), X = Math.cos(a), Z = Math.sin(a), l = L * rr(.5, 1.2), q = rr(.85, 1.15); for (const f of [.3, .75]) h.push(p[0] + X * (r + l * f * .8), y - l * f * f * .8, p[2] + Z * (r + l * f * .8), X, .3, Z, X, -f * 1.2, Z, l * .34, .0052, lerp(c0[0], c1[0], f) * q, lerp(c0[1], c1[1], f) * q, lerp(c0[2], c1[2], f) * q, 0, kind, 0); } }
const ROOTS = [[1.4, -5.8], [2.2, -4.0], [1.0, -2.9], [1.8, -1.2], [2.6, -.6], [1.2, .4], [1.4, 2.3], [2.4, 2.9], [1.1, 4.0], [1.9, 5.3], [2.8, 6.2], [4.6, -.9], [4.2, 1.8], [5.0, 2.9], [4.4, -3.7], [5.4, -2.2], [5.8, .5], [5.6, 6.1], [6.0, -6.2], [6.1, 4.0], [3.0, -6.4], [.4, 1.5], [.5, -4.6], [6.3, 1.8], [5.0, 5.9], [3.2, -1.5], [2.0, .3], [6.2, -4.4]];
function* build(g, h, w) {
  for (const [u, b, o] of [[-4.6, -4.4, { H: 4.9, R: 1.3, air: 4 }], [-4.9, .4, { H: 5.2, R: 1.35, air: 4 }], [-4.4, 4.9, { H: 4.7, R: 1.25, air: 4 }], [-1.2, -1.6, { H: 4.0, R: 1.1, list: [[-.6, .2, .3, .9], [.2, .9, .1, .7], [-.4, -.9, .1, .7]] }], [-1.0, 3.2, { H: 3.9, R: 1.1, list: [[-.6, .2, .3, .9], [.1, .9, .1, .7]] }]]) { redTree(h, w, u, C + b, o); yield; }
  for (const [a, b] of [[[-.6, -6.4], [4.6, -.8]], [[-.4, 6.2], [5.6, 1.6]], [[1.0, -2], [2.2, 5.8]]]) { const p = [0, .35, .7, 1].map(f => { const [x, z] = XZ(lerp(a[0], b[0], f), C + lerp(a[1], b[1], f)); return [x, 1.65 + .2 * Math.sin(f * 3), z]; }); limb(h, p, .06, .03, bark.red, .040); } yield;
  for (const [u, b] of ROOTS) { banded(h, u, C + b, height(...XZ(u, C + b)) + rr(.08, .30)); yield; }
  yield* litter(h, [-7, 3, C - 7, C + 7], 11000, 5600, (x, z, y) => y > -.35 && fbm(x * .7, 4, z * .7) > .38);
  yield* scatter([-6.6, 1, C - 6.6, C + 6.6], 700, 110, (x, z, y) => { if (y < .02) return 0; burrow(h, x, z, rr(.012, .024), { balls: 5, col: [122, 100, 76] }); return 1; });
  yield* scatter([-6.4, 1, C - 6.4, C + 6.4], 260, 22, (x, z, y, u, v) => { if (noise(x * .5, 7, z * .5) < .48) return 0; sprout(h, w, u, v, rr(.3, .55)); return 1; });
  yield* scatter([1.5, 6.6, C - 6.7, C + 6.7], 300, 46, (x, z, y) => { if (y > -.3) return 0; const n = rnd(); if (n < .5) lumpy(h, x, y + .02, z, rr(.05, .11), rr(.03, .07), rr(.05, .11), [SP.purple, SP.blue, SP.yellow, SP.green][rnd() * 4 | 0], { osc: 5, sp: .016 }); else flatOyster(h, x, y + .06, z, rr(.05, .08), rr(0, 6), .9); return 1; });
  yield* fuzz(w, [0, 7, C - 7, C + 7], 14000, 5200, (x, z, y) => y < -.08 && fbm(x * .9 + 9, 2, z * .9) > .42, { c0: [66, 76, 42], c1: [118, 130, 70], L: [.02, .055] });
}
export default { id: 'oyster', name: '牡蛎根', start: [4.0, C - .2], spots, lights: [], raw, tint, grain: softGrain, lift: .9, build };
