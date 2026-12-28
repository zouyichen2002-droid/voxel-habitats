// 滴水坑：顶上的水滴进一个个小坑。左半边是白方解石，右半边是黄泥。
import { cave, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, roof, stones, motes, scatter, bumpAt, K, CU, CV, stal, column, curtain, SOLID, ON, lamp, straws, mudC, pool } from '../base.js';
const cu = CU(0), cv = CV(5), lights = [{ p: [0, 0, 0], c: [7, 5.4, 3.4], r: 5.8, on: ON(1) }];
// 坑：[往外, 往右, 半长, 半宽, 深]
export const PITS = [[-.2, -3.2, .52, .66, .17], [.9, 2.7, .55, .70, .16], [-2.4, .4, .42, .52, .14], [3.0, -1.2, .40, .50, .13], [-2.6, -5.0, .44, .5, .14], [2.9, 5.2, .5, .6, .13], [-1.9, 4.9, .4, .46, .13], [2.6, -5.0, .38, .5, .12], [-.9, -.9, .22, .28, .09], [1.2, .5, .22, .26, .09]];
const pit = (x, z, u, v) => { let d = 9, k = 0; PITS.forEach((p, i) => { const q = bumpAt(u, v, cu + p[0], cv + p[1], p[2], p[3]) + (noise(x * 2.4, 5, z * 2.4) - .5) * .25; if (q < d) { d = q; k = i; } }); return [d, k]; }, side = (x, z, v) => sm(-.7, .7, v - cv - .4 + (noise(x * .7, 6, z * .7) - .5) * 2.6);
export default cave({
  id: 'drip', dry: (u, v) => pit(...XZ(u, v), u, v)[0] > 1.15, name: '滴水坑', r: 0, k: 5, start: [4.6, 1.6], H: 2.7, lights, lift: .7, wade: .02, fine: .033,
  spots: [['funnel', '接滴水的漏斗', -2.4, .4, { dep: .14, h: 1.45, el: .62, ru: .42, rv: .52, st: [1.0, .8] }], ['calcite', '白坑', -.2, -3.2, { dep: .17, h: 1.15, el: .86, ru: .52, rv: .66, st: [1.1, .8] }], ['clay', '泥坑', .9, 2.7, { dep: .16, h: 1.2, el: .84, ru: .55, rv: .70, st: [1.1, -.8] }], ['twin', '隔壁那一滴', -1.9, 4.9, { dep: .13, h: 1.3, el: .66, ru: .4, rv: .46, st: [1.1, -.8] }], ['film', '一动不动的水面', 3.0, -1.2, { dep: .13, h: 1.0, el: .8, ru: .40, rv: .50, st: [.9, .9] }]],
  shape(h, x, z, u, v) { const [d, k] = pit(x, z, u, v), p = PITS[k]; return h + (1.66 - .05 * (u - cu) / 5 - h) * .75 * sm(6.6, 5, Math.abs(v - cv)) * sm(6.4, 5, Math.abs(u - cu)) + .035 * sm(1.7, 1.1, d) - (p[4] + .03) * sm(1.06, .45, d); },
  flow: (x, z, u, v) => 1 - side(x, z, v), mud: (x, z, u, v) => side(x, z, v),
  over(c, x, y, z, ny, lv, u, v) { const s = side(x, z, v); if (s > .6) { const n = Math.abs(noise(x * 2.6, 2, z * 2.6) - .5) + Math.abs(noise(x * 5.2, 4, z * 5.2) - .5) * .4; c = mix(c, [58, 44, 34], sm(.045, .01, n) * .75 * (lv > -8 ? 0 : 1)); } if (lv > -8 && y < lv) c = mix(c, s > .5 ? [110, 86, 58] : [232, 216, 176], .5); return c; },
  dye: (u, v) => v > cv + .5 ? [150, 120, 80, 50] : [130, 190, 190, 22],
  *build(g, h, w, Z) {
    roof(g, h, cu - 5.4, cv - 3.6, 1.9, .9, 5.0, 18, .9, { straw: 90 }); yield; roof(g, h, cu - 5.6, cv + 1.0, 1.6, .9, 5.1, 14, 1, { straw: 60 }); yield; roof(g, h, cu - 5.5, cv + 5.0, 1.5, .9, 4.9, 12, .9, { straw: 60 }); yield;
    // 坑正上方垂下来的几根鹅管，水从那里滴
    for (const i of [0, 1, 2, 3, 6]) { const [x, z] = XZ(cu + PITS[i][0], cv + PITS[i][1]); straws(h, x, height(x, z) + 2.3, z, 5, .09, .12, .34); }
    for (const s of [[-4.6, -5.8, 1.5, .22], [-4.4, -1.6, 1.8, .24], [-3.7, -1.0, .6, .13], [-4.8, 2.6, 1.2, .19], [-3.9, 3.2, .5, .12], [1.0, -5.6, .55, .13], [1.6, -6.1, .8, .16], [4.9, -3.6, .6, .14], [5.6, -4.4, .35, .1], [-.6, -5.2, .3, .09], [4.6, 3.6, .4, .11], [-1.0, -2.0, .22, .07], [.6, -1.9, .26, .07], [-.4, .9, .24, .07]]) stal(h, cu + s[0], cv + s[1], s[2], s[3]); yield; column(h, cu - 4.8, cv + 6.0, 2.8, .24); yield;
    for (const a of [[4.6, 5.8, .5, .36, .46, .05, 61], [-.6, 6.2, .42, .32, .4, .05, 62], [5.6, -1.6, .4, .28, .36, .04, 63]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    // 裂开的泥皮，边上翘起来一点
    yield* scatter([cu - 4, cu + 6.4, cv + .4, cv + 6.8], 9000, 620, (x, z, y, u, v) => { if (side(x, z, v) < .8 || pit(x, z, u, v)[0] < 1.25) return 0; const a = rr(0, 6.28), r = rr(.04, .09), C = mudC(x, y, z); for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { const b = a + i / 7 * 2.4, q = r * (1 - j * .25); h.push(x + Math.cos(b) * q, y + .012 + .010 * (1 - j), z + Math.sin(b) * q, -Math.cos(b) * .5, .9, -Math.sin(b) * .5, -Math.sin(b), 0, Math.cos(b), r * .24, .014, C[0] * 1.14, C[1] * 1.14, C[2] * 1.12, 0, K.HARD, 0); } return 1; });
    yield* scatter([cu - 4, cu + 5, cv - 6, cv + .4], 14000, 1700, (x, z, y, u, v) => { const d = pit(x, z, u, v)[0]; if (d < .85 || d > 1.35 || side(x, z, v) > .4) return 0; const r = rr(.008, .016); h.in(x, y + r * .4, z).ball(r, r * .8, r, { c: [242, 232, 208], d: [214, 184, 134], f: 8, a: 12 }, .011).out(); return 1; });
    yield* stones(h, [cu - 5, cu + 6.6, cv - 6.8, cv + 6.8], 4000, 300, (x, z, y, u, v) => noise(x * .8 + 9, 3, z * .8) > .50 && Z.keep(u, v, .75) && pit(x, z, u, v)[0] > 1.3, { r1: .06, sp: .018 }); lights[0].p = lamp(h, cu + 1.9, cv + .9, 1.2); motes(w, { u0: cu - 5, v0: cv - 5, u1: cu + 5, v1: cv + 5 }, 260);
  }
});
