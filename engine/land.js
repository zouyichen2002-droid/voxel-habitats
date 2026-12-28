// 岸后面那一排用得上的东西：一团团的灌木、越来越细的枝干、被海风吹歪的柏树、木栅栏、木板道、矮草和小花。
import * as THREE from 'three';
import { K, rnd, rr, noise, sm } from './splat.js';
import { XZ, UV, height, deck, lerp, mix } from './coast.js';
import { scatter } from './growth.js';
import { YAW } from './props.js';

/* ---------- 叶子 ---------- */
// 一团叶子：小椭圆片贴着椭球的外壳长，朝外。C(上下 -1..1, 0..1 的杂色) → 颜色；low：下边从多低开始长
export function bush(w, x, y, z, rx, ry, rz, n, s, C, sway = .25, low = -.35) {
  const p = rr(0, 9); for (let i = 0; i < n; i++) {
    const b = rr(low, 1), a = rr(0, 6.283), q = Math.sqrt(1 - b * b), nx = Math.cos(a) * q, nz = Math.sin(a) * q, k = rr(.74, 1.02) * (.84 + .34 * noise(nx * 2.4 + p, b * 2.4, nz * 2.4)); let ux = nx / rx + rr(-.5, .5) / rx, uy = b / ry + rr(-.1, .7) / ry, uz = nz / rz + rr(-.5, .5) / rz; const l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l;
    let tx = -uz + rr(-.4, .4), ty = rr(-.3, .3), tz = ux + rr(-.4, .4); const d = tx * ux + ty * uy + tz * uz; tx -= ux * d; ty -= uy * d; tz -= uz * d; const m = Math.hypot(tx, ty, tz) || 1, c = C(b, noise(x + nx * rx * 3, y + b * 2, z + nz * rz * 3)), j = rr(.86, 1.12) * (.70 + .30 * sm(-.5, .6, b));
    w.push(x + nx * rx * k, y + b * ry * k, z + nz * rz * k, ux, uy, uz, tx / m, ty / m, tz / m, s * rr(1.05, 1.6), s * rr(.6, .85), c[0] * j, c[1] * j, c[2] * j, 1, K.LEAF, sway);
  }
}
// 贴着地长的一片：低矮、挤在一起的小叶子。H 是最高多少
export function mat(w, x0, z0, R, n, H, C, s = .024) {
  for (let i = 0; i < n; i++) { const a = rr(0, 6.283), q = Math.sqrt(rnd()) * R, x = x0 + Math.cos(a) * q, z = z0 + Math.sin(a) * q, g = rr(.1, 1) * H * (1.1 - (q / R) ** 2 * .7), c = C(g / H, noise(x * 7, 2, z * 7)), k = rr(.90, 1.08) * (.62 + .46 * g / H), t = rr(0, 6.283); w.push(x, height(x, z) + g, z, Math.cos(a) * .4 + rr(-.25, .25), .85, Math.sin(a) * .4 + rr(-.25, .25), Math.cos(t), rr(-.2, .2), Math.sin(t), s * rr(.85, 1.25), s * rr(.60, .85), c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, g * .8); }
}
// 一枝细长的茎，顶上一朵小花。C 是花瓣，n 瓣
export function flower(w, x, z, L, C, r = .016, n = 5, stem = [96, 112, 62]) {
  const y = height(x, z), a = rr(0, 6.283), b = rr(.05, .28), S = Math.max(3, Math.round(L / .03)); for (let i = 0; i < S; i++) { const f = (i + .5) / S; w.push(x + Math.cos(a) * b * L * f * f, y + f * L, z + Math.sin(a) * b * L * f * f, 0, 1, 0, Math.cos(a) * b * f, 1, Math.sin(a) * b * f, L / S * .7, .0042, stem[0], stem[1], stem[2], 1, K.GRASS, Math.min(.99, f * L * 1.6)); }
  const X = x + Math.cos(a) * b * L, Z = z + Math.sin(a) * b * L, q0 = rr(0, 6), sw = Math.min(.99, L * 1.6); for (let i = 0; i < n; i++) { const q = q0 + i / n * 6.283, k = rr(.9, 1.1); w.push(X + Math.cos(q) * r * .7, y + L + .004, Z + Math.sin(q) * r * .7, Math.cos(q) * .35, .93, Math.sin(q) * .35, Math.cos(q), 0, Math.sin(q), r * .85, r * .62, C[0] * k, C[1] * k, C[2] * k, 1, K.LEAF, sw); } w.push(X, y + L + .010, Z, 0, 1, 0, 1, 0, 0, r * .5, r * .5, 226, 190, 92, 1, K.LEAF, sw);
}

/* ---------- 枝干和树 ---------- */
// 沿着 pts 走的一段枝干，从 r0 细到 r1。树皮有一道道竖纹
export function limb(c, pts, r0, r1, mt, sp = .042) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), L = cv.getLength(), N = Math.max(2, Math.ceil(L / sp)), P = cv.getSpacedPoints(N), t = new THREE.Vector3(), u = new THREE.Vector3(1, 0, 0), v = new THREE.Vector3(), of = rr(0, 9);
  for (let i = 0; i < N; i++) {
    const f = (i + .5) / N, r = lerp(r0, r1, f); t.subVectors(P[i + 1], P[i]).normalize(); u.addScaledVector(t, -u.dot(t)); if (u.lengthSq() < .01) u.set(0, 0, 1).addScaledVector(t, -t.z); u.normalize(); v.crossVectors(t, u); const A = Math.max(4, Math.round(6.283 * r / sp));
    for (let k = 0; k < A; k++) { const a = (k + rnd() * .4) / A * 6.283, g = noise(Math.cos(a) * 3 + of, f * L * .8, Math.sin(a) * 3), R = r * (.86 + .28 * g), c0 = Math.cos(a), s0 = Math.sin(a), nx = u.x * c0 + v.x * s0, ny = u.y * c0 + v.y * s0, nz = u.z * c0 + v.z * s0; c.put(P[i].x + nx * R, P[i].y + ny * R, P[i].z + nz * R, nx, ny, nz, t.x, t.y, t.z, L / N * 1.12, Math.max(6.283 * r / A * 1.05, .012), mt, 9, g < .36 ? .62 : g > .62 ? 1.14 : 1); }
  }
  return P[N];
}
/* 被海风吹歪的柏树：树干往一边倒，叶子长成一层一层平平的伞。
   u v 在哪，H 多高，lean [往 u, 往 v] 顶上歪出去多少米，plates [[从树干多高处伸出去, 往 u, 往 v, 伞的半长, 半宽], …] */
const BARK = { c: [142, 128, 112], d: [96, 84, 74], grain: .14, f: 2.2 };
export function cypress(h, w, u, v, H, lean, plates, o = {}) {
  const [x, z] = XZ(u, v), y = height(x, z) - .12, r = o.r || .20, at = f => { const e = f ** 1.5, [a, b] = XZ(u + lean[0] * e + .10 * Math.sin(f * 7 + u), v + lean[1] * e + .10 * Math.sin(f * 6 + v)); return [a, y + H * f, b]; }, green = (b, q) => mix(mix([30, 52, 40], [62, 88, 52], sm(-.3, .7, b)), [112, 124, 66], sm(.52, .74, q) * sm(0, .8, b) * .8);
  limb(h, [0, .2, .4, .6, .8, .97].map(at), r, r * .34, o.bark || BARK); for (let i = 0; i < 5; i++) { const a = i * 1.26 + rr(-.3, .3), l = r * rr(1.7, 2.6), p = [x + Math.cos(a) * l, z + Math.sin(a) * l]; limb(h, [[x + Math.cos(a) * r * .3, y + .42, z + Math.sin(a) * r * .3], [x + Math.cos(a) * r * 1.1, y + .20, z + Math.sin(a) * r * 1.1], [p[0], height(...p) - .03, p[1]]], r * .42, r * .16, o.bark || BARK, .046); } // 板着脚的树根
  for (const [f, du, dv, a, b, ry = .26] of plates) {
    const [px, py, pz] = at(f), [dx, dz] = XZ(du, dv), X = px + dx, Z = pz + dz, Y = py + Math.hypot(du, dv) * .30 + .1; if (Math.hypot(du, dv) > .2) limb(h, [[px, py, pz], [px + dx * .45, py + (Y - py) * .35, pz + dz * .45], [X, Y - ry * .4, Z]], r * .40 * (1.1 - f * .5), r * .13, o.bark || BARK, .046);
    const n = Math.round(a * b * 860 * (o.thick || 1)); bush(w, X, Y, Z, a, ry, b, n, .040, green, .20, -.45); for (let k = 0; k < 4; k++) { const q = rr(0, 6.283), e = rr(.55, .95); bush(w, X + Math.cos(q) * a * e, Y + rr(-.05, .16), Z + Math.sin(q) * b * e, a * rr(.26, .42), ry * rr(.55, .85), b * rr(.26, .42), n * .13 | 0, .038, green, .22, -.5); }
  }
  return at;
}

/* ---------- 木头搭的 ---------- */
const PLANK = { c: [146, 128, 102], d: [106, 94, 78], grain: .16, f: 4 }, POST = { c: [98, 82, 66], d: [70, 60, 52], grain: .14, f: 4 };
// 木板道：从 a 到 b（uv），半宽 w，两头高 y0、y1；人能走。gone 是缺了的第几块板
export function* boardwalk(h, a, b, w, y0, y1 = y0, gone = [], legs = 1.1) {
  deck(a, b, w, y0, y1); const L = Math.hypot(b[0] - a[0], b[1] - a[1]), [x, z] = XZ(...a), yaw = Math.atan2(-(b[0] - a[0]), b[1] - a[1]), sl = Math.atan2(y1 - y0, L); h.in(x, y0, z, YAW + yaw, 0, sl); let s = .03;
  for (let i = 0; s < L - .05; i++) { const d = rr(.13, .165); if (!gone.includes(i)) h.in(s + d / 2, -.036 + rr(-.005, .005), rr(-.03, .03), rr(-.04, .04), rr(-.02, .02)).box(d - .014, .034, w * 2 + rr(-.06, .06), PLANK, .032).out(); s += d; if (i % 14 === 0) yield; }
  for (const q of [-1, 1]) h.in(L / 2, -.10, q * w * .76).box(L - .06, .07, .06, POST, .042).out(); h.out(); yield;
  for (let t = .25, i = 0; t < L; t += legs, i++) for (const q of [-1, 1]) { const f = t / L, u = lerp(a[0], b[0], f) - q * w * .84 * (b[1] - a[1]) / L, v = lerp(a[1], b[1], f) + q * w * .84 * (b[0] - a[0]) / L, [X, Z] = XZ(u, v), g = height(X, Z) - .15, top = lerp(y0, y1, f) + ((i + (q > 0)) % 3 ? -.04 : .14); if (top > g) h.in(X, g, Z, rr(0, 3), rr(-.03, .03), rr(-.03, .03)).cyl(.040, .036, top - g, POST, .030, 2).out(); }
}
// 一排歪歪斜斜的木桩，中间拉着铁丝。pts 是 uv 坐标，H 多高；slat 大于 0 就在中间钉一排木条（挡沙的栅栏），断的断、埋的埋
export function* fence(h, pts, H, slat = 0) {
  const wire = { c: [58, 52, 48], d: [84, 62, 50] }, tops = pts.map(([u, v]) => { const [x, z] = XZ(u, v), y = height(x, z), a = rr(-.10, .10), b = rr(-.10, .10), k = H * rr(.86, 1.08); h.in(x, y - .12, z, rr(0, 3), a, b).cyl(.036, .028, k + .12, POST, .028, 2); const p = [k * .94, k * .52].map(t => h.world(0, t + .12, 0).toArray()); h.out(); return p; }); yield;
  for (let i = 1; i < pts.length; i++) {
    if (!slat) { for (const k of [0, 1]) if (!(k && i % 3 === 2)) h.cable(tops[i - 1][k], tops[i][k], .05 + .05 * k, .006, wire); yield; continue; }
    const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / slat); for (let j = 1; j < n; j++) { if (rnd() < .12) continue; const f = (j + rr(-.12, .12)) / n, [x, z] = XZ(lerp(a[0], b[0], f), lerp(a[1], b[1], f)), y = height(x, z), k = H * (rnd() < .14 ? rr(.35, .6) : rr(.78, .98)), yaw = YAW + Math.atan2(-(b[0] - a[0]), b[1] - a[1]); h.in(x, y - .06, z, yaw, rr(-.05, .05), rr(-.13, .13)).box(.042, k, .012, PLANK, .030, '+').out(); } for (const k of [0, 1]) h.cable(tops[i - 1][k], tops[i][k], .03, .006, wire); yield;
  }
}

/* ---------- 草地 ---------- */
// 短草：一小撮一小撮，比 growth 里的 grass 省得多，铺满一整片也不重
export const turf = (w, R, tries, max, ok, { L = .10, n = 9, r = .05, c0 = [70, 92, 48], c1 = [150, 156, 88] } = {}) => scatter(R, tries, max, (x, z, y, u, v) => {
  const d = ok(x, z, y, u, v); if (!d) return 0; const T = rr(.84, 1.14), big = typeof d === 'number' ? d : 1; for (let b = 0; b < n; b++) { const a = rr(0, 6.283), q = Math.sqrt(rnd()) * r, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, l = L * big * rr(.6, 1.25), dx = Math.cos(a) * rr(.2, .6), dz = Math.sin(a) * rr(.2, .6), Y = height(X, Z), k = T * rr(.85, 1.12), S = l > .12 ? 3 : 2; for (let i = 0; i < S; i++) { const f = (i + .5) / S; w.push(X + dx * l * f * f, Y + f * l * .96, Z + dz * l * f * f, 0, 1, 0, dx * f * 1.3, 1, dz * f * 1.3, l / S * .66, .0074 * (1.1 - f * .45), lerp(c0[0], c1[0], f) * k, lerp(c0[1], c1[1], f) * k, lerp(c0[2], c1[2], f) * k, 1, K.GRASS, Math.min(.99, f * l * 1.6)); } } return 1;
});
export { UV };
