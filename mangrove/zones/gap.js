// 天光缺口：天牛咬死了一根大枝，漏下来一块亮地，苗子都往亮处长。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, redTree, blackTree, litter, sprout, root, hang, fuzz, scatter, burrow, SP, limb, bark, clamp, flatSpot, pencils, SOLID, batis } from '../base.js';
const C = -14;
export const SUN = [-.6, .2, 3.1, 3.4]; // 亮地：[u, 偏, 半径 u, 半径 v]
export const lit1 = (u, v) => Math.hypot((u - SUN[0]) / SUN[2], (v - C - SUN[1]) / SUN[3]) + .18 * (noise(u * 1.3, 3, v * 1.3) - .5);
const spots = [
  { id: 'dbranch', name: '枯枝的根部', up: 1, u: -3.4, v: C - 3.3, ru: .4, rv: .6, rim: 1.02, h: 1.05, el: .50, stand: [-2.6, C - 2.6] },
  { id: 'dlight', name: '树荫和亮地的边', u: 2.0, v: C - .4, ru: .6, rv: .9, rim: .10, h: 1.35, el: .72, stand: [3.0, C + .7] },
  { id: 'dbright', name: '亮地里的一框苗', u: -1.0, v: C + .5, ru: .7, rv: .9, rim: .32, h: 1.55, el: .66, stand: [.3, C + 1.6] },
  { id: 'dshade', name: '树荫底下的一框苗', u: 3.0, v: C + 4.4, ru: .7, rv: .9, rim: .06, h: 1.55, el: .66, stand: [4.3, C + 5.5] },
  { id: 'dphoto', name: '木桩上的照片', u: -2.0, v: C + 4.6, ru: .4, rv: .6, rim: .82, h: 1.05, el: .44, stand: [-.9, C + 5.6] },
  { id: 'dblack', name: '连根倒的黑红树', u: -5.0, v: C + 2.2, ru: .4, rv: .7, rim: .78, h: 1.15, el: .56, stand: [-3.9, C + 3.1] }
];
const raw = (x, z, u, v) => { let h = lay(x, z, u, v, .8); h = flatSpot(h, u, v, spots[2], .20, 1.6, .95); h = flatSpot(h, u, v, spots[3], .00, 1.6, .95); return h - .16 * sm(.9, .3, Math.hypot(u + 6.1, v - C - 5.3)); };
const tint = (x, y, z, ny, lv, u, v) => { const c = soil(x, y, z, P0.litter, { film: .5, wet: -.05 }), s = sm(1.06, .86, lit1(u, v)); return mix(mix(c, [58, 50, 44], .35 * (1 - s)), [198, 168, 118], s * .55); };
const free = (u, v, r = .5) => !spots.some(p => !p.up && Math.hypot(u - p.u, v - p.v) < r);
function* build(g, h, w) {
  for (const [u, b, o] of [[-5.4, -5.2, { H: 5.2, R: 1.35, dens: 1.3 }], [-5.8, -.6, { H: 5.4, R: 1.3, dens: 1.3 }], [-5.6, 6.2, { H: 5.0, R: 1.2, dens: 1.3 }], [4.4, -5.4, { H: 3.7, R: 1.1, dens: 1.2, list: [[-.3, .3, .3, .95], [.3, -.6, .1, .8], [-.8, -.4, .1, .75]] }], [4.6, 2.2, { H: 3.7, R: 1.1, dens: 1.2, list: [[-.2, .3, .3, .95], [.3, -.7, .1, .8], [-.4, 1.2, .1, .75]] }], [1.8, 6.3, { H: 3.8, R: 1.1, dens: 1.2, list: [[-.2, -.3, .3, .95], [.4, -.9, .1, .8]] }]]) { redTree(h, w, u, C + b, o); yield; }
  // 枯死的大枝：从树上斜斜搭到亮地里
  { const at = (u, b, y) => { const [x, z] = XZ(u, C + b); return [x, y ?? height(x, z) + .06, z]; }, dead = { c: [172, 160, 144], d: [128, 116, 102], grain: .12, f: 3 }; limb(h, [at(-5.2, -5.0, 1.7), at(-3.6, -4.3, 1.24), at(-3.4, -3.85, 1.15), at(-3.4, -3.2, 1.03), at(-2.4, -2.2, .72), at(-.6, -.9, .46), at(.6, -.5)], .085, .040, dead, .030); for (const [a, b] of [[[-2.4, -2.2, .72], [-1.4, -3.2, .9]], [[-1.4, -1.5, .58], [-1.6, -.2, .85]], [[-.6, -.9, .46], [.4, -1.9]], [[-1.4, -3.2, .9], [-.6, -3.6, .7]], [[-1.6, -.2, .85], [-2.0, .5, 1.05]], [[.0, -.7, .4], [.9, .2]]]) { const p = at(...a), q = at(...b); limb(h, [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + .05, (p[2] + q[2]) / 2], q], .032, .013, dead, .024); } } yield;
  // 连根倒的黑红树：根盘竖起来，底下一个坑
  { const at = (u, b, y) => { const [x, z] = XZ(u, C + b); return [x, y ?? height(x, z) + .10, z]; }; limb(h, [at(-5.9, 4.6, .62), at(-5.02, 3.1, .67), at(-5.0, 1.9, .66), at(-4.95, .8, .63), at(-4.2, -.4, .52)], .125, .070, bark.black, .032); for (let i = 0; i < 15; i++) { const a = i / 15 * 6.28, r = rr(.45, .85), p = at(-5.95, 4.7, .60); root(h, [p, [p[0] + Math.cos(a) * r * .5, p[1] + Math.sin(a) * r * .55, p[2] + rr(-.05, .15)], [p[0] + Math.cos(a) * r, Math.max(.35, p[1] + Math.sin(a) * r), p[2] + rr(-.1, .3)]], .034, .010, () => [92, 78, 68], .024); } for (const [a, b] of [[[-4.5, .6, .58], [-3.6, 1.3]], [[-4.2, -.3, .52], [-3.4, -1.0]], [[-4.2, -.3, .52], [-4.0, -1.7]]]) { const p = at(...a), q = at(...b); limb(h, [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + .1, (p[2] + q[2]) / 2], q], .04, .016, bark.black, .026); } } yield;
  yield* litter(h, [-7, 7, C - 7, C + 7], 17000, 9200, (x, z, y, u, v) => free(u, v, .62) && rnd() < (lit1(u, v) < .95 ? .35 : 1));
  // 苗：亮地里一片，树荫底下稀稀拉拉
  yield* scatter([-4.4, 6, C - 6.2, C + 6.2], 2600, 96, (x, z, y, u, v) => { const l = lit1(u, v); if (!free(u, v, .85) || rnd() > (l < .95 ? .8 : .05)) return 0; if (spots.some(p => v > p.v - .8 && v < p.v + 1 && u > p.u && u < p.u + 1.3)) return 0; sprout(h, w, u, v, rr(.35, .85), { leaves: 2 + rnd() * 3 | 0 }); return 1; });
  yield* scatter([-6.8, 6.6, C - 6.8, C + 6.8], 900, 170, (x, z, y, u, v) => { if (!free(u, v, .55)) return 0; burrow(h, x, z, rr(.012, .024), { balls: 5, col: [130, 108, 82] }); return 1; });
  yield* scatter([-6.8, 6.8, C - 6.8, C + 6.8], 900, 220, (x, z, y, u, v) => { if (!free(u, v, .6)) return 0; const a = rr(0, 6.28), L = rr(.25, .7), p = [0, .5, 1].map(f => { const X = x + Math.cos(a) * L * f, Z = z + Math.sin(a) * L * f; return [X, height(X, Z) + (f === .5 ? rr(.02, .07) : -.02), Z]; }); root(h, p, rr(.010, .020), .009, undefined, .022); return 1; });
  yield* batis(w, [-4, 2.4, C - 3.2, C + 3.6], 900, 260, (x, z, y, u, v) => lit1(u, v) < .85 && free(u, v, .8) && noise(x * .8 + 5, 3, z * .8) > .52 ? .8 : 0);
  yield* fuzz(w, [1, 7, C - 7, C + 7], 9000, 2600, (x, z, y) => y < .14 && fbm(x * .9 + 9, 2, z * .9) > .46, { c0: [70, 78, 44], c1: [120, 132, 74], L: [.02, .055] });
}
export default { id: 'gap', name: '天光缺口', start: [1.4, C + 2.4], spots, lights: [], raw, tint, grain: softGrain, lift: 1.1, build };
