// 河里看不见的住户，都放大几千到几万倍做成方块模型；还有几样这条河专用的小道具。平躺在 x、z 平面上，y 朝上。
import { part, grp, show, size, glowing } from './tool.js';
import { K, rr, rnd, m, lerp, clamp, mix, noise, ob, bx } from '../base.js';
import { strand } from '../../engine/life/kit.js';
import { meter } from '../../engine/life/kit.js';
import { worm } from './cast.js';
export const P = { grn: [104, 196, 66], lgrn: [178, 226, 92], dgrn: [48, 128, 56], teal: [54, 168, 160], pink: [244, 150, 170], orng: [246, 148, 52], cream: [252, 242, 214], red: [226, 62, 48], wine: [156, 32, 46], brn: [186, 122, 50], gold: [246, 200, 84], sky: [130, 210, 236], white: [252, 252, 246], vio: [176, 124, 206], steel: [120, 126, 140], ink: [46, 38, 46] };
const sp0 = s => Math.max(.011, s * .06);
// 一扇窗：贴着水面或地面的一圈浅色，把水擦开一块，里头放大了看
export const win = (L, g, rx = .66, rz = .42, col = [250, 196, 128], y = .02, o = {}) => part(L, g, q => { const sp = .022, n = Math.round(3.2 * rx * rz / sp / sp / 2.2); for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / n), k = r > .94 ? 1 : .96 + .08 * noise(Math.cos(a) * r * 5, 1, Math.sin(a) * r * 5), c = r > .94 ? o.rim || P.cream : col; q.push((o.x || 0) + Math.cos(a) * r * rx, y + (r > .94 ? .015 : 0), (o.z || 0) + Math.sin(a) * r * rz, 0, 1, 0, 1, 0, 0, sp, sp, c[0] * k, c[1] * k, c[2] * k, 0, K.BODY, 0); } }, 4096);
// 一根棒（细菌）：沿 x，两头圆
export const rod = (q, x, y, z, l, r, c, a = 0, sp) => { const n = Math.max(2, Math.round(l / r / .7)), s = sp || Math.max(.011, r * .5); for (let i = 0; i < n; i++) { const t = (i / (n - 1) - .5) * l; ob(q, x + Math.cos(a) * t, y, z + Math.sin(a) * t, r, r, r, c, s); } };
// 菌丝
export const hypha = (q, p, c = P.cream, w = .013) => strand(q, p, w, c, K.BODY, .011);
// 会亮的小数码：写字用
export const digit = (L, g, n, H, x, y, z, tilt = -.86, col = [255, 120, 60]) => { const o = grp(g, x, y, z), d = meter(L.mesh, n, H, col); const b = part(L, o, q => bx(q, 0, H * .10 - H * .3, -.016, H * (.84 * n + .5), H * 1.6, .014, [44, 38, 44], .013), 512); b.position.y = 0; o.add(d.m); o.rotation.x = tilt; o.set = v => d.set(v); return o; };
// 箭头，沿 +x
export const arrow = (L, g, l = .2, c = P.gold, w = .022) => { const o = grp(g); part(L, o, q => { bx(q, -l * .1, 0, 0, l * .7, .02, w, c, .012); for (let i = 0; i < 4; i++) bx(q, l * (.28 + i * .06), 0, 0, l * .07, .02, w * (3.4 - i * .9), c, .012); }, 256); return o; };
export { strand, worm, ob, bx };
export { pen } from './cast.js';
