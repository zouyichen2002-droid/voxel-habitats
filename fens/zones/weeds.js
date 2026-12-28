// 水草：金鱼藻像一片狐狸尾巴，中间夹着外来的水盾草；左后头是萍蓬草，右后头漂着浮萍。右前方几个扫得干干净净的圆窝是太阳鱼的。
import { motes, plant, bank, XZ, height, mix, lerp, rnd, rr, noise, fbm, sm, K, C, limb } from '../base.js';
import { bottom, foxtail, fanwort, tape, litter, rock, front } from '../life/props2.js';
const c = C(3); export const NESTS = [[14.7, 3.3, .62], [16.7, 4.9, .56], [17.2, 2.4, .52], [13.4, 5.3, .5]], PADS = [];
for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 46); PADS.push([9.7 + Math.cos(a) * r * 1.75, -3.9 + Math.sin(a) * r * 2.7, .15 + .05 * ((i * 7) % 5) / 4, a]); }
const nestd = (u, b) => Math.min(...NESTS.map(([a, d, r]) => Math.hypot(u - a, b - d) / r));
export default bottom('weeds', '水草', 3, {
  start: [16.4, .6],
  spots: [
    { id: 'wehyd', name: '金鱼藻丛里', u: 13.3, v: -2.9, ru: .5, rv: .8, h: 1.3, el: .56 },
    { id: 'wenest', name: '扫干净的圆窝', u: 14.75, v: 3.3, ru: .6, rv: .9, h: 1.7, el: .66 },
    { id: 'wesurf', name: '浮萍底下', u: 10.7, v: 1.7, ru: .6, rv: 1.0, rim: -.06, h: 1.7, el: .62, up: 1 },
    { id: 'webud', name: '一株晒太阳的水草', u: 17.0, v: -2.0, ru: .5, rv: .8, h: 1.4, el: .54 }
  ],
  raw: (h, x, z, u, v, b) => { let q = h; for (const [a, d, r] of NESTS) { const e = Math.hypot(u - a, b - d) / r; q += -.13 * sm(1, .2, e) + .06 * Math.exp(-(((e - 1.12) / .16) ** 2)); } return q; },
  tint: (a, x, y, z, ny, u, v, b) => { const d = nestd(u, b) + (noise(x * 4, 2, z * 4) - .5) * .2; return mix(mix(a, [74, 72, 46], .55), noise(x * 6, 1, z * 6) > .55 ? [206, 184, 134] : [180, 158, 114], sm(1.12, .9, d)); },
  *build(g, h, w, c, R, S) {
    yield* bank(w, 3, S); const free = (u, v) => nestd(u, v - c) > 1.3 && !front(S, u, v), big = [7.6, 20.4, c - 6.8, c + 6.8];
    // 金鱼藻：成片的，长到离水面一拃
    yield* plant(big, S, 9000, 560, (x, z, y, u, v) => y < -.55 && free(u, v) && fbm(x * .33 + 4, 3, z * .33) > .46, (x, z, y) => { for (let i = 0; i < 2; i++) foxtail(w, x + rr(-.12, .12), y, z + rr(-.12, .12), Math.min(-y - .10, rr(.45, 1.15)), rr(0, 6.28), rr(.05, .5), rnd() < .6 ? [78, 116, 56] : [104, 126, 58], rr(.045, .062), rnd() < .42); }, 1.0);
    // 水盾草：颜色嫩一点，一片一片的
    yield* plant(big, S, 7000, 420, (x, z, y, u, v) => y < -.55 && free(u, v) && fbm(x * .33 + 4, 3, z * .33) < .46, (x, z, y) => fanwort(w, x, y, z, Math.min(-y - .08, rr(.5, 1.2)), rr(0, 6.28), rr(.05, .3), rnd() < .8 ? [130, 162, 78] : [160, 140, 82]), 1.0);
    yield* plant(big, S, 900, 60, (x, z, y, u, v) => y < -.4 && free(u, v), (x, z) => tape(w, x, z, 7, rr(.4, .9)));
    // 萍蓬草的叶柄和泥里的粗根
    for (const [u, b, r, a] of PADS) { const [x, z] = XZ(9.7 + (u - 9.7) * .45, c - 3.9 + (b + 3.9) * .5), [X, Z] = XZ(u, c + b), y = height(x, z), n = Math.round(-y / .05); for (let i = 0; i < n; i++) { const f = (i + .5) / n, e = f * f * (3 - 2 * f), k = .75 + .4 * f; w.push(lerp(x, X, e), lerp(y, -.06, f), lerp(z, Z, e), 0, .3, .3, (X - x) * 1.2, -y, (Z - z) * 1.2, .034, .012, 118 * k, 142 * k, 74 * k, 1, K.GRASS, .05); } } yield;
    for (let i = 0; i < 4; i++) { const P = [[-5.6 + i * 1.1, 9.4], [-5.0 + i * 1.1, 9.9 + .2 * (i % 2)], [-4.3 + i * 1.1, 9.6]].map(([b, u]) => { const [x, z] = XZ(u, c + b); return [x, height(x, z) + .03, z]; }); limb(h, P, .085, .070, { c: [150, 128, 78], d: [104, 86, 56], grain: .2, f: 6 }, .03); }
    // 窝里的小石子，窝边推出来的草渣
    for (const [u, b, r] of NESTS) { for (let i = 0; i < 90; i++) { const a = rr(0, 6.28), f = Math.sqrt(rnd()) * r * .85, [x, z] = XZ(u + Math.cos(a) * f, c + b + Math.sin(a) * f); rock(h, x, height(x, z) + .004, z, rr(.012, .032), rr(.010, .02), rr(.012, .026), a, i % 3 ? [196, 178, 138] : [150, 136, 110], 12); } for (let i = 0; i < 160; i++) { const a = rr(0, 6.28), f = r * rr(1.1, 1.45), [x, z] = XZ(u + Math.cos(a) * f, c + b + Math.sin(a) * f); litter(h, x, height(x, z), z, rnd() < .5 ? [116, 112, 62] : [86, 74, 48]); } yield; }
    yield* plant(big, S, 3000, 900, (x, z, y, u, v) => free(u, v), (x, z, y) => litter(h, x, y, z, rnd() < .5 ? [104, 96, 52] : [76, 68, 44])); motes(w, 3);
  }
});
