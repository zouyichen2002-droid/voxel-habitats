// 红树外缘的住户和道具：褐鹈鹕、白色的大蓝鹭、红树苗、死树活树、温度计。头朝 +z，脚在 y = 0。都放大了画。
import { K, m, ob, bx, rr, noise, mix, lerp, clamp, bush, GREEN, limb } from '../base.js';
import { G, part, grp, line, show, pt3 } from './kin.js';
import { cells, dab } from './black.js';
const B = K.BODY, WH = [252, 252, 248], WH2 = [226, 232, 236];
// 褐鹈鹕：灰褐的身子，白脖子，黄头顶，一张大长嘴。up(k) 站起来、张翅膀
export function pelican(L, s = .5) {
  const g = G(), b = g.b = grp(g, 0, s * .20, 0), sp = .0145, BR = [128, 112, 98], BR2 = [88, 78, 72];
  part(L, b, q => { q.in(0, 0, 0, 0, .16).ball(s * .21, s * .20, s * .40, 0, sp, (x, y, z) => m(y < -.3 ? [92, 76, 66] : Math.sin(z * 15 + x * 3) > .45 ? [176, 160, 142] : BR)).out(); bx(q, 0, -s * .02, -s * .44, s * .20, s * .05, s * .16, BR2, sp); }, 4096);
  g.n = grp(b, 0, s * .06, s * .30); part(L, g.n, q => { const P = [[0, 0, 0], [0, s * .10, s * .12], [0, s * .24, s * .10], [0, s * .36, s * .06], [0, s * .46, s * .10]]; for (let i = 0; i < 26; i++) { const f = i / 25 * 4, j = Math.min(3, f | 0), t = f - j, r = s * (.095 - .035 * i / 25); ob(q, 0, lerp(P[j][1], P[j + 1][1], t), lerp(P[j][2], P[j + 1][2], t), r, r, r, i < 3 ? BR : WH, sp); }
    ob(q, 0, s * .51, s * .13, s * .082, s * .078, s * .10, [255, 222, 120], sp); for (const e of [-1, 1]) ob(q, e * s * .076, s * .52, s * .16, s * .022, s * .026, s * .024, [40, 60, 90], .012);
    for (let i = 0; i < 30; i++) { const f = i / 29, z = s * (.20 + .56 * f), y = s * (.50 - .24 * f); ob(q, 0, y, z, s * (.040 - .012 * f), s * .020, s * .02, f > .92 ? [236, 120, 70] : [206, 184, 146], sp); const p = s * .085 * Math.sin(3.1 * Math.min(1, f * 1.05 + .1)); if (f < .9) ob(q, 0, y - p * .75, z - s * .01, s * .030, p * .7, s * .02, [112, 92, 84], sp); } }, 4096);
  g.w = [-1, 1].map(e => { const o = grp(b, e * s * .17, s * .10, s * .14); part(L, o, q => { for (let i = 0; i < 60; i++) for (let j = 0; j < 40; j++) { const x = i / 60 * s * .86, z = -j / 40 * s * .36, f = i / 60; if (-z > s * (.36 - .16 * f) || (f > .72 && -z > s * .12 && (j / 5 | 0) % 2)) continue; q.push(e * x, .05 * s * Math.sin(f * 3.1), z - s * .10 * f * f, 0, 1, 0, 1, 0, 0, .0105, .0105, ...(-z > s * .24 - .1 * f || f > .75 ? BR2 : Math.floor(f * 12) % 2 ? [168, 152, 134] : BR), 0, B, 0); } }, 2600); o.e = e; return o; });
  g.f = grp(b); part(L, g.f, q => { for (const e of [-1, 1]) q.in(e * s * .19, s * .04, -s * .10, 0, .16).ball(s * .06, s * .13, s * .34, 0, sp, (x, y, z) => m(z < -.35 ? BR2 : Math.sin(z * 13) > .3 ? [178, 164, 146] : [140, 124, 108])).out(); }, 2048);
  g.l = grp(g); part(L, g.l, q => { for (const e of [-1, 1]) { line(q, [[e * s * .08, s * .24, 0], [e * s * .08, .01, .02]], .016, [70, 66, 66], .0145); bx(q, e * s * .08, .008, s * .08, s * .12, .016, s * .16, [70, 66, 66], .0145); } }, 256);
  g.up = (k, t = 0) => { b.position.y = s * (.16 + .20 * k); b.rotation.x = -.30 * k; show(g.l, k > .2); g.l.scale.y = Math.max(.1, k); const w = k > .25; show(g.f, !w); for (const o of g.w) { show(o, w); o.rotation.z = o.e * (.25 + .55 * k + .22 * Math.sin(t * 7) * k); o.scale.x = Math.max(.1, k); } }; g.up(0); return g;
}
// 大蓝鹭的白色型：全白，黄嘴黄腿。strike(k) 脖子往前下方伸
export function heron(L, s = 1) {
  const g = G(), sp = .0145, YL = [240, 186, 62], hy = s * .44, b = g.b = grp(g, 0, hy, 0); part(L, b, q => { q.in(0, s * .05, 0, 0, -.35).ball(s * .085, s * .095, s * .22, 0, sp, (x, y, z) => m(y < -.4 ? WH2 : WH)).out(); for (let i = 0; i < 5; i++) line(q, [[(i - 2) * s * .02, s * .02, -s * .14], [(i - 2) * s * .025, -s * .07, -s * .27]], .015, i % 2 ? WH2 : WH, .0145); }, 2048);
  const head = q => { ob(q, 0, 0, s * .02, s * .040, s * .038, s * .062, WH, .0135); line(q, [[0, .0, s * .07], [0, -s * .012, s * .27]], s * .021, YL, .0135); for (const e of [-1, 1]) ob(q, e * s * .036, s * .012, s * .052, .012, .012, .013, [30, 26, 24], .0115); line(q, [[0, s * .03, -s * .04], [0, s * .0, -s * .14]], .012, WH, .013); };
  const nk = (P, r) => { const o = grp(b, 0, s * .12, s * .16); part(L, o, q => { for (let i = 1; i < P.length; i++) line(q, [P[i - 1], P[i]], r, WH, .0135); }, 1024); o.h = grp(o, ...P[P.length - 1]); part(L, o.h, head, 1024); return o; }, S = a => a.map(v => v * s);
  g.a = nk([S([0, 0, 0]), S([0, .12, .08]), S([0, .24, .02]), S([0, .36, .04]), S([0, .44, .10])], s * .028); g.c = nk([S([0, 0, 0]), S([0, .06, .14]), S([0, -.02, .30]), S([0, -.18, .40])], s * .028); g.c.h.rotation.x = .75;
  g.l = [-1, 1].map(e => { const o = grp(g, e * s * .045, hy, -s * .01); part(L, o, q => { line(q, [[0, 0, 0], [0, -hy * .48, -s * .02], [0, -hy + .012, 0]], .0165, YL, .0145); for (const a of [-.5, 0, .5]) line(q, [[0, -hy + .012, 0], [Math.sin(a) * .07, -hy + .012, Math.cos(a) * .08]], .011, YL, .0125); }, 256); o.e = e; return o; });
  g.strike = k => { show(g.a, k < .5); show(g.c, k >= .5); }; g.walk = t => g.l.forEach(o => { o.rotation.x = .38 * Math.sin(t + (o.e > 0 ? 0 : 3.14)); }); g.strike(0); return g;
}
export const minnow = (q, s) => { ob(q, 0, 0, 0, s * .16, s * .22, s * .5, [170, 206, 216], .0125); ob(q, 0, 0, -s * .62, s * .06, s * .26, s * .16, [120, 160, 176], .0125); ob(q, 0, s * .1, s * .26, s * .19, .010, .010, [20, 20, 26], .0115); };
// 红树苗：一根绿褐的长胚轴，尖头在 y = 0。H 多长
export const seedl = (q, H, r = .024, sp = .0135) => { for (let y = 0; y < H; y += sp) { const f = y / H, R = r * Math.min(1, .35 + f * 3.2) * (1 - .35 * Math.max(0, f - .6)); ob(q, 0, y, 0, R, sp * .8, R, f < .10 ? [96, 66, 46] : f > .92 ? [150, 92, 58] : f < .5 ? [128, 124, 66] : [112, 156, 70], sp); } };
export const plate = (q, x, y, z, H, W, c, d, tilt = 0, sp = .0135) => { const C = Math.cos(tilt), S = Math.sin(tilt); for (const [a, b, v] of cells(H, W, sp)) dab(q, x + a * C + b * S, y + b * C - a * S, z + .02 * Math.sin(b * 8), v ? d : c, sp * 1.25); };
// 一棵细红树：拱根、细干、顶上一团叶。死的只剩灰白的干和枝。画在原点，正面朝 +z
export function minitree(q, H, dead, i = 0) {
  const c = dead ? [190, 184, 176] : [146, 112, 92], d = dead ? [146, 140, 134] : [112, 82, 70], sp = .0145, y0 = .24, w = .03 * Math.sin(i * 2.3);
  for (const [a, l] of [[-.10, .02], [.10, .03], [-.04, .10], [.05, -.08]]) line(q, [[0, y0, 0], [a * .7, y0 * .72, l * .7], [a, -.02, l]], .014, d, sp); line(q, [[0, y0 - .02, 0], [w, H * .6, 0], [w * .5, H, 0]], dead ? .032 : .026, c, sp);
  if (dead) { for (const [y, a, u] of [[.52, -.10, .14], [.64, .11, .12], [.78, -.09, .13], [.88, .07, .12]]) { line(q, [[w, H * y, 0], [a, H * y + u * .6, .01], [a * 1.15, H * y + u, .01]], .019, c, sp); } }
  else for (const [x, y, z, r] of [[0, .96, 0, .13], [-.08, .82, .04, .10], [.09, .80, .02, .10], [.01, .74, .07, .085]]) for (let k = 0, n = Math.round(r * r * 9000); k < n; k++) { const e = k * 2.4, h = 1 - 2 * (k + .5) / n, f = Math.sqrt(1 - h * h), X = Math.cos(e) * f, Z = Math.sin(e) * f, t = noise(X * 3 + i, h * 3, Z * 3); q.push(x + w + X * r, H * y + h * r * .75, z + Z * r, X, h, Z, 1, 0, 0, .0165, .0165, ...(t > .62 ? [196, 214, 88] : h > .1 ? [104, 172, 66] : [52, 122, 54]), 0, B, 0); }
}
// 温度计。球在下，set(f) 红柱多高，0 到 1
export const thermo = (L, g, x, y, z, H, lean, c = [236, 66, 44]) => { const o = grp(g, x, y, z); o.rotation.x = -lean; part(L, o, q => { bx(q, 0, 0, -.012, .080, H + .05, .016, [252, 250, 240], .0145); ob(q, 0, 0, .008, .038, .038, .020, c, .0125); for (let i = 1; i < 7; i++) bx(q, .026, H * i / 6.5, .004, .024, .010, .010, [84, 84, 90], .010); }, 1024); const b = grp(o, -.008, .02, .010); part(L, b, q => bx(q, 0, 0, .006, .032, 1, .020, c, .032), 512); o.set = f => { b.scale.y = Math.max(.03, H * f); }; return o; };
export { GREEN };
