// 挂满的根：从头顶的树枝垂到水里，裹得像一串灯笼。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, hang, lumpy, pipes, crust, SP, scatter, fuzz, motes, litter, brush, halimeda, limb, bark, SOLID } from '../base.js';
const C = 14;
const spots = [
  { id: 'hfull', name: '裹满的根', u: 11.0, v: C - 2.7, ru: .5, rv: .7, rim: -.85, h: 1.0, el: .42, stand: [12.0, C - 1.7] },
  { id: 'hbare', name: '光根和塑料管', u: 12.6, v: C + 1.4, ru: .5, rv: .8, rim: -.85, h: 1.15, el: .42, stand: [13.7, C + 2.5] },
  { id: 'hasc', name: '橙色的疙瘩', u: 15.9, v: C - 3.6, ru: .5, rv: .7, rim: -.90, h: 1.05, el: .42, stand: [16.9, C - 2.6] },
  { id: 'hveil', name: '蒙着红纱的根', u: 15.8, v: C + 4.0, ru: .5, rv: .6, rim: -.90, h: .95, el: .42, stand: [16.7, C + 4.9] }
];
const raw = (x, z, u, v) => lay(x, z, u, v, .8);
const tint = (x, y, z) => mix(soil(x, y, z, P0.silt, { film: .4, fc: [96, 102, 60] }), [104, 82, 58], sm(.48, .66, fbm(x * .7 + 5, 2, z * .7)) * .7);
const PAL = [SP.fire, SP.purple, SP.blue, SP.orange, SP.yellow, SP.grey, SP.green, SP.pink, SP.cream, SP.olive, SP.red];
// 一条根裹几段：颜色随机，根尖常是橙色海鞘
export function dressed(h, u, v, yb = -1.2, o = {}) {
  const [x, z] = XZ(u, v), enc = []; let y = -.40 + rr(0, .12); while (y > yb + .22) { const L = rr(.14, .34), a = PAL[(rnd() * PAL.length) | 0]; if (rnd() < (o.full ?? .86)) enc.push([y, Math.max(yb + .06, y - L), a, rr(.050, .098)]); y -= L * .94; } enc.push([yb + .12, yb - .01, SP.tun, .040]);
  const r = hang(h, x, z, .9, yb, { r: rr(.022, .032), wob: .08, enc }); for (let i = 0; i < 3; i++) { const yy = rr(yb + .15, -.45), p = r.on(yy), a = rr(0, 6.28), t = rnd(); if (t < .4) pipes(h, p[0] + Math.cos(a) * .05, yy, p[2] + Math.sin(a) * .05, 5, .035, .08, SP.purple, { out: [Math.cos(a) * .5, Math.sin(a) * .3] }); else lumpy(h, p[0] + Math.cos(a) * .055, yy, p[2] + Math.sin(a) * .055, rr(.03, .055), rr(.03, .05), rr(.03, .05), PAL[(rnd() * PAL.length) | 0], { osc: 3, sp: .014 }); } return r;
}
const ROOTS = []; // 站位固定，别挡住能凑近看的地方
for (const [u, b] of [[9.2, -5.6], [9.0, -4.1], [9.6, -1.0], [8.9, .8], [9.4, 2.6], [9.1, 4.6], [10.2, 5.7], [11.0, -5.2], [11.6, 4.1], [12.6, -4.9], [13.6, -.6], [14.2, -5.9], [14.4, 1.4], [14.0, 5.9], [15.2, .2], [15.4, -1.4], [16.8, 1.8], [16.6, 6.0], [17.4, -5.6], [17.9, -.6], [10.3, .5], [10.6, 2.7], [18.2, 3.4], [12.0, 5.6], [17.0, -1.6], [8.4, -2.6], [8.2, 3.6], [8.6, 6.2], [8.3, -6.3], [10.0, -3.2], [10.0, 3.9], [13.0, 6.4], [13.2, -6.4], [16.0, -4.9], [18.9, -3.0], [18.6, 1.4], [18.8, 5.2], [18.6, -6.2], [15.0, 6.4], [16.0, -.6], [11.9, -.4], [13.1, 3.2], [14.6, 3.0], [9.5, -.2], [8.0, 1.8]]) ROOTS.push([u, C + b]);
function* build(g, h, w) {
  // 头顶的树枝，从水面外头伸过来
  for (const [a, b] of [[[7.6, -6], [12, 5.5]], [[7.4, 4.6], [17.5, -5.2]], [[7.6, -2.5], [18.6, 3.2]]]) { const p = [0, .35, .7, 1].map(f => { const [x, z] = XZ(lerp(a[0], b[0], f), C + lerp(a[1], b[1], f)); return [x, .95 + .25 * Math.sin(f * 3), z]; }); limb(h, p, .07, .035, bark.red, .040); yield; }
  for (const [u, v] of ROOTS) { dressed(h, u, v, height(...XZ(u, v)) + rr(.12, .45)); yield; }
  // 底下掉下来的海绵、烂叶子、一根根断根
  yield* scatter([7.4, 19.4, C - 6.8, C + 6.8], 400, 46, (x, z, y, u, v) => { if (spots.some(p => Math.hypot(u - p.u, v - p.v) < .7)) return 0; lumpy(h, x, y + .02, z, rr(.05, .13), rr(.03, .07), rr(.05, .12), PAL[(rnd() * PAL.length) | 0], { osc: 5, sp: .016 }); return 1; });
  yield* litter(h, [7, 20, C - 7, C + 7], 9000, 5200, (x, z) => fbm(x * .7 + 5, 2, z * .7) > .44, 1.1);
  yield* fuzz(w, [7.2, 19.6, C - 7, C + 7], 14000, 5200, (x, z) => fbm(x * .8 + 50, 2, z * .8) > .46, { c0: [74, 82, 46], c1: [134, 140, 80], L: [.02, .06] });
  yield* scatter([7.6, 19.2, C - 6.8, C + 6.8], 900, 150, (x, z, y, u, v) => { if (noise(x * .6 + 3, 8, z * .6) < .5) return 0; rnd() < .5 ? brush(w, x, z, rr(.07, .13)) : halimeda(w, x, z, 7, rr(.08, .15)); return 1; });
  motes(w, this, 620);
}
export default { id: 'hang', name: '挂满的根', start: [13.8, C - .2], spots, lights: [], raw, tint, grain: softGrain, build };
