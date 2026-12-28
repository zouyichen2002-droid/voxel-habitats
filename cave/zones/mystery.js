// 神秘湖：塌下来的石头堵着一个深湖，涨过石头水才往外流。
import { cave, sm, noise, fbm, mix, XZ, height, normal, rr, rnd, rockAt, stones, motes, scatter, bumpAt, K, CU, CV, SOLID, ripple, ON, lamp, lerp, roof, stal, spike, clamp, block } from '../base.js';
import { rill } from '../bits.js';
const cu = CU(1), cv = CV(6), lights = [{ p: [0, 0, 0], c: [7.4, 5.8, 3.7], r: 6, on: ON(1) }, { p: [0, 0, 0], c: [5, 4.4, 3.2], r: 5, on: ON(1) }];
export const LAKE = { u: cu - 2.6, v: cv + 1.2 }; const lake = (x, z, u, v) => bumpAt(u, v, LAKE.u, LAKE.v, 2.9, 3.8) + (noise(x * .8, 4, z * .8) - .5) * .35; export const damU = v => cu + .95 + .35 * Math.sin((v - cv) * .9);
const TRAY = (u, v) => Math.hypot(u - cu - 2.6, v - cv + 2.4) < .62 || Math.hypot(u - cu - 2.4, v - cv - 3.4) < .62; // 盘子边上不要压着水
export default cave({
  id: 'mystery', dry: 1, flat: [[2.6, -2.4, .5, .02]], name: '神秘湖', r: 1, k: 6, start: [2.9, -4.3], lift: .6, lights, bake: [-2.2, 4.4],
  spots: [['rubble', '塌石坝', 1.0, 1.4, { h: 1.7, st: [1.25, -1.0], ru: .7, rv: 1 }], ['pan', '三只钩虾的盘子', 2.6, -2.4, { h: 1.05, el: .82, st: [.9, .9] }], ['shore', '湖边', -2.2, -3.4, { h: 1.35, st: [.4, -1.3], ru: .6, rv: .8 }], ['deep', '深水', -1.7, .2, { h: 1.5, st: [-.9, -3.9], el: .8, ru: .8, rv: 1.1, free: 1 }], ['leak', '漏水的石缝', 2.4, 3.6, { h: 1.3, st: [1.0, -1.0] }]],
  shape(h, x, z, u, v) { const d = lake(x, z, u, v), dam = sm(.95, .25, Math.abs(u - damU(v) + (noise(x * 1.4, 2, z * 1.4) - .5) * .5)) * sm(5.6, 4.4, Math.abs(v - cv - 1)); let y = lerp(h, -1.75 - .1 * noise(x, 2, z), sm(1.06, .55, d)); y = Math.max(y, lerp(-1.9, -.98 + .06 * noise(x * 2, 3, z * 2), sm(1.5, .8, Math.hypot(u - cu + 1.7, v - cv - .2) + (noise(x * 1.7, 6, z * 1.7) - .5) * .5))); y = lerp(y, .30 + .28 * noise(x * 1.3, 5, z * 1.3), dam * .9); return u > cu + 1.6 ? Math.min(y, lerp(y, -.12, sm(cu + 1.6, cu + 2.8, u) * sm(cu + 6.4, cu + 4.6, u) * .85)) : y; },
  mud: (x, z, u, v) => .9 * sm(.42, .58, fbm(x * .5 + 36, 1, z * .5)), sand: (x, z, u, v) => .9 * sm(cu + 1.8, cu + 3.4, u) * sm(.4, .56, fbm(x * .6 + 60, 1, z * .6)),
  over: (c, x, y, z, ny, lv, u, v) => { c = mix(c, [128, 84, 56], .5 * sm(.56, .7, fbm(x * .9 + 4, y, z * .9))); return u < cu + 1 ? mix(c, [52, 66, 74], .55 * sm(-.5, -1.4, y)) : c; },
  *build(g, h, w, Z) {
    // 塌下来的石头：底下一排大的，上头压着小一号的，棱对着棱，中间留缝
    const near = (u, v) => Math.hypot(u - cu - 1.0, v - cv - 1.4) < .62; for (let i = 0; i < 13; i++) { const v = cv - 3.9 + i * .78, u = damU(v) + rr(-.12, .12); if (near(u, v)) continue; block(g, u, v, .10, rr(.44, .56), rr(.30, .40), rr(.36, .46), { yaw: Math.PI * .75 + rr(-.5, .5), tilt: rr(-.22, .22), roll: rr(-.22, .22) }); yield; }
    for (let i = 0; i < 12; i++) { const v = cv - 3.5 + i * .78, u = damU(v) + rr(-.3, .3); if (near(u, v)) continue; block(g, u, v, rr(.30, .38), rr(.24, .36), rr(.16, .26), rr(.20, .30), { tilt: rr(-.5, .5), roll: rr(-.5, .5), solid: 0, sp: .026 }); yield; }
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, v = cv + rr(-4, 5), u = damU(v) + (s > 0 ? rr(.55, 1.15) : rr(-.75, -.5)), r = rr(.07, .19); if (near(u, v) || TRAY(u, v)) continue; block(h, u, v, r * .25, r * rr(1, 1.4), r * rr(.5, .8), r, { solid: r > .15 ? 1 : 0, sp: .02 }); } yield;
    for (const a of [[-4.9, -3.6, .7, .5, .6, .08, 181], [4.7, .6, .5, .34, .46, .02, 182], [4.4, -5.2, .5, .36, .46, .03, 183], [4.6, 4.8, .6, .4, .5, .03, 184], [-.4, -5.4, .6, .46, .5, .05, 185]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    // 漫过石坝的水：涨过一半才有，从石头缝里一股一股地挤出来，散成细水丝
    h.when(.50, 0); for (let i = 0; i < 11; i++) { const v = cv - 3.5 + i * .78 + rr(-.1, .1); rill(h, damU(v) + .22, v, 1, rr(-.3, .3), rr(1.0, 1.7), rr(.07, .15), 26 + rnd() * 26 | 0, { no: TRAY, foam: 90 }); yield; } h.when(); yield;
    ripple(h, [cu + 1.8, cu + 6.8, cv - 6.5, cv + 4.6], 260, () => [1, -.4], [160, 172, 166], .7); { const [x, z] = XZ(cu + 2.6, cv - 2.4); SOLID.push({ x, z, r: .4 }); } yield;
    for (const s of [[-5.8, -5.0, 1.1, .2], [-5.6, 5.0, 1.3, .22], [-1.2, 5.3, .5, .13], [-5.9, -1.4, .6, .14]]) stal(h, cu + s[0], cv + s[1], s[2], s[3]); roof(g, h, cu - 5.7, cv + 2.0, 2.0, .8, 3.8, 16, .7, { straw: 40 }); yield; roof(g, h, cu - 5.8, cv - 3.4, 1.4, .7, 3.7, 10, .6); yield;
    yield* stones(h, [cu + 1.6, cu + 6.8, cv - 6.8, cv + 5], 14000, 1100, (x, z, y, u, v) => Z.keep(u, v, .72), { r1: .13, sp: .02, cols: [[150, 134, 114], [116, 100, 90], [170, 140, 104], [92, 86, 84]] }); lights[0].p = lamp(h, cu + 3.2, cv - .7, 1.2); lights[1].p = lamp(h, cu - 4.0, cv - 4.6, 1.1); motes(w, { u0: cu - 5, v0: cv - 6, u1: cu + 5, v1: cv + 4 }, 260);
  }
});
