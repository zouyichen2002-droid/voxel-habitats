// 胜利花园：一格格菜箱、豆架、番茄、南瓜、向日葵，后头一间小工具棚。跟着日子从光土长到满园，再收光。
import { XZ, height, zone, park, bed, C, D, rr, rnd, noise, fbm, sm, mix, K, inSpot, onPath, limb, SOLID, YAW, bush, WOOD, bench, m } from '../base.js';
import { tomato, teepee, squash, sunflower, cabbage, zinnia, corn, pickets, shed, barrel, can, barrow, lf, stalk, STICK } from '../life/props0.js';
export const BU = -12.4, BV = [-4.9, -1.6, 1.7, 5.0];
const spots = [
  { id: 'plsq', name: '南瓜花', u: -12.2, v: -4.6, ru: .5, rv: .8, rim: 1.52, h: 1.25, el: .62, stand: [-11.1, -4.0] },
  { id: 'pltom', name: '番茄架', u: -12.3, v: -1.5, ru: .5, rv: .7, rim: 1.95, h: 1.25, el: .46, stand: [-11.2, -1.0], up: 1 },
  { id: 'plsoil', name: '切开的菜箱', u: -11.8, v: 1.7, ru: .5, rv: .8, rim: 1.28, h: 1.25, el: .46, stand: [-10.8, 1.2] },
  { id: 'plbean', name: '豆架脚下', u: -12.1, v: 4.9, ru: .5, rv: .8, rim: 1.45, h: 1.35, el: .58, stand: [-11.0, 4.4] }
];
const ROW = [[-15.0, [-5.3, -2.7, -.1, 2.5, 5.2]], [-17.5, [-5.3, -2.7, -.1, 5.2]]];
export default zone('plots', '胜利花园', 0, 5, {
  spots, start: [-9.4, .2], flat: [[-12.4, -5, 1.4, 2.4, 1.05], [-12.4, -1.6, 1.8, 2.6, 1.05], [-12.4, 1.7, 1.8, 2.6, 1.05], [-12.4, 5, 1.4, 2.4, 1.05]],
  tint: (a, x, y, z, ny, u, v, b) => { if (onPath(u, v, 1.02)) return a; const n = fbm(x * 1.3, 2, z * 1.3), q = noise(x * 9, 1, z * 9); return u < -10.6 ? mix(mix([176, 144, 96], [140, 110, 74], sm(.35, .65, n)), [206, 176, 122], q > .62 ? .5 : 0) : a; },
  *build(g, h, w, c, R, S) {
    const beds = [...BV.map(b => [BU, b, 2.5, 1.35]), ...ROW.flatMap(([u, l]) => l.map(b => [u, b, 2.1, 1.25]))], inBed = (u, v, e = .12) => beds.some(([a, b, W, d]) => Math.abs(u - a) < d / 2 + e && Math.abs(v - c - b) < W / 2 + e) || (u < -18.4 && Math.abs(v - c - 2.5) < 1.6);
    yield* park(w, S, R, { gap: .085, L: .07, ok: (x, z, y, u, v) => u > -10.7 ? 1 : inBed(u, v) ? 0 : noise(x * 1.4, 3, z * 1.4) > .55 ? .8 : 0, leaves: 5 });
    // 走道上铺的碎木屑
    for (let i = 0; i < 9000; i++) { if (i % 900 === 0) yield; const u = rr(-20.6, -10.7), v = c + rr(-6.8, 6.8); if (inBed(u, v, .03)) continue; const [x, z] = XZ(u, v), a = rr(0, 6.3), k = rr(.8, 1.15), q = rnd() < .5 ? [196, 160, 108] : [158, 122, 80]; h.push(x, height(x, z) + .010, z, rr(-.3, .3), 1, rr(-.3, .3), Math.cos(a), 0, Math.sin(a), rr(.02, .05), .014, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); }
    const Y = []; for (const [u, b, W, d] of beds) { if (b === BV[2] && u === BU) { Y.push(0); continue; } Y.push(bed(h, u, c + b, W, d, .34)); yield; }
    const P = (u, b) => XZ(u, c + b), top = (u, b) => { const i = beds.findIndex(([a, e, W, d]) => Math.abs(u - a) <= d / 2 + .01 && Math.abs(b - e) <= W / 2 + .01); return i < 0 ? height(...P(u, b)) : Y[i] || height(...P(u, b)) + .34; }, put = (f, u, b, ...q) => { const [x, z] = P(u, b); f(w, x, top(u, b) - .03, z, ...q); };
    // 前排：南瓜、番茄、切开的那箱（箱子自己画）、豆子
    { const [x, z] = P(-12.7, -5.2); squash(w, x, top(-12.7, -5.2), z, 1.5, 7, (X, Z) => { const [u, v] = [(X + Z) * .70711, (X - Z) * .70711]; return u < -11.3 && v - c > -6.8 && v - c < -3.3 && !(u > -12.6 && Math.hypot(u + 12.1, v - c + 4.6) < .55); }); } yield;
    for (const b of [-2.55, -.65]) { const [x, z] = P(-12.7, b); tomato(h, w, x, top(-12.7, b), z, 1.35); yield; } { const [x, z] = P(-12.85, -1.6); tomato(h, w, x, top(-12.85, -1.6), z, 1.5); } yield;
    for (const b of [4.1, 5.8]) { const [x, z] = P(-12.6, b); teepee(h, w, x, top(-12.6, b), z, 2.05, .40, 4); yield; }
    for (let i = 0; i < 9; i++) put(zinnia, -11.95, -2.7 + i * .27, rr(.20, .32), [[232, 88, 120], [240, 150, 52], [226, 62, 52], [246, 206, 84]][i % 4]);
    // 第二排：叶菜、胡萝卜、百日菊、玉米
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { put(cabbage, -15.42 + i * .28, -6.1 + j * .27, .17, [122, 168, 84], [186, 208, 118], D(4, 12) + rnd() * .03, D(6, 28)); put(cabbage, -15.42 + i * .28, -6.1 + j * .27, .20, i % 2 ? [92, 128, 104] : [112, 84, 112], [146, 174, 140], D(7, 5) + rnd() * .03, 0); } yield;
    for (let i = 0; i < 30; i++) put(zinnia, rr(-15.5, -14.5), rr(-3.6, -1.8), rr(.30, .55), [[232, 88, 120], [240, 150, 52], [226, 62, 52], [246, 206, 84], [214, 120, 196], [250, 236, 214]][i % 6]); yield;
    for (const b of [-.75, -.1, .55]) { const [x, z] = P(-15.0, b); tomato(h, w, x, top(-15, b), z, 1.2); yield; }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 12; j++) { const u = -15.4 + i * .27, b = 1.6 + j * .16, [x, z] = P(u, b), y = top(u, b); w.when(D(5, 5) + rnd() * .03, D(10, 28)); for (let e = 0; e < 5; e++) lf(w, x, y, z, .09, .016, e * 1.26 + rr(-.3, .3), 1.0, [104, 152, 70]); if (rnd() < .3) { w.when(D(8, 1), D(10, 28)); lf(w, x, y, z, .03, .03, 0, 1.4, [234, 120, 48]); } } w.when(); yield;
    { const [x, z] = P(-15, 5.2); squash(w, x, top(-15, 5.2), z, 1.0, 6, (X, Z) => { const u = (X + Z) * .70711, v = (X - Z) * .70711 - c; return u < -13.9 && u > -16.2 && v > 3.8 && v < 6.7; }, [236, 212, 128]); } yield;
    // 第三排：玉米、豆架、向日葵
    for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { const [x, z] = P(-17.9 + i * .38, -6.1 + j * .33); corn(w, x, top(-17.9 + i * .38, -6.1 + j * .33), z, rr(1.5, 1.85)); } yield;
    for (const b of [-3.2, -2.1]) { const [x, z] = P(-17.5, b); teepee(h, w, x, top(-17.5, b), z, 2.3, .40, 4, [236, 226, 232]); yield; }
    for (const [u, b] of [[-17.8, -.9], [-17.7, -.3], [-17.9, .3], [-17.6, .75], [-17.7, 4.4], [-17.8, 5.0], [-17.6, 5.7], [-17.9, 6.1], [-19.6, -.5], [-19.8, .5], [-19.7, 5.0], [-19.9, 6.0], [-19.9, -2.4], [-19.7, -4.2], [-20, -5.6]]) { const [x, z] = P(u, b); sunflower(w, x, z, top(u, b) - .03, rr(1.8, 2.35)); } yield;
    shed(h, -19.3, c + 2.6); yield; barrel(h, -18.6, c + 1.1); can(h, -17.2, c + 2.7, .5); barrow(h, -16.9, c + 1.6, .6); pickets(h, -10.75, c - 6.8, c - 5.6); pickets(h, -10.75, c + 6.0, c + 6.9); can(h, -13.9, c + 3.6, 2.5, [212, 178, 84]); yield;
    // 木牌和绳子上晃的布条
    for (const [u, b, col] of [[-13.8, -3.5, [226, 178, 74]], [-14.2, 1.1, [112, 168, 178]], [-16.4, -4.1, [206, 92, 74]]]) { const [x, z] = P(u, b), y = height(x, z); limb(h, [[x, y - .05, z], [x, y + .4, z], [x, y + .8, z]], .026, .024, STICK, .03); h.in(x, y + .66, z, YAW).box(.36, .20, .035, { c: col, d: col.map(q => q * .85), grain: .06, f: 3 }, .03).out(); }
    bench(h, -7.9, c - 3.6, 3.14); yield;
  }
});
