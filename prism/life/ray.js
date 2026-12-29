// ray 和 fan 两块地共用：一条条水沟怎么走、水温怎么排，还有牌子、水珠、摊开的一块席子。
import { K, clamp, lerp, mix, matc, rr } from '../base.js';
import { meter } from '../../engine/life/kit.js';
import { grp, part, kids, ob, show, bx } from './kin.js';
const B = K.BODY;
// 离一条折线多远（除以半宽），走到第几成。P 里每个点 [u, b, 半宽]
export const near = (P, u, b) => { let e = 99, s = 0, x = 0; for (let i = 1; i < P.length; i++) { const [a, c, w] = P[i - 1], [f, g, W] = P[i], t = clamp(((u - a) * (f - a) + (b - c) * (g - c)) / ((f - a) ** 2 + (g - c) ** 2)), q = Math.hypot(u - lerp(a, f, t), b - lerp(c, g, t)) / lerp(w, W, t); if (q < e) { e = q; s = (i - 1 + t) / (P.length - 1); x = lerp(w, W, t); } } return [e, s, x]; };
// 沿着几个点走到 f（0 到 1）那儿，按每段的长短分
export const along = (P, f) => { const L = P.slice(1).map((p, i) => Math.hypot(...p.map((v, k) => v - P[i][k]))); let d = clamp(f) * L.reduce((a, b) => a + b, 0), i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const t = clamp(d / (L[i] || 1)); return P[i].map((v, k) => lerp(v, P[i + 1][k], t)); };
// 平摊的一片：f(x, z) 给 [高, 颜色]，给空就不画
export const plate = (q, x0, x1, z0, z1, f, sp = .017) => { for (let z = z0; z <= z1; z += sp) for (let x = x0; x <= x1; x += sp) { const r = f(x, z); if (!r) continue; const k = rr(.96, 1.04); q.push(x, r[0], z, 0, 1, 0, 1, 0, 0, sp * .62, sp * .62, r[1][0] * k, r[1][1] * k, r[1][2] * k, 0, B, 0); } };
export const drops = (L, g, n, r = .013, c = [[226, 246, 250], [150, 214, 232]]) => kids(L, g, n, (q, i) => ob(q, 0, 0, 0, r, r, r, c[i % c.length], r), 16);
// 一串水珠顺着 P 流。on 是开着没有，v 多快
export const run = (D, E, P, on, v = .3, w = .02) => { for (const o of D) { const f = (E.t * v * (.85 + .3 * o.e) + o.f) % 1, p = along(P, f); show(o, on); if (on) o.position.set(p[0] + (o.e - .5) * w * 2, p[1] + .012, p[2] + (((o.i * .37) % 1) - .5) * w * 2); } };
// 数字牌
export function card(L, g, n, x, y, z, H = .11, lean = 0, fg = [255, 210, 96], bg = [38, 44, 52]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => { for (let i = -W / 2; i <= W / 2; i += .012) for (let j = -H * .82; j <= H * .82; j += .012) { const e = Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014; q.push(i, j, 0, 0, 0, 1, 1, 0, 0, .0105, .0105, ...(e ? [226, 206, 160] : bg), 0, B, 0); } }, 2048); const d = meter(L.mesh, n, H, fg); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
// 一排小圆点，过一天（或一周）亮一个
export const days = (L, g, n, x, y, z, gap = .07) => { const a = Array.from({ length: n }, (_, i) => { const o = grp(g, x + (i - (n - 1) / 2) * gap, y, z); part(L, o, q => ob(q, 0, 0, 0, .022, .016, .022, [176, 168, 156], .012), 64); const l = grp(o, 0, .012, 0); part(L, l, q => ob(q, 0, 0, 0, .024, .018, .024, [255, 196, 58], .012), 64); o.l = l; return o; }); a.go = k => a.forEach((o, i) => show(o.l, k * n >= i + .9)); return a; };
export const pebble = (q, r, c = [150, 144, 140]) => { ob(q, 0, r * .55, 0, r, r * .62, r * .85, c, .014); ob(q, r * .3, r * .9, r * .1, r * .5, r * .3, r * .45, c.map(v => v * 1.12), .014); };
// 冬天：自己加的热水沟，公共的雪不认得，会盖上去。这里在雪上面再铺一层偏绿的席子。T(u, b) 给水温，不在沟里就给 0
export function* thaw(w, S, R, c, T, inSpot, XZ, height, T2) { const B = .10; let n = 0; for (let u = R[0] + B / 2; u < R[1]; u += B) { if (++n % 3 === 0) yield; for (let b = -7 + B / 2; b < 7; b += B) { let t = T(u, b), up = .14; if (!t && T2) { t = T2(u, b); up = .03; } if (!t || inSpot(S, u, c + b, 1.13)) continue; const [x, z] = XZ(u, c + b), y = height(x, z), k = rr(.95, 1.05); for (const [p, q] of [[.80, 0], [0, .285]]) { w.when(p, q); w.push(x, y + up, z, 0, 1, 0, .707, 0, .707, .082, .082, ...matc(t, .92).map(v => v * k), 1, K.LEAF, 0); w.when(); } } } }
