// 漂木滩：上次洪水搁下的树干，横七竖八，树皮剥落。
import { cave, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, stones, leaves, leaf, LEAVES, motes, scatter, bumpAt, K, CU, CV, SOLID, ripple, ON, lamp, lerp, roof } from '../base.js';
import { limb } from '../../engine/land.js';
import { mycel } from '../close.js';
import { trail } from '../bits.js';
const cu = CU(1), cv = CV(1), lights = [{ p: [0, 0, 0], c: [7, 5.2, 3.2], r: 5.6, on: ON(1) }];
const BARK = { c: [104, 80, 60], d: [66, 52, 42], f: 3, grain: .24 }, ROT = { c: [138, 104, 70], d: [92, 66, 46], f: 2.4, grain: .2 }, CUT = { c: [178, 142, 96], d: [140, 104, 68], f: 9 };
export default cave({
  id: 'logjam', dry: 1, name: '漂木滩', r: 1, k: 1, start: [2.6, -4.6], lift: .6, lights, soft: [104, 84, 62],
  spots: [['log', '烂木头', -.6, -2.6, { h: 1.25, st: [1.2, -.6] }], ['peel', '树皮底下', -3.5, 2.7, { h: 1.1, st: [1.0, .9] }], ['mat', '一层叶泥', 1.3, .6, { h: 1.2, st: [.9, 1.0] }], ['mould', '新搁浅的那根', 2.2, 4.2, { h: 1.3, st: [1.1, -.7] }], ['shed', '半个空壳', -4.2, -3.4, { h: .95, st: [1.0, .8] }]],
  shape: (h, x, z, u, v) => h - .10 * sm(1, .3, bumpAt(u, v, cu + 1.4, cv + .6, 2, 2.6)) + .08 * noise(x * 1.2, 3, z * 1.2), mud: (x, z, u, v) => sm(.32, .5, fbm(x * .5 + 14, 1, z * .5)), sand: (x, z, u, v) => .8 * sm(cu + 2, cu + 5, u),
  over: (c, x, y, z, ny, lv, u, v) => mix(c, [66, 48, 36], .75 * sm(1.05, .5, bumpAt(u, v, cu + 1.2, cv + .5, 1.8, 2.4) + (noise(x * 2, 3, z * 2) - .5) * .6)),
  *build(g, h, w, Z) {
    const p = (u, v, d) => { const [x, z] = XZ(cu + u, cv + v); return [x, height(x, z) + d, z]; }, block = (a, b, n = 6, r = .2) => { for (let i = 0; i <= n; i++) { const [x, z] = XZ(cu + lerp(a[0], b[0], i / n), cv + lerp(a[1], b[1], i / n)); SOLID.push({ x, z, r }); } };
    limb(h, [p(-1.7, -5.8, .30), p(-1.9, -3.4, .26), p(-2.1, -.8, .28), p(-2.0, 1.6, .24)], .30, .22, BARK, .028); block([-1.7, -5.8], [-2, 1.6], 9, .26); yield;
    limb(h, [p(-.2, 1.4, .24), p(-.9, 3.2, .34), p(-1.7, 5.0, .52), p(-2.4, 6.4, .72)], .24, .17, ROT, .026); block([-.2, 1.4], [-2.4, 6.4], 8, .2); yield;
    limb(h, [p(3.0, -2.2, .16), p(3.3, -.4, .15), p(3.2, 1.6, .13)], .17, .12, BARK, .026); block([3, -2.2], [3.2, 1.6], 5, .13); yield;
    limb(h, [p(-4.8, -6, .18), p(-4.2, -4.9, .22), p(-4.9, -4.2, .30)], .14, .08, ROT, .024); yield;
    for (const [a, b, r] of [[[-2.0, -1.6, .5], [-1.0, -.7, 1.15], .055], [[-1.9, -4.0, .5], [-3.1, -4.6, .95], .05], [[-1.2, 3.8, .6], [-.1, 4.6, 1.0], .045], [[-1.9, .4, .5], [-3.0, .9, .9], .04]]) { const A = p(...a), B = p(...b); limb(h, [A, [(A[0] + B[0]) / 2 + .06, (A[1] + B[1]) / 2 + .1, (A[2] + B[2]) / 2], B], r, r * .4, BARK, .022); } yield;
    for (const [u, v, d, r, a] of [[-1.68, -5.95, .30, .29, 0], [-.10, 1.28, .24, .23, .35]]) { const [x, y, z] = p(u, v, d); h.in(x, y, z, Math.PI * .75 + a, Math.PI / 2).cyl(r, r, .02, CUT, .024).out(); }
    // 洪水的时候漂来、退了又走的两根
    h.when(.62, 0); { const q = (u, v) => { const [x, z] = XZ(cu + u, cv + v); return [x, .52, z]; }; limb(h, [q(4.9, -4.6), q(5.2, -2.8), q(4.9, -1.2)], .16, .11, BARK, .026); } h.when(); yield;
    yield* leaves(h, [cu - 6, cu + 5, cv - 6.8, cv + 6.8], 26000, 2300, (x, z, y, u, v) => rnd() < .16 + sm(1.1, .3, bumpAt(u, v, cu + 1.2, cv + .5, 1.8, 2.4)) + .5 * sm(.8, .2, Math.abs(u - cu + 1.3)), .05);
    // 碎枝
    yield* scatter([cu - 6, cu + 4.6, cv - 6.8, cv + 6.8], 4000, 420, (x, z, y, u, v) => { if (noise(x * .9, 5, z * .9) < .46) return 0; const a = rr(0, 6.28), l = rr(.05, .22), r = rr(.004, .010), q = rr(.7, 1.1); h.seg([x, y + r + .004, z], [x + Math.cos(a) * l, height(x + Math.cos(a) * l, z + Math.sin(a) * l) + r + .012, z + Math.sin(a) * l], r, r, { c: [120 * q, 92 * q, 64 * q], d: [78, 60, 46], k: K.BODY }, .016, true); return 1; });
    // 两处近景：木头底下、树皮底下，菌丝从边上爬出来，一路分岔
    for (const [a, b, n, L] of [[-.42, -2.86, 9, .34], [-.44, -2.36, 8, .30], [-.75, -2.55, 7, .26], [-3.36, 2.50, 9, .34], [-3.38, 2.92, 8, .30], [-3.66, 2.72, 7, .26], [-3.12, 3.12, 5, .18]]) mycel(h, cu + a, cv + b, n, L); trail(h, [[cu - .2, cv - 3.1], [cu - .1, cv - 2.75], [cu + .05, cv - 2.5], [cu + .02, cv - 2.2]], .8, [74, 56, 40]); trail(h, [[cu - 3.05, cv + 2.35], [cu - 3.0, cv + 2.7], [cu - 2.85, cv + 3.0]], .7, [78, 60, 42]); yield;
    // 菌丝片：木头边上一片片白绒
    for (let i = 0; i < 2600; i++) { const t = rnd(), k = rnd() < .5, u = k ? lerp(-1.75, -2.05, t) + rr(-.3, .3) : lerp(-.2, -2.2, t) + rr(-.24, .24), v = k ? lerp(-5.5, 1.4, t) : lerp(1.5, 6, t), [x, z] = XZ(cu + u, cv + v); if (noise(x * 2.3, 2, z * 2.3) < .60) continue; h.push(x, height(x, z) + rr(.006, .03), z, rr(-.5, .5), 1, rr(-.5, .5), 1, 0, 0, .013, .009, 226, 222, 206, 0, K.BODY, 0); } yield;
    for (const a of [[-5.0, 1.0, .7, .5, .6, .08, 111], [4.6, 5.6, .5, .32, .46, .04, 112], [-4.6, 5.6, .55, .45, .5, .06, 113], [4.6, -5.8, .46, .3, .4, .04, 114]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    roof(g, h, cu - 5.6, cv - .4, 1.3, .8, 3.7, 8, .5); yield; ripple(h, [cu + 1.5, cu + 6.8, cv - 6.8, cv + 6.8], 360, () => [.15, 1], [150, 160, 154], .7);
    yield* stones(h, [cu - 6, cu + 6.8, cv - 6.8, cv + 6.8], 9000, 1200, (x, z, y, u, v) => Z.keep(u, v, .5) && u > cu + 1.6 || rnd() < .15, { r1: .11, sp: .019 }); lights[0].p = lamp(h, cu - 3.0, cv - 1.2, 1.2); motes(w, { u0: cu - 6, v0: cv - 6, u1: cu + 5, v1: cv + 6 }, 240);
  }
});
