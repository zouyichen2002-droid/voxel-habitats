// 泥炭洞：沟水在拐弯的地方把坎子底下掏空了。顶揭开了前半截，好看清里头。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, bumps, soil, C as P0, lumpy, scatter, fuzz, motes, litter, brush, halimeda, root, SP, hang, pipes } from '../base.js';
const C = 0;
export const face = v => { const b = v - C; return 10.7 + .28 * Math.sin(b * .5 + 2.2) - 2.15 * Math.exp(-(((b + .2) / 1.75) ** 4)) - .75 * Math.exp(-(((b - 4.9) / 1.1) ** 2)); };
export const FLOOR = -1.70;
// 洞顶是一片斜面：外头高，里头低
export const roof = (u, v) => lerp(-1.02, -.50, sm(8.55, 10.0, u)) + .05 * Math.sin(v * 2.1) + (noise(u * 2.2, v * 2.2, 4) - .5) * .10;
const spots = [
  { id: 'cmouth', name: '洞口的光边', u: 9.5, v: C - .1, ru: .5, rv: .9, rim: -1.05, h: 1.55, el: .16, stand: [11.4, C + 1.3] },
  { id: 'croof', name: '洞顶', u: 9.35, v: C - .55, ru: .4, rv: .5, rim: -.86, h: .85, el: .12, stand: [10.8, C + .35] },
  { id: 'croot', name: '从洞顶长下来的根', u: 9.9, v: C + .95, ru: .4, rv: .5, rim: -1.05, h: 1.0, el: .20, stand: [11.0, C + 1.85] },
  { id: 'cfloor', name: '洞底的软泥', u: 10.3, v: C - .7, ru: .5, rv: .7, rim: -1.62, h: 1.05, el: .50, stand: [11.4, C + .2] }
];
const raw = (x, z, u, v) => { const top = Math.min(lay(x, z, Math.min(u, 8.2), v, .6), -.40), f = face(v), e = (noise(x * 5, 2, z * 5) - .5) * .06, bot = FLOOR + bumps(x, z, .45) * sm(9, 12, u); return lerp(top, bot, sm(f - .20 + e, f + .16 + e, u)); };
const peat = (x, y, z) => { const L = noise(x * 1.2, y * 14, z * 1.2), n = fbm(x * 2.4, y * 6, z * 2.4), c = mix([92, 66, 46], [48, 36, 30], sm(.3, .7, n * .6 + L * .4)); return L > .66 ? mix(c, [126, 94, 64], .5) : c; };
const SPG = [SP.orange, SP.yellow, SP.green, SP.purple, SP.pink, SP.cream, SP.fire, SP.blue];
const tint = (x, y, z, ny, lv, u, v) => { const silt = soil(x, y, z, [[136, 122, 98], [98, 88, 72]], { film: .1 }), b = v - C, inCave = Math.abs(b + .2) < 1.7 && u < 10.4; let c = y > -.60 ? mix(peat(x, y, z), [88, 108, 50], sm(.42, .6, fbm(x * 1.2 + 9, 2, z * 1.2)) * sm(.6, .85, ny) * .9) : ny > .75 && y < -1.4 ? silt : peat(x, y, z); if (ny < .72 && y < -.5) { const n = noise(x * 2.1 + 5, y * 2.6, z * 2.1); if (!inCave) { c = mix(c, [74, 98, 44], sm(.40, .56, noise(x * 3, y * 3, z * 3 + 7)) * sm(-1.6, -.8, y) * .85); if (y < -1.38) c = mix(c, [18, 15, 14], .8); } else if (n > .42 && y > -1.6) c = mix(c, SPG[(n * 23 | 0) % 8], sm(.42, .47, n) * .9); } return c; };
const grain = (o, x, z, u, v, y) => { o.bx = (noise(x * 12, y * 12, z * 12) - .5) * .5; o.bz = (noise(x * 12 + 30, y * 12, z * 12) - .5) * .5; };
export const LUMPS = []; // 洞顶上的海绵，夜里点灯时照着再画一份会亮的
function* build(g, h, w) {
  // 洞顶：只留里头半截，切口露出根毡
  const sp = .019; for (let v = C - 2.15; v < C + 1.85; v += sp) { for (let u = 8.10; u < 9.95 + .10 * Math.sin(v * 3); u += sp) { const [x, z] = XZ(u + rr(-.007, .007), v + rr(-.007, .007)), y = roof(u, v), H0 = height(x, z), e = .03, gu = (roof(u + e, v) - roof(u - e, v)) / (2 * e), gv = (roof(u, v + e) - roof(u, v - e)) / (2 * e), l = Math.hypot(gu, 1, gv), k = rr(.86, 1.08);
    // 底面：两层错开叠着，缝里透不出光
    if (y > H0 + .02) { const c = peat(x, y, z); h.push(x, y, z, (gu + gv) * .707 / l, -1 / l, (gu - gv) * .707 / l, .707, 0, -.707, sp * 1.75, sp * 1.75, c[0] * k, c[1] * k, c[2] * k, 0, K.HARD, 0); h.push(x + sp * .5, y + .022, z + sp * .3, .1, -1, .1, .707, 0, -.707, sp * 1.9, sp * 1.9, 46, 36, 30, 0, K.HARD, 0); }
    // 顶面：跟坎顶一样平，把洞顶后头那块盖严
    const t = -.41 + (noise(x * 4, 1, z * 4) - .5) * .05; if (t > H0 - .04) { const gr = sm(.35, .6, fbm(x * 1.2 + 9, 2, z * 1.2)); h.push(x, t, z, rr(-.2, .2), 1, rr(-.2, .2), .707, 0, -.707, sp * 1.75, sp * 1.75, lerp(92, 92, gr) * k, lerp(72, 108, gr) * k, lerp(50, 54, gr) * k, 0, K.HARD, 0); if (rnd() < .30) { const L = rr(.03, .09), a = rr(0, 6.28), T = rr(.82, 1.12); for (let i = 0; i < 2; i++) { const f = (i + .5) / 2; w.push(x + Math.cos(a) * L * f * .4, t + L * f, z + Math.sin(a) * L * f * .4, 0, 1, 0, Math.cos(a) * .4, 1, Math.sin(a) * .4, L * .34, .007, lerp(58, 118, f) * T, lerp(78, 146, f) * T, lerp(36, 66, f) * T, 1, K.GRASS, L * f); } } } }
    const ue = 9.95 + .10 * Math.sin(v * 3), [X, Z] = XZ(ue, v); for (let y = roof(ue, v) - .01; y < -.39; y += .014) { const c = peat(X, y, Z), k = rr(.9, 1.15); h.push(X, y, Z, .7, .1, .7, .707, 0, -.707, sp * 1.4, .017, c[0] * k, c[1] * k, c[2] * k, 0, K.HARD, 0); } } yield;
  // 顶上、后墙上的海绵和海鞘
  LUMPS.length = 0; const keep = (u, v) => Math.hypot(u - 9.35, v - C + .95) > .26 && Math.hypot(u - 9.5, v - C + .25) > .22; for (let i = 0, n = 0; i < 900 && n < 64; i++) { const u = rr(8.75, 9.9), v = C + rr(-1.75, 1.45), y = roof(u, v), [x, z] = XZ(u, v), R = rr(.06, .15); if (!keep(u, v) || LUMPS.some(q => Math.hypot(q[0] - x, q[2] - z) < (q[3] + R) * .74)) continue; const col = SPG[(noise(x * 1.3, 4, z * 1.3) * 5 + rnd() * 5 | 0) % 8]; LUMPS.push([x, y - .012, z, R, col, n]); n++; if (n % 5 === 4) pipes(h, x, y - .09, z, 6, R * .7, .07, col); else lumpy(h, x, y - .012, z, R, R * .42, R, col, { osc: 6, sp: .015, seed: n }); if (n % 8 === 0) yield; }
  for (let i = 0; i < 46; i++) { const v = C + rr(-1.7, 1.5), y = rr(-1.56, -1.02), [x, z] = XZ(face(v) + .05, v), R = rr(.05, .12), col = SPG[rnd() * 8 | 0]; lumpy(h, x, y, z, R, R * .8, R, col, { osc: 5, sp: .016 }); } yield;
  // 洞底：掉下来的海绵、贝壳、断根
  for (let i = 0; i < 26; i++) { const u = rr(9.6, 11.4), v = C + rr(-1.7, 1.3); if (Math.hypot(u - 10.3, v - C + .9) < .32) continue; const [x, z] = XZ(u, v), y = height(x, z); if (y > -1.5) continue; lumpy(h, x, y + .015, z, rr(.04, .09), rr(.025, .05), rr(.04, .08), i % 3 ? SPG[i % 8] : [214, 204, 178], { osc: i % 3 ? 4 : 0, sp: .015 }); }
  yield* litter(h, [9.4, 11.8, C - 2, C + 1.6], 600, 200, (x, z, y, u, v) => y < -1.5 && Math.hypot(u - 10.3, v - C + .9) > .3, 1);
  // 洞外头的墙：绿藻，几条垂根
  yield* scatter([9.4, 11.4, C - 6.9, C + 6.9], 14000, 1700, (x, z, y, u, v) => { if (y > -.50 || y < -1.6 || (Math.abs(v - C + .2) < 1.9 && u < 10.3)) return 0; const L = rr(.03, .13), k = rr(.75, 1.15), gr = y > -1.2 && noise(x * 3, y * 3, z * 3 + 7) > .46; for (let i = 0; i < 3; i++) { const f = (i + .5) / 3; h.push(x + .7 * L * f, y - L * f * f * .7, z + .7 * L * f, .4, .5, .4, .7, -f, .7, L / 3 * .8, gr ? .009 : .0052, (gr ? 86 : 118) * k, (gr ? 122 : 82) * k, (gr ? 50 : 54) * k, 0, K.HARD, 0); } return 1; });
  for (const [u, b] of [[11.2, -2.7], [11.5, -4.4], [11.3, 2.6], [11.6, 4.2], [11.0, -5.8], [12.6, -2.4], [12.8, 3.6], [11.3, 6.1]]) { const [x, z] = XZ(u, C + b); hang(h, x, z, .8, rr(-1.45, -1.05), { r: .020, enc: [[-.5, rr(-.75, -.65), SPG[rnd() * 8 | 0], .05], [-.80, -1.0, SPG[rnd() * 8 | 0], .045]] }); } yield;
  // 三根标杆：直的地方、拐弯的地方
  for (const b of [-5.3, -3.0, 4.9]) { const [x, z] = XZ(face(C + b) + .42, C + b); h.in(x, height(x, z) - .02, z).cyl(.017, .015, 1.0, { c: [226, 214, 180], d: [198, 184, 150], grain: .08 }, .018).in(0, .82, 0).cyl(.0175, .0175, .10, { c: [204, 74, 50] }, .016, 0).out().out(); }
  yield* fuzz(w, [7, 11, C - 7, C + 7], 15000, 4600, (x, z, y) => y > -.62 && fbm(x * 1.1 + 9, 2, z * 1.1) > .40, { c0: [58, 78, 36], c1: [118, 146, 66], L: [.03, .09] });
  yield* scatter([7.4, 10.4, C - 6.8, C + 6.8], 500, 70, (x, z, y) => { if (y < -.6) return 0; halimeda(w, x, z, 8, rr(.08, .16)); return 1; });
  yield* litter(h, [11.2, 20, C - 7, C + 7], 9000, 3200, (x, z, y, u, v) => fbm(x * .8 + 2, 3, z * .8) > .5, 1.1);
  yield* scatter([12, 19.4, C - 6.8, C + 6.8], 1600, 240, (x, z, y, u, v) => { if (noise(x * .6 + 13, 8, z * .6) < .46) return 0; rnd() < .6 ? brush(w, x, z, rr(.07, .14)) : halimeda(w, x, z, 8, rr(.09, .17)); return 1; });
  yield* fuzz(w, [11.6, 20, C - 7, C + 7], 12000, 4400, (x, z) => fbm(x * .9 + 70, 2, z * .9) > .44, { c0: [78, 80, 48], c1: [136, 134, 84], L: [.02, .055] });
  yield* scatter([12, 19, C - 6.6, C + 6.6], 300, 26, (x, z, y) => { lumpy(h, x, y + .02, z, rr(.05, .12), rr(.03, .07), rr(.05, .11), SPG[rnd() * 8 | 0], { osc: 5, sp: .016 }); return 1; });
  motes(w, this, 520, -1.6, -.3);
}
export default { id: 'cave', name: '泥炭洞', start: [13.2, C + .4], spots, lights: [{ p: (() => { const [x, z] = XZ(10.7, C - .9); return [x, -1.02, z]; })(), c: [4.4, 4.2, 3.4], r: 3.0, on: n => .9 - .75 * n }, { p: (() => { const [x, z] = XZ(10.9, C + 1.1); return [x, -.95, z]; })(), c: [4.0, 3.6, 2.8], r: 2.8, on: n => .9 - .75 * n }], raw, tint, grain, rock: 1, build };
