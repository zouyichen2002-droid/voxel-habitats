// 水蝇一伙：水蝇、蛋、幼虫、蛹、水螨、虎甲和它的幼虫。头朝 +z，脚在 y = 0，全都放大了几十倍。
import { K, rr, noise, clamp, mix, ob, bx } from '../base.js';
import { grp, part, line, dk, bug, spider } from './kin.js';
import { meter } from '../../engine/life/kit.js';
import { worm } from './cast.js';
const B = K.BODY;
export { spider };
// 写数的小牌：n 位数，H 字高，lean 往后仰多少
export function card(L, g, n, x, y, z, H = .11, lean = 0, bg = [38, 44, 52], fg = [255, 210, 96]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => { for (let i = -W / 2; i <= W / 2; i += .012) for (let j = -H * .82; j <= H * .82; j += .012) { const e = Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014; q.push(i, j, 0, 0, 0, 1, 1, 0, 0, .0105, .0105, ...(e ? [226, 206, 160] : bg), 0, B, 0); } }, 2048); const d = meter(L.mesh, n, H, fg); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
// 一只水蝇，整只一块网格：暗绿褐的身子，翅平叠在背上，红眼
export const flyQ = (q, s) => {
  const t = s * .20; for (const [z, a] of [[.20, .55], [.04, 0], [-.12, -.55]]) for (const e of [-1, 1]) line(q, [[e * s * .10, t, z * s], [e * s * .30, t * 1.25, (z + a * .20) * s], [e * s * .42, 0, (z + a * .42) * s]], Math.max(.0075, s * .030), [44, 40, 34], .010);
  ob(q, 0, t + s * .05, s * .06, s * .15, s * .13, s * .20, [74, 80, 50], .012); ob(q, 0, t + s * .02, -s * .26, s * .14, s * .11, s * .24, [96, 104, 62], .012); ob(q, 0, t + s * .04, s * .32, s * .13, s * .11, s * .10, [66, 70, 48], .012);
  for (const e of [-1, 1]) { ob(q, e * s * .10, t + s * .07, s * .35, s * .055, s * .065, s * .055, [168, 46, 38], .010); ob(q, e * s * .075, t + s * .150, -s * .22, s * .050, s * .014, s * .32, [168, 178, 168], .011, e * .16); }
};
export const wfly = (L, g, s = .17) => { const o = grp(g), a = grp(o); part(L, a, q => flyQ(q, s), 1024); o.a = a; o.s = s; // 走两步，低一下头
  o.idle = (E, i = 0) => { const t = (E.t * .45 + i * .37) % 1; a.rotation.x = t > .55 && t < .80 ? .22 * Math.sin((t - .55) / .25 * 3.14 * 2) ** 2 : 0; a.position.z = .03 * Math.sin(E.t * .7 + i * 2); a.position.y = 0; }; return o; };
export const EGG = [250, 206, 176];
export const eggQ = (q, x, y, z, s = .03, tilt = .2) => ob(q, x, y + s * .7, z, s * .42, s, s * .42, EGG, .011, 0, tilt, tilt);
// 幼虫：没有脚的软虫，肚子下几对小鼓包，尾巴分叉
export const larva = (L, s = .24) => worm(L, s, s * .115, (t, v) => t < .07 ? [120, 92, 62] : v > .3 && t > .2 ? [128, 120, 70] : Math.floor(t * 18) % 2 ? [226, 216, 180] : [204, 194, 156], { n: 9, seg: .16, sp: .010, fat: t => t < .1 ? .55 : t < .8 ? 1 : 1 - (t - .8) * 3.4, more: q => { for (const e of [-1, 1]) line(q, [[0, .01, -s * .44], [e * s * .09, .03, -s * .62]], .008, [150, 128, 84], .010); for (let i = 0; i < 5; i++) for (const e of [-1, 1]) ob(q, e * s * .06, -s * .10, s * (.26 - i * .14), s * .03, s * .035, s * .03, [214, 202, 164], .010); } });
export const pupa = (L, g, s = .24) => { const o = grp(g); part(L, o, q => { ob(q, 0, s * .17, s * .02, s * .17, s * .17, s * .38, [158, 108, 60], .012); for (let i = -3; i < 4; i++) ob(q, 0, s * .17, i * s * .10, s * .172 * Math.sqrt(1 - (i / 4.2) ** 2), s * .175 * Math.sqrt(1 - (i / 4.2) ** 2), s * .014, [116, 76, 44], .012); for (const e of [-1, 1]) line(q, [[0, s * .12, -s * .34], [e * s * .12, s * .16, -s * .56]], .012, [116, 76, 44], .010); }, 1024); return o; };
export const mite = (L, g, s = .13) => { const o = grp(g); part(L, o, q => { ob(q, 0, s * .42, 0, s * .36, s * .32, s * .42, [222, 48, 36], .011); for (const e of [-1, 1]) { ob(q, e * s * .12, s * .60, s * .30, s * .06, s * .06, s * .06, [60, 14, 16], .009); for (let i = 0; i < 4; i++) line(q, [[e * s * .25, s * .34, s * (.27 - i * .18)], [e * s * .50, s * .40, s * (.42 - i * .27)], [e * s * .62, 0, s * (.50 - i * .32)]], .0085, [160, 34, 28], .010); } }, 1024); return o; };
// 虎甲：大眼，弯钳一样的嘴，细长腿把身子撑得高高的。belly 肚子底下的颜色，dull 就是一只没有花纹的对照模型
export const tiger = (L, g, s = .42, belly = [226, 92, 48], dull = 0) => { const o = grp(g), y = s * .30, bk = dull ? [92, 88, 88] : [70, 74, 56], br = dull ? [92, 88, 88] : [96, 66, 52]; part(L, o, q => {
  for (const [z, a] of [[.16, .50], [.02, -.05], [-.10, -.62]]) for (const e of [-1, 1]) line(q, [[e * s * .10, y, z * s], [e * s * .30, y + s * .13, (z + a * .4) * s], [e * s * .44, 0, (z + a) * s]], Math.max(.009, s * .020), dull ? [70, 66, 66] : [96, 62, 44], .011);
  q.in(0, y + s * .05, -s * .16).ball(s * .17, s * .12, s * .31, 0, .012, (x, v, z) => { const c = v < -.12 ? belly : !dull && Math.abs(x) > .62 && v < .62 ? [240, 232, 208] : !dull && Math.abs(Math.abs(x) - .42) < .15 && Math.abs(z + .1) < .16 ? [240, 232, 208] : mix(bk, br, noise(x * 3, z * 3, 2)); return { c, d: dk(c, .88), k: B, grain: .1, f: 9 }; }).out();
  ob(q, 0, y + s * .06, s * .19, s * .10, s * .09, s * .09, dk(br, .9), .012); ob(q, 0, y + s * .07, s * .33, s * .12, s * .09, s * .08, bk, .012); for (const e of [-1, 1]) { ob(q, e * s * .115, y + s * .09, s * .345, s * .055, s * .060, s * .055, dull ? [60, 56, 58] : [34, 26, 26], .010); line(q, [[e * s * .07, y + s * .03, s * .39], [e * s * .09, y + s * .01, s * .48], [e * s * .01, y + s * .0, s * .53]], Math.max(.009, s * .024), [236, 220, 176], .010); line(q, [[e * s * .06, y + s * .13, s * .38], [e * s * .20, y + s * .26, s * .52]], .008, br, .010); } }, 4096); return o; };
// 虎甲的幼虫：扁圆的头堵住洞口，白身子留在洞里。原点在头顶，身子往下
export const grub = (L, g, s = .5) => { const o = grp(g); part(L, o, q => { for (let i = 0; i < 9; i++) { const f = i / 8; ob(q, .02 * Math.sin(f * 7), -.07 - f * s, 0, .040 - .012 * f, .040, .034, i % 2 ? [236, 220, 188] : [214, 194, 156], .012); } ob(q, .045, -.07 - s * .5, .01, .022, .032, .022, [170, 128, 84], .011); }, 1024); const h = grp(o); part(L, h, q => { ob(q, 0, -.025, 0, .075, .034, .062, [74, 62, 56], .011); for (const e of [-1, 1]) { line(q, [[e * .035, 0, .02], [e * .055, .055, .03], [e * .010, .085, .03]], .011, [214, 176, 110], .010); ob(q, e * .035, .008, .035, .012, .012, .012, [236, 236, 220], .009); } }, 512); o.h = h; return o; };
export { grp, part, line };
