// 泥炭陡坎：几千年的根毡被水切成一面墙，墙上的小眼往外冒硫化氢，白羽毛就站在眼边上。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, bumps, soil, C as P0, lumpy, scatter, fuzz, motes, litter, brush, halimeda, root, SP, hang, crust } from '../base.js';
const C = -14;
export const face = v => 11.0 + .45 * Math.sin((v - C) * .55) + .12 * Math.sin((v - C) * 1.7); // 墙在哪条 u 上
const spots = [
  { id: 'wzoo', name: '白羽毛', u: face(C - 2.2) + .05, v: C - 2.2, ru: .4, rv: .6, rim: -1.10, h: .80, el: .34, stand: [face(C - 2.2) + 1.1, C - 1.3] },
  { id: 'whole', name: '墙上的小眼', u: face(C + 1.6) + .05, v: C + 1.6, ru: .4, rv: .6, rim: -1.12, h: .80, el: .34, stand: [face(C + 1.6) + 1.1, C + 2.5] },
  { id: 'wfoot', name: '坎脚的白霜', u: 12.5, v: C + 4.6, ru: .6, rv: .8, rim: -1.80, h: 1.0, el: .70, stand: [13.3, C + 5.4] }
];
const raw = (x, z, u, v) => { const top = lay(x, z, Math.min(u, 9.6), v, .7) , f = face(v), e = (noise(x * 5, 2, z * 5) - .5) * .06; const bot = -1.82 + bumps(x, z, .5) + .05 * sm(1.2, .2, u - f); return lerp(Math.min(top, -.42), bot, sm(f - .22 + e, f + .20 + e, u)); };
export const frost = (x, z, u, v) => sm(1.35, .5, u - face(v)) * sm(.10, .30, u - face(v)) * sm(.44, .58, noise(x * 2.2 + 8, 3, z * 2.2) * .7 + noise(x * 7, 5, z * 7) * .3 + (Math.hypot(u - 12.5, v - C - 4.6) < .75 ? .22 : 0));
const tint = (x, y, z, ny, lv, u, v) => {
  const L = noise(x * 1.2, y * 14, z * 1.2), n = fbm(x * 2.4, y * 6, z * 2.4); let peat = mix([128, 92, 62], [80, 58, 44], sm(.3, .7, n * .6 + L * .4)); if (L > .66) peat = mix(peat, [164, 124, 82], .5); const hole = noise(x * 9 + 3, y * 11, z * 9); if (hole < .19 && ny < .7) peat = mix(peat, [34, 26, 22], .8);
  const silt = soil(x, y, z, [[132, 120, 96], [96, 88, 70]], { film: .3 }), top = mix(soil(x, y, z, P0.peat, { film: .2 }), [92, 110, 52], sm(.42, .6, fbm(x * 1.2 + 9, 2, z * 1.2)) * .8); let c = y > -.60 ? mix(peat, top, sm(.6, .85, ny)) : ny > .75 && y < -1.45 ? silt : peat; if (y < -1.4 && ny > .6) c = mix(mix(c, [46, 42, 40], sm(.1, .6, frost(x, z, u, v))), [216, 214, 202], sm(.35, .75, frost(x, z, u, v))); return c;
};
const grain = (o, x, z, u, v, y) => { o.bx = (noise(x * 12, y * 12, z * 12) - .5) * .55; o.bz = (noise(x * 12 + 30, y * 12, z * 12) - .5) * .55; };
function* build(g, h, w) {
  // 墙面上支棱出来的烂根须
  yield* scatter([10.2, 11.8, C - 6.9, C + 6.9], 14000, 2300, (x, z, y, u, v) => { if (y > -.50 || y < -1.76) return 0; const L = rr(.04, .16), k = rr(.75, 1.2), a = rr(-.5, .5), t = noise(x * 3, y * 4, z * 3) > .6; for (let i = 0; i < 4; i++) { const f = (i + .5) / 4; h.push(x + (.7 + a) * L * f, y - L * f * f * .7, z + (.7 - a) * L * f, .4, .5, .4, .7 + a, -f, .7 - a, L / 4 * .8, .0052, (t ? 164 : 108) * k, (t ? 124 : 74) * k, (t ? 84 : 50) * k, 0, K.HARD, 0); } return 1; });
  // 断在墙里的粗根
  for (let i = 0; i < 26; i++) { const v = C + rr(-6.6, 6.6), y = rr(-1.6, -.55), u = face(v), [x, z] = XZ(u - .12, v), [x2, z2] = XZ(u + rr(.15, .42), v + rr(-.2, .2)); if (Math.abs(v - C + 2.2) < .6 || Math.abs(v - C - 1.6) < .6) continue; root(h, [[x, y, z], [(x + x2) / 2, y + .02, (z + z2) / 2], [x2, y - rr(.05, .25), z2]], rr(.016, .034), .014, () => [112, 82, 58], .024); } yield;
  // 墙边的黄球海绵、紫海绵
  for (let i = 0; i < 34; i++) { const v = C + rr(-6.5, 6.5), y = rr(-1.55, -.60), [x, z] = XZ(face(v) + .06, v); if (Math.abs(v - C + 2.2) < .55 || Math.abs(v - C - 1.6) < .55) continue; const r = rr(.035, .085); lumpy(h, x, y, z, r, r, r, [SP.yellow, SP.yellow, SP.purple, SP.orange, SP.green, SP.cream][i % 6], { osc: 6, sp: .015 }); } yield;
  // 坎顶的短藻、小根
  yield* fuzz(w, [7, 11.2, C - 7, C + 7], 16000, 5200, (x, z, y) => y > -.62 && fbm(x * 1.1 + 9, 2, z * 1.1) > .40, { c0: [58, 78, 36], c1: [118, 146, 66], L: [.03, .09] });
  yield* scatter([7.4, 10.6, C - 6.8, C + 6.8], 600, 90, (x, z, y) => { if (y < -.6) return 0; halimeda(w, x, z, 8, rr(.08, .16)); return 1; });
  yield* litter(h, [11.4, 20, C - 7, C + 7], 9000, 3600, (x, z, y, u, v) => fbm(x * .8 + 2, 3, z * .8) > .5 && u - face(v) > .8, 1.1);
  yield* scatter([12, 19.4, C - 6.8, C + 6.8], 1600, 260, (x, z, y, u, v) => { if (noise(x * .6 + 13, 8, z * .6) < .46 || Math.hypot(u - 12.5, v - C - 4.6) < 1.1) return 0; rnd() < .6 ? brush(w, x, z, rr(.07, .14)) : halimeda(w, x, z, 8, rr(.09, .17)); return 1; });
  yield* fuzz(w, [12, 20, C - 7, C + 7], 12000, 4200, (x, z, y, u, v) => frost(x, z, u, v) < .1 && fbm(x * .9 + 70, 2, z * .9) > .46, { c0: [78, 80, 48], c1: [136, 134, 84], L: [.02, .055] });
  // 白霜上一根根的白丝
  yield* fuzz(w, [11.2, 12.8, C - 7, C + 7], 9000, 1500, (x, z, y, u, v) => frost(x, z, u, v) > .55 && Math.hypot(u - 12.5, v - C - 4.6) > .5, { c0: [196, 196, 184], c1: [232, 232, 220], L: [.01, .03], n: 6 });
  motes(w, this, 560, -1.7, -.3);
}
export default { id: 'wall', name: '泥炭陡坎', start: [13.6, C - .2], spots, lights: [{ p: (() => { const [x, z] = XZ(face(C - 2.2) + 1.1, C - 2.0); return [x, -.75, z]; })(), c: [4.6, 4.0, 3.0], r: 3.6, on: n => 1 - .45 * n }, { p: (() => { const [x, z] = XZ(face(C + 1.6) + 1.1, C + 1.8); return [x, -.75, z]; })(), c: [4.6, 4.0, 3.0], r: 3.6, on: n => 1 - .45 * n }], raw, tint, grain, rock: 1, build };
