// 两河汇合：左边皮夫卡，右边拉克，中间一块三角石滩，雾平平地浮在水面上。
import { cave, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, stones, leaves, leaf, LEAVES, motes, scatter, bumpAt, K, CU, CV, SOLID, ripple, ON, lamp, lerp, roof, stal, clamp } from '../base.js';
import { at, digits } from '../../engine/props.js';
import { wake } from '../bits.js';
const cu = CU(1), cv = CV(5), lights = [{ p: [0, 0, 0], c: [7, 5.6, 3.6], r: 6, on: ON(1) }, { p: [0, 0, 0], c: [5, 4.6, 3.6], r: 5, on: ON(1) }];
// 拉克那一支从右后面下来，在 (cu+3, cv) 和主河碰头
const rak = (u, v) => { const t = clamp((u - cu + 6.5) / 9), c = lerp(cv + 4.6, cv + 1.2, t * t * (3 - 2 * t)); return Math.abs(v - c); }, piv = (u, v) => { const t = clamp((v - cv + 7) / 8), c = lerp(cu + .2, cu + 3.4, t); return v < cv + 2 ? Math.abs(u - c) : 9; };
export default cave({
  id: 'confluence', dry: 1, name: '两河汇合', r: 1, k: 5, start: [-2.6, -.6], lift: .6, lights, smoky: 1,
  spots: [['tip', '三角滩的尖', .9, .5, { h: 1.5, st: [-1.1, -.5] }], ['left', '皮夫卡这一边', -.15, -3.4, { h: 1.3, st: [-1.0, .7] }], ['right', '拉克那一边', -3.4, 2.9, { h: 1.4, st: [-.5, -1.2] }], ['fog', '雾的边', .1, -1.5, { h: 2.0, el: .42, dy: .4, st: [-1.2, .5], ru: .8, rv: 1.1 }], ['out', '合起来的水', 3.9, 4.6, { h: 1.6, st: [-1.3, 1.0] }]],
  shape(h, x, z, u, v) { const n = (noise(x * .8, 5, z * .8) - .5) * .8, a = sm(2.0, .9, rak(u, v) + n), b = sm(2.3, 1.1, piv(u, v) + n); return lerp(h + .12 * sm(cu, cu - 4, u), Math.min(h, -.30 - .10 * noise(x, 2, z)), Math.max(a * .96, b * .96)) - .28 * b * sm(cu - 1, cu + 2, u) + .10 * sm(.55, .7, noise(x * 1.2, 3, z * 1.2)) * (1 - Math.max(a, b)); },
  sand: (x, z, u, v) => Math.max(sm(2.8, 1.8, piv(u, v)), sm(2.4, 1.4, rak(u, v))) * sm(.36, .54, fbm(x * .7 + 8, 2, z * .7)), mud: (x, z, u, v) => .8 * sm(.46, .6, fbm(x * .5 + 74, 1, z * .5)),
  *build(g, h, w, Z) {
    for (const a of [[-5.0, -2.6, .8, .55, .7, .08, 151], [-4.8, .6, .6, .45, .5, .06, 152], [2.9, -5.4, .6, .38, .5, .02, 153], [5.2, .2, .55, .36, .5, .02, 154], [-1.4, 5.6, .7, .5, .6, .05, 155], [1.0, 4.4, .55, .42, .5, .04, 156], [-3.6, -5.8, .5, .4, .46, .05, 157]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    yield* stones(h, [cu - 5.4, cu + 6.8, cv - 6.8, cv + 6.8], 24000, 2100, (x, z, y, u, v) => Z.keep(u, v, .4) && (y < .3 ? noise(x * 1.1, 4, z * 1.1) > .4 : rnd() < .2), { r0: .014, r1: .13, sp: .019 });
    ripple(h, [cu - 6.8, cu + 6.8, cv - 6.9, cv + 6.9], 640, (u, v) => rak(u, v) < 1.8 && u < cu + 2 ? [1, -.35] : [.3, 1], [166, 180, 174], .8); yield;
    // 枯水时只剩石头缝里几缕水，涨水以后拉克那边才起白浪：细水丝，石头背后聚一点碎沫
    for (const [y, a, b] of [[.26, .5, .66], [.50, .64, .84], [.72, .80, 0]]) { h.when(a, b); for (let i = 0; i < 120; i++) { const u = rr(cu - 6.4, cu + 1.8), t = clamp((u - cu + 6.5) / 9), v = lerp(cv + 4.6, cv + 1.2, t * t * (3 - 2 * t)) + rr(-1.1, 1.1); if (noise(u * 1.3, 3, v * 1.3) < .40) continue; wake(h, u, v, 1, -.35 + rr(-.1, .1), y, rr(.4, 1.1), rr(.03, .09), 5 + rnd() * 8 | 0); } yield; } h.when(); yield;
    for (let i = 0; i < 90; i++) { const [x, z] = XZ(cu + 1.0 + rr(-.6, .5), cv + .5 + rr(-.6, .6)); if (height(x, z) > -.1) leaf(h, x, z, rr(.04, .07), LEAVES[i % 5]); }
    w.push(...XZ(cu, cv).flatMap((q, i) => i ? [-9, q] : [q]), 0, 1, 0, 0, 0, 0, .01, .01, 0, 0, 0, 0, K.STEAM, .01); // 占个位子：雾在 ../fog.js 里，换掉引擎的热气
    at(h, cu + 3.4, cv + 2.4, 0, .1); for (let i = 0; i < 8; i++) h.in(0, i * .2, 0).box(.10, .196, .03, i % 2 ? { c: [226, 220, 204] } : { c: [186, 52, 40] }, .02).out(); h.out(); { const [x, z] = XZ(cu + 3.4, cv + 2.4); SOLID.push({ x, z, r: .1 }); }
    for (const s of [[-5.7, -.8, .8, .16], [-5.8, -4.8, .6, .14], [-3.0, 6.0, .5, .13]]) stal(h, cu + s[0], cv + s[1], s[2], s[3]); roof(g, h, cu - 5.9, cv - 3.2, 1.5, .7, 3.7, 10, .5); yield; lights[0].p = lamp(h, cu - 2.4, cv - 2.6, 1.2); lights[1].p = lamp(h, cu - 2.3, cv + 5.4, 1.1); motes(w, { u0: cu - 5, v0: cv - 6, u1: cu + 5, v1: cv + 6 }, 260);
  }
});
