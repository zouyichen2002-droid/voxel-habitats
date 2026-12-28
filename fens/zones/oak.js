// 大橡树下：两棵抱不过来的老橡树，树底下一层层的落叶，一段朽木，几丛蕨。阴凉，褐色的地。
import { XZ, height, zone, park, plant, clearOf, tree, C, D, rr, rnd, noise, fbm, sm, mix, K, SOLID, YAW, onPath, limb, bench, m, lerp, SHRUB, shrub, frond, log, head } from '../base.js';
import { P3, lf } from '../life/props0.js';
import { twig } from '../life/oak.js';
export const LOGY = .20, TW = { u: -12.3, b: -1.75, y: 1.78 };
const T1 = [-16.0, -1.7], T2 = [-15.9, 4.1];
const spots = [
  { id: 'oakleaf', name: '落叶层', u: -12.6, v: -4.4, ru: .55, rv: .85, rim: 1.12, h: 1.15, el: .74, stand: [-11.4, -3.4] },
  { id: 'oaktwig', name: '垂下来的低枝', u: TW.u, v: TW.b, ru: .4, rv: .6, rim: TW.y, h: 1.05, el: .36, up: 1, stand: [-11.2, -.8] },
  { id: 'oakwood', name: '一段朽木', u: -11.9, v: 1.35, ru: .5, rv: .9, rim: 1.18, h: 1.2, el: .60, stand: [-10.8, 2.3] },
  { id: 'oakroot', name: '树根缝里', u: -14.3, v: 4.2, ru: .5, rv: .8, rim: 1.14, h: 1.2, el: .56, stand: [-13.2, 5.2] }
];
const LIT = [[166, 108, 62], [138, 88, 52], [188, 134, 78], [116, 78, 50], [152, 118, 78]];
export default zone('oak', '大橡树下', 0, 0, {
  spots, start: [-10.6, -.4], flat: [[-12.6, -4.4, .7, 1.7, 1.10], [-11.9, 1.35, .8, 1.8, 1.08]],
  tint: (a, x, y, z, ny, u, v, b) => { if (onPath(u, v, 1.05)) return a; const n = fbm(x * .8, 2, z * .8), d = Math.min(Math.hypot(u - T1[0], b - T1[1]), Math.hypot(u - T2[0], b - T2[1])) + (n - .5) * 3; return mix(a, mix([104, 78, 54], [78, 60, 44], sm(.35, .65, noise(x * 2, 3, z * 2))), sm(7.2, 4.0, d)); },
  *build(g, h, w, c, R, S) {
    const shade = (u, v) => Math.min(Math.hypot(u - T1[0], v - c - T1[1]), Math.hypot(u - T2[0], v - c - T2[1])), st = [-10.6, c - .4];
    yield* park(w, S, R, { gap: .100, L: .085, leaves: 16, cols: undefined, ok: (x, z, y, u, v) => { const d = shade(u, v) + (noise(x * .7, 1, z * .7) - .5) * 2.6; return d < 3.6 ? (noise(x * 2, 5, z * 2) > .60 ? .7 : 0) : d < 5.4 ? .75 : 1; } });
    // 一年到头都在的落叶
    for (let i = 0; i < 9500; i++) { if (i % 900 === 0) yield; const u = rr(-20.8, -10.2), v = c + rr(-6.8, 6.8); if (onPath(u, v, 1.0)) continue; const [x, z] = XZ(u, v), d = shade(u, v) + (noise(x * .9, 4, z * .9) - .5) * 3; if (d > 5.4 || rnd() > 1.25 - d * .17) continue; if (Math.hypot(u - S[0].u, v - S[0].v) < .22 || Math.hypot(u + 14.2, v - c - 4.0) < .5) continue; const a = rr(0, 6.28), q = LIT[i % 5], k = rr(.74, 1.1), near = S.some(p => Math.hypot(u - p.u, v - p.v) < 1); if (near && rnd() < .12) continue; h.push(x, height(x, z) + rr(.008, .035), z, rr(-.35, .35), 1, rr(-.35, .35), Math.cos(a), rr(-.15, .15), Math.sin(a), rr(.030, .055), rr(.018, .032), q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } yield;
    tree(h, w, T1[0], c + T1[1], 6.4, { r: .60, crown: 2.9, n: 9, thick: .62, s: .064, leaf: [84, 122, 56], fall: [176, 96, 50], fall2: [206, 142, 66], keep: 1 }); yield; tree(h, w, T2[0], c + T2[1], 6.0, { r: .56, crown: 2.5, n: 8, thick: .62, s: .064, leaf: [92, 128, 58], fall: [190, 88, 48], fall2: [214, 150, 70], keep: 1 }); yield;
    // 树根上的苔藓
    for (const [tu, tb] of [T1, T2]) for (let i = 0; i < 900; i++) { const a = rr(0, 6.28), r = .56 + rr(0, .16), u = tu + Math.cos(a) * r, v = c + tb + Math.sin(a) * r, [x, z] = XZ(u, v), y = height(x, z) + (.72 - r) * 3.2 * rnd(); if (noise(x * 3, y * 3, z * 3) < .48) continue; head(w, x, y, z, .026, noise(x * 4, 1, z * 4) > .5 ? [98, 132, 58] : [126, 146, 72], rr(.8, 1.1), 3); } yield;
    // 低枝：从大树伸过来
    { const p = (u, b, y) => { const [x, z] = XZ(u, c + b); return [x, y, z]; }, bk = { c: [126, 110, 94], d: [88, 76, 64], grain: .18, f: 5 }; limb(h, [p(-15.8, -1.7, 3.1), p(-14.4, -2.2, 2.75), p(-13.2, -2.35, 2.35), p(-12.45, -2.25, 1.98)], .11, .045, bk, .034); limb(h, [p(-13.6, -2.32, 2.48), p(-13.2, -1.6, 2.42), p(-12.9, -.7, 2.30)], .05, .035, bk, .034); for (const [u, b, y, n] of [[-13.0, -.75, 2.28, 24], [-13.4, -1.5, 2.44, 20], [-13.6, -2.9, 2.55, 24], [-14.2, -2.3, 2.75, 26]]) twig(w, ...p(u, b, y), n); } yield;
    // 朽木、蘑菇、蕨
    log(h, w, [-12.05, c + .35, LOGY], [-12.2, c + 2.45, LOGY], .21, { c: [146, 110, 76], d: [96, 70, 50], grain: .26, f: 7 }, .8); yield;
    for (const [u, b, r] of [[-12.02, .72, .055], [-11.98, .82, .040], [-12.06, .62, .035]]) { const [x, z] = XZ(u, c + b), y = height(x, z) + LOGY + .20; h.in(x, y, z).cyl(.014, .012, .06, m([228, 214, 184]), .010).in(0, .06, 0).ball(r, r * .5, r, m([206, 130, 66], [176, 100, 52]), .013).out().out(); }
    for (const [u, b, s] of [[-14.2, -4.9, 1], [-14.9, -4.2, .8], [-13.7, 1.9, .9], [-14.3, 1.2, 1.1], [-17.6, .9, 1.1], [-18.4, 1.6, 1], [-13.3, 6.0, .9], [-18.6, -4.6, 1.1], [-12.6, -6.1, .8]]) { const [x, z] = XZ(u, c + b); w.when(D(4, 25), D(10, 25)); for (let i = 0; i < 8; i++) frond(w, x, height(x, z), z, rr(.55, .8) * s, i * .628 + rr(-.2, .2), rr(.7, 1.0), [102, 148, 74], rr(.86, 1.1)); w.when(); yield; }
    // 秋天掉下来的橡子
    w.when(D(9, 12), D(11, 28)); for (let i = 0; i < 260; i++) { const u = rr(-19, -11), v = c + rr(-6.5, 6.5); if (shade(u, v) > 4.4 || onPath(u, v, 1)) continue; const [x, z] = XZ(u, v), y = height(x, z) + .025, a = rr(0, 6.28); w.push(x, y, z, 0, 1, 0, Math.cos(a), 0, Math.sin(a), .030, .022, 156, 110, 58, 1, K.LEAF, 0); w.push(x + Math.cos(a) * .026, y + .004, z + Math.sin(a) * .026, 0, 1, 0, 1, 0, 0, .020, .020, 116, 92, 66, 1, K.LEAF, 0); } w.when(); yield;
    bench(h, -10.95, c - 6.0, 0); for (const [u, b, k] of [[-19.6, -5.6, 'arrow'], [-19.8, 1.2, 'dogwood'], [-19.4, 6.0, 'arrow']]) { const [x, z] = XZ(u, c + b); shrub(w, x, z, SHRUB[k], .9); yield; }
  }
});
