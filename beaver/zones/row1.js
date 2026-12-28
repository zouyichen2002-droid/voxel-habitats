// 岸边浅水那一排：进水口、苔草滩、蛙湾、漂着的木头、枯树林、坝顶、坝下浅滩
import { clear, zone, dress, log, mix, sm, rr, rnd, noise, fbm, XZ, height, lerp, clamp, K, C, limb, m, scatter, plant, yr, pickerel, cattail, blades, stick, stream, channel, shore, damRow, damV, DEAD, blade, pebble, tussock, lilypad, LILY, D, POND, drowned } from '../base.js';
import { boulder } from './row0.js';
const at = (c, u, b, y = 0) => { const [x, z] = XZ(u, c + b); return [x, height(x, z) + y, z]; }, chan = (u, v) => Math.abs(u - channel(v));
const POST = { c: [164, 144, 114], d: [122, 102, 80], grain: .2, f: 4 };
export const inlet = zone('inlet', '进水口', 1, 0, {
  start: [1, 0],
  spots: [{ id: 'inriff', name: '石头缝里的急水', u: 1.6, v: -4.4, ru: .6, rv: .95, h: 1.35, el: .62, lifted: .08 }, { id: 'inpool', name: '沙底的小水潭', u: 3.6, v: .2, ru: .6, rv: .9, h: 1.3, el: .66, lifted: .05 }, { id: 'inbank', name: '溪边的石头', u: 1.0, v: 2.2, ru: .7, rv: 1.2, h: 2.0, el: .56, lifted: .1 }],
  *build(g, h, w, c, R, S) {
    for (let i = 0; i < 46; i++) { const v = c - 6.6 + i * .28, u = channel(v) + (i % 2 ? 1 : -1) * rr(1.0, 1.7); if (S.some(p => Math.hypot(p.u - u, p.v - v) < .8)) continue; const [x, z] = XZ(u, v); boulder(h, x, height(x, z), z, rr(.10, .30), i % 3 ? 1 : 0, i % 4 ? [158, 152, 140] : [182, 158, 126]); }
    log(h, w, [-2.6, c + 4.7, .3], [5.4, c + 5.6, .25], .19, { c: [142, 122, 98], d: [104, 88, 70], grain: .2, f: 5 }, .5);
    yield* dress(g, h, w, c, R, S, 0, 1, { stones: 1, shrubs: 9, sedge: 30 });
  }
});
export const sedgez = zone('sedge', '苔草滩', 1, 1, {
  spots: [{ id: 'setuss', name: '一座草墩', u: -2.2, v: -3.0, ru: .6, rv: 1.0, h: 1.5, el: .4, lifted: .15 }, { id: 'seemerge', name: '一根草秆', u: 1.6, v: 2.8, ru: .5, rv: .9, h: 1.25, el: .3, rim: .22 }, { id: 'sebit', name: '草丛深处', u: -4.4, v: 2.6, ru: .55, rv: .9, h: 1.8, el: .3, lifted: .5 }, { id: 'secount', name: '林子边到草甸', u: 3.2, v: -3.2, ru: .6, rv: 1.5, h: 2.1, el: .52, lifted: .1 }],
  *build(g, h, w, c, R, S) {
    yield* scatter([-6, 5.5, c - 6.7, c + 6.7], 900, 190, (x, z, y, u, v) => { if (y > .12 || y < -.42 || !clear(S, u, v, .55)) return 0; tussock(h, w, u, v, rr(.14, .26) + Math.max(0, -y) * .8, rr(.9, 1.35), .22, 0); return 1; });
    yield* plant(R, S, 300, 12, (x, z, y, u, v) => y < .1 && y > -.3 && clear(S, u, v, .4), (x, z) => blades(yr(w, .24, .70), x, z, rr(.5, .7), 7, [92, 142, 82], [132, 172, 98], [[112, 98, 206], 0, 1], { g: 0, t: 1 }), 1.2);
    yield* dress(g, h, w, c, R, S, 1, 1, { sedge: 40, pads: 60 });
  }
});
export const frog = zone('frog', '蛙湾', 1, 2, {
  spots: [{ id: 'frgreen', name: '岸边的浅水', u: -3.4, v: -2.8, ru: .6, rv: 1.0, h: 1.45, el: .52, sf: 1, clear: 1 }, { id: 'frterr', name: '两只牛蛙', u: -1.4, v: 3.0, ru: .6, rv: 1.3, h: 1.9, el: .52, sf: 1, clear: 1 }, { id: 'frtad', name: '梭鱼草脚下', u: 2.0, v: -1.4, ru: .55, rv: .9, h: 1.4, el: .54, rim: -.1, clear: 1 }],
  *build(g, h, w, c, R, S) {
    yield* plant(R, S, 700, 40, (x, z, y, u, v) => y < .02 && y > -.6 && (v < c + 1 || u > 0) && clear(S, u, v, .3), (x, z, y) => pickerel(yr(w, .24, .667), x, z, rr(1.0, 1.3) - y * .6, 8), 1.15);
    yield* plant([-7, -.5, c - 7, c + 7], S, 300, 26, (x, z, y, u, v) => y < .08 && y > -.4 && clear(S, u, v, .4), (x, z) => cattail(yr(w, .24, 0), x, z, rr(.62, .82), 9), 1.5);
    yield* dress(g, h, w, c, R, S, 2, 1, { pads: 230 });
  }
});
export const RAFT = [-1.1, -2.6];
export const raft = zone('raft', '漂着的木头', 1, 3, {
  spots: [{ id: 'ralog', name: '长草的朽木', u: -.8, v: -2.6, ru: .6, rv: 1.15, h: 1.5, el: .5, rim: .08, clear: 1 }, { id: 'raturt', name: '晒太阳的木头', u: 2.4, v: 2.6, ru: .7, rv: 1.3, h: 2.1, el: .48, rim: .1, clear: 1 }],
  *build(g, h, w, c, R, S) {
    const F = (u0, b0, u1, b1, r, y) => { const a = XZ(u0, c + b0), b = XZ(u1, c + b1); h.when(.24, .667); limb(h, [[a[0], y, a[1]], [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], [b[0], y, b[1]]], r, r * .86, POST, .034); h.when(); return [a, b]; };
    F(-1.35, -5.6, -1.15, .4, .20, -.05); F(2.1, .2, 2.0, 5.4, .24, .0); F(4.2, -4.6, 5.2, -1.8, .15, -.05); F(-3.6, 1.6, -2.8, 4.6, .13, -.05);
    // 朽木上的一层苔和小草
    w.when(.24, .667); for (let i = 0; i < 420; i++) { const b = rr(-5.5, .3), A = rr(-.9, .9), [x, z] = XZ(-1.25 + Math.sin(A) * .19, c + b); if (Math.abs(b + 2.6) < 1.1 && noise(b * 4, 1, A) > .5) continue; w.push(x, -.05 + Math.cos(A) * .20 + .02, z, 0, 1, 0, 1, 0, 0, .030, .026, ...(noise(b * 2, 2, A * 2) > .5 ? [128, 158, 66] : [172, 88, 62]).map(q => q * rr(.85, 1.12)), 1, K.LEAF, .02); if (i % 7 === 0) blade(w, x, .14, z, rr(.12, .3), .006, rr(0, 6.28), rr(.2, .8), [96, 144, 62], [160, 186, 92], 1); } w.when(); yield;
    yield* dress(g, h, w, c, R, S, 3, 1, {});
  }
});
export const snagz = zone('snag', '枯树林', 1, 4, {
  spots: [{ id: 'sntree', name: '一棵淹死的树', u: -2.4, v: -3.4, ru: .55, rv: 1.0, h: 2.3, el: .3, rim: .45, clear: 1 }, { id: 'snwhirl', name: '树影里的水面', u: 2.0, v: 1.2, ru: .7, rv: 1.2, h: 1.7, el: .6, sf: 1, clear: 1 }, { id: 'snstr', name: '枯树间的水面', u: -2.0, v: 4.4, ru: .6, rv: 1.0, h: 1.5, el: .56, sf: 1, clear: 1 }],
  *build(g, h, w, c, R, S) { yield* dress(g, h, w, c, R, S, 4, 1, { snags: 13, pads: 70 }); }
});
export const damz = zone('dam', '坝顶', 1, 5, {
  spots: [{ id: 'dacrest', name: '漏水的坝顶', u: -3.4, v: 1.6, ru: .7, rv: 1.2, h: 1.9, el: .55, rim: .22, clear: 1 }, { id: 'dalong', name: '长长的坝顶', u: .8, v: 1.4, ru: .9, rv: 1.0, h: 2.0, el: .62, rim: .28, clear: 1 }, { id: 'dabreach', name: '坝的低口', u: 5.2, v: 2.0, ru: .7, rv: 1.3, h: 2.6, el: .46, rim: -.2, clear: 1 }],
  *build(g, h, w, c, R, S) { yield* damRow(h, w, -7, 7); yield* dress(g, h, w, c, R, S, 5, 1, { shrubs: 6 }); }
});
export const trickle = zone('trickle', '坝下浅滩', 1, 6, {
  spots: [{ id: 'trbund', name: '坝脚的湿棍子', u: 2.4, v: -5.2, ru: .6, rv: 1.0, h: 1.6, el: .5, lifted: .1 }, { id: 'trstone', name: '水里的石头', u: 5.3, v: -2.6, ru: .6, rv: 1.1, h: 1.6, el: .62, lifted: .1 }, { id: 'trheron', name: '浅滩边', u: 3.2, v: 1.6, ru: .6, rv: 1.0, h: 2.1, el: .4, lifted: .5 }],
  *build(g, h, w, c, R, S) {
    for (let i = 0; i < 24; i++) { const v = c - 6.6 + i * .5, u = channel(v) + (i % 2 ? 1 : -1) * rr(1.0, 1.9); if (u > 7 || S.some(p => Math.hypot(p.u - u, p.v - v) < .9)) continue; const [x, z] = XZ(u, v); boulder(h, x, height(x, z), z, rr(.10, .26), i % 3 ? 1 : 0); }
    for (let i = 0; i < 26; i++) { const a = at(c, rr(-3, 6.4), rr(-6.8, -3.4), rr(.02, .12)), A = rr(-.6, .6), L = rr(.4, 1); if (S.some(p => Math.hypot(a[0] - XZ(p.u, p.v)[0], a[2] - XZ(p.u, p.v)[1]) < .8)) continue; const X = a[0] + Math.cos(A) * L, Z = a[2] + Math.sin(A) * L; stick(h, [a, [X, height(X, Z) + .05, Z]], rr(.02, .04)); }
    yield* plant(R, S, 500, 60, (x, z, y, u, v) => chan(u, v) > 1.4 && chan(u, v) < 4 && y < 0, (x, z, y, u, v) => tussock(h, w, u, v, .14, rr(.8, 1.1)), 1.2);
    yield* dress(g, h, w, c, R, S, 6, 1, { shrubs: 12 });
  }
});
