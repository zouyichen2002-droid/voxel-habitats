// 橙毯子和棕席子两块地共用的：数字牌、镜子里的画、冬天发绿的一层、小壳虫。
import { XZ, height, rnd, rr, noise, sm, matc, T, wetD, streak, fill, K, plant, ob, bx as box0, inSpot } from '../base.js';
import { meter, lit } from '../../engine/life/kit.js';
import { Cloud } from '../../engine/splat.js';
import { grp, part, glowing, pen } from './kin.js';
const B = K.BODY;
// 按正中间放的方盒子（公共的那个 y 是底）
export const bx = (q, x, y, z, w, h, d, c, sp) => box0(q, x, y - h / 2, z, w, h, d, c, sp);
// 一块小黑牌，n 位数
export const card = (L, g, n, x, y, z, H = .10, tilt = 0, col) => { const o = grp(g, x, y, z); o.rotation.x = -tilt; part(L, o, q => { bx(q, 0, 0, -.022, H * (n * .84 + .62), H * 1.75, .022, [246, 238, 214], .013); bx(q, 0, 0, -.008, H * (n * .84 + .36), H * 1.45, .016, [34, 38, 44], .013); }, 512); const d = meter(L.mesh, n, H, col); d.m.position.set(0, -H * .5, .018); o.add(d.m); o.set = d.set; return o; };
export const inLens = (L, g, f, k = .85) => glowing(L, g, q => f(pen(q)), k);
// 凑近看的地方，公共那层冬天的绿不铺，这里补上细的一层
export function* greens(w, S, skip = () => 0) { let n = 0; const s = .05; for (const p of S) for (let u = p.u - p.ru * 1.12; u < p.u + p.ru * 1.12; u += s) { if (++n % 6 === 0) yield; for (let v = p.v - p.rv * 1.12; v < p.v + p.rv * 1.12; v += s) { if (Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) > 1.12 || wetD(u, v) < .04 || fill(u, v) > -8 || skip(u, v)) continue; const [x, z] = XZ(u, v), st = streak(u, v), c = matc(T(u, v) + (st - .5) * 13, .85); for (const [a, b] of [[.76 + .08 * st, 0], [0, .24 + .08 * st]]) { w.when(a, b); w.push(x, height(x, z) + .022, z, 0, 1, 0, .707, 0, .707, .046, .046, ...c, 1, K.LEAF, 0); w.when(); } } } }
// 干边上翘起来的旧席子、碎硅华
export function* scraps(h, R, S, n = 50, skip = () => 0) {
  yield* plant(R, S, 1500, n, (x, z, y, u, v) => { const q = wetD(u, v); return !skip(u, v) && !inSpot(S, u, v, 2.1) && q < -.02 && q > -.5 && fill(u, v) < -8; }, (x, z, y) => { const c = [[176, 142, 108], [204, 180, 148], [146, 108, 78]][rnd() * 3 | 0], r = rr(.05, .11), a = rr(0, 6.28); for (let i = -2; i <= 2; i++) ob(h, x + Math.cos(a) * i * r * .4, y + .02 + .018 * i * i * .5, z + Math.sin(a) * i * r * .4, r * .32, .016, r * .5, c, .026, -a); }, .1);
  yield* plant(R, S, 1200, n * .7 | 0, (x, z, y, u, v) => !skip(u, v) && !inSpot(S, u, v, 1.9) && wetD(u, v) < -.35 && fill(u, v) < -8 && noise(u * .6, 3, v * .6) > .46, (x, z, y) => ob(h, x, y + .015, z, rr(.05, .13), rr(.025, .06), rr(.05, .11), [[250, 246, 236], [214, 204, 190], [190, 182, 172]][rnd() * 3 | 0], .032, rr(0, 3)), .1);
}
// 介形虫：两片壳夹成的豆子，头朝 +z
export const shell = (q, s, c = [214, 176, 104]) => { ob(q, -s * .16, s * .34, 0, s * .22, s * .34, s * .52, c, s * .13); ob(q, s * .16, s * .34, 0, s * .22, s * .34, s * .52, c.map(v => v * .84), s * .13); ob(q, 0, s * .56, s * .30, s * .12, s * .10, s * .10, [40, 30, 28], s * .11); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) ob(q, e * s * (.08 + .10 * i), s * .22, s * (.52 + .09 * i), s * .06, s * .06, s * .10, [240, 222, 176], s * .10); };
