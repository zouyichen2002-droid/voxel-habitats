// 摆人造物用的工具：曲面、灯、绳子、数字。
import { K, rnd, rr, noise } from './splat.js';
import { XZ, height } from './coast.js';

export const YAW = Math.PI / 4; // 用它摆东西，局部的 x 就是沿岸往右，y 朝上，z 朝镜头
export const at = (c, u, v, dy = 0, yaw = 0, rx = 0, rz = 0) => { const [x, z] = XZ(u, v); return c.in(x, height(x, z) + dy, z, YAW + yaw, rx, rz); };
// 参数曲面：f(a,b) → [x,y,z]，a、b 都从 0 到 1。mt 可以是材质，也可以是 (a,b) → [材质, 明暗]，返回空就漏一个洞
export function sheet(c, nu, nv, f, mt, flip = 1, jit = .3) {
  const e = .002; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = (i + .5 + (rnd() - .5) * jit) / nu, b = (j + .5 + (rnd() - .5) * jit) / nv; let M = mt, k = 1; if (typeof mt === 'function') { const r = mt(a, b); if (!r) continue; [M, k] = r; }
    const p = f(a, b), q = f(a + e, b), r = f(a, b + e), ax = (q[0] - p[0]) / e, ay = (q[1] - p[1]) / e, az = (q[2] - p[2]) / e, bx = (r[0] - p[0]) / e, by = (r[1] - p[1]) / e, bz = (r[2] - p[2]) / e;
    let nx = (ay * bz - az * by) * flip, ny = (az * bx - ax * bz) * flip, nz = (ax * by - ay * bx) * flip; const l = Math.hypot(nx, ny, nz); if (l < 1e-6) continue; const la = Math.hypot(ax, ay, az) || 1, lb = Math.hypot(bx, by, bz) || 1;
    c.put(p[0], p[1], p[2], nx / l, ny / l, nz / l, ax / la, ay / la, az / la, Math.max(.008, la / nu * 1.1), Math.max(.008, lb / nv * 1.1), M, 9, k);
  } return c;
}
// 3×5 的点阵数字，贴在 xy 平面上
const DIG = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };
export function digits(c, s, h, col) { const p = h / 5, sp = p / 2; [...s].forEach((ch, n) => { const d = DIG[ch]; for (let i = 0; i < 15; i++) if (d[i] === '1') for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) if (noise(n * 7 + i % 3 + a * .4, (i / 3 | 0) + b * .4, 3) > .22) c.push((n * 4 + i % 3) * p + (a + .5) * sp, h - ((i / 3 | 0) * p + (b + .5) * sp), 0, 0, 0, 1, 1, 0, 0, sp * 1.05, sp * 1.05, ...col.map(v => v * rr(.9, 1.05)), 0, K.HARD, 0); }); return c; }
// 吊着的小灯：铁罩和发光的泡。返回灯泡的位置
export function lantern(c, x, y, z, s = 1, ch = 1) { const br = { c: [96, 80, 58], d: [70, 58, 46], rust: .3, edge: .3 }; c.in(x, y, z).in(0, .03 * s, 0).cyl(.075 * s, .025 * s, .05 * s, br, .014 * s).out().in(0, -.012 * s, 0).ball(.036 * s, .046 * s, .036 * s, { c: [255, 198, 108], k: K.GLOW, a: ch }, .013 * s).out(); for (const a of [0, 2.1, 4.2]) c.in(Math.cos(a) * .05 * s, -.06 * s, Math.sin(a) * .05 * s).cyl(.004, .004, .09 * s, br, .014, 0).out(); const p = c.world(0, -.02 * s, 0).toArray(); c.out(); return p; }
// 一小块会显示潮位的屏幕，w×h，朝 z
export const screen = (c, w, h) => { for (let j = 0; j < 24; j++) for (let i = 0; i < 40; i++) c.push((i + .5) / 40 * w - w / 2, (24 - j - .5) / 24 * h, 0, 0, 0, 1, 1, 0, 0, w / 40 * .58, h / 24 * .58, i, j, 0, 0, K.SCREEN, 0); return c; };
// 干海草堆：底下一层压实的，上面一条条宽叶子顺着潮线躺。R 是半长，H 是厚
const WRK = [[74, 58, 34], [98, 80, 42], [52, 44, 34], [120, 78, 46], [88, 88, 50]];
export function wrack(w, u, v, R, H, n) {
  const top = (U, V) => { const a = (U - u) / (R * .46), b = (V - v) / R, d = Math.hypot(a, b) + (noise(U * 7, 3, V * 7) - .5) * .5; return d >= 1 ? -1 : H * Math.pow(1 - d * d, .6) * (.75 + .5 * noise(U * 11, 5, V * 11)); };
  const N = Math.round(R * R * .46 * 3.14 / .00030); for (let i = 0; i < N; i++) { const a = rr(0, 6.28), r = Math.sqrt(rnd()) * 1.15, U = u + Math.cos(a) * r * R * .46, V = v + Math.sin(a) * r * R, t = top(U, V); if (t < 0) continue; const [x, z] = XZ(U, V), C = WRK[noise(U * 9, 1, V * 9) > .56 ? 1 : noise(U * 8, 7, V * 8) > .6 ? 3 : 2], k = rr(.72, .95) * (.62 + .45 * t / H), d = -.785 + rr(-.5, .5); w.push(x, height(x, z) + t * .82 + .004, z, rr(-.3, .3), .9, rr(-.3, .3), Math.cos(d), 0, Math.sin(d), .026, .014, C[0] * k, C[1] * k, C[2] * k, 0, K.BODY, 0); }
  for (let i = 0; i < n; i++) {
    const a = rr(0, 6.28), r = Math.sqrt(rnd()) * 1.05; let U = u + Math.cos(a) * r * R * .46, V = v + Math.sin(a) * r * R, d = rr(-.55, .55) + (rnd() < .5 ? 3.1416 : 0) + (rnd() < .15 ? 1 : 0); const L = rr(.14, .30), S = Math.max(4, Math.round(L / .030)), C = WRK[rnd() * 5 | 0], k = rr(.9, 1.2), W = rr(.011, .019), up = rr(0, .012); U -= Math.sin(d) * L / 2; V -= Math.cos(d) * L / 2;
    for (let q = 0; q < S; q++) { d += rr(-.16, .16); U += Math.sin(d) * L / S; V += Math.cos(d) * L / S; const [x, z] = XZ(U, V), t = Math.max(0, top(U, V)); w.push(x, height(x, z) + t + .008 + up, z, rr(-.12, .12), .98, rr(-.12, .12), (Math.sin(d) + Math.cos(d)) * .707, 0, (Math.sin(d) - Math.cos(d)) * .707, L / S * .9, W * (1.05 - .5 * Math.abs(q / S - .5)), C[0] * k, C[1] * k, C[2] * k, 0, K.BODY, 0); }
  }
}
// 小木船的壳：长 L、半宽 B、深 D。水面以下泡着也没关系
export function dinghy(c, L, B, D, out, inn) {
  const w = s => B * (.70 + .30 * Math.sin(Math.min(1, s / .55) * 1.57)) * (1 - Math.pow(Math.max(0, (s - .55) / .45), 2.3)), f = (s, t, q, k = 1) => [(s - .5) * L + .16 * t * Math.max(0, s - .6), D * (t + .16 * Math.pow(s, 4)), q * w(s) * Math.pow(Math.max(t, .001), .45) * k];
  for (const q of [-1, 1]) { sheet(c, Math.round(L / .030), 15, (s, t) => f(s, t, q), (s, t) => [out, t * 5 % 1 < .16 ? .6 : 1], q); sheet(c, Math.round(L / .034), 13, (s, t) => f(s, .06 + .94 * t, q, .93), (s, t) => [inn, t * 5 % 1 < .16 ? .65 : 1], -q); const p = []; for (let i = 0; i <= 8; i++) p.push(f(i / 8, 1.02, q)); c.tube(p, .022, inn, .024); }
  sheet(c, 16, 12, (a, t) => { const p = f(0, t, 1); return [p[0], p[1], p[2] * (a * 2 - 1)]; }, out, 1); for (const s of [.3, .58]) c.in((s - .5) * L, D * .62, 0).box(.16, .025, w(s) * 1.8, inn, .024).out();
}
// 电线杆：高 H，歪的角度 [往镜头, 往右]。返回横担两头挂线的地方
export function pole(c, u, v, H, lean, o = {}) {
  const wood = { c: [98, 80, 64], d: [70, 58, 50], grain: .16, f: 2.5 }, iron = { c: [110, 86, 66], d: [80, 66, 56], rust: .5 }, cup = { c: [150, 186, 178], d: [122, 160, 156] }; at(c, u, v, -.25, o.yaw || 0, lean[0], lean[1]); c.cyl(.078, .052, H + .25, wood, .030, 2); const ends = [];
  for (const [y, w] of o.arms || [[H - .22, .62], [H - .62, .42]]) { c.in(0, y, .055).box(w * 2, .075, .07, wood, .030).out(); for (const q of [-1, 1]) { c.in(q * w * .88, y + .075, .055).cyl(.020, .026, .07, cup, .015).out(); if (y > H - .3) ends.push(c.world(q * w * .88, y + .15, .055).toArray()); } }
  if (o.can) c.in(.14, H - 1.42, .12).cyl(.145, .145, .42, iron, .030).in(0, .42, 0).cyl(.05, .03, .08, iron, .02).out().out(); let lamp; if (o.lamp) { c.seg([0, H - 1.05, 0], [.02, H - .86, .62], .018, .016, iron, .022, true); lamp = lantern(c, .02, H - .96, .64, 1.6, 1); }
  for (let y = .7; y < Math.min(H - 1.2, 1.9); y += .3) c.in(0, y + .25, 0, y * 9).box(.20, .014, .014, iron, .018).out(); c.out(); return { ends, lamp };
}
// 立在水里的木桩，从下到上一截一截的颜色：贻贝、藤壶、绿藻，再往上才是木头。top 是桩顶的高度
export function piling(c, x, z, y0, y1, r, lean = [0, 0]) {
  const wood = [[118, 100, 80], [86, 74, 62]], sp = .030; for (let y = y0; y < y1; y += sp) {
    const w = y + (noise(x * 3, y * 2, z * 3) - .5) * .16, m = w < -.05 ? 0 : w < .26 ? 1 : w < .50 ? 2 : w < .66 ? 3 : 4, R = r * [1.25, 1.42, 1.18, 1.04, 1][m], n = Math.round(6.283 * R / sp); for (let i = 0; i < n; i++) {
      const a = (i + rnd() * .5) / n * 6.283, q = noise(Math.cos(a) * 2 + x * 9, y * 14, Math.sin(a) * 2 + z * 9), s = noise(Math.cos(a) * 5 + x * 9, y * 32, Math.sin(a) * 5), rr2 = R * (m < 3 ? .86 + .34 * q : .97 + .06 * q), C = m === 0 ? (q > .55 ? [150, 84, 96] : [74, 70, 58]) : m === 1 ? (s > .66 ? [92, 96, 116] : [40, 42, 56]) : m === 2 ? (s > .45 ? [198, 190, 172] : [120, 112, 100]) : m === 3 ? [88, 108, 52] : wood[q > .5 ? 1 : 0], k = rr(.88, 1.12) * (m === 4 && Math.round(a * 6) % 3 === 0 ? .7 : 1), dx = lean[0] * (y - y0), dz = lean[1] * (y - y0), nx = Math.cos(a), nz = Math.sin(a), ny = m < 3 ? (s - .5) * 1.2 : 0, l = Math.hypot(1, ny);
      c.push(x + nx * rr2 + dx, y, z + nz * rr2 + dz, nx / l, ny / l, nz / l, 0, 1, 0, sp * 1.05, sp * 1.05, C[0] * k, C[1] * k, C[2] * k, 0, K.HARD, 0);
    }
  }
  for (let i = 0; i < 40; i++) { const a = i * 2.39996, q = Math.sqrt((i + .5) / 40) * r * .98, k = (Math.floor(q * 90) % 2 ? .82 : 1) * rr(.92, 1.06) * (y1 < .3 ? .7 : 1); c.push(x + Math.cos(a) * q + lean[0] * (y1 - y0), y1 + (noise(x * 40 + Math.cos(a) * 3, 1, z * 40 + Math.sin(a) * 3) - .5) * .05, z + Math.sin(a) * q + lean[1] * (y1 - y0), rr(-.2, .2), 1, rr(-.2, .2), 1, 0, 0, .017, .017, 138 * k, 120 * k, 96 * k, 0, K.HARD, 0); }
}
// 碟形天线：口朝 +y，半径 R，深 D
export function dish(c, R, D, out, inn) { const f = k => (a, b) => { const t = a * 6.2832, r = .04 + .96 * b; return [Math.cos(t) * r * R, D * r * r + k, Math.sin(t) * r * R]; }, hole = (a, b) => b > .52 && noise(a * 9, b * 3, 7) > .72; sheet(c, Math.round(6.28 * R / .036), Math.round(R / .030), f(.012), (a, b) => hole(a, b) ? null : [inn, (a * 12 % 1 < .06) || (b * 5 % 1 < .07) ? .62 : 1], -1); sheet(c, Math.round(6.28 * R / .040), Math.round(R / .036), f(0), (a, b) => hole(a, b) ? null : [out, 1], 1); const p = []; for (let i = 0; i <= 20; i++) { const t = i / 20 * 6.2832; p.push([Math.cos(t) * R, D, Math.sin(t) * R]); } c.tube(p, .020, out, .03); for (const t of [.4, 2.5, 4.6]) c.seg([Math.cos(t) * R * .8, D * .64, Math.sin(t) * R * .8], [0, R * .78, 0], .012, .012, out, .022, true); c.in(0, R * .74, 0).cyl(.05, .07, .16, inn, .022).out(); return c; }
// 圆角的壳：指数越小越方。mt 和 sheet 的一样，a 绕一圈，b 从底到顶
const pw = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
export const round = (c, rx, ry, rz, e1, e2, mt, sp = .032, k = 1) => sheet(c, Math.round(4.6 * (rx + rz) / sp), Math.round(3.6 * ry / sp), (a, b) => { const A = a * 6.2832, B = (b - .5) * 3.1415, q = pw(Math.cos(B), e1); return [rx * q * pw(Math.cos(A), e2), ry * pw(Math.sin(B), e1), rz * q * pw(Math.sin(A), e2)]; }, mt, -k);
// 一辆圆头圆脑的旧车，车头朝 +x，轮子底在 y=0。返回两只车灯的位置
export function car(c) {
  const body = { c: [126, 164, 150], d: [150, 158, 134], rust: .34, edge: .1, grain: .08, f: 1.8 }, cream = { c: [212, 202, 174], d: [182, 168, 138], rust: .28, grain: .08 }, roof = { ...cream, a: 8 }, dark = { c: [28, 32, 34], d: [40, 44, 44] }, iron = { c: [150, 144, 130], d: [112, 104, 92], rust: .4 }, inn = { c: [58, 54, 50], d: [44, 42, 42] }, seat = { c: [142, 66, 48], d: [108, 54, 44], grain: .1 };
  c.in(0, .56, 0); round(c, 1.56, .34, .70, .62, .55, (a, b) => { const y = b; if (y < .06) return null; return [y > .60 && y < .66 ? iron : y < .60 ? body : body, (Math.abs(((a * 6.2832) % 6.2832) - 1.32) < .012 || Math.abs(a * 6.2832 - 1.92) < .010 || Math.abs(a * 6.2832 - 4.36) < .010) && y > .2 && y < .8 ? .45 : 1]; }, .028); c.out();
  // 车厢：四根柱子撑着顶，玻璃只剩碎边
  c.in(-.14, .82, 0); const win = (a, b) => { const A = (a * 6.2832 + .0001) % 6.2832, k = [0, .62, 1.52, 2.52, 3.1416, 3.76, 4.76, 5.66, 6.2832], d = Math.min(...[.60, 1.50, 2.50, 3.78, 4.78, 5.68].map(q => Math.abs(A - q))); return b > .60 && b < .80 && d > .085; }; round(c, .86, .56, .60, .62, .62, (a, b) => b < .49 ? null : win(a, b) ? (noise(a * 40, b * 9, 3) > .74 ? [{ c: [150, 196, 186], d: [118, 170, 168] }, 1] : null) : [b > .80 ? roof : body, 1], .027); round(c, .82, .52, .56, .62, .62, (a, b) => b < .49 || win(a, b) ? null : [inn, .8], .040, -1); c.out();
  // 前后翼子板、轮子
  for (const x of [-.94, .92]) for (const z of [-1, 1]) { c.in(x, .44, z * .60).ball(.40, .31, .17, body, .028, (a, b, d) => b < -.35 ? null : body).out(); c.in(x, .27, z * .62, 0, Math.PI / 2).in(0, -.08, 0).cyl(.265, .265, .16, dark, .030).in(0, z > 0 ? .162 : -.004, 0).cyl(.13, .11, .012, iron, .022).out().out().out(); }
  // 保险杠、车牌、灯、方向盘、座椅
  for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 8; i++) { const t = (i / 8 - .5) * 2; p.push([s * (1.60 - .14 * t * t), .36, t * .60]); } c.tube(p, .032, iron, .030); } c.in(1.63, .38, 0, Math.PI / 2).box(.34, .11, .012, cream, .018).in(0, .018, .010); digits(c, '375', .075, [52, 60, 60]); c.out().out();
  const lamps = [-1, 1].map(z => { c.in(1.30, .60, z * .50).ball(.12, .12, .115, iron, .020).in(.085, .005, 0).ball(.055, .085, .085, { c: [255, 224, 158], k: K.GLOW, a: 3 }, .016).out().out(); return c.world(1.75, .56, z * .50).toArray(); }); for (const z of [-1, 1]) c.in(-1.46, .62, z * .46).ball(.05, .06, .06, { c: [214, 52, 40], d: [160, 40, 34] }, .016).out();
  for (const z of [-.26, .26]) c.in(-.18, .44, z).box(.42, .14, .40, seat, .034).in(-.20, .10, 0, 0, 0, .18).box(.10, .46, .38, seat, .034).out().out(); { const p = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * 6.2832; p.push([.24 + .05 * Math.sin(t), .84 + .13 * Math.sin(t), .26 + .14 * Math.cos(t)]); } c.tube(p, .012, dark, .018); } return lamps;
}
