// 石头河床：重新挖开的那段河，底上铺了卵石。水最清，水草全往右倒，中间一块高石头八月会露出水面。
import { motes, plant, bank, XZ, UV, height, mix, rnd, rr, noise, fbm, sm, K, C, SOLID } from '../base.js';
import { bottom, cobbles, rock, trail, litter, peb, stump } from '../life/props2.js';
const c = C(0); export const TALL = [9.75, .75], NEST = [12.9, 4.15], MUD = [15.9, 1.1];
export const tallR = (a, f) => .44 * (1.12 - .38 * f * f) * (f > .93 ? .93 : 1) * (.88 + .24 * noise(Math.cos(a) * 1.4 + 3, f * 2, Math.sin(a) * 1.4));
// 水流的主道：从左边斜着过来，石头最干净
const lane = (u, b) => sm(4.4, 1.6, Math.abs(u - 13.0 + .22 * b)), sand = (u, b) => sm(1.5, .7, Math.hypot((u - NEST[0]) * 1.1, b - NEST[1])), mud = (u, b) => sm(1.35, .5, Math.hypot((u - MUD[0]) * 1.2, (b - MUD[1] - .6) * .75));
export default bottom('stone', '石头河床', 0, {
  start: [16.6, -1.2],
  spots: [
    { id: 'stnet', name: '水急的石头缝', u: 12.4, v: -3.4, ru: .5, rv: .8, h: 1.35, el: .62 },
    { id: 'stmud', name: '石头和泥的边上', u: 15.9, v: 1.1, ru: .5, rv: .8, h: 1.35, el: .64 },
    { id: 'stnest', name: '沙地上的小窝', u: 12.9, v: 4.15, ru: .5, rv: .8, h: 1.3, el: .60 },
    { id: 'strock', name: '高石头', u: 10.2, v: .75, ru: .6, rv: 1.0, rim: -.25, h: 2.1, el: .50, up: 1 }
  ],
  raw: (h, x, z, u, v, b) => h - .10 * lane(u, b) + (noise(x * 2.1, 4, z * 2.1) - .5) * .07 * lane(u, b) + .05 * mud(u, b),
  tint: (a, x, y, z, ny, u, v, b) => { const n = fbm(x * .7, 3, z * .7), g = mix([152, 138, 108], [116, 112, 98], sm(.35, .65, n)); let q = mix(a, g, .25 + .7 * lane(u, b)); q = mix(q, [186, 166, 118], sand(u, b) * .9); return mix(q, [70, 60, 44], mud(u, b) * .8); },
  *build(g, h, w, c, R, S) {
    yield* bank(w, 0, S);
    const D = (x, z, u, v) => { const b = v - c; return (.16 + .84 * lane(u, b) * (.45 + .9 * sm(.36, .6, noise(x * .9, 3, z * .9)))) * (1 - .97 * sand(u, b)) * (1 - .96 * mud(u, b)) * (Math.hypot(u - TALL[0], b - TALL[1]) < .5 ? 0 : 1); }, ALG = [96, 112, 58], Q = [7.3, 20.6, c - 6.9, c + 6.9];
    yield* cobbles(h, Q, 5200, .035, .15, D, ALG, .16); yield* cobbles(h, Q, 520, .12, .27, (x, z, u, v) => D(x, z, u, v) * (inS(S, u, v) ? .15 : 1), ALG, .28);
    // 几块人搬不动的
    for (const [u, b, r] of [[11.2, -5.4, .42], [14.6, -5.9, .36], [17.9, -4.4, .46], [18.6, 3.2, .40], [10.6, 3.4, .36], [15.0, 5.9, .40], [8.6, -2.6, .38], [19.4, -.6, .34]]) { const [x, z] = XZ(u, c + b); rock(h, x, height(x, z) + r * .12, z, r * 1.25, r * .8, r, rr(0, 6), peb(), 700, ALG, .34); SOLID.push({ x, z, r: r * .9 }); } yield;
    { const [x, z] = XZ(TALL[0], c + TALL[1]), y = height(x, z) - .06; stump(h, x, y, z, .0 - y, tallR, (Y, n) => Y < -.17 ? mix([92, 106, 58], [122, 112, 90], sm(.35, .6, n)) : Y < -.08 ? [112, 108, 76] : [158, 148, 126]); SOLID.push({ x, z, r: .45 }); } yield;
    // 顺水倒的长草，一丛一丛
    yield* plant([8.4, 19.6, c - 6.7, c + 6.4], S, 2400, 85, (x, z, y, u, v) => lane(u, v - c) > .25 && noise(x * .8, 6, z * .8) > .50 && Math.hypot(u - TALL[0], v - c - TALL[1]) > .9 && !sand(u, v - c), (x, z) => trail(w, x, z, rr(.7, 1.6), 22, [66, 106, 50], [138, 164, 78], rr(.16, .34)));
    yield* plant([7.4, 20.4, c - 6.8, c + 6.8], S, 4200, 900, (x, z, y, u, v) => lane(u, v - c) < .4, (x, z, y) => litter(h, x, y, z, rnd() < .5 ? [128, 92, 54] : [96, 78, 50]));
    // 水面上被水流拉长的亮条
    for (let i = 0; i < 90; i++) { const u = rr(9, 17.5), b = rr(-6.6, 4.8), [x, z] = XZ(u, c + b); w.push(x, height(x, z) + rr(.10, .55), z, 0, 1, 0, 1, 0, 0, rr(.005, .009), rr(.005, .009), 226, 226, 186, 0, K.MOTE, 0); } motes(w, 0, 200);
  }
});
const inS = (S, u, v) => S.some(p => Math.hypot(u - p.u, v - p.v) < 1.0);
