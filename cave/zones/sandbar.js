// 沙洲：河中间一条干净的沙砾脊，两边都是水。水一大就没了。
import { cave, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, stones, motes, scatter, bumpAt, K, CU, CV, SOLID, ripple, ON, lamp, lerp, roof, stal } from '../base.js';
const cu = CU(1), cv = CV(2), lights = [{ p: [0, 0, 0], c: [7.2, 5.6, 3.5], r: 5.8, on: ON(1) }], bar = (x, z, u, v) => { const c = cu + 1.5 + .7 * Math.sin((v - cv) * .42); return sm(2.2, .3, Math.abs(u - c) + (noise(x * 1.1, 4, z * 1.1) - .5) * .5) * sm(6.6, 4.4, Math.abs(v - cv - .1)); };
export default cave({
  id: 'sandbar', dry: 1, flat: [[-4.0, -2.6, .45], [-3.6, 3.4, .45]], name: '沙洲', r: 1, k: 2, start: [-3.2, .6], lift: .5, lights, soft: [150, 134, 106], 
  spots: [['tray', '浅水盘', -4.0, -2.6, { h: 1.0, st: [1.0, .8], el: .82 }], ['cover', '盖着透明片的盘子', -3.6, 3.4, { h: 1.05, st: [1.0, .8], el: .82 }], ['sand', '水边的沙', 1.4, -1.0, { h: 1.05, st: [.2, 1.3] }], ['ridge', '脊顶的三块石头', 1.9, 2.6, { h: 1.3, st: [.1, -1.3] }]],
  shape(h, x, z, u, v) { const t = bar(x, z, u, v), k = sm(cu - 2.4, cu - .8, u) * sm(6.9, 5.4, Math.abs(v - cv)), l = sm(cu + 3, cu + 5, u); return lerp(lerp(h, -.72 + .1 * noise(x, 3, z), k * (1 - l)), .13 + .10 * noise(x * .7, 2, z * .7), t) + .012 * Math.sin((u * .7 + v) * 11 + noise(x, 5, z) * 5) * t; },
  sand: (x, z, u, v) => sm(cu - 3, cu - 1.2, u + (noise(x * .8, 4, z * .8) - .5) * 1.6), mud: (x, z, u, v) => .9 * sm(cu - 2, cu - 4, u) * sm(.4, .55, fbm(x * .5 + 3, 2, z * .5)),
  over: (c, x, y, z, ny, lv, u, v) => { const s = Math.sin((u * .7 + v) * 11 + noise(x, 5, z) * 5); return mix(c, s > 0 ? [196, 180, 146] : [120, 106, 86], bar(x, z, u, v) * Math.abs(s) * .35); },
  *build(g, h, w, Z) {
    for (const a of [[-5.2, .8, .7, .5, .6, .06, 121], [-5.0, -5.2, .8, .55, .7, .08, 122], [4.8, -3.6, .6, .4, .5, .02, 123], [4.6, 4.4, .55, .36, .5, .02, 124], [-1.0, 5.6, .5, .4, .46, .02, 125], [-1.2, -5.4, .46, .36, .4, .02, 126], [5.4, .6, .4, .28, .36, .02, 127]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    yield* stones(h, [cu - 2.4, cu + 5.6, cv - 6.6, cv + 6.8], 20000, 2600, (x, z, y, u, v) => { const t = bar(x, z, u, v); return Z.keep(u, v, .35) && (t < .5 ? noise(x * 1.2, 4, z * 1.2) > .42 : t < .9 ? noise(x * 1.6, 4, z * 1.6) > .5 : rnd() < .12); }, { r0: .012, r1: .075, sp: .017, cols: [[176, 164, 142], [132, 122, 110], [198, 180, 146], [104, 98, 94], [160, 126, 92]] });
    ripple(h, [cu - 2.4, cu + 6.8, cv - 6.9, cv + 6.9], 620, (u, v) => [.3 * Math.cos((v - cv) * .42), 1], [160, 172, 166], .8); yield;
    for (const [u, v] of [[-4.0, -2.6], [-3.6, 3.4]]) { const [x, z] = XZ(cu + u, cv + v); SOLID.push({ x, z, r: .4 }); } // 两只白瓷盘在 life 里
    { const [x, z] = XZ(cu - 2.0, cv - 2.2); h.in(x, height(x, z), z, .4).box(.4, .22, .28, { c: [74, 96, 84], d: [60, 80, 72], edge: .3 }, .024).in(0, .22, 0).box(.42, .03, .30, { c: [96, 118, 100] }, .024).out().out(); SOLID.push({ x, z, r: .26 }); } // 放盘子的箱子
    for (const s of [[-5.6, -2.0, .5, .12], [-5.4, 3.6, .7, .14]]) stal(h, cu + s[0], cv + s[1], s[2], s[3]); roof(g, h, cu - 5.8, cv + 1.8, 1.4, .7, 3.7, 9, .5); yield;
    lights[0].p = lamp(h, cu - 2.7, cv + .9 + 1.0, 1.2); motes(w, { u0: cu - 6, v0: cv - 6, u1: cu + 5, v1: cv + 6 }, 240);
  }
});
