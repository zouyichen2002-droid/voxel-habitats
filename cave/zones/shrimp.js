// 洞虾潭：一口圆潭，底是细沙和薄泥，水最清。
import { cave, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, boulder, stones, scatter, bumpAt, K, CU, CV, SOLID, ON, lamp, lerp, stal, spike , snow } from '../base.js';

const cu = CU(2), cv = CV(3), lights = [{ p: [0, 0, 0], c: [7.2, 6.6, 5], r: 6.2, on: ON(1) }], pot = (x, z, u, v) => bumpAt(u, v, cu - .9, cv, 3.9, 4.9) + (noise(x * .7, 4, z * .7) - .5) * .3;
export default cave({
  id: 'shrimp', name: '洞虾潭', r: 2, k: 3, start: [2.6, -3.0], flat: [[.8, 2.6, .5]], lift: .5, lights, soft: [150, 136, 110],
  spots: [['hover', '潭中间的水', -1.0, -.6, { h: 1.5, rim: -1.2, st: [1.5, 1.2], el: .56, free: 1, ru: .6, rv: .9 }], ['lens', '放大镜台', .8, 2.6, { h: 1.15, el: .66, st: [1.0, .8] }], ['floor', '潭底', .9, -2.4, { h: 1.1, st: [1.0, .8] }], ['olmgap', '潭边的石下', -3.0, 2.8, { h: 1.25, st: [1.3, -.7] }], ['yolk', '抱卵的雌虾', -2.6, -3.0, { h: 1.0, st: [1.2, .8] }]].map(s => s[0] === 'yolk' ? ['berry', ...s.slice(1)] : s),
  shape(h, x, z, u, v) { const d = pot(x, z, u, v), r = -.95 - .1 * noise(x, 3, z); return lerp(lerp(h, r, sm(1.5, 1.15, d) * .7), -2.02 - .08 * noise(x * .8, 2, z * .8), sm(1.12, .62, d)); }, sand: (x, z, u, v) => sm(.95, .6, pot(x, z, u, v)), mud: (x, z, u, v) => .8 * sm(.5, .62, fbm(x * .7 + 22, 1, z * .7)) * sm(.7, .4, pot(x, z, u, v)), flow: (x, z, u, v) => .9 * sm(.50, .62, fbm(x * .55 + 47, 1, z * .55)) * sm(.8, 1.0, pot(x, z, u, v)),
  *build(g, h, w, Z) {
    for (const a of [[-5.2, -2.2, .8, .6, .7, .06, 231], [-3.8, 3.2, .75, .42, .8, .16, 232], [-4.6, 5.6, .8, .6, .7, .05, 233], [3.9, .8, .7, .5, .6, .04, 234], [3.6, 5.2, .6, .46, .56, .04, 235], [2.8, -5.6, .7, .5, .6, .04, 236], [-2.9, -5.6, .6, .5, .5, .04, 237], [5.4, -2.2, .5, .36, .5, .03, 238], [-1.8, -4.2, .28, .2, .26, .02, 239]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    for (const s of [[-4.6, 1.2, .8, .17], [-5.0, .5, .5, .12], [4.7, 3.0, .5, .13], [-4.4, -4.2, .7, .15]]) stal(h, cu + s[0], cv + s[1], s[2], s[3]); // 从前水位低的时候长的，后来淹了
    yield* stones(h, [cu - 6.4, cu + 6.4, cv - 6.8, cv + 6.8], 16000, 1700, (x, z, y, u, v) => Z.keep(u, v, .45) && (pot(x, z, u, v) > .8 ? noise(x * 1.1, 6, z * 1.1) > .38 : rnd() < .06), { r0: .014, r1: .12, sp: .021 });
    { const [x, z] = XZ(cu + .8, cv + 2.6), y = height(x, z); h.in(x, y, z, Math.PI / 4).box(.62, .05, .42, { c: [82, 86, 84], d: [62, 66, 66] }, .024).out(); } lights[0].p = lamp(h, cu + 1.7, cv + .2, .9); snow(w, { u0: cu - 6, u1: cu + 5, v0: cv - 6, v1: cv + 6 }, 300);
  }
});
