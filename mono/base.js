// 莫诺湖共用的东西：一整片往湖里斜下去的岸、颜色，石灰华、浮石、蒿子、盐草，和水边跟着湖面走的那道泡沫。
import { K, rnd, rr, noise, fbm, sm, Cloud } from '../engine/splat.js';
import { XZ, UV, height, normal, mix, lerp, clamp, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { bush, limb } from '../engine/land.js';
import { dialOf, yOf } from './config.js';
export { dialOf, yOf };

export const col = k => -42 + 14 * k, row = r => -14 + 14 * r;
/* ---------- 地势：从老岸线一路斜到湖里 ---------- */
const P = [[-24, 4.0], [-21, 3.62], [-14, 2.78], [-9, 2.12], [-7, 1.72], [-4, .98], [-1, .56], [2, .18], [4.5, -.16], [7, -.52], [10, -.92], [14, -1.38], [18, -1.86], [22, -2.26], [26, -2.5]];
export const land = u => { if (u <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (u < P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (u - a) / (c - a); } return P[P.length - 1][1]; };
export const ground = (x, z, u, k = 1) => land(u + (fbm(x * .11 + 3, 1, z * .11) - .5) * 3.2 * k) + ((fbm(x * .5, 4, z * .5) - .5) * .16 + (noise(x * 1.9, 5, z * 1.9) - .5) * .035) * k;
/* ---------- 底色：上头黄褐，老岸线一道道泛白，水边湿，水下灰绿 ---------- */
export function skin(x, y, z, ny = 1) {
  const a = fbm(x * .55, 1, z * .55), b = fbm(x * 1.6 + 9, 2, z * 1.6), j = y + (a - .5) * .42, r = noise(x * .35 + 5, j * 6.5, z * .35);
  let c = mix([166, 158, 140], [138, 129, 112], sm(.36, .64, b)); c = mix(c, [150, 130, 102], sm(2.0, 2.7, j) * .9); c = mix(c, [124, 107, 84], sm(2.6, 3.3, j) * sm(.42, .6, b) * .6);
  c = mix(c, [198, 194, 184], sm(.52, .72, r) * sm(2.25, 1.7, j) * sm(.06, .30, j) * .75); c = mix(c, [114, 112, 96], sm(.26, .04, j) * .85);
  c = mix(c, b > .5 ? [116, 120, 78] : [96, 104, 74], sm(.02, -.30, j) * .85); c = mix(c, [72, 86, 66], sm(-1.0, -2.1, j) * .75); return mix(c, [104, 98, 86], sm(.86, .6, ny) * .5);
}
export const soft = [168, 158, 136];
/* ---------- 石灰华：一根竖着的管子往外长，长成疙疙瘩瘩的塔 ---------- */
// 颜色：顶上灰白，往下米黄带锈，缝和窝是暗的，水面以下蒙一层灰绿
export function tufaCol(x, y, z, dent, ny, o = {}) {
  const a = fbm(x * 1.3 + 7, y * 1.1, z * 1.3), b = noise(x * 5.5, y * 5.5, z * 5.5), j = y + (a - .5) * .5; let c = mix([190, 184, 168], [164, 154, 132], sm(.36, .62, a)); c = mix(c, [160, 152, 138], sm(.52, .74, b) * .7);
  c = mix(c, [178, 138, 96], sm(.50, .68, fbm(x * 2.1 + 20, y * 1.6, z * 2.1)) * sm(1.3, .1, j) * .75); c = mix(c, [132, 134, 96], sm(.10, -.30, j) * (o.fresh ? .25 : .72)); if (ny > .55) c = mix(c, [206, 203, 192], (ny - .55) * 1.1 * sm(-.3, .2, y)); if (o.fresh) c = mix(c, [246, 244, 234], o.fresh * sm(.3, .9, (y - o.y0) / o.H + (b - .5) * .6));
  return mix(c, [72, 64, 54], clamp(dent) * .85);
}
// 一根柱子：底在 y0，顶在 y1，底粗 R。o.open 是断了顶，露出中间的管子（半径 open）
export function column(g, x, z, y0, y1, R, sd, o = {}) {
  const sp = o.sp || .025, H = y1 - y0, Rt = R * (o.top ?? .55), cap = o.open ? 0 : Rt * .75, body = H - cap, T = body + cap * 1.5, q = 1 / Math.max(R, .1), lum = o.lump ?? 1;
  const at = (a, t) => {
    const cx = Math.cos(a), cz = Math.sin(a); let r, y; if (t < body || !cap) { const f = t / Math.max(body, .01); r = lerp(R * (1 + .30 * (1 - f) ** 4), Rt, f ** 1.15); y = t; } else { const e = Math.min(1, (t - body) / (cap * 1.5)) * 1.5708; r = Rt * Math.cos(e); y = body + cap * Math.sin(e); }
    const n1 = noise(cx * R * 3.2 + sd, y * 2.6 + sd, cz * R * 3.2), n2 = noise(cx * R * 9 + sd, y * 8.5, cz * R * 9 + sd), n3 = noise(cx * R * 26 + sd, y * 25, cz * R * 26), hole = sm(.70, .80, noise(cx * R * 11 + sd * 2, y * 10 + 4, cz * R * 11)); // 三层疙瘩，再挖几个窝
    const k = Math.min(1, r / Rt + .15); r = r * (.66 + .62 * n1 * lum) + ((Math.abs(n2 - .5) * -.16 + .06) * lum + (n3 - .5) * .032 - hole * .075) * k; const w = .05 * Math.sin(y * 2.1 + sd);
    return [x + cx * Math.max(r, .002) + w, y0 + y + (n2 - .5) * .05 * (t > body ? 1 : 0), z + cz * Math.max(r, .002) - w * .6, hole * .9 + sm(.10, .02, Math.abs(n2 - .5)) * .35 + sm(.45, .3, n3) * .25];
  };
  for (let t = sp / 2; t < T; t += sp * .92) {
    const rr0 = t < body ? lerp(R * 1.2, Rt, t / body) : Rt * Math.cos((t - body) / (cap * 1.5) * 1.5708), n = Math.max(5, Math.round(6.2832 * rr0 * 1.02 / sp)), of = rnd() * 6; for (let i = 0; i < n; i++) {
      const a = of + (i + rnd() * .5) / n * 6.2832, p = at(a, t); if (p[1] < height(p[0], p[2]) - .02) continue; const e = .022, da = e * Math.min(4, q), A = at(a + da, t), B = at(a - da, t), C = at(a, Math.min(T, t + e)), D = at(a, Math.max(0, t - e)), ax = A[0] - B[0], ay = A[1] - B[1], az = A[2] - B[2], bx = C[0] - D[0], by = C[1] - D[1], bz = C[2] - D[2];
      let nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const c = (o.col || tufaCol)(p[0], p[1], p[2], p[3], ny, { ...o, y0, H }), j = rr(.94, 1.06), la = Math.hypot(ax, ay, az) || 1; g.push(p[0], p[1], p[2], nx, ny, nz, ax / la, ay / la, az / la, sp * 1.28, sp * 1.28, c[0] * j, c[1] * j, c[2] * j, 8, K.HARD, 0);
    }
  }
  if (o.open) { const r0 = o.open, deep = Math.min(H * .7, .7), n = Math.round(6.283 * r0 / sp); for (let y = 0; y < deep; y += sp) for (let i = 0; i < n; i++) { const a = (i + rnd() * .4) / n * 6.283, cx = Math.cos(a), cz = Math.sin(a), ring = Math.sin(y * 60 + noise(cx * 2, y * 9, cz * 2) * 5) > .1, k = (1 - .8 * y / deep) * (ring ? 1 : .8); g.push(x + cx * r0, y1 - y - .01, z + cz * r0, -cx, .15, -cz, -cz, 0, cx, sp * 1.2, sp * 1.2, 214 * k, 196 * k, 160 * k, 8, K.HARD, 0); } // 管子的内壁，一圈一圈
    for (let q2 = 0; q2 < 7; q2++) { const r = lerp(r0, Rt * 1.02, (q2 + .5) / 7), m = Math.round(6.283 * r / sp); for (let i = 0; i < m; i++) { const a = (i + rnd() * .5) / m * 6.283, w = 1 + (noise(Math.cos(a) * 1.8 + sd, 2, Math.sin(a) * 1.8) - .5) * .5 * (q2 / 7), X = Math.cos(a) * r * w, Z = Math.sin(a) * r * w, k = (q2 % 2 ? .74 : .92) * rr(.88, 1.05) * (.7 + .5 * noise(X * 16, 5, Z * 16)); g.push(x + X, y1 + .02 - (q2 / 7) ** 2 * .06 + (noise(X * 9 + sd, 1, Z * 9) - .5) * .16, z + Z, X * .5, 1, Z * .5, 1, 0, 0, sp * 1.3, sp * 1.3, 206 * k, 192 * k, 164 * k, 8, K.HARD, 0); } } }
}
// 一座塔：一根主柱，四周挤着几根矮的。u v 在哪，H 露出多高，R 多粗
export function* tufa(g, u, v, H, R, sd, n = 4, o = {}) {
  const [x, z] = XZ(u, v), y = height(x, z) - .10; column(g, x, z, y, y + H + .10, R, sd, o); SOLID.push({ x, z, r: R * .95 }); yield;
  for (let i = 0; i < n; i++) { const a = i * 2.4 + sd, d = R * rr(.72, 1.12), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, h = H * rr(o.lo ?? .30, o.hi ?? .80), r = R * rr(.42, .66), Y = height(X, Z) - .10; column(g, X, Z, Y, Y + h, r, sd * 3 + i * 7.7, { ...o, open: 0 }); if (d > R * .8) SOLID.push({ x: X, z: Z, r: r * .85 }); yield; }
}
// 大塔：几根尖柱子挤在一起，一根高过一根
export const spire = (g, u, v, H, R, sd, n = 5, o = {}) => tufa(g, u, v, H, R, sd, n, { sp: .039, top: .26, lump: 1.12, lo: .42, hi: .82, ...o });
// 搭在两座塔中间的拱：一串疙瘩从 a 弯到 b（[u, v, y]），中间拱起 up 米
export function* arch(g, a, b, up, r, sd) { const n = Math.ceil((Math.hypot(a[0] - b[0], a[1] - b[1]) + up * 1.6) / (r * .62)); for (let i = 0; i <= n; i++) { const f = i / n, [x, z] = XZ(lerp(a[0], b[0], f), lerp(a[1], b[1], f)), k = r * (.86 + .34 * noise(i * .9, sd, 3)) * (1 + .35 * Math.abs(f - .5) * 2); knob(g, x, lerp(a[2], b[2], f) + up * Math.max(0, Math.sin(f * 3.1416)) ** .8, z, k * 1.1, k, k * 1.1, sd + i * 3.7, tufaCol, .032); if (i % 4 === 3) yield; } }
// 已经画好的石头，在 (v, 高 y) 这一处朝镜头鼓到哪（u）。动物和晶体要贴着它长
export const front = (g, u, v, y, r = .05) => { let b = u; for (let i = 0; i < g.n; i++) { const o = i * 20, f = g.f, U = (f[o] + f[o + 2]) * .70711, V = (f[o] - f[o + 2]) * .70711; if (Math.abs(V - v) < r && Math.abs(f[o + 1] - y) < r && Math.abs(U - u) < 1.2 && U > b) b = U; } return b; };
// 散在地上的小石灰华块
export const lumps = (g, R, tries, max, ok, a = .03, b = .09) => scatter(R, tries, max, (x, z, y, u, v) => { if (!ok(x, z, y, u, v)) return 0; const r = rr(a, b); knob(g, x, y + r * .25, z, r, r * rr(.6, .9), r * rr(.8, 1.1), rnd() * 99); return 1; });
export function knob(g, x, y, z, rx, ry, rz, sd, C = tufaCol, sp = .021, kind = K.HARD) { const N = Math.max(14, Math.round(4 * Math.PI * Math.pow(rx * ry * rz, 2 / 3) / sp / sp * 1.25)); for (let i = 0; i < N; i++) { const b = 1 - 2 * (i + .5) / N, q = Math.sqrt(1 - b * b), t = i * 2.39996, a = Math.cos(t) * q, d = Math.sin(t) * q, n = noise(a * 2.4 + sd, b * 2.4, d * 2.4), n2 = noise(a * 6 + sd, b * 6, d * 6), R = .70 + .46 * n + (n2 - .5) * .22, X = x + a * rx * R, Y = y + b * ry * R, Z = z + d * rz * R; if (kind === K.HARD && Y < height(X, Z) - .03) continue; const c = C(X, Y, Z, sm(.45, .25, n2), b), j = rr(.94, 1.06), l = Math.hypot(a / rx, b / ry, d / rz); g.push(X, Y, Z, a / rx / l + (n2 - .5) * .5, b / ry / l, d / rz / l, -d, 0, a, sp * 1.25, sp * 1.25, c[0] * j, c[1] * j, c[2] * j, 0, kind, 0); } }
/* ---------- 水边的泡沫：贴着水面，湖涨到哪它就在哪 ---------- */
// 每一片的高度比地面低二十七厘米：水面只有刚好盖过这一处地面时，它才露出来
export const foam = (w, R, n) => scatter(R, n, n, (x, z, y, u, v) => { if (noise(x * 1.3, 7, z * 1.3) < .36) return 0; const q = rr(.86, 1), a = rr(-.4, .4), d = (rnd() < .5 ? 1 : -1); w.push(x, y - .272 + rr(-.012, .010), z, 0, 1, 0, d * (.707 + a * .4), 0, -d * (.707 - a * .4), rr(.022, .055), rr(.010, .022), 244 * q, 244 * q, 234 * q, 0, K.FLOW, rr(.10, .28)); return 1; });
// 泥岸上晒干的盐：薄薄一层白，低处被水盖住
export const crust = (h, R, tries, max, ok) => scatter(R, tries, max, (x, z, y, u, v) => { const d = ok(x, z, y, u, v); if (!d) return 0; for (let i = 0; i < 9; i++) { const a = rr(0, 6.283), q = Math.sqrt(rnd()) * .11 * d, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, k = rr(.9, 1.02); h.push(X, height(X, Z) + .006, Z, rr(-.25, .25), 1, rr(-.25, .25), 1, 0, 0, rr(.016, .034), rr(.013, .026), 214 * k, 212 * k, 204 * k, 0, K.HARD, 0); } return 1; });
/* ---------- 草木 ---------- */
const WOOD = { c: [128, 110, 92], d: [88, 74, 62], grain: .16, f: 5 };
export const SAGE = (b, q) => mix(mix([92, 104, 88], [150, 160, 138], sm(-.2, .8, b)), [176, 180, 152], sm(.55, .75, q) * .7), RABBIT = (b, q) => b > .35 && q > .38 ? [214, 176, 62] : mix([98, 110, 74], [146, 154, 104], sm(-.2, .7, b)), GREASE = (b, q) => mix([66, 92, 44], [122, 150, 66], sm(-.3, .8, b) * .8 + q * .2), BITTER = (b, q) => mix([70, 88, 52], [122, 136, 74], sm(-.2, .8, b)), DEAD = (b, q) => mix([92, 82, 70], [146, 134, 116], q);
// 一丛灌木：几根扭着的老枝，上头一团团叶子。C 是颜色
export function shrub(h, w, u, v, R, H, C = SAGE, o = {}) {
  const [x, z] = XZ(u, v), y = height(x, z), n = o.n || 5; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rr(-.4, .4), d = R * rr(.45, .8), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, Y = y + H * rr(.45, .85); limb(h, [[x + rr(-.03, .03), y - .03, z + rr(-.03, .03)], [lerp(x, X, .45) + rr(-.04, .04), y + H * .22, lerp(z, Z, .45) + rr(-.04, .04)], [X, Y, Z]], .020 * (o.w || 1), .007, WOOD, .024); if (!o.bare) bush(w, X, Y, Z, R * rr(.36, .5), H * rr(.22, .32), R * rr(.36, .5), Math.round(R * H * 1500 * (o.thick || 1)), o.s || .021, C, .22, -.6); }
  if (!o.bare) bush(w, x, y + H * .62, z, R * .72, H * .38, R * .72, Math.round(R * H * 3200 * (o.thick || 1)), o.s || .021, C, .22, -.5); else for (let i = 0; i < 16; i++) { const a = rr(0, 6.283), e = rr(.5, 1), Y0 = y + H * rr(.2, .6), X = x + Math.cos(a) * R * e, Z = z + Math.sin(a) * R * e; limb(h, [[lerp(x, X, .4), Y0, lerp(z, Z, .4)], [lerp(x, X, .75), Y0 + H * .15, lerp(z, Z, .75) + rr(-.04, .04)], [X, Y0 + H * rr(.1, .4), Z]], .008, .004, { c: [150, 140, 124], d: [112, 102, 90] }, .022); }
  if (o.solid !== 0) SOLID.push({ x, z, r: Math.min(.32, R * .5) });
}
// 盐草：贴地一层，叶子一左一右像小梳子，偏灰绿
export const saltgrass = (w, R, tries, max, ok, { L = .11, c0 = [82, 92, 66], c1 = [140, 144, 104], n = 6 } = {}) => scatter(R, tries, max, (x, z, y, u, v) => {
  const d = ok(x, z, y, u, v); if (!d) return 0; const T = rr(.86, 1.12); for (let b = 0; b < n; b++) { const a = rr(0, 6.283), X = x + rr(-.05, .05), Z = z + rr(-.05, .05), Y = height(X, Z), l = L * (typeof d === 'number' ? d : 1) * rr(.6, 1.3), dx = Math.cos(a) * .25, dz = Math.sin(a) * .25; for (let i = 0; i < 4; i++) { const f = (i + .5) / 4, k = T * rr(.88, 1.1), s = i % 2 ? 1 : -1; w.push(X + dx * l * f - dz * s * .020 * 1.4, Y + f * l, Z + dz * l * f + dx * s * .020 * 1.4, 0, 1, 0, -dz * s * 2.4, .9, dx * s * 2.4, .019, .0052, lerp(c0[0], c1[0], f) * k, lerp(c0[1], c1[1], f) * k, lerp(c0[2], c1[2], f) * k, 1, K.GRASS, Math.min(.99, f * l * 1.6)); } } return 1;
});
// 水里漂的细屑
export function motes(w, z, n = 420, C = [186, 206, 178]) { for (let i = 0; i < n; i++) { const [x, y] = XZ(rr(z.u0 + .3, z.u1 - 1), rr(z.v0 + .3, z.v1 - .3)); w.push(x, rr(-1.9, -.1), y, 0, 1, 0, 1, 0, 0, rr(.005, .010), rr(.005, .010), ...C, 0, K.MOTE, 0); } }
// 一串气泡从 (x,y,z) 往上冒
export const bubbles = (h, x, y, z, n, R = .05, H = 1.4) => { for (let i = 0; i < n; i++) h.push(x + rr(-R, R), y, z + rr(-R, R), 0, 1, 0, 0, 0, 1, rr(.005, .011), rr(.005, .011), 206, 230, 224, 1, K.STEAM, H * rr(.7, 1) / 3); };
export const inside = (u, v, r, c, m = 0) => u > row(r) - 7 - m && u < row(r) + 7 + m && v > col(c) - 7 - m && v < col(c) + 7 + m;
export { mix, lerp, clamp, sm, noise, fbm, rnd, rr, K, Cloud, XZ, UV, height, normal, SOLID };

/* ---------- 浮石：圆角的方块，浑身小孔，下半截裹一层米黄的壳 ---------- */
export const pumiceCol = (x, y, z, hole) => { const a = fbm(x * 1.6, y * 2, z * 1.6), k = 1 - hole * .55; return mix([186, 182, 172], [142, 138, 130], sm(.35, .68, a)).map(v => v * k); };
export function block(g, u, v, rx, ry, rz, sd, o = {}) {
  const [x, z] = XZ(u, v), y0 = o.y ?? height(x, z) - ry * .18, cy = y0 + ry, sp = o.sp || .030, N = Math.round(6.4 * (rx * ry + ry * rz + rx * rz) * 1.5 / sp / sp), ya = sd * 1.3, ca = Math.cos(ya), sa = Math.sin(ya), coat = o.coat ?? .5;
  for (let i = 0; i < N; i++) { const b = 1 - 2 * (i + .5) / N, q = Math.sqrt(1 - b * b), t = i * 2.39996, a = Math.cos(t) * q, d = Math.sin(t) * q, l = 1 / Math.pow(a ** 4 + b ** 4 + d ** 4, .25), n = noise(a * 2 + sd, b * 2, d * 2 + sd), n2 = noise(a * 5 + sd, b * 5, d * 5), hole = sm(.66, .78, noise(a * rx * 17 + sd, b * ry * 17, d * rz * 17)), crack = sm(.045, .012, Math.abs(noise(a * 2.6 + sd * 2, b * 2.6, d * 2.6) - .5)), R = l * (.80 + .32 * n + (n2 - .5) * .10) - hole * .05 - crack * .06, X = a * rx * R, Y = b * ry * R, Z = d * rz * R, wx = x + X * ca - Z * sa, wz = z + X * sa + Z * ca, wy = cy + Y; if (wy < height(wx, wz) - .03) continue;
    let nx = a ** 3 / rx, ny = b ** 3 / ry + (n2 - .5) * .3, nz = d ** 3 / rz; const e = Math.hypot(nx, ny, nz) || 1, f = (wy - y0) / (2 * ry), c1 = pumiceCol(wx, wy, wz, Math.max(hole, crack)), c = coat > 0 ? mix(c1, mix([206, 190, 154], [168, 148, 112], noise(wx * 9, wy * 9, wz * 9)), sm(coat + .08, coat - .06, f + (n - .5) * .3)) : c1, j = rr(.95, 1.05); nx /= e; nz /= e; g.push(wx, wy, wz, nx * ca - nz * sa, ny / e, nx * sa + nz * ca, -sa - d * .3, 0, ca, sp * 1.32, sp * 1.32, c[0] * j, c[1] * j, c[2] * j, 8, K.HARD, 0); }
  if (o.solid !== 0) SOLID.push({ x, z, r: Math.min(rx, rz) * .95 }, ...(Math.max(rx, rz) > .5 ? [[1, 0], [-1, 0]].map(([s]) => ({ x: x + s * (rx > rz ? ca : -sa) * (Math.max(rx, rz) - .3) * .8, z: z + s * (rx > rz ? sa : ca) * (Math.max(rx, rz) - .3) * .8, r: Math.min(rx, rz) * .85 })) : [])); return y0 + ry * 2;
}
/* ---------- 一张矮木桌：桌面离地 H ---------- */
export function table(h, u, v, W = 1.0, D = .56, H = .39, C = [138, 118, 92]) { const wd = { c: C, d: C.map(q => q * .76), grain: .16, f: 4 }, a = W / 2 - .09, b = D / 2 - .06; h.when(); h.in(...(([x, z]) => [x, height(x, z), z])(XZ(u, v)), Math.PI / 4); for (const [p, q] of [[-a, -b], [a, -b], [-a, b], [a, b]]) h.in(p, -.05, q).cyl(.022, .020, H + .03, wd, .022).out(); const n = Math.round(D / .14); for (let i = 0; i < n; i++) h.in(0, H - .03, -D / 2 + (i + .5) * D / n, 0, 0, rr(-.008, .008)).box(W, .028, D / n - .008, wd, .024, '+').out(); h.out(); for (const s of [-1, 1]) { const [x, z] = XZ(u, v + s * W * .25); SOLID.push({ x, z, r: Math.min(.32, D * .5) }); } }

/* ---------- 湖底 ---------- */
// 一块地中间再挖深 d 米，到边上收回来，好跟隔壁接上
export const pit = (u, v, r, c, d, e = 3) => -d * sm(0, e, Math.min(u - row(r) + 7, row(r) + 7 - u, v - col(c) + 7, col(c) + 7 - v));
// 软泥：灰绿一大团一大团，低处发暗，高处发白
export function silt(x, y, z, ny = 1) { const a = fbm(x * .42 + 3, 2, z * .42), b = fbm(x * 1.5 + 21, 4, z * 1.5); let c = mix([134, 136, 108], [92, 104, 80], sm(.36, .64, a)); c = mix(c, [160, 154, 126], sm(.56, .72, b) * .55); c = mix(c, [64, 78, 60], sm(.44, .30, b) * .5); return mix(c, [58, 74, 62], sm(-1.3, -2.3, y) * .55); }
// 贴在泥上的一层绿绒，厚薄不匀
export const algal = (w, R, tries, max, ok, C = [[92, 118, 48], [134, 148, 62], [70, 92, 44]]) => scatter(R, tries, max, (x, z, y, u, v) => { const d = ok(x, z, y, u, v); if (!d) return 0; const c = C[Math.min(C.length - 1, Math.floor(noise(x * .9 + 4, 5, z * .9) * C.length * 1.1))]; for (let i = 0; i < 10; i++) { const a = rr(0, 6.283), q = Math.sqrt(rnd()) * .085 * d, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, k = rr(.75, 1.15); w.push(X, height(X, Z) + rr(.004, .020), Z, rr(-.4, .4), 1, rr(-.4, .4), Math.cos(a), 0, Math.sin(a), rr(.016, .030), rr(.008, .016), c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .06); } return 1; });

/* ---------- 溪：从老岸线后头斜着下来，过两块地，进湖 ---------- */
// 某些年份溪里没有水：1950 年代到 1980 年代初
export const DRY = [dialOf(1950), dialOf(1981.5)], wet = s => s < DRY[0] || s > DRY[1];
export const brook = { v: u => -42.4 + 1.35 * Math.sin(u * .30 + .5), y: u => land(u) - .20, W: .82, d: (u, v) => Math.abs(v - brook.v(u)) * .96 };
export const carve = (h, x, z, u, v, k = 1) => { const W = brook.W + (noise(u * 1.3, 4, 1) - .5) * .3, d = brook.d(u, v) + (noise(x * 1.6, 8, z * 1.6) - .5) * .22, y = brook.y(u), bed = y - .20 * (1 - Math.min(1, d / W) ** 2) + (noise(x * 4, 3, z * 4) - .5) * .05; const q = d < W ? Math.min(h, bed) : lerp(Math.min(h, bed + (d - W) * .55), h, sm(W, W + .7, d)); return lerp(h, q, k); };
export const brookS = (u, v = brook.v(u)) => brook.y(u + (noise(u * .6, 4, v * 1.5) - .5) * .7 + (noise(u * .8, 9, v * 3) - .5) * .16) + .008;
export const brookY = (u, v = brook.v(u)) => Math.floor(brookS(u, v) / .005) * .005; // 存水位用的一小级一小级；画出来的水面在 smoothen 里抹平
// 每一级跌水：一道白水花，压住两级水面中间的缝
// 顺着水淌的一根细亮丝：S(u, v) 是水面多高，[du, dv] 往哪边流
export const silk = (w, u, v, S, du, dv, L, W, c, run) => { const m = Math.hypot(du, dv), a = du / m, b = dv / m, y = S(u, v), s = (S(u + a * .06, v + b * .06) - S(u - a * .06, v - b * .06)) / .12, [x, z] = XZ(u, v), tx = (a + b) * .70711, tz = (a - b) * .70711; w.push(x, y + .005, z, -s * tx, 1, -s * tz, tx, s, tz, L, W, c[0], c[1], c[2], 0, K.FLOW, run); };
// 石头后头那一小撮白沫，拖着尾巴
export const froth = (w, u, v, r, S, du, dv, n = 9) => { const m = Math.hypot(du, dv), a = du / m, b = dv / m; for (let i = 0; i < n; i++) { const f = rnd() ** 1.6, e = rr(-1, 1) * r * (.75 - .5 * f), d = r * (.75 + 2.2 * f), q = rr(.8, 1); silk(w, u + a * d - b * e, v + b * d + a * e, S, du + rr(-.2, .2), dv + rr(-.2, .2), rr(.004, .012) * (1.2 - f * .6), rr(.0025, .0055), [226 * q, 234 * q, 228 * q], rr(.01, .05)); } };
export function* riffles(w, u0, u1, n = 3000, st = []) { for (const s of [0, 1]) { s ? w.when(DRY[1], 1.1) : w.when(-.1, DRY[0]); for (let i = 0; i < n; i++) { const u = rr(u0, u1), v = brook.v(u) + rr(-1, 1) * brook.W * .86, y = brookS(u, v), q = noise(u * 1.5, 5, v * 5), [x, z] = XZ(u, v); if (q < .40 && rnd() < .8 || height(x, z) > y - .02) continue; const dv = brook.v(u + .1) - brook.v(u - .1) + (noise(u * 2, 8, v * 2) - .5) * .09, e = rr(.7, 1.05), t = rnd(); silk(w, u, v, brookS, .2, dv, rr(.022, .075), t < .8 ? rr(.0011, .0022) : rr(.0022, .0034), t < .45 ? [128 * e, 150 * e, 146 * e] : [186 * e, 204 * e, 196 * e], rr(.05, .16)); if (i % 500 === 0) yield; } for (const [u, v, r] of st) froth(w, u, v, r, brookS, .2, brook.v(u + .1) - brook.v(u - .1), 5 + Math.min(16, r * 130 | 0)); } w.when(); }
export const brookLv = (u, v) => brook.on !== false && brook.d(u, v) < brook.W * 1.12 ? brookY(u, v) : -9;

/* ---------- 树 ---------- */
const BARK = { c: [126, 116, 100], d: [84, 76, 66], grain: .24, f: 6 };
export const COTTON = (b, q) => mix(mix([62, 84, 42], [112, 138, 62], sm(-.3, .8, b)), [168, 176, 92], sm(.6, .85, q) * .6), WILLOW = [[104, 128, 74], [150, 166, 112], [84, 106, 58]];
// 一棵树：H 多高，R 冠多宽，C 叶子颜色，n 几团叶子
export function* tree(h, w, u, v, H, R, C = COTTON, o = {}) {
  const [x, z] = XZ(u, v), y = height(x, z), lx = rr(-.2, .2), lz = rr(-.2, .2), r = o.r || H * .032, top = [x + lx * 1.6, y + H * .82, z + lz * 1.6]; limb(h, [[x, y - .06, z], [x + lx * .5, y + H * .3, z + lz * .5], [x + lx, y + H * .58, z + lz], top], r * 1.25, r * .30, o.bark || BARK, .030); SOLID.push({ x, z, r: Math.min(.3, r * 1.6) }); yield;
  const n = o.n || 8; for (let i = 0; i < n; i++) { const a = i * 2.4 + u, f = (i + .5) / n, Y = y + H * lerp(.40, .92, f), e = R * (o.cone ? 1 - f * .8 : .55 + .5 * Math.sin(f * 3.1)) * rr(.6, .95), X = x + lx * f * 1.4 + Math.cos(a) * e * .8, Z = z + lz * f * 1.4 + Math.sin(a) * e * .8; limb(h, [[x + lx * f, Y - H * .13, z + lz * f], [lerp(x + lx, X, .5), Y - H * .03, lerp(z + lz, Z, .5)], [X, Y, Z]], r * .42, r * .14, o.bark || BARK, .028); const q = o.q || R * .46; bush(w, X, Y + q * .2, Z, q * rr(.8, 1.15), q * rr(.55, .75) * (o.flat || 1), q * rr(.8, 1.15), Math.round(q * q * 5200 * (o.thick || 1)), o.s || .030, C, .2, -.75); if (i % 3 === 2) yield; }
}
// 沙洲柳：一丛细条子，窄叶子
export function willow(h, w, u, v, H, n, o = {}) { const [x, z] = XZ(u, v), y = height(x, z); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rr(-.3, .3), q = rr(.02, .16), l = H * rr(.65, 1.1), dx = Math.cos(a) * rr(.10, .34), dz = Math.sin(a) * rr(.10, .34), P = f => [x + Math.cos(a) * q + dx * f * f * l, y + l * f, z + Math.sin(a) * q + dz * f * f * l]; limb(h, [P(0), P(.5), P(1)], .0065, .003, { c: [172, 132, 88], d: [136, 102, 68] }, .024); const m = Math.round(l * 120); for (let j = 0; j < m; j++) { const f = rr(.18, 1), [X, Y, Z] = P(f), b = rr(0, 6.283), c = WILLOW[rnd() * 3 | 0], k = rr(.92, 1.2), L = rr(.028, .046); w.push(X + Math.cos(b) * L, Y + L * .5, Z + Math.sin(b) * L, -Math.sin(b), .8, Math.cos(b), Math.cos(b), .6, Math.sin(b), L, .0095, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .12 * f); } } if (o.solid) SOLID.push({ x, z, r: .15 }); }

// 朝镜头的陡坎：地面在背光里又暗又有缝，贴一层朝亮处的面片，颜色按层来
export function cliff(h, u0, u1, v0, v1, col, o = {}) { const sp = o.s ?? .021, s2 = sp / 1.5; for (let v = v0; v < v1; v += sp) { let y = height(...XZ(u0, v)), pu = u0; const top = y; for (let u = u0; u < u1; u += .006) { const [x, z] = XZ(u, v), q = height(x, z); if (y - q < s2) continue; if ((y - q) / (u - pu + .001) > (o.steep ?? 1.4)) { const m = Math.min(6, Math.round((y - q) / s2)); for (let k = 0; k < m; k++) { const f = (k + .5) / m, U = lerp(pu, u, f), Y = lerp(y, q, f), [X, Z] = XZ(U + (o.off ?? .012), v + rr(-.006, .006)), l = sm(.24, .12, top - Y), w = [lerp(1.42, 1.04, l), lerp(1.06, .98, l), lerp(.98, .90, l)], c = col(X, Y, Z).map((q, i) => q * w[i]), e = rr(.93, 1.05); h.push(X, Y, Z, .5, .72, .5, .7071, 0, -.7071, sp * 1.05, sp * .86, Math.min(o.max?.[0] ?? 255, c[0] * e), Math.min(o.max?.[1] ?? 212, c[1] * e), Math.min(o.max?.[2] ?? 186, c[2] * e), 0, K.HARD, 0); } } y = q; pu = u; } } }
