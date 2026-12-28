// 路灯下：小路边一盏老路灯，一张长椅，一块告示牌。往后走就是暗的草丛。戏都在夜里。
import { XZ, height, zone, park, plant, clearOf, tree, bush, shrub, SHRUB, forb, FORB, lamppost, lampAt, bench, C, D, rr, rnd, noise, sm, mix, K, SOLID, YAW, onPath, IRON, WOOD, limb, sedge } from '../base.js';
import { stalk } from '../life/props0.js';
export const LP = [-10.9, -.9], BOARD = [-10.95, .62];
const c0 = C(6), spots = [
  { id: 'lampt', name: '灯头', u: -10.9, v: -.9, ru: .6, rv: 1.0, rim: 4.08, h: 1.7, el: .34, stand: [-9.6, -1.6], up: 1 },
  { id: 'lampw', name: '灯杆边的网', u: -10.9, v: -.12, ru: .5, rv: .8, rim: 2.15, h: 1.35, el: .36, stand: [-9.7, .8], up: 1 },
  { id: 'lampg', name: '灯底下的草地', u: -11.6, v: -2.9, ru: .55, rv: .85, rim: 1.04, h: 1.3, el: .70, stand: [-10.5, -2.2] },
  { id: 'lampd', name: '暗处的草丛', u: -16.6, v: 3.4, ru: .6, rv: .9, rim: 1.55, h: 1.6, el: .52, stand: [-15.4, 2.6] }
];
export default zone('lamp', '路灯下', 0, 6, {
  spots, start: [-9.5, 1.2], lift: 1.5, flat: [[-11.6, -2.9, .7, 1.6, 1.0], [-16.6, 3.4, .8, 1.9, 1.16], [-10.9, 0, .8, 1.5, 1.0]],
  lights: [{ p: lampAt(LP[0], c0 + LP[1])(1.0), c: [5.2, 3.6, 1.7], r: 5, lamp: 1 }],
  *build(g, h, w, c, R, S) {
    const st = [-9.5, c + 1.2];
    yield* park(w, S, R, { gap: .080, L: .085, leaves: 16, ok: (x, z, y, u, v) => { const d = Math.hypot(u + 15.5, v - c - 3.2); return u < -13 && d < 5 ? 1.1 + noise(x * 1.2, 3, z * 1.2) * 1.4 : 1; } });
    // 观察点里矮矮的草，别光着
    for (const p of [S[2], S[3]]) for (let i = 0; i < 420; i++) { const a = i * 2.4, r = Math.sqrt(i / 420) * 1.3, U = p.u + Math.cos(a) * r * .75, V = p.v + Math.sin(a) * r * 1.1; if (onPath(U, V, .95)) continue; const [x, z] = XZ(U, V), y = height(x, z), tall = p.id === 'lampd', l = tall ? rr(.05, .12) : rr(.02, .045); if (r < .5 && !tall && rnd() < .6) continue; w.push(x, y + l * .5, z, .3, .5, .4, rr(-.4, .4), 1, rr(-.4, .4), l * .6, .009, ...mix([86, 126, 66], [142, 160, 92], rnd()).map(q => q * rr(.85, 1.1)), 1, K.GRASS, .05); }
    lamppost(h, LP[0], c + LP[1]); bench(h, -12.2, c + 2.6, 0); yield;
    // 告示牌
    { const [x, z] = XZ(BOARD[0], c + BOARD[1]), y = height(x, z); for (const q of [0, .74]) { const [X, Z] = XZ(BOARD[0], c + BOARD[1] + q); limb(h, [[X, y - .1, Z], [X, y + .8, Z], [X, y + 1.72, Z]], .042, .040, IRON, .034); SOLID.push({ x: X, z: Z, r: .1 }); } const [X, Z] = XZ(BOARD[0], c + BOARD[1] + .37); h.in(X, y + .95, Z, YAW).box(.80, .62, .05, { c: [70, 98, 78], d: [54, 78, 64], grain: .06, f: 4 }, .034).out(); h.in(X, y + 1.0, Z, YAW).in(0, 0, .035).box(.68, .52, .03, { c: [226, 218, 192], d: [214, 204, 176], grain: .05, f: 4 }, .03); h.in(-.12, .10, .03).box(.32, .30, .02, { c: [128, 168, 122], d: [110, 150, 140], grain: .1, f: 8 }, .024).out(); for (let i = 0; i < 4; i++) h.in(.2, .12 + i * .08, .03).box(.18, .025, .02, IRON, .02).out(); h.out().out(); } yield;
    // 垃圾桶
    { const [x, z] = XZ(-10.75, c + 4.6), y = height(x, z); h.in(x, y, z).cyl(.24, .26, .72, { c: [62, 88, 72], d: [46, 68, 56], grain: .1, f: 5 }, .036).out().in(x, y + .72, z).cyl(.28, .20, .10, IRON, .034).out(); SOLID.push({ x, z, r: .3 }); }
    tree(h, w, -18.7, c - 4.6, 5.0, { crown: 1.9, leaf: [88, 126, 62], fall: [214, 142, 52] }); yield; tree(h, w, -19.3, c + .6, 4.2, { crown: 1.6, leaf: [104, 142, 70], fall: [196, 72, 46], fall2: [226, 122, 60] }); yield;
    for (const [u, b, k, s] of [[-18.0, 5.4, 'arrow', 1], [-16.0, 6.0, 'dogwood', .9], [-18.4, 3.0, 'elder', .9], [-14.6, 5.9, 'rose', 1], [-16.6, -1.6, 'button', .9], [-14.2, -5.8, 'arrow', .8], [-19.6, -1.8, 'dogwood', 1]]) { const [x, z] = XZ(u, c + b); shrub(w, x, z, SHRUB[k], s); yield; }
    const KS = [FORB.golden, FORB.aster, FORB.joe, FORB.bida]; yield* plant(R, S, 2600, 170, (x, z, y, u, v) => u < -13.4 && clearOf(S, st, u, v, .25) && noise(x * .9, 6, z * .9) > .40, (x, z) => forb(w, x, z, rr(.5, 1.05), KS[rnd() * 4 | 0])); yield* plant(R, S, 900, 60, (x, z, y, u, v) => u < -13 && clearOf(S, st, u, v, .1), (x, z) => sedge(w, x, z, 1.1, 10));
    bush(w, ...(([x, z]) => [x, height(x, z) + .25, z])(XZ(-7.9, c - 4.5)), .7, .4, .5, 900, .034, (b, q) => mix([92, 130, 66], [132, 160, 84], q), .1, -.7);
  }
});
