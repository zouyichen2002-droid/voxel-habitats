// 蚌床：沙子和碎石一片一片的，上头半埋着几百只蚌，像插了一地的深色小石板。
import { motes, plant, bank, XZ, height, mix, rnd, rr, noise, fbm, sm, K, C, log, SOLID } from '../base.js';
import { bottom, cobbles, rock, tape, litter, front } from '../life/props2.js';
import { musselAt } from '../life/cast2.js';
const c = C(1); const WET = { c: [92, 72, 52], d: [58, 46, 36], grain: .2, f: 5 };
const bar = (x, z) => fbm(x * .30 + 11, 4, z * .30); // 高的是沙，低的是碎石
export default bottom('mussel', '蚌床', 1, {
  start: [16.6, .4],
  spots: [
    { id: 'musip', name: '沙里的蚌', u: 13.0, v: -2.9, ru: .5, rv: .8, h: 1.25, el: .60 },
    { id: 'mujar', name: '两只玻璃缸', u: 15.9, v: 1.7, ru: .5, rv: .8, h: 1.35, el: .52 },
    { id: 'mueel', name: '石头底下的鳗', u: 11.9, v: 3.7, ru: .5, rv: .8, h: 1.35, el: .60 },
    { id: 'mucat', name: '沉木边的窝', u: 17.2, v: -3.9, ru: .55, rv: .9, h: 1.6, el: .62 }
  ],
  raw: (h, x, z, u, v, b) => h + .045 * Math.sin((b * 5.2 + 1.6 * noise(x * .9, 2, z * .9) + u * 1.4)) * .35 * sm(.46, .56, bar(x, z)) - .16 * Math.exp(-(((u - 17.1) / .55) ** 2) - ((b + 3.9) / .7) ** 2),
  tint: (a, x, y, z, ny, u, v, b) => { const s = bar(x, z), n = noise(x * 7, 2, z * 7), r = Math.sin((b * 5.2 + 1.6 * noise(x * .9, 2, z * .9) + u * 1.4)); let q = mix(a, mix([198, 176, 126], [176, 150, 104], sm(.2, -.8, r)), sm(.44, .54, s) * .95); return mix(q, n > .5 ? [140, 126, 100] : [112, 100, 80], sm(.46, .38, s) * .8); },
  *build(g, h, w, c, R, S) {
    yield* bank(w, 1, S); const Q = [7.4, 20.6, c - 6.9, c + 6.9], near = (u, v, d) => S.some(p => Math.hypot(u - p.u, v - p.v) < d);
    yield* cobbles(h, Q, 7000, .016, .062, (x, z, u, v) => sm(.50, .40, bar(x, z)) * (near(u, v, .9) ? .25 : 1), [104, 116, 62], .1);
    yield* cobbles(h, Q, 150, .10, .22, (x, z, u, v) => near(u, v, 1.2) ? 0 : .6, [104, 116, 62], .25); yield;
    // 蚌：一窝一窝的，沙里也有，碎石里也有
    let n = 0; for (let i = 0; i < 9000 && n < 900; i++) { if (i % 60 === 0) yield; const u = rr(8, 20.2), v = rr(c - 6.7, c + 6.7), [x, z] = XZ(u, v), d = noise(x * .75 + 20, 5, z * .75); if (d < .45 || near(u, v, .62) || (near(u, v, 1.0) && rnd() < .5) || Math.hypot(u - 17.1, v - c + 3.9) < 1.1) continue; musselAt(h, x, height(x, z), z, rr(.14, .23), rr(0, 6.28), rnd() < .06 ? 1 : 0); n++; }
    // 空壳：里头是粉紫的珠光
    for (let i = 0; i < 80; i++) { const [x, z] = XZ(rr(8.5, 20), c + rr(-6.5, 6.5)), y = height(x, z), a = rr(0, 6.28), s = rr(.06, .09); h.in(x, y + .014, z, a); for (let j = 0; j < 26; j++) { const f = Math.sqrt((j + .5) / 26), e = j * 2.4, k = rr(.92, 1.06); h.push(Math.cos(e) * f * s, .012 * f * f, Math.sin(e) * f * s * .55, 0, 1, 0, 1, 0, 0, s * .17, s * .15, (f > .86 ? 120 : 226) * k, (f > .86 ? 98 : 204) * k, (f > .86 ? 66 : 206) * k, 0, K.BODY, 0); } h.out(); } yield;
    // 鳗躲的那几块石头
    for (const [u, b, r, s] of [[11.45, 3.35, .30, 1], [11.35, 4.15, .34, 2], [11.1, 3.75, .36, 3]]) { const [x, z] = XZ(u, c + b); rock(h, x, height(x, z) + r * .2, z, r * 1.2, r * .8, r, s, [[146, 132, 110], [122, 106, 98], [134, 126, 108]][s - 1], 800, [100, 114, 60], .3); }
    log(h, w, [16.65, c - 5.3, .12], [16.45, c - 2.5, .10], .15, WET); yield; log(h, w, [9.6, c - 4.8, .10], [10.6, c - 2.6, .08], .11, WET); yield;
    yield* plant(Q, S, 1600, 90, (x, z, y, u, v) => y < -.4 && !front(S, u, v) && noise(x * .7, 8, z * .7) > .52, (x, z) => tape(w, x, z, 9, rr(.25, .6), rnd() < .7 ? [104, 142, 66] : [132, 140, 70])); yield* plant(Q, S, 2200, 420, () => 1, (x, z, y) => litter(h, x, y, z, rnd() < .6 ? [132, 98, 56] : [98, 80, 50])); motes(w, 1);
  }
});
