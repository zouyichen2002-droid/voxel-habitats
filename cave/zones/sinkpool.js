// 入口深潭：左上角还有一点灰绿的天光，底上一层烂叶子。
import { cave, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, stones, leaf, LEAVES, scatter, bumpAt, K, CU, CV, SOLID, day, lerp, bed , snow } from '../base.js';
import { limb } from '../../engine/land.js';
const cu = CU(2), cv = CV(0), hole = (x, z, u, v) => sm(1.1, .3, bumpAt(u, v, cu - .6, cv - 1.4, 3.6, 4) + (noise(x * .7, 4, z * .7) - .5) * .4);
export default cave({
  id: 'sinkpool', name: '入口深潭', r: 2, k: 0, start: [.6, 3.4], lift: .5,
  lights: [{ p: [...XZ(cu - 4.6, cv - 7)].flatMap((a, i) => i ? [1.6, a] : [a]), c: [22, 32, 30], r: 11, on: day }, { p: [...XZ(cu + 1, cv - 6.4)].flatMap((a, i) => i ? [.9, a] : [a]), c: [10, 15, 14], r: 7.5, on: day }],
  spots: [['leafbed', '叶床', -.6, -2.6, { h: 1.2, st: [1.0, .9] }], ['gravel', '砾石', 1.6, .6, { h: 1.15, st: [1.0, .8] }], ['ledge', '石棱底下', -3.2, .8, { h: 1.2, st: [1.2, .8] }], ['shade', '光的尽头', -1.6, 4.4, { h: 1.5, st: [1.1, -.8], ru: .6, rv: 1 }]],
  shape: (h, x, z, u, v) => h - .38 * hole(x, z, u, v) + .5 * sm(1, .2, bumpAt(u, v, cu - 4.6, cv + 1.0, 1.4, 2.8)),
  mud: (x, z, u, v) => .9 * sm(.4, .56, fbm(x * .5 + 26, 1, z * .5)), sand: (x, z, u, v) => .9 * sm(1.4, .6, bumpAt(u, v, cu + 1.6, cv + .8, 1.6, 2.2)),
  over: (c, x, y, z, ny, lv, u, v) => { c = mix(c, [58, 44, 34], .8 * sm(.2, .7, hole(x, z, u, v)) * sm(.38, .56, noise(x * 1.3, 4, z * 1.3) + .12)); return mix(c, [78, 98, 60], .5 * sm(cv + 1, cv - 5, v) * sm(.5, .66, noise(x * 1.9, 5, z * 1.9))); },
  *build(g, h, w, Z) {
    for (const a of [[-5.0, -4.6, .9, .7, .8, .05, 201], [-5.2, 4.8, .8, .6, .7, .05, 202], [3.6, -4.4, .8, .55, .7, .04, 203], [4.4, 2.8, .7, .5, .6, .04, 204], [2.2, 5.6, .6, .45, .6, .04, 205], [-2.6, -5.8, .6, .5, .6, .04, 206], [-3.9, .8, .7, .42, .8, .2, 207], [5.4, -1.0, .5, .36, .5, .03, 208], [.4, -.2, .32, .22, .3, .02, 209]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    const p = (u, v, d) => { const [x, z] = XZ(cu + u, cv + v); return [x, height(x, z) + d, z]; }; limb(h, [p(-2.0, -4.8, .16), p(-2.2, -2.9, .20), p(-2.6, -1.2, .34), p(-3.1, .0, .56)], .19, .11, { c: [86, 68, 52], d: [56, 46, 38], f: 3, grain: .2 }, .028); for (let i = 0; i < 6; i++) { const [x, z] = XZ(cu - 2 - i * .2, cv - 4.8 + i * .95); SOLID.push({ x, z, r: .16 }); } yield;
    yield* scatter([cu - 5, cu + 3.4, cv - 6.6, cv + 4.6], 40000, 4600, (x, z, y, u, v) => { if (rnd() > hole(x, z, u, v) * 1.1 + .05) return 0; leaf(h, x, z, rr(.035, .075), LEAVES[rnd() * 5 | 0].map(v => v * .8), .006 + rnd() ** 3 * .05); return 1; });
    yield* stones(h, [cu - 6.4, cu + 6.4, cv - 6.8, cv + 6.8], 20000, 2300, (x, z, y, u, v) => Z.keep(u, v, .4) && hole(x, z, u, v) < .5 && noise(x * 1.1, 6, z * 1.1) > .36, { r0: .014, r1: .13, sp: .021 });
    yield* scatter([cu - 6, cu + 2, cv - 7, cv - 1], 5000, 420, (x, z, y, u, v) => { if (noise(x * 1.9, 5, z * 1.9) < .55) return 0; const q = rr(.7, 1.1); for (let i = 0; i < 5; i++) w.leaf(x + rr(-.03, .03), y + rr(.01, .05), z + rr(-.03, .03), 0, 1, 0, .014, [86 * q, 112 * q, 62 * q], .1); return 1; });
    snow(w, { u0: cu - 7, u1: cu + 6, v0: cv - 7, v1: cv + 7 }, 720);
  }
});
