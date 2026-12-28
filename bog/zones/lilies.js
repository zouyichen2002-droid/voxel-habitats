// 萍蓬草湾：叶子铺在水面，叶柄像一根根吊绳，底下拴着泥里的粗根。浮叶跟着水面走，所以在 life 里。
import { zone, bank, plant, wort, plume, motes, XZ, height, mix, lerp, rnd, rr, noise, sm, K, C, m, limb } from '../base.js';
const c = C(0);
const spots = [
  { id: 'lily', name: '萍蓬草', u: 13.0, v: -1.8, ru: .7, rv: 1.2, rim: -.72, h: 2.0, el: .52, stand: [14.6, -1.4] },
  { id: 'shieldp', name: '莼菜', u: 11.4, v: 3.0, ru: .5, rv: .9, rim: -.42, h: 1.3, el: .56, stand: [12.8, 3.4] },
  { id: 'lunder', name: '叶子底下', u: 15.4, v: 3.6, ru: .5, rv: .8, rim: -.34, h: 1.2, el: .44, stand: [16.7, 3.8], up: 1 }
];
export const ROOT = [[12.6, -3.0], [13.2, -2.2], [13.0, -1.2], [12.6, -.3], [13.0, .6]];
// 从泥里到水面的一根叶柄。a=3 的带子碰到水面会自己躺平
export function stem(w, x, z, X, Z, top, r, col) { const y = height(x, z), S = Math.round((top - y) / .06); for (let i = 0; i < S; i++) { const f = (i + .5) / S, k = .7 + .4 * f, e = f * f * (3 - 2 * f); w.push(lerp(x, X, e), lerp(y, top, f), lerp(z, Z, e), 0, .3, 0, (X - x) * 1.2, top - y, (Z - z) * 1.2, .036, r, col[0] * k, col[1] * k, col[2] * k, 1, K.GRASS, .10 * f); } }
export default zone('lilies', '萍蓬草湾', 2, 0, { spots, start: [15.4, .8], raw: (h, x, z, u, v, b) => Math.min(h, lerp(h, -1.28 + (h + 1.3) * .3, sm(9.6, 11.6, u))),
  *build(g, h, w, c, R, S) {
    yield* bank(w, 0, S);
    // 泥里横着的粗根，一节一节的老叶痕
    const rz = { c: [172, 148, 92], d: [128, 106, 66], grain: .16, f: 7 }; for (const P of [ROOT.map(([u, b]) => [u, b]), [[15.6, 2.0], [16.2, 3.2], [15.9, 4.4], [16.6, 5.4]], [[10.6, -4.6], [11.6, -5.2], [12.4, -4.8]], [[17.4, -3.6], [18.2, -2.4], [18.0, -1.0]]]) { limb(h, P.map(([u, b], i) => { const [x, z] = XZ(u, c + b); return [x, height(x, z) + .03 + .03 * (i % 2), z]; }), .075, .055, rz, .028); for (let i = 0; i < P.length * 9; i++) { const t = rnd() * (P.length - 1), j = t | 0, f = t - j, [x, z] = XZ(lerp(P[j][0], P[Math.min(j + 1, P.length - 1)][0], f) + rr(-.05, .05), c + lerp(P[j][1], P[Math.min(j + 1, P.length - 1)][1], f)); h.push(x, height(x, z) + .115, z, rr(-.3, .3), 1, .3, 1, 0, 0, .020, .015, 92, 70, 44, 0, K.BODY, 0); } yield; }
    yield* plant([8.6, 20, c - 6.7, c + 6.7], S, 2200, 70, (x, z, y, u, v) => y < -.8 && Math.hypot(u - 15.9, v - c - 3.6) > 1.5, (x, z, y, u, v) => { const a = rr(0, 6.28), L = rr(.16, .30); for (let i = 0; i < 5; i++) { const e = a + rr(-.8, .8), X = x + Math.cos(e) * L, Z = z + Math.sin(e) * L, k = rr(.8, 1.1); for (let q = 0; q < 12; q++) { const f = (q + .5) / 12, W = .075 * Math.sin(3.1 * Math.min(1, f + .1)); for (const t of [-1, 0, 1]) w.push(lerp(x, X, f) - Math.sin(e) * t * W, y + .05 + .34 * f - .20 * f * f + .015 * Math.sin(f * 14 + t), lerp(z, Z, f) + Math.cos(e) * t * W, -Math.cos(e) * .4, .85, -Math.sin(e) * .4, Math.cos(e), .5, Math.sin(e), .026, .030, 134 * k, 142 * k, 66 * k, 1, K.LEAF, .15 * f); } } }); yield; // 水下的皱叶子
    yield* plant([8.6, 20, c - 6.7, c + 6.7], S, 2600, 150, (x, z, y) => y < -.5 && noise(x * .7, 2, z * .7) > .42, (x, z, y) => wort(w, x, y + rr(.15, .75), z, rr(.4, .9), rr(0, 6.28), rr(.8, 1.05))); yield* plant([7, 14, c - 6.8, c + 6.8], S, 16000, 1700, (x, z, y) => y < -.10 && y > -1.15 && noise(x * .9, 5, z * .9) > .36, (x, z) => plume(w, x, z, rr(.10, .26), rnd() < .6 ? [116, 142, 62] : [146, 132, 66])); motes(w, 0);
  } });
