// 鲤鱼坑：拱得坑坑洼洼的光泥底，旁边一圈木桩和网子，网里头水草长得密密的，网外头一棵不剩。靠岸有一溜浅滩，淹着草。
import { motes, plant, bank, sedge, XZ, height, mix, lerp, rnd, rr, noise, fbm, sm, K, C, log } from '../base.js';
import { bottom, tape, foxtail, fanwort, litter, front, cobbles } from '../life/props2.js';
const c = C(5), B = K.BODY; export const PEN = [10.6, 14.2, .9, 5.3]; // 围网：u 从几到几，偏右几米到几米
const PITS = Array.from({ length: 150 }, (_, i) => { const a = i * .618 % 1, b = i * .4142 % 1; return [9.6 + a * 10.6, -6.6 + b * 13.2, .16 + .26 * ((i * .31) % 1)]; }), out = (u, b, m = 0) => u < PEN[0] - m || u > PEN[1] + m || b < PEN[2] - m || b > PEN[3] + m;
const WET = { c: [98, 80, 56], d: [66, 54, 40], grain: .2, f: 5 };
export default bottom('carp', '鲤鱼坑', 5, {
  start: [15.8, -.6],
  spots: [
    { id: 'cadig', name: '刚拱出来的坑', u: 13.2, v: -3.5, ru: .55, rv: .85, h: 1.7, el: .60 },
    { id: 'cafen', name: '围网跟前', u: 14.7, v: 1.35, ru: .5, rv: .8, h: 1.6, el: .52 },
    { id: 'cagold', name: '一片亮泥地', u: 17.0, v: 3.6, ru: .5, rv: .8, h: 1.45, el: .58 },
    { id: 'caspawn', name: '淹了水的草滩', u: 9.1, v: -2.6, ru: .55, rv: .85, h: 1.6, el: .62 }
  ],
  raw: (h, x, z, u, v, b) => {
    let q = h; if (out(u, b, .15)) for (const [a, d, r] of PITS) { const e = Math.hypot(u - a, b - d) / r; if (e < 1.9) q += -.10 * sm(1, .1, e) + .035 * Math.exp(-(((e - 1.15) / .25) ** 2)); }
    if (!out(u, b)) q += .06; const s = Math.max((u - 8.4) / 1.5, Math.abs(b + 2.7) / 3.3) + (noise(x * .9, 2, z * .9) - .5) * .3; return lerp(q, -.34 + .05 * noise(x * 2.4, 5, z * 2.4), sm(1.35, .85, s));
  },
  tint: (a, x, y, z, ny, u, v, b) => { const n = noise(x * 5, 2, z * 5), k = fbm(x * .8, 3, z * .8); if (!out(u, b)) return mix([84, 88, 50], [108, 98, 60], n); return mix(mix(a, [148, 122, 78], .72), n > .56 ? [168, 142, 94] : [118, 96, 62], .35 + .3 * sm(.4, .6, k)); },
  *build(g, h, w, c, R, S) {
    yield* bank(w, 5, S); const [u0, u1, b0, b1] = PEN, Q = [7.4, 20.6, c - 6.9, c + 6.9];
    // 围网：木桩和一格一格的网
    const post = (u, b) => { const [x, z] = XZ(u, c + b), y = height(x, z), n = Math.round((.32 - y) / .05); for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) { const a = j * .785, k = rr(.85, 1.12) * (i * .05 + y > -.05 ? 1.15 : 1); h.push(x + Math.cos(a) * .045, y + i * .05, z + Math.sin(a) * .045, Math.cos(a), .1, Math.sin(a), 0, 1, 0, .032, .024, 166 * k, 132 * k, 86 * k, 0, B, 0); } };
    const side = (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(L / 1.1); for (let i = 0; i <= n; i++) post(lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n)); const at = (f, y) => { const [x, z] = XZ(lerp(p[0], q[0], f), c + lerp(p[1], q[1], f)); return [x, y, z]; }, m = Math.round(L / .23); const [x0, , z0] = at(0, 0), [x1, , z1] = at(1, 0), dx = (x1 - x0) / L, dz = (z1 - z0) / L; for (let i = 0; i <= m; i++) { const [x, , z] = at(i / m, 0), y = height(x, z); for (let Y = y; Y < .02; Y += .055) h.push(x, Y, z, -dz, .2, dx, 0, 1, 0, .030, .008, 96, 104, 88, 0, B, 0); } for (let Y = -1.36; Y < .06; Y += .23) for (let f = 0; f < 1; f += .055 / L) { const [x, , z] = at(f, 0); if (Y < height(x, z)) continue; h.push(x, Y, z, -dz, .2, dx, dx, 0, dz, .030, .008, 96, 104, 88, 0, B, 0); } };
    side([u0, b0], [u1, b0]); side([u1, b0], [u1, b1]); side([u1, b1], [u0, b1]); side([u0, b1], [u0, b0]); yield;
    // 网里头：苦草、金鱼藻、眼子菜，密密的
    yield* plant([u0 + .12, u1 - .12, c + b0 + .12, c + b1 - .12], [], 2600, 190, (x, z, y, u, v) => u < 13.5 || v > c + 1.95, (x, z, y) => tape(w, x, z, 9, rr(.7, 1.15), rnd() < .7 ? [98, 152, 68] : [132, 168, 80])); yield* plant([u0 + .15, u1 - .15, c + b0 + .15, c + b1 - .15], [], 700, 80, (x, z, y, u, v) => u < 13.4 || v > c + 2, (x, z, y) => foxtail(w, x, y, z, rr(.5, 1.05), rr(0, 6.28), rr(.05, .3), [86, 128, 58], .055, 1)); yield* plant([u0 + .15, u1 - .15, c + b0 + .15, c + b1 - .15], [], 300, 34, (x, z, y, u, v) => u < 13.4 || v > c + 2, (x, z, y) => fanwort(w, x, y, z, rr(.6, 1.1), rr(0, 6.28), rr(.05, .3), [146, 176, 88])); yield;
    // 浅滩：淹在水里的草，尖儿露在外头
    yield* plant([7.2, 10.2, c - 6.2, c + .8], S, 2600, 170, (x, z, y, u, v) => y > -.62 && y < -.12 && !front(S, u, v, 0), (x, z) => sedge(w, x, z, rr(1.0, 1.7), 12, [[104, 142, 62], [166, 182, 92]]), .8);
    // 网外头只剩几截断茬
    yield* plant(Q, S, 1500, 120, (x, z, y, u, v) => y < -.7 && out(u, v - c, .4) && !front(S, u, v), (x, z) => tape(w, x, z, 4, rr(.05, .14), [142, 140, 74]));
    yield* cobbles(h, Q, 1300, .014, .045, (x, z, u, v) => out(u, v - c, .1) && !front(S, u, v, 0) ? .7 : 0, [142, 122, 84], .3); log(h, w, [18.6, c - 5.4, .06], [17.4, c - 3.0, .05], .11, WET); yield;
    yield* plant(Q, S, 3200, 700, (x, z, y, u, v) => out(u, v - c), (x, z, y) => litter(h, x, y, z, rnd() < .5 ? [132, 102, 62] : [96, 78, 50])); motes(w, 5, 900);
  }
});
