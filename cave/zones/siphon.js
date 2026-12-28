// 虹吸管：一条往下斜的淹水通道，两边石壁夹着，底上极细的黄泥。
import { cave, sm, noise, fbm, mix, XZ, height, normal, rr, rnd, rockAt, stones, scatter, bumpAt, K, CU, CV, SOLID, ON, lamp, lerp, mudC, smooth , snow } from '../base.js';

const cu = CU(2), cv = CV(4), lights = [{ p: [0, 0, 0], c: [7, 6.2, 4.4], r: 6, on: ON(1) }], mid = v => cu - .8 + 1.1 * Math.sin((v - cv) * .38), off = (x, z, u, v) => Math.abs(u - mid(v)) + (noise(x * .8, 5, z * .8) - .5) * .5;
export const line = v => mid(v) + .55;
export default cave({
  id: 'siphon', name: '虹吸管', r: 2, k: 4, start: [.3, -4.4], lift: .5, lights, soft: [148, 122, 84],
  spots: [['line', '导向绳的头', .1, 4.8, { h: 1.35, st: [-.3, -1.4], el: .7 }], ['squeeze', '右手边的窄口', -1.9, 3.2, { h: 1.3, el: .6, st: [1.2, -.7] }], ['midwater', '水中间', -.6, -.8, { h: 1.2, rim: -1.35, el: .6, st: [.6, 1.5], free: 1 }], ['rest', '石台', .4, 1.6, { h: 1.3, st: [-.3, -1.3] }], ['bend', '弯道口', -1.6, -3.0, { h: 1.3, st: [.8, 1.1] }]],
  shape(h, x, z, u, v) { const d = off(x, z, u, v), deep = lerp(-1.75, -2.18, sm(cv - 5, cv + 5, v)), k = sm(6.8, 5.4, Math.abs(v - cv + .2)), rib = .05 * Math.sin(v * 7 + noise(x, 2, z) * 4) * sm(1.0, 1.5, d) * sm(2.4, 2, d); const back = u < mid(v), top = back ? -.42 : -1.02; const y = lerp(deep, top + .12 * noise(x, 4, z), sm(1.25, 2.15, d)) + rib; return lerp(h, y, k * sm(4.2, 3.2, d)); },
  mud: (x, z, u, v) => sm(1.55, 1.15, off(x, z, u, v)), C: { mud: (x, y, z) => mix([176, 144, 98], [146, 116, 78], sm(.36, .64, fbm(x * .8, 2, z * .8))) },
  over(c, x, y, z, ny, lv, u, v) { const d = off(x, z, u, v); if (d > 1.2 && d < 2.6) { const s = Math.abs(noise(v * 2.6, y * 4.6, u * 1.2) - .5) + .5 * Math.abs(noise(v * 5.6 + 9, y * 9, u * 2) - .5); c = mix(mix(c, [150, 142, 128], .5), [84, 80, 78], sm(.12, .03, s) * .7); } return c; },
  *build(g, h, w, Z) {
    for (const a of [[-4.8, -4.4, .7, .5, .6, .04, 241], [-5.0, 2.0, .8, .5, .7, .04, 242], [3.6, -3.4, .7, .5, .6, .04, 243], [4.4, 2.2, .6, .46, .6, .04, 244], [.2, 6.1, .7, .8, .55, .1, 245], [-1.4, 6.0, .6, .9, .5, .12, 246], [1.6, 5.6, .5, .55, .5, .06, 247], [3.0, 5.4, .6, .4, .5, .04, 248]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    // 导向绳：从左边一路牵进来，隔一段打个结
    { const P = []; for (let v = cv - 6.8; v <= cv + 4.9; v += .8) { const [x, z] = XZ(line(v), v); P.push([x, height(x, z) + .16 + .10 * Math.sin(v * 2), z]); } h.tube(P, .008, { c: [236, 220, 120], d: [206, 180, 90], k: K.BODY }, .017); for (let i = 1; i < P.length; i += 2) { const [x, y, z] = P[i]; h.seg([x, y - .22, z], [x, y + .02, z], .008, .008, { c: [120, 118, 112], k: K.BODY }, .016, true); h.in(x, y + .02, z).ball(.018, .018, .018, { c: [226, 90, 50], k: K.BODY }, .011).out(); } }
    { const [x, z] = XZ(cu + .9, cv + 4.1), y = height(x, z); h.in(x, y + .02, z, .6, .2).cyl(.10, .10, .05, { c: [66, 70, 76], k: K.BODY }, .016).in(0, .05, 0).cyl(.05, .05, .05, { c: [236, 220, 120], d: [190, 168, 80], k: K.BODY }, .014).in(0, .05, 0).cyl(.10, .10, .012, { c: [66, 70, 76], k: K.BODY }, .016).out().out().out(); } yield; // 线轴
    yield* scatter([cu - 4, cu + 3, cv - 6, cv + 6], 40000, 4200, (x, z, y, u, v) => { const d = off(x, z, u, v); if (d < 1.3 || d > 2.2) return 0; const n = normal(x, z, .03), q = rr(.7, 1.1); h.push(x + n.x * .006, y + n.y * .006, z + n.z * .006, n.x + rr(-.3, .3), n.y, n.z + rr(-.3, .3), 1, 0, 0, .030, .022, 140 * q, 132 * q, 120 * q, 0, K.HARD, 0); return 1; });
    yield* stones(h, [cu - 6.4, cu + 6.4, cv - 6.8, cv + 6.8], 12000, 1100, (x, z, y, u, v) => Z.keep(u, v, .5) && off(x, z, u, v) > 2.4 && noise(x * 1.1, 6, z * 1.1) > .4, { r0: .014, r1: .13, sp: .021 }); lights[0].p = lamp(h, cu + 1.6, cv - .4, .9); snow(w, { u0: cu - 4, u1: cu + 4, v0: cv - 7, v1: cv + 7 }, 420);
  }
});
