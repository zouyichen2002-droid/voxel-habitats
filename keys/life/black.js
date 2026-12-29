// 黑红树泥滩的住户和道具：三种招潮蟹、树蟹、咖啡豆螺、呼吸根、叶子。头朝 +z，脚在 y = 0。都放大了画。
import { K, m, ob, bx, rr, noise, mix } from '../base.js';
import { G, crab, part, grp, line } from './kin.js';
const B = K.BODY;
// 沙地招潮蟹：背上一块紫斑。sh 从 0（晒得发白）到 1（凉得发深）
export const pugi = (L, s = .24, sh = .35) => { const f = (a, b) => mix(a, b, sh), g = crab(L, s, { c: f([250, 236, 212], [122, 92, 92]), cc: f([255, 250, 232], [214, 176, 140]), cl: [.36, 1.0], lc: f([232, 208, 176], [116, 84, 76]) }); part(L, g.b, q => { ob(q, 0, s * .50, s * .02, s * .30, s * .07, s * .22, f([178, 96, 210], [92, 34, 122]), .013); }, 256); return g; };
// 泥滩招潮蟹：灰扑扑，大螯淡橙黄
export const rapax = (L, s = .25) => crab(L, s, { c: [132, 132, 134], mark: [104, 104, 108], cc: [250, 194, 116], cl: [.36, 1.05], lc: [116, 112, 110] });
// 白螯的一种：浅黄绿的身子和腿，又白又光的大螯
export const speci = (L, s = .20) => crab(L, s, { c: [158, 170, 98], cc: [255, 255, 255], cl: [.36, 1.2], lc: [186, 184, 122] });
// 树蟹：方壳，斑斑点点的褐绿
export function arat(L, s = .24) { const g = crab(L, s, { sq: 1, c: [86, 82, 48], cc: [150, 92, 50], cl: [.42, .42], lc: [176, 112, 58], eye: .5, w: .46, d: .42 }); part(L, g.b, q => { for (let i = 0; i < 14; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 14); ob(q, Math.cos(a) * r * s * .36, s * .49, Math.sin(a) * r * s * .34, s * .045, s * .02, s * .045, i % 2 ? [214, 190, 104] : [52, 48, 32], .012); } }, 256); return g; }
// 咖啡豆螺：正面朝 +z，头朝上，壳顶朝下。dot 壳上点的颜料
export function beans(L, s = .17, dot) { const g = G(); part(L, g, q => { q.in(0, -s * .06, s * .16).ball(s * .30, s * .46, s * .27, 0, .0125, (x, y, z) => m(Math.abs(Math.sin(y * 5.2 + .6)) < .34 ? [244, 214, 154] : y < -.72 ? [92, 56, 38] : [146, 84, 46])).out(); ob(q, 0, s * .10, -s * .06, s * .20, s * .50, s * .08, [176, 156, 134], .0125); for (const e of [-1, 1]) line(q, [[e * s * .08, s * .52, -s * .02], [e * s * .17, s * .72, s * .04]], .008, [120, 100, 86], .011); if (dot) ob(q, 0, 0, s * .43, s * .13, s * .13, s * .05, dot, .0125); }, 1024); return g; }
// 一根呼吸根
export const pnm = (q, x, y, z, H, r = .02, sp = .0135) => { const n = Math.ceil(H / sp); for (let i = 0; i < n; i++) { const f = i / n, R = r * (1 - .30 * f); ob(q, x, y + sp * i, z, R, sp * .9, R, f > .84 ? [196, 172, 136] : i % 5 === 4 ? [98, 82, 70] : [126, 106, 88], sp); } };
// 立着朝 +z 的圆片
export const disk = (q, x, y, r, c, z = .02, sp = .0135, ry = r) => { for (let X = -r; X <= r; X += sp) for (let Y = -ry; Y <= ry; Y += sp) { if (Math.hypot(X / r, Y / ry) > 1) continue; const k = rr(.96, 1.04), C = typeof c === 'function' ? c(X / r, Y / ry) : c; if (C) q.push(x + X, y + Y, z, 0, 0, 1, 1, 0, 0, sp * .7, sp * .7, C[0] * k, C[1] * k, C[2] * k, 0, B, 0); } };
// 平躺朝上的圆片，y 由 gy(x, z) 给
export const flatd = (q, x, z, r, c, gy, sp = .0165, rz = r) => { for (let X = -r; X <= r; X += sp) for (let Z = -rz; Z <= rz; Z += sp) { const f = Math.hypot(X / r, Z / rz); if (f > 1 - .12 * noise(X * 9 + x, 3, Z * 9)) continue; const k = rr(.95, 1.05), C = typeof c === 'function' ? c(X / r, Z / rz, f) : c; if (C) q.push(x + X, gy(x + X, z + Z), z + Z, 0, 1, 0, 1, 0, 0, sp * .7, sp * .7, C[0] * k, C[1] * k, C[2] * k, 0, B, 0); } };
// 叶子的格子：竖着朝 +z，柄在下。每格 [x, y, 是不是脉]
export function cells(H, W, sp = .0135) { const A = []; for (let y = 0; y <= H; y += sp) { const f = y / H, w = W * Math.pow(Math.sin(3.14 * Math.min(1, f * .92 + .04)), .65); for (let i = -Math.round(w / sp); i <= Math.round(w / sp); i++) { const x = i * sp, v = i === 0 || Math.abs(((y - Math.abs(x) * .8) / (H / 6)) % 1) < sp / (H / 6) * .9; A.push([x, y, v]); } } return A; }
export const dab = (q, x, y, z, c, sp = .0135) => q.push(x, y, z, 0, 0, 1, 1, 0, 0, sp * .7, sp * .7, ...c, 0, B, 0);
