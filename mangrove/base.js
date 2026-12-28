// 整片红树林共用的：大地势、泥和沙的颜色、三种红树、根和根上住的东西。
import * as THREE from 'three';
import { K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, pool, normal, mix, lerp, clamp, stick, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb, bush } from '../engine/land.js';
export { K, rnd, rr, noise, fbm, sm, XZ, UV, height, pool, normal, mix, lerp, clamp, stick, SOLID, scatter, limb, bush };

/* ---------- 大地势：七列、八道横线，中间平滑过去。左右是换水快慢，前后是高低 ---------- */
const UU = [-21, -14, -8, -5.4, 0, 5.2, 8.2, 14, 21], HH = [
  [.98, .90, .76, .50, .06, -.26, -1.08, -1.16, -1.20], [.74, .58, .50, .48, .22, -.04, -1.08, -1.18, -1.16], [.58, .48, .46, .46, .28, .04, -.50, -1.80, -1.86], [.54, .44, .43, .42, .30, .12, -.55, -1.68, -1.72],
  [.84, .76, .62, .36, -.12, -.56, -1.38, -1.52, -1.56], [.50, .30, .34, .38, .04, -.52, -1.36, -1.92, -1.62], [.82, .72, .60, .54, .34, -.30, -1.12, -1.30, -1.48]];
const col = (k, u) => { const H = HH[k]; if (u <= UU[0]) return H[0]; for (let i = 1; i < UU.length; i++) if (u < UU[i]) return lerp(H[i - 1], H[i], sm(0, 1, (u - UU[i - 1]) / (UU[i] - UU[i - 1]))); return H[8]; };
export const land = (u, v) => { const t = clamp((v + 42) / 14, 0, 5.9999), k = t | 0; return lerp(col(k, u), col(k + 1, u), sm(.2, .8, t - k)); };
// 泥地本身的起伏
export const bumps = (x, z, k = 1) => ((fbm(x * .45 + 7, 3, z * .45) - .5) * .20 + (noise(x * 1.7, 8, z * 1.7) - .5) * .06) * k;
export const lay = (x, z, u, v, k = 1) => land(u, v) + bumps(x, z, k);
// 挖一个坑或者堆一个包：离 (u0,v0) 越近越按 y 来
export const dent = (h, y, u, v, p, a = 1.25, b = .75) => lerp(h, y, sm(a, b, Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv)));
export const flatSpot = (h, u, v, p, y = p.rim, a = 1.7, b = 1.05) => dent(h, y, u, v, p, a, b);

/* ---------- 地面的颜色 ---------- */
export const C = { mud: [[112, 102, 84], [80, 74, 64]], peat: [[94, 72, 56], [64, 50, 42]], litter: [[112, 86, 62], [76, 60, 48]], sand: [[214, 203, 172], [180, 167, 134]], silt: [[158, 154, 128], [124, 124, 100]] };
// 一块地的底色：a、b 两种颜色成团地混，湿的地方发亮发暗，再盖一层绿膜
export function soil(x, y, z, [a, b], { film = .5, fc = [84, 98, 56], wet = -9 } = {}) {
  const n = fbm(x * .62 + 3, 1, z * .62), m = noise(x * 2.3, 2, z * 2.3); let c = mix(a, b, sm(.32, .66, n * .8 + m * .2)); c = mix(c, mix(b, [30, 28, 26], .5), sm(.62, .82, m) * .35);
  if (film) c = mix(c, fc, sm(1 - film * .62, 1.12 - film * .62, fbm(x * .8 + 40, 4, z * .8) * .75 + m * .25) * .75); return wet > -8 ? mix(c, [c[0] * .62, c[1] * .64, c[2] * .66], sm(wet + .06, wet - .02, y)) : c;
}
export const softGrain = (o, x, z) => { o.bx = (noise(x * 6, 2, z * 6) - .5) * .34; o.bz = (noise(x * 6 + 30, 2, z * 6) - .5) * .34; o.su = 1.25; o.sv = 1.12; };
export const inR = (u0, u1, v0, v1) => [u0, u1, v0, v1];

/* ---------- 根：一根弯管子，颜色按高度换 ---------- */
// 水线以上灰褐，水线上下一段暗紫（红藻绒毡），再往下发绿
export const redRoot = (y, a, f) => { const w = y + (noise(a * 2, y * 5, f * 9) - .5) * .14; return w > .52 ? mix([138, 112, 92], [104, 82, 68], sm(.3, .7, noise(a * 3, y * 9, 3))) : w > .02 ? mix([92, 70, 72], [72, 54, 62], sm(.35, .65, noise(a * 3, y * 11, 7))) : mix([96, 88, 58], [70, 66, 50], sm(.35, .65, noise(a * 3, y * 9, 5))); };
export function root(c, pts, r0, r1, colr = redRoot, sp = .036, k = K.HARD) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), L = cv.getLength(), N = Math.max(2, Math.ceil(L / sp)), P = cv.getSpacedPoints(N), t = new THREE.Vector3(), a0 = new THREE.Vector3(1, 0, 0), b0 = new THREE.Vector3(), of = rr(0, 9);
  for (let i = 0; i < N; i++) {
    const f = (i + .5) / N, r = lerp(r0, r1, f); t.subVectors(P[i + 1], P[i]).normalize(); a0.addScaledVector(t, -a0.dot(t)); if (a0.lengthSq() < .01) a0.set(0, 0, 1).addScaledVector(t, -t.z); a0.normalize(); b0.crossVectors(t, a0); const A = Math.max(4, Math.round(6.283 * r / sp));
    for (let q = 0; q < A; q++) { const a = (q + rnd() * .4) / A * 6.283, R = r * (.9 + .2 * noise(Math.cos(a) * 2 + of, f * L * 3, Math.sin(a) * 2)), x = a0.x * Math.cos(a) + b0.x * Math.sin(a), y = a0.y * Math.cos(a) + b0.y * Math.sin(a), z = a0.z * Math.cos(a) + b0.z * Math.sin(a), Y = P[i].y + y * R, C0 = colr(Y, a + of, f), j = rr(.9, 1.1); c.push(P[i].x + x * R, Y, P[i].z + z * R, x, y, z, t.x, t.y, t.z, L / N * 1.1, Math.max(6.283 * r / A * 1.05, .010), C0[0] * j, C0[1] * j, C0[2] * j, 0, k, 0); }
  } return P[N];
}
// 从树上直直垂下来的气根。yt 从多高垂下来，yb 根尖。返回根尖的位置。enc：[[从, 到, 颜色, 多厚], …] 裹在上面的东西
export function hang(c, x, z, yt, yb, { r = .017, wob = .05, enc = [], tip = 1, colr = redRoot } = {}) {
  const L = yt - yb, a = rr(0, 6), P = [0, .3, .6, 1].map(f => [x + Math.sin(a + f * 3) * wob * f, yt - f * L, z + Math.cos(a + f * 2.4) * wob * f]); root(c, P, r * 1.05, r * .92, colr, .030); const e = P[3];
  if (tip) c.in(e[0], e[1] - .01, e[2]).ball(r * 1.15, r * 2.2, r * 1.15, { c: [168, 118, 74], d: [140, 92, 60], grain: .1 }, .014).out();
  const on = y => { const f = clamp((yt - y) / L); let i = f < .3 ? 0 : f < .6 ? 1 : 2; const q = [0, .3, .6, 1], t = (f - q[i]) / (q[i + 1] - q[i]); return [lerp(P[i][0], P[i + 1][0], t), y, lerp(P[i][2], P[i + 1][2], t)]; };
  for (const [y0, y1, col, w = .035] of enc) crust(c, on, y0, y1, r, w, col); return { tip: e, on };
}
// 裹在根上的一层：一截一截鼓出来，表面有小口
export function crust(c, on, y0, y1, r, w, col, sp = .017) {
  const s = rr(0, 90), n = Math.max(2, Math.round((y0 - y1) / sp)), osc = [];
  for (let i = 0; i < n; i++) { const f = (i + .5) / n, y = lerp(y0, y1, f), [x, , z] = on(y), R = r + w * Math.pow(Math.sin(Math.PI * clamp(f * .92 + .04)), .5) * (.62 + .7 * noise(s, y * 9, 1)), A = Math.max(6, Math.round(6.283 * R / sp)); for (let q = 0; q < A; q++) { const a = (q + (i % 2) * .5) / A * 6.283, X = Math.cos(a), Z = Math.sin(a), g = noise(X * 1.6 + s, y * 13, Z * 1.6), RR = R * (.74 + .5 * g), e = .5 + .75 * g, k = e * rr(.92, 1.08); c.push(x + X * RR, y, z + Z * RR, X, (noise(X * 2 + s, y * 13 + .9, Z * 2) - g) * 1.6, Z, -Z, 0, X, sp * 1.1, sp * 1.05, col[0] * k, col[1] * k, col[2] * k, 0, K.HARD, 0); if (g > .70 && rnd() < .16) osc.push([x + X * (RR + .004), y, z + Z * (RR + .004), X, Z]); } }
  for (const [x, y, z, X, Z] of osc.slice(0, 26)) { for (let q = 0; q < 5; q++) { const a = q * 1.257; c.push(x + X * .003 - Z * Math.cos(a) * .008, y + Math.sin(a) * .008, z + Z * .003 + X * Math.cos(a) * .008, X, .2, Z, -Z, 0, X, .0065, .005, col[0] * 1.18, col[1] * 1.18, col[2] * 1.18, 0, K.HARD, 0); } c.push(x + X * .005, y, z + Z * .005, X, .1, Z, -Z, 0, X, .006, .006, col[0] * .22, col[1] * .2, col[2] * .22, 0, K.HARD, 0); }
}
// 一团海绵（或者海鞘）：不规则的球，朝外开着几个深色的口
export function lumpy(c, x, y, z, rx, ry, rz, col, { sp = .015, osc = 5, dark = .22, seed = rr(0, 99), k = K.HARD, up = 0 } = {}) {
  const n = Math.round(4 * Math.PI * Math.pow(rx * ry * rz, 2 / 3) / sp / sp * 1.2), H = []; for (let i = 0; i < n; i++) { const b = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - b * b), a = i * 2.39996, X = Math.cos(a) * q, Z = Math.sin(a) * q, g = noise(X * 2.2 + seed, b * 2.2, Z * 2.2), R = .72 + .5 * g; let nx = X / rx, ny = b / ry, nz = Z / rz; const l = Math.hypot(nx, ny, nz), e = (.62 + .55 * g) * rr(.93, 1.07); c.push(x + X * rx * R, y + b * ry * R, z + Z * rz * R, nx / l, ny / l, nz / l, -Z, 0, X || 1, sp * 1.15, sp * 1.12, col[0] * e, col[1] * e, col[2] * e, 0, k, 0); if (b > (up ? .3 : -.4) && H.length < osc && rnd() < osc * 3 / n) H.push([X, b, Z, R]); }
  for (const [X, b, Z, R] of H) { const s = Math.min(rx, ry, rz) * .17; for (let q = 0; q < 9; q++) { const a = q * .698, u = Math.cos(a) * s, v = Math.sin(a) * s, m = Math.hypot(X, Z) || 1; c.push(x + X * rx * R * 1.04 - Z / m * u - X * b / m * v, y + b * ry * R * 1.04 + m * v, z + Z * rz * R * 1.04 + X / m * u - Z * b / m * v, X, b, Z, -Z, 0, X || 1, s * .55, s * .45, col[0] * 1.2, col[1] * 1.2, col[2] * 1.2, 0, k, 0); } c.push(x + X * rx * R * 1.045, y + b * ry * R * 1.045, z + Z * rz * R * 1.045, X, b, Z, -Z, 0, X || 1, s * .8, s * .8, col[0] * dark, col[1] * dark, col[2] * dark, 0, k, 0); }
}
// 一丛竖着的管子（紫色那种海绵）
export function pipes(c, x, y, z, n, R, H, col, { sp = .013, out = [0, 0], k = K.HARD } = {}) { for (let i = 0; i < n; i++) { const a = i * 2.4 + rr(-.4, .4), q = Math.sqrt((i + .4) / n) * R, h = H * rr(.6, 1.1), r = rr(.011, .017), X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; c.in(X, y, Z, 0, Math.sin(a) * .25 + out[1], -Math.cos(a) * .25 - out[0]).cyl(r * 1.15, r, h, { c: col, d: col.map(v => v * .76), grain: .12, f: 20, k }, sp, 0).in(0, h, 0).cyl(r, r * 1.15, .006, { c: col.map(v => Math.min(255, v * 1.22)), k }, .009, 0).out().in(0, h - .004, 0).cyl(r * .7, .001, .001, { c: col.map(v => v * .22), k }, .009, 2).out().out(); } }
// 透明小瓶子似的海鞘，一串
export const SP = { orange: [222, 96, 44], fire: [214, 74, 40], purple: [140, 92, 164], blue: [118, 138, 158], green: [78, 168, 138], yellow: [218, 180, 66], cream: [222, 208, 170], grey: [150, 150, 150], olive: [112, 116, 62], red: [160, 48, 48], pink: [206, 128, 146], tun: [206, 98, 40], brown: [118, 82, 58] };

/* ---------- 树叶、树 ---------- */
const bark = { red: { c: [132, 110, 94], d: [94, 76, 66], grain: .14, f: 2.4 }, black: { c: [82, 72, 66], d: [54, 48, 46], grain: .16, f: 2.6 }, white: { c: [150, 136, 116], d: [108, 96, 82], grain: .16, f: 2.0 } };
const green = { red: (b, q) => mix(mix([34, 62, 34], [74, 110, 44], sm(-.3, .8, b)), [150, 156, 60], sm(.62, .80, q) * .7), black: (b, q) => mix(mix([52, 70, 50], [104, 124, 82], sm(-.3, .8, b)), [168, 176, 140], sm(.56, .76, q) * .65), white: (b, q) => mix(mix([60, 88, 40], [122, 148, 62], sm(-.3, .8, b)), [178, 184, 96], sm(.60, .80, q) * .6), dwarf: (b, q) => mix(mix([82, 96, 38], [146, 150, 58], sm(-.3, .8, b)), [196, 176, 72], sm(.55, .8, q) * .75) };
export { bark, green };
function crown(h, w, top, list, kind, r, dens = 1, s = .046) { // list: [往u, 往v, 往上, 半径]
  for (const [du, dv, dy, R] of list) { const [dx, dz] = XZ(du, dv), X = top[0] + dx, Y = top[1] + dy, Z = top[2] + dz; limb(h, [[top[0], top[1] - .25, top[2]], [top[0] + dx * .5, top[1] + dy * .35, top[2] + dz * .5], [X, Y, Z]], r * .5, r * .16, bark[kind], .042); const n = Math.round(R * R * 900 * dens); bush(w, X, Y, Z, R, R * .55, R, n, s, green[kind], .20, -.4); for (let k = 0; k < 4; k++) { const a = rr(0, 6.28), e = rr(.5, .95); bush(w, X + Math.cos(a) * R * e, Y + rr(-.12, .22) * R, Z + Math.sin(a) * R * e, R * .42, R * .30, R * .42, n * .16 | 0, s * .95, green[kind], .22, -.5); } }
}
/* 大红树：树干离地半人多高，下面全是拱起来又扎进泥里的支柱根。
   H 多高，n 几条根，R 根撑多开，lift 树干从多高开始，list 树冠，air 树枝上垂下来几条气根（根尖到多高） */
export function redTree(h, w, u, v, { H = 4.2, n = 16, R = 1.25, lift = 1.0, r = .085, lean = [0, 0], list, dens = 1, air = 0, airTo = .1, solid = .3, colr = redRoot } = {}) {
  const [x, z] = XZ(u, v), y = height(x, z), [lx, lz] = XZ(...lean), top = [x + lx, y + H * .80, z + lz], trunk = f => [x + lx * f * f, y + lift + (H * .8 - lift) * f, z + lz * f * f]; limb(h, [0, .33, .66, 1].map(trunk), r, r * .62, bark.red, .040); if (solid) SOLID.push({ x, z, r: solid });
  const feet = []; for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + rr(-.22, .22), f = rr(0, .38), hh = lift * rr(.82, 1.05) + f * 1.1, l = R * rr(.55, 1.25) * (.7 + f), s = trunk(Math.max(0, (hh - lift) / (H * .8 - lift))), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l, g = height(X, Z), P = [[s[0], y + hh, s[2]], [x + Math.cos(a) * l * .38, y + hh * 1.02, z + Math.sin(a) * l * .38], [x + Math.cos(a) * l * .80, lerp(g, y + hh, .60), z + Math.sin(a) * l * .80], [X, g - .06, Z]];
    root(h, P, r * rr(.34, .46), r * rr(.24, .32), colr); feet.push([X, Z]);
    if (i % 2 === 0) { const b = a + rr(-.8, .8), m = P[2], l2 = R * rr(.35, .7), X2 = m[0] + Math.cos(b) * l2, Z2 = m[2] + Math.sin(b) * l2, g2 = height(X2, Z2); root(h, [m, [m[0] + Math.cos(b) * l2 * .5, m[1] + .02, m[2] + Math.sin(b) * l2 * .5], [X2, g2 - .06, Z2]], r * .28, r * .20, colr); feet.push([X2, Z2]); }
  }
  list ||= [[0, 0, .35, .95], [.7, .5, .05, .75], [-.6, .7, .1, .8], [.2, -.9, .05, .8]]; crown(h, w, top, list, 'red', r, dens);
  for (let i = 0; i < air; i++) { const [du, dv, dy, q] = list[i % list.length], a = rr(0, 6.28), [dx, dz] = XZ(du, dv), X = top[0] + dx * .8 + Math.cos(a) * q * .6, Z = top[2] + dz * .8 + Math.sin(a) * q * .6, g = height(X, Z); hang(h, X, Z, top[1] + dy * .5, Math.max(g + .02, airTo + rr(-.15, .35)), { r: rr(.012, .018), wob: .10, colr }); } return { top, feet };
}
// 黑红树：深色直树干，根不露在外面，四周冒出一地呼吸根（另外由 pencils 去铺）
export function blackTree(h, w, u, v, { H = 4.6, r = .13, lean = [0, 0], list, dens = 1, kind = 'black' } = {}) {
  const [x, z] = XZ(u, v), y = height(x, z), [lx, lz] = XZ(...lean), top = [x + lx, y + H * .74, z + lz]; limb(h, [[x, y - .1, z], [x + lx * .1, y + H * .25, z + lz * .1], [x + lx * .5, y + H * .5, z + lz * .5], top], r, r * .5, bark[kind], .040); SOLID.push({ x, z, r: r + .10 });
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + rr(-.3, .3), l = r * rr(2, 3.2), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l; limb(h, [[x + Math.cos(a) * r * .4, y + .3, z + Math.sin(a) * r * .4], [x + Math.cos(a) * r * 1.2, y + .11, z + Math.sin(a) * r * 1.2], [X, height(X, Z) - .03, Z]], r * .36, r * .14, bark[kind], .044); }
  crown(h, w, top, list || [[0, 0, .5, .95], [.6, .7, .2, .8], [-.5, -.8, .25, .85], [.4, -.7, .0, .7]], kind, r, dens, kind === 'black' ? .038 : .044); return top;
}
export const whiteTree = (h, w, u, v, o = {}) => blackTree(h, w, u, v, { kind: 'white', r: .10, H: 3.6, ...o });
// 矮红树：齐胸高，枝节老，叶子黄绿
export function dwarf(h, w, u, v, H = 1.25, { n = 9, dens = 1 } = {}) {
  const [x, z] = XZ(u, v), y = height(x, z), lift = H * .34, r = .026, top = [x + rr(-.08, .08), y + H * .62, z + rr(-.08, .08)]; root(h, [[x, y + lift, z], [x + .03, y + H * .45, z - .02], top], r, r * .8, () => [150, 134, 116], .026);
  for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rr(-.3, .3), l = H * rr(.22, .42), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l; root(h, [[x, y + lift * rr(.8, 1.15), z], [x + Math.cos(a) * l * .5, y + lift * .95, z + Math.sin(a) * l * .5], [X, height(X, Z) - .04, Z]], .013, .009, redRoot, .026); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + rr(-.3, .3), l = H * rr(.16, .36), X = top[0] + Math.cos(a) * l, Z = top[2] + Math.sin(a) * l, Y = y + H * rr(.72, .95); root(h, [top, [lerp(top[0], X, .5), lerp(top[1], Y, .4), lerp(top[2], Z, .5)], [X, Y, Z]], .015, .007, () => [146, 128, 108], .024); bush(w, X, Y, Z, H * .17, H * .11, H * .17, 120 * dens | 0, .032, green.dwarf, .12, -.5); } SOLID.push({ x, z, r: .16 });
}
// 红树苗：一根绿棍子，顶上几对叶子
export function sprout(h, w, u, v, H = .5, { lean = .1, leaves = 2 } = {}) {
  const [x, z] = XZ(u, v), y = height(x, z), a = rr(0, 6.28), X = x + Math.cos(a) * lean, Z = z + Math.sin(a) * lean; root(h, [[x, y - .02, z], [lerp(x, X, .4), y + H * .5, lerp(z, Z, .4)], [X, y + H, Z]], .011, .008, (yy, q, f) => f < .5 ? [112, 104, 62] : [96, 122, 60], .022);
  for (let p = 0; p < leaves; p++) for (const s of [0, 3.14]) { const b = a + p * 1.57 + s, L = .085 - p * .014; for (let q = 0; q < 3; q++) { const f = (q + .5) / 3; w.push(X + Math.cos(b) * L * f, y + H - p * .06 + .02 + L * f * .5, Z + Math.sin(b) * L * f, Math.cos(b) * -.3, .9, Math.sin(b) * -.3, Math.cos(b), .4, Math.sin(b), L / 3 * .85, .022 * (1.2 - Math.abs(f - .45)), 76 + 30 * f, 128 + 24 * f, 52, 1, K.LEAF, .2); } }
}
// 呼吸根：从泥里竖起来的铅笔。list 是 [u, v, 高]
export function pencil(h, x, z, H, r = .0105) { const y = height(x, z), a = rr(0, 6), b = rr(0, .10), S = Math.max(3, Math.round(H / .024)); for (let i = 0; i < S; i++) { const f = (i + .5) / S, R = r * (1.1 - f * .45), Y = y + f * H, X = x + Math.cos(a) * b * f * H, Z = z + Math.sin(a) * b * f * H, C0 = Y < .22 ? [88, 78, 62] : f > .82 ? [176, 156, 128] : [138, 120, 98]; for (let q = 0; q < 4; q++) { const e = q * 1.571 + i, k = rr(.86, 1.1); h.push(X + Math.cos(e) * R, Y, Z + Math.sin(e) * R, Math.cos(e), .15, Math.sin(e), 0, 1, 0, H / S * .62, R * 1.0, C0[0] * k, C0[1] * k, C0[2] * k, 0, K.HARD, 0); } } h.push(x + Math.cos(a) * b * H, y + H + .002, z + Math.sin(a) * b * H, 0, 1, 0, 1, 0, 0, r * .9, r * .9, 186, 164, 136, 0, K.HARD, 0); }
// 沿着横根一排排地长：从树脚 (u,v) 往外放射，n 条横根
export function pencils(h, u, v, n, L, step = .15, { a0 = 0, H = [.12, .24], ok = () => true } = {}) { for (let i = 0; i < n; i++) { let a = a0 + i / n * 6.283 + rr(-.12, .12), U = u + Math.cos(a) * .3, W = v + Math.sin(a) * .3; for (let s = .3; s < L; s += step * rr(.8, 1.25)) { a += rr(-.07, .07); U += Math.cos(a) * step; W += Math.sin(a) * step; const [x, z] = XZ(U + rr(-.03, .03), W + rr(-.03, .03)); if (ok(x, z, U, W)) pencil(h, x, z, rr(...H) * (1.05 - .3 * s / L)); } } }

/* ---------- 地上的零碎 ---------- */
const LF = [[132, 94, 54], [108, 70, 46], [84, 58, 44], [150, 120, 62], [68, 52, 44], [98, 88, 54]];
export const litter = (h, R, tries, max, ok = () => true, s = 1) => scatter(R, tries, max, (x, z, y, u, v) => { if (!ok(x, z, y, u, v) || normal(x, z).y < .8) return 0; const a = rr(0, 6.28), C0 = LF[(noise(x * 1.3, 4, z * 1.3) * 3 + rnd() * 3) | 0], n = normal(x, z, .03), k = rr(.8, 1.1), L = .034 * s * rr(.8, 1.2), tx = Math.cos(a), tz = Math.sin(a), up = rr(.004, .014); for (const [f, g] of [[-.62, .30], [0, .46], [.62, .30]]) h.push(x + tx * L * f, y + up + Math.abs(f) * rr(0, .010), z + tz * L * f, n.x + rr(-.2, .2), n.y, n.z + rr(-.2, .2), tx, 0, tz, L * (f ? .52 : .66), L * g, C0[0] * k, C0[1] * k, C0[2] * k, 0, K.HARD, 0); return 1; });
// 蟹洞：一个黑口，边上几粒泥球
export function burrow(h, x, z, r = .022, { balls = 5, chim = 0, col = [118, 106, 86] } = {}) {
  const n = normal(x, z, .05); stick(h, x, z, .004, rr(0, 6), c => { [[1.15, .60], [.95, .34], [.72, .15]].forEach(([s, f], i) => c.push(0, .006 + chim * .009 + i * .0014, i * r * .05, 0, 1, 0, 1, 0, 0, r * s, r * s, col[0] * f, col[1] * f, col[2] * f, 0, K.HARD, 0)); const m = Math.max(8, Math.round(6.283 * r * 1.25 / .016)); for (let j = 0; j < 1 + chim; j++) for (let i = 0; i < m; i++) { const a = (i + j * .5) / m * 6.283, q = r * 1.28 - j * .002, k = rr(.82, 1.12); c.push(Math.cos(a) * q, .004 + j * .012, Math.sin(a) * q, Math.cos(a) * .6, .8, Math.sin(a) * .6, -Math.sin(a), 0, Math.cos(a), .011, .009, col[0] * k, col[1] * k, col[2] * k, 0, K.HARD, 0); } for (let i = 0; i < balls; i++) { const a = rr(0, 6.28), q = r * rr(1.7, 3.6), k = rr(.8, 1.05); c.push(Math.cos(a) * q, .005, Math.sin(a) * q, Math.cos(a) * .3, .9, Math.sin(a) * .3, 1, 0, 0, .008, .0075, col[0] * k, col[1] * k, col[2] * k, 0, K.HARD, 0); } });
}
// 肉穗果：一节节肉乎乎的小棒子，铺成一片
export const batis = (w, R, tries, max, ok) => scatter(R, tries, max, (x, z, y, u, v) => { const d = ok(x, z, y, u, v); if (!d) return 0; const T = rr(.85, 1.12); for (let b = 0; b < 5; b++) { let X = x + rr(-.05, .05), Z = z + rr(-.05, .05); const Y = height(X, Z), a = rr(0, 6.28), H = rr(.10, .24) * d; for (let i = 0; i < 5; i++) { const f = (i + .5) / 5; for (const s of [0, 3.14]) { const e = a + s + i * .8, k = T * rr(.85, 1.1) * (.62 + .5 * f), red = noise(x * 1.1, 6, z * 1.1) > .62; w.push(X + Math.cos(a) * f * .05 + Math.cos(e) * .013, Y + f * H + .006, Z + Math.sin(a) * f * .05 + Math.sin(e) * .013, Math.cos(e) * .5, .8, Math.sin(e) * .5, Math.cos(e) * .7, .7, Math.sin(e) * .7, .017, .0068, (red ? 168 : 118) * k, (red ? 124 : 152) * k, (red ? 76 : 72) * k, 1, K.LEAF, f * H); } } } return 1; });
// 泡在水里的短藻、绒毛
export const fuzz = (w, R, tries, max, ok, { c0 = [58, 84, 42], c1 = [112, 144, 70], L = [.03, .08], n = 9, r = .05, W = .006 } = {}) => scatter(R, tries, max, (x, z, y, u, v) => { if (!ok(x, z, y, u, v)) return 0; const T = rr(.82, 1.12); for (let b = 0; b < n; b++) { const a = rr(0, 6.28), X = x + rr(-r, r), Z = z + rr(-r, r), l = rr(...L), Y = height(X, Z), k = T * rr(.86, 1.1); for (let i = 0; i < 2; i++) { const f = (i + .5) / 2; w.push(X + Math.cos(a) * l * f * .4, Y + l * f, Z + Math.sin(a) * l * f * .4, 0, 1, 0, Math.cos(a) * .4, 1, Math.sin(a) * .4, l * .34, W, lerp(c0[0], c1[0], f) * k, lerp(c0[1], c1[1], f) * k, lerp(c0[2], c1[2], f) * k, 1, K.GRASS, l * f); } } return 1; });
// 水底的画笔藻、仙掌藻
export function halimeda(w, x, z, n = 9, H = .16, tip = 0) { const y = height(x, z); for (let b = 0; b < n; b++) { let X = x + rr(-.05, .05), Z = z + rr(-.05, .05), Y = height(X, Z); const a = rr(0, 6.28), m = Math.max(3, Math.round(H * rr(.6, 1.1) / .024)); for (let i = 0; i < m; i++) { const e = a + rr(-.6, .6), k = rr(.86, 1.12) * (.7 + .4 * i / m), t = tip && i === m - 1; X += Math.cos(a) * .008; Z += Math.sin(a) * .008; Y += .0235; w.push(X, Y, Z, Math.cos(e) * .5, .3, Math.sin(e) * .5 + .5, Math.sin(e), .2, -Math.cos(e), .0132, .0118, (t ? 226 : 98) * k, (t ? 230 : 146) * k, (t ? 206 : 72) * k, 1, K.LEAF, i / m * H); } } }
export function brush(w, x, z, H = .10) { const y = height(x, z), k = rr(.85, 1.1); for (let i = 0; i < 3; i++) w.push(x, y + H * .55 * (i + .5) / 3, z, 0, 0, 1, 0, 1, 0, H * .11, .005, 170 * k, 176 * k, 138 * k, 1, K.GRASS, .03); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 16) * H * .26; w.push(x + Math.cos(a) * r, y + H * rr(.58, .95), z + Math.sin(a) * r, Math.cos(a) * .6, .7, Math.sin(a) * .6, Math.cos(a) * .4, .9, Math.sin(a) * .4, H * .16, .0048, 92 * k, 138 * k, 74 * k, 1, K.LEAF, .06); } }
// 水里漂着的碎屑，只在这块地里
export function motes(w, z, n = 420, y0 = -1.5, y1 = -.1) { for (let i = 0; i < n; i++) { const [x, y] = XZ(rr(z.u0 + .3, z.u1 - 1.2), rr(z.v0 + .3, z.v1 - .3)); w.push(x, rr(y0, y1), y, 0, 1, 0, 1, 0, 0, rr(.005, .009), rr(.005, .009), 206, 206, 172, 0, K.MOTE, 0); } }
// 一把垂到水里的根帘：岸边常用
export function fringe(h, list, o = {}) { for (const [u, v, yt, yb, enc, r] of list) { const [x, z] = XZ(u, v); hang(h, x, z, yt, yb, { enc: enc || [], r: r || rr(.014, .020), ...o }); } }
