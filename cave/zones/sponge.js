// 海绵和水螅的墙：青灰的石壁，一道道横槽，贴着白海绵和一丛丛细枝。
import { cave, sm, noise, fbm, mix, XZ, height, normal, rr, rnd, rockAt, stones, scatter, bumpAt, K, CU, CV, SOLID, ON, lamp, lerp, stick , snow } from '../base.js';
import { cliff, edge } from './wallkit.js';
const cu = CU(2), cv = CV(2), lights = [{ p: [0, 0, 0], c: [7.4, 6.8, 5.2], r: 6, on: ON(1) }], EDGE = (x, z, v) => edge(x, z, v, cu, cv, -3.4);
const patch = (x, y, z, u, v) => { const t = u - EDGE(x, z, v); return t > -.2 && t < 1.5 ? sm(.62, .70, fbm(x * 2.0 + 5, y * 2, z * 2.0) + .06) : 0; };
export default cave({
  id: 'sponge', name: '海绵和水螅的墙', r: 2, k: 2, start: [2.2, -.6], lift: .5, lights, fine: .034,
  spots: [['patch', '白海绵', -2.6, -2.6, { h: 1.05, el: .5, dy: .1, st: [1.6, .8] }], ['colony', '水螅丛', -2.7, 1.6, { h: .95, el: .5, dy: .1, st: [1.6, .8], id2: 1 }], ['groove', '石棱左边右边', -2.4, 3.9, { h: 1.3, el: .54, dy: .1, st: [1.5, -.6] }], ['card', '带来的照片', .4, -3.6, { h: 1.05, el: .8, st: [1.0, .8] }], ['count', '一面墙从上到下', -2.5, -.5, { h: 1.6, el: .46, dy: .15, st: [1.9, .4], rv: 1 }]].map(s => (s[0] === 'colony' ? ['hydra', ...s.slice(1)] : s)),
  shape: (h, x, z, u, v) => cliff(h, x, z, u, v, cu, cv, { a: -3.4 }) + .16 * sm(.14, .05, Math.abs(v - cv - 3.7)) * sm(1.5, .8, Math.abs(u - cu + 2.6)),
  mud: (x, z, u, v) => .8 * sm(cu - 1.6, cu - .8, u) * sm(.44, .58, fbm(x * .6 + 55, 1, z * .6)),
  over(c, x, y, z, ny, lv, u, v) { if (ny < .9) c = mix(c, [104, 112, 118], .5); c = mix(c, [150, 160, 162], .3 * sm(.55, .7, noise(x * 1.8, y * 5, z * 1.8))); return mix(c, [226, 218, 196], patch(x, y, z, u, v) * .7); },
  *build(g, h, w, Z) {
    // 海绵：一片片厚皮，表面有小孔
    yield* scatter([cu - 5, cu - 1, cv - 6, cv + 6], 160000, 24000, (x, z, y, u, v) => { const t = patch(x, y, z, u, v); if (rnd() > t) return 0; const n = normal(x, z, .03), b = fbm(x * 4 + 3, y * 4, z * 4), hole = noise(x * 22, y * 22, z * 22) < .24, q = rr(.98, 1.02) * (hole ? .70 : .72 + .42 * b), d = .010 + .026 * t * b, a = noise(x * 5, y * 5, z * 5) * 6.28, e = Math.sin(a) * .8, l = Math.hypot(n.x, n.z) || 1; h.push(x + n.x * d, y + n.y * d, z + n.z * d, n.x + (fbm(x * 6, y * 6, z * 6) - .5) * .8, n.y + (fbm(x * 6 + 9, y * 6, z * 6) - .5) * .8, n.z, -n.z / l, e, n.x / l, hole ? .020 : .042, hole ? .013 : .022, 196 * q, 186 * q, 160 * q, 0, K.HARD, 0); return 1; });
    // 石壁上别的水螅丛：石棱右边（拉克水那一侧）才有
    for (let i = 0; i < 46; i++) { const v = i < 30 ? rr(cv + 4.05, cv + 5.6) : rr(cv + .9, cv + 2.6), u = EDGE(...XZ(cu - 3, v), v) + rr(.2, 1.0), [x, z] = XZ(u, v), y = height(x, z), n = normal(x, z, .03); for (let b = 0; b < 7; b++) { const L = rr(.03, .075), a = rr(-.6, .6), c = rr(-.4, .6); for (let j = 0; j < 7; j++) { const f = (j + .5) / 7 * L; w.push(x + (n.x + a * n.z) * f, y + (n.y * .6 + c * .5) * f + .1 * f, z + (n.z - a * n.x) * f, n.x, n.y, n.z, n.x + a * n.z, .5 + c, n.z - a * n.x, L / 9, .0036, 226, 206, 186, 1, K.LEAF, .1 * j / 7); } w.push(x + (n.x + a * n.z) * L, y + (n.y * .6 + c * .5 + .1) * L, z + (n.z - a * n.x) * L, 0, 0, 1, 1, 0, 0, .0085, .0085, 246, 214, 196, 1, K.LEAF, .1); } if (i % 8 === 0) yield; }
    for (const a of [[2.6, 3.8, .7, .5, .6, .04, 221], [3.6, -3.0, .8, .5, .7, .04, 222], [-.4, 5.6, .5, .38, .46, .04, 223], [4.8, 1.0, .5, .36, .5, .03, 224], [.8, .6, .34, .24, .3, .02, 225], [-.6, -5.8, .5, .4, .5, .04, 226]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    yield* stones(h, [cu - 2, cu + 6.4, cv - 6.8, cv + 6.8], 14000, 1500, (x, z, y, u, v) => Z.keep(u, v, .45) && noise(x * 1.1, 6, z * 1.1) > .40, { r0: .014, r1: .12, sp: .021 });
    { const [x, z] = XZ(cu - 1.35, cv - .6), y = height(x, z); for (let i = 0; i < 8; i++) h.in(x, y + i * .16, z, Math.PI / 4).box(.035, .156, .02, i % 2 ? { c: [226, 220, 204] } : { c: [44, 46, 50] }, .016).out(); } // 量高低的杆子
    lights[0].p = lamp(h, cu - .5, cv + 1.0, .9); snow(w, { u0: cu - 6, u1: cu + 6, v0: cv - 7, v1: cv + 7 }, 360);
  }
});
