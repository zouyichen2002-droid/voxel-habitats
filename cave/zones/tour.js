// 灯下的绿斑：游览线。铁轨、栏杆、一节小火车，两盏固定的灯，灯照到哪儿哪儿长苔。
import { cave, base, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, roof, stones, motes, scatter, bumpAt, K, CU, CV, stal, column, curtain, SOLID, stick, spike } from '../base.js';
import { at, round } from '../../engine/props.js';
const cu = CU(0), cv = CV(3), L1 = [cu - 2.6, cv - 2.0], L2 = [cu - 2.9, cv + 3.6]; export const green = (x, z, u, v) => { const n = (noise(x * 1.8, 5, z * 1.8) - .5) * .5; return Math.max(sm(1.05, .55, Math.hypot(u - L1[0] - .5, v - L1[1]) / 1.5 + n), sm(1.05, .55, Math.hypot(u - L2[0] - .5, v - L2[1]) / 1.35 + n)); };
export const sw = { on: 1 };
const on = (n, t, E) => sw.on * (E.mood === 'off' ? 0 : E.mood === 'uv' ? .08 : E.mood === 'red' ? .05 : .42), lights = [{ p: [0, 0, 0], c: [11, 9.6, 6.6], r: 6.4, on }, { p: [0, 0, 0], c: [9, 7.9, 5.6], r: 5.4, on }], flat = (u, v) => sm(1.35, .95, Math.abs(u - cu - 3.1));
export default cave({
  id: 'tour', dry: 1, name: '灯下的绿斑', r: 0, k: 3, start: [1.2, .4], H: 2.8, lights, lift: .7,
  spots: [['lamp', '开关和灯', -1.0, -.4, { h: 1.7, el: .6, st: [1.2, .7], ru: .6, rv: .9 }], ['moss', '灯下的苔', -1.9, -2.6, { h: 1.15, el: .66, st: [1.3, -.3] }], ['plate', '栈道边的培养皿', .9, 2.9, { h: 1.1, st: [.4, -1.1] }], ['door', '通到隔壁洞的小门', -2.4, 5.6, { h: 2.1, el: .5, st: [1.6, -.7], ru: .6, rv: .7 }], ['rail', '石壁和铁轨', 1.2, -5.0, { h: 1.6, st: [.3, 1.1] }]],
  shape: (h, x, z, u, v) => h + (1.52 - h) * flat(u, v) * .9 * sm(6.9, 5.6, Math.abs(v - cv)) + .25 * sm(1, .2, bumpAt(u, v, cu - 2.9, cv - 2.2, 1.5, 2)) + .2 * sm(1, .2, bumpAt(u, v, cu - 3.2, cv + 3.8, 1.4, 1.6)),
  flow: (x, z, u, v) => sm(.34, .52, fbm(x * .5 + 33, 1, z * .5) + .2 * sm(cu - .8, cu - 3, u)) * sm(.9, .3, flat(u, v)), mud: (x, z, u, v) => .9 * flat(u, v) + .4 * sm(cu + 3, cu + 6, u),
  over: (c, x, y, z, ny, lv, u, v) => { const t = green(x, z, u, v) * sm(.30, .5, noise(x * 3.2, y * 2, z * 3.2)); return t > .02 ? mix(c, noise(x * 4, 1, z * 4) > .5 ? [104, 140, 54] : [70, 112, 50], t * .9) : c; },
  *build(g, h, w, Z) {
    const steel = { c: [128, 118, 108], d: [92, 82, 74], rust: .25, edge: .4 }, wood = { c: [112, 86, 60], d: [84, 64, 48], grain: .2 }, dark = { c: [62, 62, 64], d: [48, 48, 50] };
    // 铁轨和枕木
    for (let v = cv - 6.7; v < cv + 6.8; v += .52) { const [x, z] = XZ(cu + 3.2, v); h.in(x, height(x, z) - .005, z, Math.PI / 4).box(.15, .05, 1.0, wood, .034).out(); } yield;
    for (const s of [-.30, .30]) for (let v = cv - 6.9; v < cv + 6.7; v += .8) { const [x, z] = XZ(cu + 3.2 + s, v + .4); h.in(x, height(x, z) + .04, z, Math.PI / 4).box(.82, .055, .035, steel, .026).out(); } yield;
    // 一节敞篷小车厢
    { at(h, cu + 3.2, cv + 4.6, .10); const yel = { c: [206, 156, 60], d: [176, 124, 50], rust: .25, edge: .3 }, seat = { c: [104, 60, 48], d: [84, 50, 42] }; h.in(0, .14, 0).box(2.4, .09, .78, dark, .036).out(); for (const s of [-1, 1]) h.in(0, .2, s * .39).box(2.4, .22, .03, yel, .034).out(); for (const x of [-1.18, 1.18]) h.in(x, .2, 0).box(.03, .5, .78, yel, .034).out(); for (const x of [-.75, .05, .85]) { h.in(x, .2, 0).box(.36, .20, .68, seat, .036).in(-.16, .2, 0).box(.05, .3, .68, seat, .036).out().out(); } for (const x of [-.8, .8]) for (const s of [-1, 1]) h.in(x, .10, s * .30, 0, Math.PI / 2).cyl(.11, .11, .05, steel, .026).out(); h.out(); for (const q of [-1, -.4, .2, .8]) { const [x, z] = XZ(cu + 3.2, cv + 4.6 + q); SOLID.push({ x, z, r: .46 }); } } yield;
    // 栏杆
    { const y = 1.52, P = []; for (let v = cv - 6.6; v <= cv + 1.7; v += 1.2) { const [x, z] = XZ(cu + 1.95, v); if (Math.abs(v - cv - .4) < .9) continue; h.in(x, height(x, z), z).cyl(.02, .02, .92, steel, .026).in(0, .92, 0).ball(.032, .032, .032, steel, .018).out().out(); P.push([x, z]); } for (let i = 1; i < P.length; i++) if (Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) < 1.4) for (const y of [.46, .88]) h.seg([P[i - 1][0], height(...P[i - 1]) + y, P[i - 1][1]], [P[i][0], height(...P[i]) + y, P[i][1]], .014, .014, steel, .024, true); } yield;
    // 两盏灯
    [L1, L2].forEach(([u, v], i) => { const [x, z] = XZ(u, v), y = height(x, z); h.in(x, y, z).cyl(.022, .022, 1.15, dark, .024).out(); h.in(x, y + 1.15, z, Math.PI / 4, .7).cyl(.06, .16, .16, dark, .022, 1).in(0, .10, 0).ball(.10, .06, .10, { c: [255, 236, 190], k: K.GLOW, a: 2 }, .020).out().out(); const [a, b] = XZ(u + .55, v); lights[i].p = [a, y + 1.35, b]; SOLID.push({ x, z, r: .1 }); }); yield;
    // 电线、开关箱
    { const p = (u, v, d) => { const [x, z] = XZ(u, v); return [x, height(x, z) + d, z]; }; h.tube([p(...L1, .06), p(L1[0] + .6, cv - 1, .02), p(cu - 1.3, cv - .5, .02), p(cu - 1.4, cv + 1.6, .02), p(L2[0] + .3, cv + 2.8, .02), p(...L2, .06)], .014, dark, .024); }
    // 石笋、石柱、石幔
    for (const s of [[-4.4, -4.6, 1.5, .24], [-4.0, -5.6, .9, .17], [-4.6, .4, 1.9, .26], [-3.9, 1.0, .8, .15], [-4.6, 5.2, 1.2, .2], [-3.6, -.7, .55, .13], [5.2, -3.6, .5, .13], [5.8, -2.9, .8, .17], [5.4, .8, .4, .12], [5.6, 6.0, .7, .16], [-1.5, -5.9, .5, .13], [-1.2, 4.0, .35, .1]]) stal(h, cu + s[0], cv + s[1], s[2], s[3]); yield; column(h, cu - 5.0, cv - 2.2, 3.0, .26); column(h, cu - 5.2, cv + 2.6, 2.8, .22); yield;
    roof(g, h, cu - 5.7, cv - 4.6, 1.4, .8, 5.0, 14, 1.1, { straw: 40 }); yield; roof(g, h, cu - 5.8, cv + 1.0, 1.4, .8, 5.1, 14, 1.0, { straw: 40 }); yield; curtain(h, [cu - 5.4, cv + 3.6], [cu - 5.2, cv + 6.2], 4.6, 1.5); yield;
    // 苔：灯光圈里才有
    yield* scatter([cu - 5, cu + .2, cv - 4.4, cv + 6], 50000, 5200, (x, z, y, u, v) => { const t = green(x, z, u, v); if (rnd() > t || noise(x * 3.2, y * 2, z * 3.2) < .38) return 0; const q = rr(.75, 1.2), a = noise(x * 2, 9, z * 2) > .5; for (let i = 0; i < 8; i++) w.leaf(x + rr(-.04, .04), y + rr(.004, .035), z + rr(-.04, .04), rr(-.4, .4), .9, rr(-.4, .4), .0115, a ? [132 * q, 168 * q, 62 * q] : [74 * q, 128 * q, 52 * q], .02); return 1; });
    yield* stones(h, [cu - 5, cu + 6.6, cv - 6.8, cv + 6.8], 4000, 420, (x, z, y, u, v) => noise(x * .8 + 9, 3, z * .8) > .50 && Z.keep(u, v, .55) && Math.abs(u - cu - 3.2) > .7, { r1: .08, sp: .02 }); yield* stones(h, [cu + 2.1, cu + 4.3, cv - 6.8, cv + 6.8], 9000, 1500, () => true, { r0: .018, r1: .04 }); motes(w, { u0: cu - 5, v0: cv - 5, u1: cu + 4, v1: cv + 6 }, 380);
  }
});
