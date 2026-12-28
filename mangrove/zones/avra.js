// 绒扇藻塘：毛茸茸的绿扇子一片挨一片，堆成三座小山，中间是窄水道。
import { K, rnd, rr, noise, fbm, sm, XZ, height, normal, mix, lerp, lay, soil, softGrain, C as P0, scatter, fuzz, motes, litter, brush, halimeda, hang, SP, lumpy, flatSpot, clamp } from '../base.js';
const C = -28;
export const HILL = [[12.0, -.4, 1.7, 4.6, .44], [17.0, -3.9, 1.6, 2.2, .36], [16.8, 3.9, 1.7, 2.3, .38]]; // [u, 偏, 半宽 u, 半宽 v, 多高]
export const hill = (u, v) => { let q = 0; for (const [a, b, ru, rv, H] of HILL) { const d = Math.hypot((u - a) / ru, (v - C - b) / rv); q = Math.max(q, H * sm(1.05, .35, d)); } return q; };
const spots = [
  { id: 'atop', name: '藻丘上的叶子', u: 12.9, v: C - 1.7, ru: .5, rv: .7, rim: -.78, h: 1.0, el: .62, stand: [13.9, C - .8] },
  { id: 'aroot', name: '底下的扁柄', u: 14.6, v: C + 1.9, ru: .5, rv: .7, rim: -1.10, h: .95, el: .66, stand: [15.4, C + 2.8] },
  { id: 'aleaf', name: '叶子上的小东西', u: 13.0, v: C + 1.6, ru: .4, rv: .5, rim: -.80, h: .80, el: .55, stand: [13.9, C + 2.4] },
  { id: 'apan', name: '两个盆', u: 15.2, v: C - .9, ru: .5, rv: .7, rim: -1.02, h: 1.05, el: .74, stand: [16.1, C + .1] }
];
const raw = (x, z, u, v) => { let h = lay(x, z, u, v, .6) + hill(u, v); for (const p of spots) h = flatSpot(h, u, v, p, p.rim - .10, 1.5, .8); return h; };
const tint = (x, y, z, ny, lv, u, v) => { const c = soil(x, y, z, [[150, 144, 112], [116, 112, 86]], { film: .5, fc: [100, 110, 60] }); return mix(c, [62, 72, 38], sm(.04, .20, hill(u, v)) * .85); };
// 一片扇子：短柄，圆头，毛毡一样的面
export function fanBlade(w, x, z, y, S, a, k, tone = 0) { const dx = Math.cos(a), dz = Math.sin(a), up = .85, c = mix([72, 92, 40], [122, 138, 62], tone); for (let i = 0; i < 3; i++) w.push(x, y + S * .1 * i, z, dx, .2, dz, 0, 1, 0, S * .07, .007, 104 * k, 100 * k, 58 * k, 1, K.GRASS, .02); for (let j = 0; j < 6; j++) { const f = (j + .5) / 6, W = S * .52 * Math.pow(Math.sin(Math.PI * Math.min(1, f * .80 + .20)), .7), n = Math.max(1, Math.round(W * 2 / (S * .20))); for (let i = 0; i < n; i++) { const s = ((i + .5) / n * 2 - 1) * W, e = f * S; w.push(x - dz * s + dx * e * .35, y + S * .28 + e * up, z + dx * s + dz * e * .35, dx * .9, .45, dz * .9, -dz, .1, dx, S * .165, S * .135, c[0] * k * (.66 + .5 * f) * rr(.92, 1.08), c[1] * k * (.66 + .5 * f) * rr(.92, 1.08), c[2] * k * (.66 + .5 * f), 1, K.LEAF, .04 + f * S * .6); } } }
function* build(g, h, w) {
  const clear = (u, v) => Math.hypot(u - 14.6, v - C - 1.9) > .55 && Math.hypot(u - 15.2, v - C + .9) > .62 && Math.hypot(u - 13.0, v - C - 1.6) > .26 && Math.hypot(u - 12.9, v - C + 1.7) > .22;
  yield* scatter([9.6, 19.2, C - 6.8, C + 6.8], 14000, 3400, (x, z, y, u, v) => { const q = hill(u, v); if (q < .05 || !clear(u, v) || rnd() > .25 + q * 2.2) return 0; fanBlade(w, x, z, y - .01, rr(.10, .19), rr(0, 6.28), rr(.78, 1.12), noise(x * .9, 3, z * .9)); return 1; });
  yield* fuzz(w, [7, 20, C - 7, C + 7], 24000, 8200, (x, z, y, u, v) => hill(u, v) < .06 && clear(u, v) && fbm(x * .9 + 70, 2, z * .9) > .44, { c0: [92, 98, 52], c1: [146, 148, 84], L: [.015, .05] });
  yield* scatter([7.4, 19.6, C - 6.8, C + 6.8], 2200, 260, (x, z, y, u, v) => { if (hill(u, v) > .04 || noise(x * .55 + 3, 8, z * .55) < .45 || !clear(u, v)) return 0; rnd() < .6 ? brush(w, x, z, rr(.07, .14)) : halimeda(w, x, z, 7, rr(.08, .15)); return 1; });
  yield* litter(h, [7, 20, C - 7, C + 7], 6000, 1800, (x, z, y, u, v) => hill(u, v) < .05 && fbm(x * .8 + 25, 2, z * .8) > .5, 1.1);
  for (let i = 0; i < 20; i++) { const u = rr(7.3, 9.2), v = C - 6.4 + i * .66 + rr(-.2, .2), [x, z] = XZ(u, v); hang(h, x, z, .8, height(x, z) + rr(.05, .35), { r: rr(.014, .022), enc: rnd() < .55 ? [[-.45, -.68, [SP.olive, SP.purple, SP.green, SP.orange][i % 4], .045]] : [] }); } yield;
  motes(w, this, 620, -1.1, -.3);
}
export default { id: 'avra', name: '绒扇藻塘', start: [14.6, C + .2], spots, lights: [], raw, tint, grain: softGrain, soft: [128, 124, 96], build };
