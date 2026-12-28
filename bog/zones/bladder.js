// 狸藻林：水里横着漂的狸藻。中间三只囊放大了几百倍，走近了看它们的门。
import { zone, bank, plant, wort, plume, motes, XZ, height, mix, lerp, rnd, rr, noise, sm, K, C, m, limb } from '../base.js';
const c = C(3);
export const TRAPS = [[12.2, -2.6, .42, -.72], [12.6, 1.2, .40, -.76], [14.9, 3.8, .34, -.86]]; // [u, v, 半径, 中心高度]
const spots = [
  { id: 'trapa', name: '第一只囊', u: 12.4, v: -2.7, ru: .6, rv: 1.0, rim: -.72, h: 1.45, el: .46, stand: [13.9, -2.9], up: 1 },
  { id: 'trapb', name: '第二只囊', u: 12.8, v: 1.1, ru: .6, rv: 1.0, rim: -.76, h: 1.45, el: .46, stand: [14.2, .8], up: 1 },
  { id: 'trapc', name: '一只老囊', u: 15.1, v: 3.7, ru: .5, rv: .8, rim: -.86, h: 1.2, el: .46, stand: [16.4, 3.6], up: 1 },
  { id: 'weed', name: '水面下的狸藻', u: 10.6, v: 4.6, ru: .5, rv: .9, rim: -.48, h: 1.15, el: .56, stand: [11.9, 5.0], up: 1 }
];
export default zone('bladder', '狸藻林', 2, 3, { spots, start: [15.6, -.4], raw: (h, x, z, u, v, b) => lerp(h, -1.5 + (h + 1.5) * .35, sm(9.4, 11.4, u)),
  *build(g, h, w, c, R, S) {
    yield* bank(w, 3, S);
    // 放大的茎和发丝叶，三只囊就长在上面
    const st = { c: [142, 152, 72], d: [112, 122, 58], grain: .12, f: 5 }, big = (P, r0, r1) => limb(h, P.map(([u, b, y]) => { const [x, z] = XZ(u, c + b); return [x, y, z]; }), r0, r1, st, .026), hair = (u, b, y, a, up, L, r = .014) => { const e = [u + Math.sin(a) * L, b + Math.cos(a) * L, y + up * L]; big([[u, b, y], [(u + e[0]) / 2, (b + e[1]) / 2, (y + e[2]) / 2 + .04], e], r, r * .4); return e; };
    big([[11.2, -5.6, -1.0], [11.4, -3.4, -.42], [11.7, -.8, -.36], [11.8, 1.8, -.44], [12.6, 4.0, -.52], [14.0, 5.8, -.66]], .055, .040); yield; for (const [b, u, y] of [[-4.6, 11.3, -.68], [-3.4, 11.4, -.42], [-1.9, 11.6, -.37], [-.6, 11.7, -.36], [.6, 11.75, -.39], [2.2, 11.9, -.45], [3.4, 12.3, -.49], [4.8, 13.2, -.58]]) for (let i = 0; i < 7; i++) { const a = i * .9 + b, up = Math.sin(i * 2.1) * .7, e = hair(u, b, y, a, up, rr(.5, .8)); for (let j = 0; j < 2; j++) hair(...[u + (e[0] - u) * .55, b + (e[1] - b) * .55, y + (e[2] - y) * .55], a + (j ? .6 : -.6), up * .8, rr(.25, .4), .009); if (i === 3) yield; }
    for (const [u, b, r, y] of TRAPS) big([[u, b + .47 * r, y + r * 1.03], [u - .06, b + .56 * r, y + r * 1.22], [u - .28, b + .34, y + r + .26], [u - .5, b + .3, -.40]], .017, .036); yield;
    yield* plant([8.8, 20, c - 6.7, c + 6.7], S, 5200, 430, (x, z, y, u, v) => y < -.5 && !TRAPS.some(t => u > t[0] - .2 && u < t[0] + 1.5 && Math.abs(v - c - t[1]) < 1.1) && noise(x * .6, 2, z * .6) > .36, (x, z, y) => wort(w, x, y + rr(.10, .95), z, rr(.5, 1.1), rr(0, 6.28), rr(.8, 1.1))); for (let i = 0; i < 7; i++) wort(w, ...(q => [q[0], rr(-.62, -.42), q[1]])(XZ(10.6 + rr(-.5, .5), c + 4.6 + rr(-.7, .7))), .8, rr(0, 6.28), 1.1); yield* plant([8, 19, c - 6.8, c + 6.8], S, 9000, 800, (x, z, y) => y < -.1 && noise(x * .8, 5, z * .8) > .50, (x, z) => plume(w, x, z, rr(.10, .24), [128, 138, 64])); motes(w, 3, 520);
  } });
