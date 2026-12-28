// 泥滩：退潮才露脸，一地的蟹洞和泥球。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, redTree, litter, sprout, root, hang, fuzz, scatter, flatSpot, burrow, SP } from '../base.js';
const C = -42;
const spots = [
  { id: 'mhole', name: '一片洞口', u: -1.4, v: C - 1.4, ru: .9, rv: 1.2, rim: .16, h: 1.22, el: .60, stand: [-.2, C - .2] },
  { id: 'mchim', name: '带泥圈的高洞', u: -4.3, v: C + 1.8, ru: .4, rv: .6, rim: .46, h: .95, el: .58, stand: [-3.4, C + 2.7] },
  { id: 'msolid', name: '没有洞的实心泥', u: 1.8, v: C + 1.8, ru: .5, rv: .7, rim: -.02, h: 1.05, el: .70, stand: [2.7, C + 2.7] },
  { id: 'mcut', name: '剖开的洞', u: -4.4, v: C - 3.7, ru: .4, rv: .6, rim: .66, h: 1.0, el: .42, stand: [-3.3, C - 2.7] },
  { id: 'mleaf', name: '一片湿叶子', u: -5.0, v: C + 4.9, ru: .4, rv: .6, rim: .50, h: .90, el: .72, stand: [-4.1, C + 5.7] },
  { id: 'mnight', name: '泥上一个宽洞', u: .2, v: C + 4.6, ru: .5, rv: .7, rim: .10, h: 1.05, el: .60, stand: [1.1, C + 5.5] }
];
// 退潮留下的浅水洼：[u, 偏, 半长 u, 半长 v]，水面跟着洼底走
const PUD = [[-2.9, -4.6, .34, .95], [-2.4, 1.5, .40, 1.15], [.9, -4.0, .42, 1.10], [1.6, -.5, .34, .85], [-3.3, 3.8, .28, .75], [2.2, 4.9, .36, 1.0], [.4, 2.6, .24, .60], [-.2, -5.6, .26, .62]].map(p => [...p, 0]);
const pud = (u, v) => { let q = 9, k = -1; PUD.forEach((p, i) => { const d = Math.hypot((u - p[0]) / p[2], (v - C - p[1]) / p[3]) + (noise(u * 1.8 + i, 5, v * 1.8) - .5) * .55; if (d < q) { q = d; k = i; } }); return [q, k]; };
const plev = k => { const p = PUD[k]; if (!p[4]) { const [x, z] = XZ(p[0], C + p[1]); p[4] = lay(x, z, p[0], C + p[1], .7) - .02 || .001; } return p[4]; };
// 水退下去时在泥上刷出来的纹路，顺着岸一道一道
const ripple = (u, v) => { const k = sm(-2.6, -1.0, u + (noise(v * .5, 4, 1) - .5) * 2.4) * sm(5.6, 4.0, u); return k * Math.sin((u + .34 * Math.sin((v - C) * .9 + u * .5) + .30 * noise(v * .8, 2, u * .5)) * 15); };
const raw = (x, z, u, v) => { let h = lay(x, z, u, v, .7) + .011 * ripple(u, v); const [d, k] = pud(u, v); if (d < 1.5) h = lerp(h, plev(k) + (d < 1 ? -.055 * (1 - d * d) : .012), sm(1.5, .95, d)); for (const [i, y] of [[0, .13], [1, .40], [2, -.05], [3, .36], [4, .47], [5, .07]]) h = flatSpot(h, u, v, spots[i], y, 1.5, .9); return h; };
const tint = (x, y, z, ny, lv, u, v) => { let c = soil(x, y, z, [[142, 130, 110], [100, 93, 84]], { film: .52, fc: [118, 122, 64], wet: .05 }); c = mix(c, [170, 158, 134], sm(.58, .72, noise(x * 1.4, 6, z * 1.4)) * .55); c = mix(c, [138, 98, 70], sm(.60, .74, fbm(x * .7 + 80, 3, z * .7)) * .34); const r = ripple(u, v), [d] = pud(u, v); c = mix(c, r > 0 ? [186, 178, 158] : [72, 72, 72], Math.abs(r) * .34 * (.45 + .9 * noise(u * .9, 7, v * .5))); return mix(c, [88, 90, 90], sm(1.45, .9, d) * .75); };
const free = (u, v, r = .5) => !spots.some(p => Math.hypot(u - p.u, v - p.v) < r);
function* build(g, h, w) {
  redTree(h, w, -6.3, C - 2.7, { H: 4.2, R: 1.1, air: 4 }); yield; redTree(h, w, -6.1, C + 6.0, { H: 3.8, R: 1.0, air: 3 }); yield; redTree(h, w, -6.2, C - 5.9, { H: 4.0, R: 1.0, air: 3, list: [[0, .3, .3, .9], [.4, -.5, .1, .7]] }); yield;
  // 三片蟹最多的地方：洞挨着洞，每个洞口往外摊着一圈放射的泥球
  const PK = [[-2.3, -5.6, 1.0, 1.0], [-1.7, .3, 1.1, 1.3], [-2.0, 5.6, 1.1, .9], [1.0, -2.2, .9, 1.2], [.3, 1.0, .7, .9], [1.0, 6.0, .7, .7], [-4.2, -1.2, .8, 1.0], [2.0, 3.2, .7, .9]], HL = [];
  yield* scatter([-5.4, 3.2, C - 6.7, C + 6.7], 9000, 190, (x, z, y, u, v) => { if (!free(u, v, .95) || pud(u, v)[0] < 1.35 || !PK.some(p => Math.hypot((u - p[0]) / p[2], (v - C - p[1]) / p[3]) < 1) || HL.some(q => Math.hypot(q[0] - u, q[1] - v) < .20)) return 0; HL.push([u, v]); const r = rr(.020, .034), k0 = rr(.92, 1.1), n = 7 + rnd() * 5 | 0, a0 = rr(0, 6.28), fan = rr(3.2, 6.2); burrow(h, x, z, r, { balls: 6, chim: rnd() < .12 ? 3 : 0, col: [156, 138, 110] }); for (let i = 0; i < n; i++) { const a = a0 + i / n * fan + rr(-.06, .06), m = 4 + rnd() * 7 | 0; for (let j = 0; j < m; j++) { const R = r + .028 + j * .030 + rr(-.004, .004), X = x + Math.cos(a) * R + rr(-.005, .005), Z = z + Math.sin(a) * R, k = k0 * rr(.86, 1.1), e = rr(.0100, .0135), Y = height(X, Z); h.push(X, Y + .008, Z, rr(-.25, .25), .95, rr(-.25, .25), 1, 0, 0, e, e * .92, 206 * k, 190 * k, 156 * k, 0, K.HARD, 0); h.push(X + .002, Y + .003, Z + e * .6, 0, .4, .9, 1, 0, 0, e * .9, e * .5, 104 * k, 92 * k, 74 * k, 0, K.HARD, 0); } } return 1; });
  // 几簇长起来的幼苗
  for (const [a, b, n] of [[-3.7, -2.3, 3], [-1.2, 3.1, 4], [2.6, -5.3, 4], [3.2, 1.0, 3], [-.6, -6.2, 2], [-3.9, 6.3, 3]]) for (let i = 0; i < n; i++) { const u = a + rr(-.45, .45), v = C + b + rr(-.55, .55); if (free(u, v, .75)) sprout(h, w, u, v, rr(.35, .72), { leaves: 3 }); } yield;
  // 洞：上头密，下头稀
  yield* scatter([-6.6, 6.6, C - 6.7, C + 6.7], 3000, 420, (x, z, y, u, v) => { if (!free(u, v, .62) || y < -.30 || rnd() < sm(-2, 5, u) * .55) return 0; const big = rnd(); burrow(h, x, z, big > .93 ? .036 : rr(.012, .024), { balls: 9, chim: big > .88 ? 5 : rnd() < .2 ? 2 : 0, col: [128, 116, 94] }); return 1; });
  // 一小粒一小粒的泥球：蟹吃过吐出来的，从洞口往外排成放射的线
  yield* scatter([-6.4, 5.4, C - 6.6, C + 6.6], 1100, 380, (x, z, y, u, v) => { if (y < -.24 || !free(u, v, .4)) return 0; const n = 5 + rnd() * 5 | 0, a0 = rr(0, 6.28); for (let i = 0; i < n; i++) { const a = a0 + i * .5 + rr(-.1, .1), m = 3 + rnd() * 5 | 0; for (let j = 0; j < m; j++) { const r = .05 + j * .026, X = x + Math.cos(a) * r + rr(-.006, .006), Z = z + Math.sin(a) * r, k = rr(.84, 1.08); h.push(X, height(X, Z) + .006, Z, rr(-.3, .3), .9, rr(-.3, .3), 1, 0, 0, rr(.0068, .0095), .0072, 138 * k, 125 * k, 102 * k, 0, K.HARD, 0); } } return 1; });
  yield* litter(h, [-7, -2.6, C - 7, C + 7], 5000, 2600, (x, z, y, u, v) => free(u, v, .5) && rnd() < sm(-2.6, -5.4, u) && fbm(x * .8, 4, z * .8) > .40);
  yield* scatter([-6.4, 3.5, C - 6.4, C + 6.4], 300, 26, (x, z, y, u, v) => { if (!free(u, v, 1.1) || noise(x * .5, 7, z * .5) < .5) return 0; sprout(h, w, u, v, rr(.28, .5)); return 1; });
  yield* scatter([-6.8, 1, C - 6.6, C + 6.6], 700, 120, (x, z, y, u, v) => { if (!free(u, v, .6)) return 0; const a = rr(0, 6.28), L = rr(.25, .7), p = [0, .5, 1].map(f => { const X = x + Math.cos(a) * L * f, Z = z + Math.sin(a) * L * f; return [X, height(X, Z) + (f === .5 ? rr(.02, .06) : -.02), Z]; }); root(h, p, rr(.010, .018), .009, undefined, .022); return 1; });
  // 薄薄一层会发绿的泥皮、低处的藻
  yield* fuzz(w, [-6, 7, C - 7, C + 7], 16000, 4200, (x, z, y, u, v) => y < .10 && free(u, v, .5) && fbm(x * .9 + 9, 2, z * .9) > .50, { c0: [74, 84, 42], c1: [128, 136, 68], L: [.012, .04] });
}
export default { id: 'mud', name: '泥滩', start: [.6, C + .4], spots, lights: [], raw, tint, grain: softGrain, fill: (u, v) => { const [d, k] = pud(u, v); return d < 1.12 ? plev(k) : -9; }, dye: () => [150, 160, 158, 20], lift: .8, build };
