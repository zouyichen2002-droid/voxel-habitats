// 边石坝：一级一级的白石坎，兜着浅浅的清水。
import { cave, base, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, roof, stones, motes, scatter, bumpAt, K, CU, CV, stal, column, curtain, SOLID, ON, lamp, spike, flow, straws, smooth, clamp, faces } from '../base.js';
const cu = CU(0), cv = CV(4), N = 5, U0 = cu - 3.9, ST = 1.62, TOP = 2.62, DR = .235; // 五级，每级宽 ST，落差 DR
const pos = (u, v) => { const x = (u + v) * .70711, z = (u - v) * .70711; const q = (u - U0) / ST, i = Math.floor(q); let s = 0; for (const [f, a, p] of [[1.05, .34, 1], [2.3, .22, 4]]) s += a * Math.abs(Math.sin(v * f * .5 + p + q * .9)) * (.6 + .8 * noise(q * .8, p, 3)); return (u - U0 + s * 1.5 - .5 + (noise(x * .8, 3, z * .8) - .5) * 1.5) / ST; }, wide = (v, u = 0) => sm(4.7, 4.1, Math.abs(v - cv + .3) + (noise(u * .9, 7, v * .5) - .5) * 1.6);
export const step = (u, v) => { const t = pos(u, v), i = Math.floor(t); return { i, s: t - i, on: t >= 0 && t < N ? wide(v, u) : 0 }; };
export const level = i => TOP - DR * i;
const lights = [{ p: [0, 0, 0], c: [7.6, 5.9, 3.7], r: 6, on: ON(1) }];
export default cave({
  id: 'gours', dry: (u, v) => step(u, v).on < .5, name: '边石坝', r: 0, k: 4, start: [4.9, 4.9], H: 2.7, lights, lift: .8, wade: .2, fine: .032,
  spots: [['dam', '石坝', .55, -.2, { h: 1.3, st: [1.4, 1.4] }], ['moonmilk', '月奶石', -4.1, -2.4, { h: 1.1, el: .5, st: [1.3, -.3] }], ['straws', '鹅管底下', -2.2, 3.6, { h: 1.5, el: .5, st: [1.1, 1.1] }], ['tower', '高石笋的脚下', 2.9, -5.6, { h: 2.4, el: .46, st: [1.3, .9], ru: .6, rv: .7 }], ['snailwall', '蜗牛待的石头', 4.6, 1.7, { h: 1.05, st: [.9, 1] }]],
  shape(h, x, z, u, v) { const q = step(u, v); const t = pos(u, v), top = t < 0 ? TOP + .05 + .5 * sm(0, -1.2, t) : 0; let H = h; if (q.on > 0 && t >= 0) { const b = sm(.02, .16, q.s) * sm(.97, .80, q.s), Y = level(q.i) - .115 * b + .012 * sm(.8, .95, q.s); H = h + (Y - h) * q.on; } else if (t < 0) H = h + (Math.max(h, top) - h) * wide(v, u); return H + .55 * sm(1, .2, bumpAt(u, v, cu + 1.7, cv - 6.0, 1.1, .9)) * 0; },
  fill: (u, v) => { const q = step(u, v); return q.on > .999 && q.s > .02 && q.s < .97 ? level(q.i) - .012 : -9; }, dye: () => [120, 190, 190, 26],
  flow: (x, z, u, v) => Math.max(wide(v, u) * sm(-1.6, -.6, pos(u, v)) * sm(N + .9, N + .1, pos(u, v)), sm(.42, .56, fbm(x * .5 + 13, 1, z * .5))), mud: (x, z, u, v) => .8 * sm(cu + 4.4, cu + 6.2, u),
  over(c, x, y, z, ny, lv, u, v) { const m = sm(1, .45, bumpAt(u, v, cu - 4.5, cv - 2.4, 1.0, 1.5) + (noise(x * 2, 3, z * 2) - .5) * .5); c = mix(c, [196, 194, 186], m); if (lv > -8 && y < lv) c = mix(c, noise(x * 4, 1, z * 4) > .5 ? [226, 206, 158] : [204, 178, 128], .7); return c; },
  grain(q, x, z, u, v) { const s = step(u, v); if (s.on < .5) return 0; q.bx = (noise(x * 16, 3, z * 16) - .5) * .4; q.bz = (noise(x * 16 + 40, 3, z * 16) - .5) * .4; q.su = q.sv = 1.05; return 1; },
  *build(g, h, w, Z) {
    yield* faces(g, [cu - 5.4, cu + 5.6, cv - 5.4, cv + 5], (x, y, z, ny, u, v) => mix(flow(x, y, z, ny), [186, 182, 170], sm(1.25, .5, bumpAt(u, v, cu - 4.5, cv - 2.4, 1.3, 1.6))), { a: 12 });
    // 坝沿上的一圈小结晶
    yield* scatter([cu - 4.6, cu + 5, cv - 5.2, cv + 4.6], 60000, 7000, (x, z, y, u, v) => { const q = step(u, v); if (q.on < .8 || Math.abs(q.s - .92) > .07) return 0; const k = rr(.92, 1.06), r = rr(.010, .019); h.in(x, y + r * .4, z).ball(r, r * .8, r, { c: [240 * k, 230 * k, 206 * k], d: [214, 184, 134], f: 8, a: 12 }, .0125).out(); return 1; });
    // 水底的方解石小晶体
    yield* scatter([cu - 4, cu + 5, cv - 4.6, cv + 4], 30000, 3600, (x, z, y, u, v) => { const q = step(u, v); if (q.on < .97 || q.s < .15 || q.s > .8 || noise(x * 2, 3, z * 2) < .45) return 0; const a = rr(0, 6.28); h.push(x, y + .010, z, rr(-.5, .5), 1, rr(-.5, .5), Math.cos(a), .3, Math.sin(a), .012, .007, 236, 220, 176, 12, K.HARD, 0); return 1; });
    // 高石笋：按摩天楼缩小的，一层一层
    { const [x, z] = XZ(cu + 1.9, cv - 6.1), y = height(x, z); for (let i = 0; i < 9; i++) spike(h, x, y - .05 + i * .40, z, .55, .40 - i * .028, 1, { sp: .028, lean: 0 }); spike(h, x, y + 3.5, z, .7, .15, 1, { sp: .026 }); SOLID.push({ x, z, r: .42 }); } yield;
    for (const s of [[-5.0, 5.2, 1.6, .24], [-4.2, 5.9, .9, .17], [-3.4, 5.4, .5, .12], [5.6, -3.4, .5, .14], [5.0, -4.2, .8, .17], [5.9, 6.0, .4, .12], [.9, 5.9, .6, .14], [-5.2, .6, 1.2, .2], [-4.9, 1.5, .7, .14], [3.0, 5.6, .9, .18], [3.7, 6.2, .4, .11]]) stal(h, cu + s[0], cv + s[1], s[2], s[3]); yield; column(h, cu - 5.2, cv + 4.0, 2.5, .22); yield;
    for (const a of [[4.7, 3.2, .42, .30, .40, .04, 51], [-1.4, -6.1, .5, .4, .5, .05, 52], [5.9, .2, .34, .26, .3, .04, 53], [-3.32, 3.86, .24, .15, .24, .09, 54], [-3.08, 3.62, .26, .16, .22, .08, 55], [-2.52, 3.62, .20, .13, .20, .08, 56], [-2.30, 3.84, .15, .09, .13, .06, 57]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    curtain(h, [cu - 5.5, cv - 5.4], [cu - 5.2, cv - .6], 5.0, 1.7, .13); yield; curtain(h, [cu - 5.6, cv + 1.2], [cu - 5.4, cv + 3.4], 5.1, 1.3, .1); yield; roof(g, h, cu - 5.4, cv + 4.2, 1.6, .9, 5.2, 12, .9, { straw: 90 }); yield;
    { const [x, z] = XZ(cu - 2.8, cv + 4.0); straws(h, x, 4.35, z, 60, .7, .15, .55); } lights[0].p = lamp(h, cu + 4.2, cv - 2.3, 1.2);
    yield* stones(h, [cu + 3.6, cu + 6.8, cv - 6.8, cv + 6.8], 3000, 260, (x, z, y, u, v) => noise(x * .8 + 9, 3, z * .8) > .50 && Z.keep(u, v, .55), { r1: .07, sp: .018 }); motes(w, { u0: cu - 5, v0: cv - 5, u1: cu + 5, v1: cv + 5 }, 300);
  }
});
