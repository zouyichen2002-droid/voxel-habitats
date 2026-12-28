// 路面缝：石板铺的一段路，被树根拱得高高低低，缝里长着苔藓和小草。后头是球场的铁丝网。
import { XZ, height, zone, park, plant, clearOf, tree, C, D, rr, rnd, noise, fbm, sm, mix, K, SOLID, YAW, pathU, onPath, IRON, WOOD, GRAN, limb, bench, bush, m, lerp, SHRUB, shrub } from '../base.js';
import { strand } from '../../engine/life/kit.js';
import { lf } from '../life/props0.js';
const c0 = C(3), PU = b => pathU(c0 + b);
export const SL = .96;
// 一块石板：[第几列, 第几块, 离最近的缝多远]
export const slab = (u, v) => { const a = u - pathU(v) + (noise(v * 3, 1, 5) - .5) * .02, r = a > .02 ? 1 : 0, s = (v - c0) / SL + (r ? .5 : 0) + 40, i = Math.floor(s), f = (s - i) * SL; return [r, i, Math.min(f, SL - f, Math.abs(a - .02), Math.abs(Math.abs(a) - .94)), a, f]; };
const split = (u, v, r, i) => noise(i * 7.3, r * 3.1, 2) > .52 ? Math.abs(noise(u * 1.6 + i, 3, v * 1.6 + r * 5) - .5) : 1;
const spots = [
  { id: 'crka', name: '石板上的蚂蚁', u: PU(-4.1), v: -4.1, ru: .5, rv: .8, rim: 1.0, h: 1.12, el: .72, stand: [-8.2, -3.2] },
  { id: 'crkb', name: '石板缝', u: PU(-.1) + .02, v: -.1, ru: .5, rv: .8, rim: 1.0, h: 1.0, el: .68, stand: [-8.2, .8] },
  { id: 'crkc', name: '石板路边', u: PU(3.9) - 1.02, v: 3.9, ru: .55, rv: .8, rim: 1.02, h: 1.25, el: .70, stand: [-8.8, 4.8] }
];
export default zone('crack', '路面缝', 0, 3, {
  spots, start: [-10.5, 1.4],
  raw: (h, x, z, u, v, b) => { const e = sm(6.6, 5.9, Math.abs(b)); if (e <= 0) return h; const [r, i, d, a, f] = slab(u, v); if (Math.abs(a) > .97) return h; const t = (noise(i * 3.7, r * 9, 1) - .5) * .050, tl = (noise(i * 5.1, r * 4, 8) - .5) * .05 * (f / SL - .5), q = split(u, v, r, i); return lerp(h, 1.0 + t + tl - .040 * sm(.028, .012, d) - .022 * sm(.016, .006, q), e); },
  tint: (a, x, y, z, ny, u, v, b) => {
    if (u < -17.2) { const n = fbm(x * .9, 4, z * .9); return mix(a, mix([190, 134, 92], [166, 112, 76], n), sm(-17.2, -17.9, u + (noise(x * 2, 1, z * 2) - .5) * .5)); }
    const [r, i, d, q] = slab(u, v); if (Math.abs(q) > .97) return a; const n = noise(i * 4.3, r * 7, 3), g = fbm(x * 3, 2, z * 3); let c = mix([168, 166, 160], [196, 184, 162], n); c = mix(c, [142, 146, 150], noise(i * 2.1, r * 5, 6) > .6 ? .7 : 0); c = c.map(w => w * (.70 + .26 * g)); const k = Math.max(sm(.034, .016, d), sm(.018, .007, split(u, v, r, i))); return mix(c, noise(x * 2.2, 7, z * 2.2) > .46 ? [92, 112, 62] : [84, 72, 58], k * .95);
  },
  *build(g, h, w, c, R, S) {
    const st = [-10.5, c + 1.4]; yield* park(w, S, R, { gap: .080, L: .075, leaves: 14, ok: (x, z, y, u, v) => u < -17.3 ? 0 : 1 });
    // 路边观察点里矮矮的草
    { const p = S[2]; for (let i = 0; i < 500; i++) { const a = i * 2.4, r = Math.sqrt(i / 500) * 1.2, U = p.u + Math.cos(a) * r * .7, V = p.v + Math.sin(a) * r; if (onPath(U, V, 1.0) || Math.hypot(U + 9.80, V - c - 3.50) < .22) continue; const [x, z] = XZ(U, V), y = height(x, z), l = rr(.02, .06); w.push(x, y + l * .5, z, .3, .5, .4, rr(-.4, .4), 1, rr(-.4, .4), l * .6, .009, ...mix([92, 132, 66], [148, 162, 92], rnd()).map(q => q * rr(.85, 1.1)), 1, K.GRASS, .05); } }
    // 缝里长的：苔藓、马唐、地锦、小黄花。跟着日子冒出来
    for (let i = 0; i < 9000; i++) { if (i % 800 === 0) yield; const v = c + rr(-6.5, 6.5), u = pathU(v) + rr(-.96, .96), [r, j, d] = slab(u, v); if (Math.min(d, split(u, v, r, j) * 1.4) > .020) continue; const [x, z] = XZ(u, v), y = height(x, z), n = noise(x * 1.6, 5, z * 1.6), near = S.some(p => Math.hypot(u - p.u, v - p.v) < .75); if (n > .42) { for (let e = 0; e < 3; e++) lf(w, x + rr(-.02, .02), y + .012, z + rr(-.02, .02), .020, .012, rr(0, 6), .5, n > .56 ? [150, 164, 128] : [104, 138, 72]); } else if (!near && rnd() < .5) { const a = rr(0, 6.3); w.when(D(4, 20) + rnd() * .22, D(10, 20)); if (n > .30) for (let e = 0; e < 5; e++) lf(w, x, y + .01, z, rr(.05, .09), .009, a + e * 1.26, .25 + rnd() * .5, [118, 158, 76]); else { for (let e = 0; e < 14; e++) { const q = a + e * 2.4, rr0 = .02 + .010 * e; lf(w, x + Math.cos(q) * rr0, y + .012, z + Math.sin(q) * rr0, .014, .009, q, .1, e % 4 ? [112, 142, 88] : [150, 84, 74]); } } if (rnd() < .12) { w.push(x, y + .09, z, 0, 1, 0, 1, 0, 0, .020, .020, 248, 206, 62, 1, K.LEAF, .2); w.push(x, y + .045, z, .5, .3, .5, 0, 1, 0, .045, .007, 130, 160, 84, 1, K.GRASS, .1); } w.when(); } } yield;
    // 粉笔画的跳房子
    for (let q = 0; q < 6; q++) { const v0 = c + .95 + q * .36, dbl = q % 3 === 2, col = [[236, 146, 172], [146, 196, 226], [248, 226, 132]][q % 3], sq = (du) => { for (let i = 0; i < 26; i++) for (const [a, b] of [[i / 26, 0], [i / 26, 1], [0, i / 26], [1, i / 26]]) { const v = v0 + a * .34, u = pathU(v) + .34 + du + b * .34 - .17; if (rnd() < .2) continue; const [x, z] = XZ(u, v); h.push(x, height(x, z) + .004, z, 0, 1, 0, 1, 0, 0, .014, .014, ...col.map(k => k * rr(.92, 1.04)), 0, K.BODY, 0); } }; if (dbl) { sq(-.19); sq(.19); } else sq(0); } yield;
    // 拱起石板的大枫树
    tree(h, w, -12.9, c - 1.4, 5.0, { r: .26, crown: 2.0, leaf: [88, 132, 62], fall: [222, 92, 44], fall2: [240, 168, 60] }); yield; for (const [a, b] of [[-.9, -.6], [.2, .9], [1.0, -1.2]]) { const P = [[-12.7, -1.4 + a * .2], [-11.7, -1.4 + a * .9], [-10.7, -1.4 + a * 1.3 + b * .3]].map(([u, e], i) => { const [x, z] = XZ(u, c + e); return [x, height(x, z) + [.12, .05, -.02][i], z]; }); limb(h, P, .12, .05, { c: [126, 110, 94], d: [92, 80, 68], grain: .18, f: 5 }, .036); }
    // 球场的铁丝网、长椅、垒包
    for (let b = -6.6; b <= 6.7; b += 1.65) { const [x, z] = XZ(-17.2, c + b), y = height(x, z); limb(h, [[x, y - .1, z], [x, y + 1, z], [x, y + 2.05, z]], .040, .040, { c: [150, 160, 162], d: [116, 126, 130], grain: .06, f: 4 }, .036); SOLID.push({ x, z, r: .12 }); }
    for (let b = -6.6; b < 6.6; b += .20) for (const s of [-1, 1]) for (let j = 0; j < 40; j++) { const f = j / 40, B = b + s * f * 1.0; if (B < -6.6 || B > 6.6) continue; const [x, z] = XZ(-17.2, c + B); h.push(x, height(x, z) + .05 + f * 1.95, z, .7, .1, .7, -.7 * s * .5, 1, .7 * s * .5, .032, .009, 156, 166, 168, 0, K.HARD, 0); } yield;
    for (const y1 of [.06, 2.02]) for (let b = -6.6; b < 6.6; b += .06) { const [x, z] = XZ(-17.2, c + b); h.push(x, height(x, z) + y1, z, 0, 1, 0, .7, 0, -.7, .04, .026, 150, 160, 162, 0, K.HARD, 0); }
    bench(h, -16.0, c + 3.0, 0); for (const [u, b] of [[-19.4, -3.2], [-18.7, 3.4]]) { const [x, z] = XZ(u, c + b); h.in(x, height(x, z), z, YAW + .78).box(.42, .07, .42, { c: [240, 236, 224], d: [220, 214, 200], grain: .05, f: 4 }, .04).out(); }
    for (const [u, b, k] of [[-16.1, -5.4, 'arrow'], [-14.0, 5.8, 'dogwood'], [-15.6, 5.9, 'rose'], [-14.6, -5.9, 'rose']]) { const [x, z] = XZ(u, c + b); shrub(w, x, z, SHRUB[k], .85); yield; }
    // 路边石墩
    for (const b of [-5.6, 5.9]) { const [x, z] = XZ(PU(b) + 1.5, c + b); h.in(x, height(x, z) - .05, z, .4).cyl(.17, .13, .62, GRAN, .034).out().in(x, height(x, z) + .57, z).ball(.14, .09, .14, GRAN, .034).out(); SOLID.push({ x, z, r: .18 }); }
  }
});
