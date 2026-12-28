// 河水入地：皮夫卡河从左后面的亮处涌进来，两岸是磨圆的石坎。
import { cave, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, roof, stones, leaves, leaf, LEAVES, motes, scatter, bumpAt, K, CU, CV, SOLID, ripple, day, bed, lerp, stick } from '../base.js';
import { at, digits } from '../../engine/props.js';
const cu = CU(1), cv = CV(0), river = v => lerp(-4.6, 2.6, sm(cv - 7.5, cv + 6.5, v)); // 河心在哪
const run = (x, z, u, v) => Math.abs(u - cu - river(v) + (noise(x * .8, 4, z * .8) - .5) * .8);
export default cave({
  id: 'ponor', dry: 1, name: '河水入地', r: 1, k: 0, start: [-2.2, 4.6], lift: .6,
  lights: [{ p: [...XZ(cu - 3.6, cv - 7.6)].flatMap((a, i) => i ? [3.6, a] : [a]), c: [28, 38, 48], r: 12.5, on: day }, { p: [...XZ(cu + 3.4, cv - 6.6)].flatMap((a, i) => i ? [3.0, a] : [a]), c: [11, 15, 19], r: 8.5, on: day }],
  spots: [['foam', '泡沫线', -.2, -2.4, { h: 1.4, st: [1.2, -.7], rim: -.03 }], ['net', '拦在水里的网', .2, 3.6, { h: 1.6, el: .6, st: [-1.2, .4], rim: -.16 }], ['gauge', '水尺', -3.4, 1.2, { h: 1.6, el: .56, st: [-.6, 1.1] }], ['bottle', '倒示踪剂的石头', -2.2, -.6, { h: 1.5, st: [-1.0, .7], rim: -.10 }], ['leafpile', '叶窝', -4.3, 3.2, { h: 1.2, st: [1.0, .8] }]],
  shape(h, x, z, u, v) { const d = run(x, z, u, v), w = lerp(1.5, 1.9, sm(cv - 7, cv + 7, v)); return lerp(h, -1.05 + .18 * noise(x * .9, 3, z * .9), sm(w + 1.1, w - .1, d)) + .22 * sm(.55, .7, noise(x * 1.1, 3, z * 1.1)) * sm(w, w + 1.4, d); },
  sand: (x, z, u, v) => sm(2.0, 1.2, run(x, z, u, v)) * .9 * sm(.4, .6, fbm(x * .6, 3, z * .6)), mud: (x, z, u, v) => .9 * sm(.46, .6, fbm(x * .5 + 44, 1, z * .5)) * sm(2.0, 3.2, run(x, z, u, v)),
  over: (c, x, y, z, ny, lv, u, v) => { const g = sm(cv + 1, cv - 5, v) * sm(.46, .64, noise(x * 1.7, 5, z * 1.7)) * sm(1.2, .2, y) * sm(-.6, -.1, y); return mix(c, [82, 98, 54], g * .7); },
  *build(g, h, w, Z) {
    for (const a of [[-1.6, -4.6, .8, .5, .7, .02, 101], [2.2, -3.6, .7, .45, .6, .02, 102], [4.0, -1.0, .6, .4, .5, .02, 103], [-5.2, -.6, .6, .45, .6, .05, 104], [3.9, 3.6, .55, .4, .5, .02, 105], [-4.9, 5.6, .6, .5, .5, .06, 106], [1.6, .8, .46, .5, .42, .05, 107], [-1.4, 5.9, .4, .3, .4, .04, 108]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    ripple(h, [cu - 6.5, cu + 6.5, cv - 6.9, cv + 6.9], 620, (u, v) => run(...XZ(u, v), u, v) < 2.4 ? [.5, 1] : [.2, .5], [170, 190, 192], .9); yield;
    // 泡沫：一溜白点子，跟着水面高低各有一层
    for (const [y, a, b] of [[-.40, 0, .22], [-.12, .16, .42], [.12, .36, .62], [.42, .56, .80], [.72, .76, 0]]) { h.when(a, b); for (let i = 0; i < 520; i++) { const v = rr(cv - 5.5, cv + 1.5), u = cu + river(v) + 1.25 + rr(-.16, .16) + .2 * Math.sin(v * 2.4), [x, z] = XZ(u, v); if (height(x, z) > y) continue; const r = rr(.008, .024); h.push(x, y + .012, z, 0, 1, 0, 1, 0, 0, r, r * .8, 214, 214, 200, 0, K.BODY, 0); } } h.when(); yield;
    yield* leaves(h, [cu - 6.4, cu + 2, cv - 6.8, cv + 5.8], 9000, 640, (x, z, y, u, v) => y > .1 && rnd() < sm(cv + 5, cv - 5, v) + .8 * sm(1.4, .4, Math.hypot(u - cu + 4.3, v - cv - 3.2)));
    for (let i = 0; i < 260; i++) { const a = rr(0, 6.28), r = rr(0, .8) ** .8, [x, z] = XZ(cu - 4.3 + Math.cos(a) * r, cv + 3.2 + Math.sin(a) * r); leaf(h, x, z, rr(.05, .08), LEAVES[i % 5], .006 + (.8 - r) * rr(0, .07)); } yield;
    // 网：两根桩，中间一张细网
    { const P = [XZ(cu + .2, cv + 2.9), XZ(cu + .2, cv + 4.3)], wood = { c: [128, 98, 66], d: [92, 70, 50] }; for (const [x, z] of P) { h.in(x, height(x, z) - .05, z).cyl(.035, .03, 1.9, wood, .028).out(); SOLID.push({ x, z, r: .06 }); } for (let i = 0; i <= 26; i++) for (let j = 0; j <= 16; j++) { const s = i / 26, t = j / 16, b = Math.sin(s * 3.14) * .22 * (1 - t * .3), x = lerp(P[0][0], P[1][0], s) + b * .7, z = lerp(P[0][1], P[1][1], s) - b * .7, y = -.86 + t * 1.45; h.push(x, y, z, .6, .1, .6, .7, 0, -.7, .029, .0035, 196, 200, 186, 0, K.BODY, 0); h.push(x, y, z, .6, .1, .6, 0, 1, 0, .045, .0035, 196, 200, 186, 0, K.BODY, 0); } } yield;
    // 水尺：红白一格一格，写着数
    { at(h, cu - 3.4, cv + 1.2, 0, 0); const y0 = -height(...XZ(cu - 3.4, cv + 1.2)) - .75; for (let i = 0; i < 9; i++) { h.in(0, y0 + i * .22, .03).box(.13, .216, .02, i % 2 ? { c: [226, 220, 204] } : { c: [186, 52, 40] }, .020).out(); h.in(.012, y0 + i * .22 + .06, .046); digits(h, String(i), .09, i % 2 ? [40, 36, 34] : [240, 232, 214]); h.out(); } h.in(0, y0, 0).box(.16, 2.1, .03, { c: [90, 74, 58] }, .03).out(); h.out(); const [x, z] = XZ(cu - 3.4, cv + 1.2); SOLID.push({ x, z, r: .1 }); } yield;
    roof(g, h, cu - 5.4, cv - 2.6, 1.2, .8, 3.9, 7, .5); yield; yield* stones(h, [cu - 6.4, cu + 6.6, cv - 6.8, cv + 6.8], 9000, 1300, (x, z, y, u, v) => Z.keep(u, v, .45), { r1: .13, sp: .02 }); motes(w, { u0: cu - 6, v0: cv - 7, u1: cu + 5, v1: cv + 3 }, 420, .4, 2.4, [214, 226, 236]);
  }
});
