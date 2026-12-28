// 蝙蝠粪堆：洞穹底下一大堆黑褐色的软东西，周围是干净的灰泥地。
import { cave, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, boulder, roof, stones, motes, scatter, bumpAt, K, ON, lamp, CU, CV, stal, lime, SOLID, stick } from '../base.js';
const cu = CU(0), cv = CV(2); export const dome = (u, v) => { const [x, z] = XZ(u, v), [X, Z] = XZ(cu - 4.6, cv + 1), a = (x - X) / 1.9, b = (z - Z) / 1.6; return 4.35 - .42 * Math.sqrt(Math.max(0, 1 - a * a - b * b)); };
export const heap = (x, z, u, v) => { const d = bumpAt(u, v, cu - .6, cv - .6, 2.5, 2.9) + (noise(x * 1.3, 4, z * 1.3) - .5) * .22; return sm(1.04, .0, d); };
const lights = [{ p: [0, 0, 0], c: [6.5, 5, 3.1], r: 5.4, on: ON(1) }, { p: [...XZ(cu - 1.7, cv + .4)].flatMap((a, i) => i ? [3.5, a] : [a]), c: [5.4, 1.1, .7], r: 3.4, on: (n, t, E) => E.mood === 'red' ? .9 : E.mood === 'head' ? .22 : 0 }];
import { cracks, pit, ripples } from '../bits.js';
export default cave({
  id: 'guano', dry: (u, v) => Math.hypot(u - cu - .6, v - cv - 4.4) > .9, name: '蝙蝠粪堆', r: 0, k: 2, start: [3.6, 3.4], H: 2.7, lights, lift: .7, soft: [96, 84, 68],
  spots: [['heap', '粪堆', .5, -.4, { h: 1.3, dy: .02, st: [1.5, 1.1] }], ['rim', '粪堆边上', 2.0, -2.9, { h: 1.2, st: [1.1, .8] }], ['roost', '蝙蝠的穹窝', -3.35, 1.0, { up: 1, rim: 3.72, h: 1.7, el: .34, st: [1.5, 1.7], ru: .7, rv: 1.1 }], ['puddle', '小水洼', .6, 4.4, { dep: .12, h: 1.2, el: .8, ru: .5, rv: .6, st: [1.1, -.7] }], ['clean', '三步以外', 4.4, .4, { h: 1.3, st: [.9, 1.0] }]],
  shape(h, x, z, u, v) { const d = bumpAt(u, v, cu + .6, cv + 4.4, .5, .62); return h + .85 * heap(x, z, u, v) ** 1.25 - .15 * sm(1.1, .5, d) + .03 * sm(1.6, 1.1, d); },
  C: { sand: (x, y, z) => mix(mix([74, 54, 40], [50, 38, 32], sm(.38, .62, fbm(x * .9, 3, z * .9))), [108, 84, 58], sm(.56, .7, fbm(x * 1.6 + 7, 1, z * 1.6)) * .7) },
  sand: (x, z, u, v) => sm(.02, .16, heap(x, z, u, v)), mud: (x, z, u, v) => sm(.30, .55, fbm(x * .4 + 11, 1, z * .4)),
  over: (c, x, y, z, ny, lv, u, v) => mix(c, [62, 48, 40], .35 * sm(1.5, .9, bumpAt(u, v, cu - .6, cv - .6, 2.7, 3.1)) * (1 - sm(.02, .16, heap(x, z, u, v)))),
  *build(g, h, w, Z) {
    for (const a of [[-3.6, -5.4, .8, .6, .7, .1, 31], [4.8, -5.2, .6, .44, .5, .05, 32], [-3.6, 4.6, .6, .5, .6, .08, 33], [3.4, 5.9, .5, .36, .44, .05, 34], [5.6, 2.6, .36, .26, .4, .04, 35], [-1.2, 5.9, .4, .3, .36, .04, 36]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    // 粪粒：两种颜色，新的亮，旧的灰
    yield* scatter([cu - 3.6, cu + 2.7, cv - 3.8, cv + 2.6], 60000, 15000, (x, z, y, u, v) => { const t = heap(x, z, u, v); if (rnd() > sm(.04, .3, t)) return 0; const o = fbm(x * 1.4 + 5, 3, z * 1.4) > .5, k = rr(.75, 1.15), a = rr(0, 6.28), C = o ? [92, 70, 48] : [44, 34, 30]; h.push(x, y + .006, z, rr(-.4, .4), 1, rr(-.4, .4), Math.cos(a), 0, Math.sin(a), rr(.014, .024), .0085, C[0] * k, C[1] * k, C[2] * k, 0, K.HARD, 0); return 1; });
    // 三步以外：什么也没有的泥面，只有水淤出来的细纹、几处滴水砸的坑、一点干裂
    { const U = cu + 4.4, V = cv + .4; ripples(h, U, V, 1.5, [96, 78, 58]); yield; for (const [a, b, r] of [[-.35, .55, .045], [-.22, .68, .028], [-.48, .72, .024], [.42, -.62, .036], [.1, -1.0, .024], [.62, .95, .030]]) pit(h, U + a, V + b, r, [98, 80, 60]); cracks(h, U + .55, V - .1, .7, .26, { w: .010, lit: [98, 80, 60], dark: [54, 43, 34], k: .4 }); } yield;
    // 小骨头
    for (let i = 0; i < 26; i++) { const a = rr(0, 6.28), r = rr(2.2, 3.4), [x, z] = XZ(cu - .6 + Math.cos(a) * r, cv - .6 + Math.sin(a) * r * 1.1); stick(h, x, z, .008, rr(0, 6), c => c.in(0, 0, -.03).seg([0, 0, 0], [0, 0, rr(.04, .09)], .004, .004, { c: [220, 208, 180], k: K.BODY }, .008, true).out()); } yield;
    // 洞穹：一圈石头围着一个深窝，蝙蝠挂在里头
    const [x, z] = XZ(cu - 4.6, cv + 1.0); boulder(g, x, 4.35, z, 1.9, .42, 1.6, .034, 71, (a, b, d) => { const r = Math.hypot(a, d); return b < 0 && r < .8 ? mix([92, 76, 62], [66, 54, 46], sm(.4, .6, noise(a * 5 + 4, 1, d * 5))) : lime(x + a * 1.9, 4.3 + b * .4, z + d * 1.6, .9); }); yield; roof(g, h, cu - 5.6, cv - 3.4, 1.2, .8, 4.8, 8, .6); yield; roof(g, h, cu - 5.8, cv + 5.2, 1.1, .8, 4.7, 9, .8); yield;
    for (const s of [[-4.9, -2.2, .5, .1], [5.5, -2.6, .3, .09], [-4.6, 6.0, .9, .15], [5.9, 5.0, .4, .1]]) stal(h, cu + s[0], cv + s[1], s[2], s[3]);
    yield* stones(h, [cu - 5, cu + 6.6, cv - 6.8, cv + 6.8], 4000, 360, (x, z, y, u, v) => noise(x * .8 + 9, 3, z * .8) > .50 && Z.keep(u, v, .55) && heap(x, z, u, v) < .02, { r1: .09, sp: .02 }); lights[0].p = lamp(h, cu + 2.9, cv + 1.9, 1.2); motes(w, { u0: cu - 5, v0: cv - 4, u1: cu + 5, v1: cv + 4 }, 260);
  }
});
