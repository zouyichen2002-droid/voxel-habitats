// 花瓣和叶子：一整片连着的曲面，不是一把圆点。f(t, a) 给位置，t 从根到尖 0…1，a 从左边到右边 -1…1；col(t, a) 给颜色，空就不画
import { K, rr, lerp, clamp, mix, m } from '../base.js';
import { strand } from '../../engine/life/kit.js';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(...a) || 1e-6;
export function petal(q, f, nt, na, col, o = {}) {
  const up = o.up || [0, .55, .8], bl = o.flat ?? .45, k = K.BODY;
  for (let i = 0; i < nt; i++) for (let j = 0; j < na; j++) { const t = (i + .5 + rr(-.3, .3)) / nt, a = clamp((j + .5 + rr(-.3, .3)) / na) * 2 - 1, c = col(t, a); if (!c) continue; const p = f(t, a), dt = sub(f(t + .5 / nt, a), f(t - .5 / nt, a)), da = sub(f(t, a + 1 / na), f(t, a - 1 / na)), lt = len(dt), la = len(da); let n = [dt[1] * da[2] - dt[2] * da[1], dt[2] * da[0] - dt[0] * da[2], dt[0] * da[1] - dt[1] * da[0]]; const l = len(n), s = n[0] * up[0] + n[1] * up[1] + n[2] * up[2] < 0 ? -1 : 1; n = n.map((v, x) => lerp(v / l * s, up[x], bl)); const e = rr(.975, 1.025); q.push(...p, ...n, dt[0] / lt, dt[1] / lt, dt[2] / lt, Math.max(.0022, lt * 1.12), Math.max(.0020, la * 1.12), c[0] * e, c[1] * e, c[2] * e, 0, k, 0); }
}
const pw = (v, p) => Math.pow(Math.max(0, v), p);
/* 水芋的苞片：卵形，展开，尖上拉出一条小尾巴，两边和尖头往后翻。根在原点，往上长 */
export function spathe(q, s, col, H = .16) {
  strand(q, [[0, -H, .012 * s], [.004, -H * .5, .006 * s], [0, -.045 * s, 0]], .0085 * s, [116, 138, 74], K.BODY, .009);
  const L = .235 * s, W = .086 * s, w = t => Math.max(W * pw(Math.sin(3.1416 * Math.min(1, pw(t / .90, .60))), .80), t > .1 ? .0042 * s * (1.15 - t) * 2 : 0), base = mix(col, [150, 170, 104], .55), vein = mix(col, [146, 160, 116], .42), dark = mix(col, [120, 122, 108], .34);
  petal(q, (t, a) => { const back = -.030 - .055 * t * t - .05 * pw(t - .72, 1.4) * 2.4, x = a * w(t) + .010 * s * pw((t - .84) / .16, 2), cup = .034 * a * a * pw(1 - t * 1.9, 1) - .030 * a * a * a * a * clamp(t * 2.2); return [x, -.050 * s + L * t, (back + cup) * s]; }, 62, 34, (t, a) => { const v = Math.abs(Math.sin(a * 11 * (1 - .15 * t))) < .15 && Math.abs(a) < .93, e = Math.abs(a); let c = mix(col, base, clamp(1 - t * 5.5)); if (v) c = mix(c, vein, .45 * (1 - t * .5)); c = mix(c, dark, clamp((e - .55) * 1.1) * .55 + (a > 0 ? .10 * a : 0)); if (t > .90) c = mix(c, [138, 158, 90], clamp((t - .90) * 9) * .75); return c; });
}
/* 中间那根棒子：一粒粒小花按螺旋排着，每粒是个绿疙瘩，边上冒几根带黄粉的蕊。red 是结了果子的样子 */
export function spadix(q, s, col, red) {
  strand(q, [[0, -.045 * s, .002 * s], [0, .012 * s, .012 * s]], .0085 * s, mix(col, [108, 130, 66], .6), K.BODY, .007);
  const n = red ? 64 : 104, H = .090 * s, R = (red ? .023 : .0165) * s; for (let i = 0; i < n; i++) { const f = (i + .5) / n, a = i * 2.39996, r = R * pw(Math.sin(Math.min(3.05, .55 + f * 2.45)), .6), X = Math.cos(a), Z = Math.sin(a), y = .004 * s + f * H, z = .014 * s; if (red) { const p = .0092 * s; q.push(X * r, y, Z * r + z, X, .3, Z, 0, 1, 0, p, p, col[0] * .72, col[1] * .6, col[2] * .6, 0, K.BODY, 0); q.push(X * (r + p * .4), y + p * .2, Z * (r + p * .4) + z, X, .5, Z + .2, 0, 1, 0, p * .68, p * .68, col[0], col[1], col[2], 0, K.BODY, 0); q.push(X * (r + p * .8), y + p * .5, Z * (r + p * .8) + z, 0, .6, .8, 0, 1, 0, p * .22, p * .22, 236, 170, 150, 0, K.BODY, 0); } else { const p = .0056 * s; q.push(X * r, y, Z * r + z, X, .2, Z, 0, 1, 0, p * 1.05, p * 1.05, col[0] * .62, col[1] * .62, col[2] * .55, 0, K.BODY, 0); q.push(X * (r + p * .5), y + p * .15, Z * (r + p * .5) + z, X, .5, Z + .2, 0, 1, 0, p * .62, p * .62, col[0] * 1.08, col[1] * 1.04, col[2], 0, K.BODY, 0); for (const e of [-1, 1]) { const b = a + e * .30; q.push(Math.cos(b) * (r + p * .7), y + p * .75 * e, Math.sin(b) * (r + p * .7) + z, X, .4, Z + .3, 0, 1, 0, p * .27, p * .27, 220, 206, 132, 0, K.BODY, 0); } } }
}
/* 心形的叶子：叶柄接在凹口上，往 +z 长，正面朝 +y */
export function heartleaf(q, L, col, o = {}) {
  const W = L * (o.w || .46), lite = mix(col, [168, 184, 110], .38), dk = mix(col, [34, 52, 30], .35), T = t => -.26 + 1.26 * t, w = v => v < 0 ? W * (1 + v * .1) : W * pw(1 - v, .62) * (1 + .62 * v);
  petal(q, (t, a) => { const v = T(t), x = a * w(v); return [x, L * (.10 * Math.abs(a) * (1 - v * .6) - .16 * v * v - .02 * Math.sin(a * 9 + v * 4)), v * L]; }, 30, 22, (t, a) => { const v = T(t), e = Math.abs(a); if (v < 0 && (e < .10 - v * 1.5 || (e - .52) ** 2 / .23 + (v / .26) ** 2 > 1)) return null; const rib = e < .06, side = Math.abs(Math.sin((v - e * e * .5) * 15)) < .13; let c = mix(col, lite, clamp(.5 + a * .55) * .5); if (rib || side) c = mix(c, rib ? lite : dk, rib ? .7 : .35); return e > .93 ? mix(c, dk, .4) : c; }, { up: [0, .9, .4], flat: .4 });
}
/* 蔓越莓的小革质叶：两头圆，边往下卷，正面一道亮光 */
export function crleaf(q, L, col, und = [150, 160, 128]) {
  const W = L * .21; petal(q, (t, a) => [a * W * pw(Math.sin(3.1416 * clamp(t * .94 + .04)), .42), L * .03 - W * .42 * a * a * a * a - L * .05 * t * t, t * L], 9, 7, (t, a) => { const e = Math.abs(a); return e < .16 ? mix(col, [44, 58, 32], .35) : a < -.2 && a > -.72 && t > .15 && t < .85 ? mix(col, [196, 206, 158], .46) : e > .84 ? mix(col, und, .30) : col; }, { up: [0, .9, .4], flat: .3 });
}
// 贴着苔藓爬的藤：P 是一串 [x, z]，g(x, z) 给地面高。返回一路上的点，好往上挂花和果子
export function creeper(q, P, g, o = {}) {
  const S = [], st = .012, lift = o.lift ?? .030; for (let i = 1; i < P.length; i++) { const A = P[Math.max(0, i - 2)], B = P[i - 1], C = P[i], D = P[Math.min(P.length - 1, i + 1)], n = Math.max(2, Math.round(Math.hypot(C[0] - B[0], C[1] - B[1]) / st)); for (let j = 0; j < n; j++) { const t = j / n, h = u => .5 * (2 * B[u] + (C[u] - A[u]) * t + (2 * A[u] - 5 * B[u] + 4 * C[u] - D[u]) * t * t + (3 * B[u] - A[u] - 3 * C[u] + D[u]) * t * t * t); const x = h(0), z = h(1); S.push([x, g(x, z) + lift + .007 * Math.sin(S.length * .19), z]); } }
  strand(q, S, (o.w || .0036) * 1.25, o.c || [116, 62, 44], K.BODY, .009); const every = o.every || 2, L0 = o.L || .043; for (let i = 1, k = 0; i < S.length - 1; i += every, k++) { const a = Math.atan2(S[i + 1][0] - S[i][0], S[i + 1][2] - S[i][2]) + (k % 2 ? 1 : -1) * rr(.85, 1.25), L = L0 * rr(.8, 1.12) * (i > S.length - 8 ? .7 : 1), c = o.leaf || [82, 108, 54], n = o.young && i > S.length - 12 ? [138, 92, 56] : c; q.in(...S[i], a, rr(-.30, -.05)); crleaf(q, L, n.map(v => v * rr(.88, 1.1))); q.out(); }
  return S;
}
// 蔓越莓的花：细梗弯下来，四片粉瓣往后翻到底，中间一根尖尖的蕊往下戳。s 是放大多少
export function cranflower(q, x, y, z, s = 1, d = 1) {
  const X = x + .034 * s * d, Y = y + .098 * s; strand(q, [[x, y, z], [x + .004 * d, y + .07 * s, z], [x + .014 * s * d, y + .118 * s, z + .004], [x + .028 * s * d, y + .120 * s, z + .008], [X, Y + .006 * s, z + .012]], .0024 * s, [168, 82, 72], K.BODY, .006);
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + .5, C = Math.cos(a), S = Math.sin(a); petal(q, (t, b) => { const r = (.005 + .021 * Math.sin(t * 2.3)) * s, h = (.058 * t * t - .003) * s, w = .0082 * s * Math.sin(3.0 * Math.min(1, t * .8 + .2)); return [X + C * r - S * b * w, Y + h, z + .014 + S * r + C * b * w]; }, 9, 5, (t, b) => mix([236, 138, 140], [244, 188, 178], clamp(t * 1.2 - Math.abs(b) * .3)), { up: [0, .6, .8], flat: .85 }); }
  strand(q, [[X, Y, z + .014], [X + .002 * d, Y - .020 * s, z + .016]], .0066 * s, [120, 44, 40], K.BODY, .005); strand(q, [[X + .002 * d, Y - .020 * s, z + .016], [X + .004 * d, Y - .046 * s, z + .019]], .0042 * s, [168, 84, 44], K.BODY, .005);
}
// 一颗圆果子：暗红，一侧发暗，左上有一小块亮
export function berry(q, x, y, z, r, c = [164, 26, 36]) {
  const M = v => ({ c: v, d: v, k: K.BODY, grain: .03, f: 5 }); q.in(x, y + r, z).ball(r, r * .95, r, 0, r * .20, (a, b, d) => { const l = clamp((-.35 * a + .62 * b + .70 * d) * .5 + .5); return M(l > .90 ? mix(c, [236, 120, 104], .55) : l > .72 ? mix(c, [206, 62, 56], .45) : l < .30 ? mix(c, [58, 10, 22], .6) : mix(c, [100, 14, 26], (.72 - l) * .8)); }).out(); q.push(x - r * .30, y + r * 1.62, z + r * .72, -.2, .6, .75, 1, 0, 0, r * .17, r * .12, 250, 222, 208, 0, K.BODY, 0); q.push(x + r * .2, y + r * 1.97, z, 0, 1, .2, 1, 0, 0, r * .16, r * .16, 74, 34, 30, 0, K.BODY, 0);
}
