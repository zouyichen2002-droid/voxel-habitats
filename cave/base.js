// 这个洞共用的：整体的地势、几种石头和泥的颜色、钟乳石、洞壁、灯、浮在水上的水纹。
import { K, S, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, normal, pool, mix, lerp, clamp, profile, rockAt as rock0, boulder, stick, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { SPOTS } from '../engine/coast.js';
import { cobble, crag } from './props.js';
export { K, S, rnd, rr, noise, fbm, sm, XZ, UV, height, normal, pool, mix, lerp, clamp, profile, boulder, stick, SOLID, scatter };

export const CU = r => -14 + 14 * r, CV = k => -42 + 14 * k;
// 一刀剖开的样子：最里面是洞壁，往外是干洞、河岸、河床，再往外泡在水里
const P = profile([[-21, 1.92], [-15, 1.66], [-9, 1.52], [-7.5, 1.36], [-6, .98], [-3.5, .72], [-.6, .34], [2, -.12], [4.5, -.62], [7, -1.0], [10, -1.38], [15, -1.70], [21, -1.94]]);
export const base = (x, z, u) => P(u + (fbm(x * .20, 3, z * .20) - .5) * 2) + (fbm(x * .45, 5, z * .45) - .5) * .30;
// 洞壁：最里面一条，和最右头
export function wall(x, z, u, v, H = 2.3) {
  const w = (noise(x * .55, 8, z * .55) - .5) * 1.1 + (noise(x * 1.9, 9, z * 1.9) - .5) * .45, a = u + w, b = v + w;
  let t = sm(-18.9, -20.3, a), h = H * (.72 + .55 * noise(x * .33, 4, z * .33)) * t + .22 * sm(.45, .7, noise(x * 1.3, 6, z * 1.3)) * sm(0, .3, t) * sm(1, .5, t);
  if (v > 45.8) h += (u > 7 ? 1.3 : 2.2) * sm(46.2, 47.7, b) * (.8 + .4 * noise(x * .5, 2, z * .5)); return h;
}
export const bumpAt = (u, v, U, V, ru, rv) => Math.hypot((u - U) / ru, (v - V) / rv);

/* 潜到水里往上看的时候，引擎把水面以上的东西都收起来；标成 8 的片例外，会贴到水面上当个盖子，不然露出水面的石头就像打碎的罐子。
   石头肚子里再垫几层平的，平时看不见，盖的时候才盖得严 */
export function core(g, x, y, z, rx, ry, rz) { for (let t = -.4; t < .92; t += Math.min(.4, .24 / ry)) { const q = Math.sqrt(1 - t * t) * .78, n = Math.ceil(3.2 * rx * rz * q * q / .0022); for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n) * q, a = i * 2.39996, X = x + Math.cos(a) * r * rx, Z = z + Math.sin(a) * r * rz, c = lime(X, y, Z, 1); g.push(X, y + t * ry, Z, 0, 1, 0, 1, 0, 0, .046, .046, c[0], c[1], c[2], 8, K.HARD, 0); } } }
export const rockAt = (g, u, v, rx, ry, rz, dy, sd, solid = 1) => { const [x, z] = XZ(u, v); rock0(g, u, v, rx, ry, rz, dy, sd, solid); core(g, x, height(x, z) + dy, z, rx, ry, rz); };
const lids = (...cs) => { for (const c of cs) for (let i = 0; i < c.n; i++) { const o = i * S; if (c.f[o + 15] === K.HARD && !c.f[o + 14]) c.f[o + 14] = 8; } };
// 一块崩下来的、有棱有角的石头
export function block(g, u, v, dy, rx, ry, rz, o = {}) { const [x, z] = XZ(u, v), y = height(x, z) + dy, yaw = o.yaw ?? rr(0, 6.28); g.in(x, y, z, yaw, o.tilt ?? rr(-.3, .3), o.roll ?? rr(-.3, .3)); crag(g, rx, ry, rz, o.col || lime, { sp: .03, a: 8, ...o }); g.out(); const r = Math.min(rx, rz); core(g, x, y, z, r * .9, ry * .85, r * .9); if (o.solid !== 0) SOLID.push({ x, z, r: Math.max(rx, rz) * .8 }); }

/* ---------- 颜色 ---------- */
export function lime(x, y, z, ny) { // 石灰岩
  const a = fbm(x * .5, y * .7, z * .5), b = fbm(x * 1.1 + 20, y * 1.4, z * 1.1); let c = mix([138, 128, 116], [98, 92, 88], sm(.38, .62, a)); c = mix(c, [158, 130, 92], sm(.54, .68, b) * .55); c = mix(c, [70, 66, 66], sm(.5, .36, b) * .5);
  if (ny < .86) { const l = ((y + noise(x * .8, 1, z * .8) * .3) / .19 + noise(x * 2, 1, z * 2) * .8) % 1; c = mix(c, [64, 58, 56], sm(.12, .5, 1 - ny) * .28 + (l < .14 ? .3 : 0)); } return c;
}
export function flow(x, y, z, ny) { // 方解石：奶白、蜜黄，陡的地方有一道道流痕
  let c = mix([146, 130, 104], [168, 154, 128], sm(.35, .65, fbm(x * .8 + 7, 2, z * .8))); c = mix(c, [146, 106, 64], sm(.44, .72, fbm(x * .55 + 40, 1, z * .55)) * .7); c = mix(c, [116, 100, 82], sm(.5, .75, fbm(x * 1.7 + 50, 2, z * 1.7)) * .6); if (ny < .9) c = mix(c, [142, 106, 68], sm(.45, .75, noise(x * 5.5, y * .5, z * 5.5)) * .5 * sm(.9, .6, ny)); return c;
}
export const mudC = (x, y, z) => mix(mix([122, 96, 68], [92, 72, 54], sm(.36, .64, fbm(x * .7 + 3, 2, z * .7))), [146, 116, 78], sm(.58, .72, fbm(x * 1.7 + 12, 1, z * 1.7)) * .5);
export const sandC = (x, y, z) => mix(mix([172, 154, 122], [136, 122, 100], sm(.34, .66, fbm(x * .6 + 5, 4, z * .6))), [196, 178, 140], sm(.58, .74, fbm(x * 2 + 9, 1, z * 2)) * .45);
export const bed = (x, y, z) => mix(mix([112, 106, 98], [84, 82, 80], sm(.36, .64, fbm(x * .7 + 1, 4, z * .7))), [134, 114, 84], sm(.55, .7, fbm(x * 1.2 + 31, 1, z * 1.2)) * .5);
// 小的凹凸只改朝向
export const smooth = (o, x, z) => { o.bx = (noise(x * 6, 3, z * 6) - .5) * .28; o.bz = (noise(x * 6 + 40, 3, z * 6) - .5) * .28; o.su = o.sv = 1.15; };
// 哪些地面是方解石：紫外灯底下会亮。铺完地以后改一遍
export function fluo(g, f) { for (let i = 0; i < g.n; i++) { const o = i * S, x = g.f[o], y = g.f[o + 1], z = g.f[o + 2]; if (f(x, z, (x + z) * .70711, (x - z) * .70711, y) > .5) g.f[o + 14] = 12; } }

/* ---------- 钟乳石一家 ---------- */
const skin = (o, h, a, sd) => { const t = noise(h * 1.5 + sd, a * .7, sd), s = noise(a * 2.2 + sd, h * .4, 3); let c = mix(o.c || [206, 190, 156], o.d || [178, 138, 88], sm(.42, .66, t)); c = mix(c, [150, 118, 82], sm(.62, .8, s) * .45); return c; };
// dir 1 从地上往上长，-1 从顶上往下垂
export function spike(c, x, y, z, H, R, dir = 1, o = {}) {
  const sp = o.sp || .030, sd = rr(0, 90), q = rr(5, 9), N = Math.max(3, Math.round(H / sp / .95)), lean = o.lean || 0, la = rr(0, 6.28); const f = t => dir > 0 ? (.80 * Math.pow(1 - t, .5) + .20 * (1 - t)) * (1 + .5 * Math.max(0, .10 - t) / .10) : Math.pow(1 - t, .75) * .92 + .08;
  const rad = t => Math.max(.006, R * (o.col ? .58 + .42 * Math.pow(Math.abs(2 * t - 1), 1.7) + .05 : f(t)) * (1 + .13 * Math.sin(t * H * q + sd) + (noise(t * H * 3.2, sd, 1) - .5) * .30));
  for (let i = 0; i < N; i++) {
    const t = (i + .5) / N, r = rad(t), sl = (rad(Math.max(0, t - .02)) - rad(Math.min(1, t + .02))) / (.04 * H), n = Math.max(4, Math.round(6.283 * r / sp)), of = rnd() * 6, L = Math.hypot(1, sl), k = lean * t * t * H;
    for (let j = 0; j < n; j++) { const a = of + (j + rnd() * .3) / n * 6.283, w = 1 + .07 * Math.cos(a * 5 + sd) + .05 * Math.cos(a * 9 + t * 5), X = Math.cos(a), Z = Math.sin(a), C = skin(o, t * H, a, sd), m = rr(.93, 1.05), fl = -.30 * Math.sin(a * 5 + sd); let nx = X - Z * fl, nz = Z + X * fl; const l = Math.hypot(nx, nz) * L; c.push(x + X * r * w + Math.cos(la) * k, y + dir * t * H, z + Z * r * w + Math.sin(la) * k, nx / l, dir * sl / L, nz / l, 0, 1, 0, H / N * 1.12 * Math.min(3, L), 6.283 * r / n * 1.12, C[0] * m, C[1] * m, C[2] * m, 12, K.HARD, 0); }
  }
  if (dir > 0) { const r = rad(.985), n = Math.max(1, Math.round(9 * r * r / sp / sp)); for (let j = 0; j < n; j++) { const q = Math.sqrt((j + .5) / n) * r, a = j * 2.4; c.push(x + Math.cos(la) * lean * H + Math.cos(a) * q, y + H + r * .25 * (1 - q * q / r / r), z + Math.sin(la) * lean * H + Math.sin(a) * q, 0, 1, 0, 1, 0, 0, sp * 1.1, sp * 1.1, 214, 202, 172, 12, K.HARD, 0); } }
}
// 地上的一根：u v 高 粗，挡路
export function stal(c, u, v, H, R, o = {}) { const [x, z] = XZ(u, v); spike(c, x, height(x, z) - .05, z, H, R, 1, { lean: rr(0, .05), ...o }); if (R > .07) SOLID.push({ x, z, r: R * .85 }); }
export function column(c, u, v, H, R, o = {}) { const [x, z] = XZ(u, v), t = height(x, z) + H, w = R * 2.2; boulder(c, x, t + .05, z, w, .20, w, .034, rr(0, 99), (a, b, d) => lime(x + a * w, t + b * .2, z + d * w, .9)); for (let i = 0; i < 5; i++) { const a = rr(0, 6.28), q = w * rr(.55, .85); spike(c, x + Math.cos(a) * q, t - .02, z + Math.sin(a) * q, rr(.15, .5), rr(.03, .06), -1, { sp: .024 }); } spike(c, x, height(x, z) - .05, z, H, R, 1, { col: 1, ...o }); SOLID.push({ x, z, r: R }); }
// 一丛细管子：比筷子还细
export function straws(c, x, y, z, n, R, L0, L1) { for (let i = 0; i < n; i++) { const a = rr(0, 6.28), r = Math.sqrt(rnd()) * R, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, L = rr(L0, L1), q = rr(.9, 1.06), m = Math.round(L / .022); for (let j = 0; j < m; j++) c.push(X, y - (j + .5) / m * L, Z, .5, 0, .5, 0, 1, 0, L / m * 1.0, .009, 226 * q, 226 * q, 200 * q, 12, K.BODY, 0); c.push(X, y - L - .004, Z, 0, 0, 1, 0, 1, 0, .007, .006, 210, 226, 230, 3, K.GLOW, 0); } }
// 石幔：一条弯弯的帘子，从 a 到 b（uv），顶高 y，垂 L
export function curtain(c, a, b, y, L, wv = .10, o = {}) {
  const [ax, az] = XZ(...a), [bx, bz] = XZ(...b), W = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / W, dz = (bz - az) / W, sp = .030, n = Math.round(W / sp), sd = rr(0, 50); for (let i = 0; i < n; i++) {
    const s = (i + .5) / n, w = Math.sin(s * W * 9 + sd) * wv + Math.sin(s * W * 3.7 + sd) * wv * .8, sl = Math.cos(s * W * 9 + sd) * wv * 9, l = L * (.62 + .38 * noise(s * W * 1.4, sd, 2)) * (.55 + .45 * Math.sin(Math.PI * clamp(s * 1.1 - .05))), m = Math.round(l / sp); for (let j = 0; j < m; j++) { const t = (j + .5) / m, q = 1 - .55 * t, nl = Math.hypot(1, sl * .5), band = noise(t * l * 1.2 + s * 2, sd, 4), C = mix([210, 194, 160], [168, 118, 70], sm(.45, .62, band)), k = rr(.95, 1.04); c.push(ax + dx * s * W - dz * -w * q, y - t * l, az + dz * s * W + dx * -w * q, (-dz * -1 - dx * sl * .5) / nl, .15, (dx * -1 * -1 - dz * sl * .5) / nl, 0, 1, 0, sp * 1.15, sp * 1.2, C[0] * k, C[1] * k, C[2] * k, 12, K.HARD, 0); }
  }
}
// 悬在半空的一截洞顶：一块扁石头，底下垂着钟乳石。只放在最里面那一溜，免得挡住人
export function roof(g, h, u, v, rx, rz, y, n, L = 1, o = {}) {
  if (u > -9) return; // 河边那一排背后没有洞壁，洞顶石会像飘着
  const [x, z] = XZ(u, v); boulder(g, x, y, z, rx, .30, rz, .034, rr(0, 99), (a, b, d) => lime(x + a * rx, y + b * .3, z + d * rz, .9)); for (let i = 0; i < n; i++) { const a = rr(0, 6.28), r = Math.sqrt(rnd()) * .78, X = x + Math.cos(a) * r * rx, Z = z + Math.sin(a) * r * rz, l = rr(.18, .85) * L * (1.2 - r); spike(h, X, y - .16, Z, l, rr(.035, .085) * (o.fat || 1), -1, { sp: .024 }); } if (o.straw) straws(h, x, y - .18, z, o.straw, rx * .8, .10, .42 * L);
}
/* ---------- 石头、泥、水 ---------- */
export const stones = (c, R, tries, max, ok, { clump = .47, r0 = .02, r1 = .07, cols = [[142, 134, 122], [104, 100, 96], [166, 146, 112], [120, 110, 100]], flat = .6, sp = .016, k = K.HARD } = {}) => scatter(R, tries, max, (x, z, y, u, v) => { if (noise(x * .75 + 31, 3, z * .75) + (rnd() - .5) * .16 < clump || !ok(x, z, y, u, v)) return 0; const r = r0 + (r1 - r0) * rnd() ** 2.2, C = cols[rnd() * cols.length | 0], yaw = rr(0, 6); c.in(x, y + r * flat * .3, z, yaw); cobble(c, r * rr(.85, 1.2), r * flat, r * rr(.7, 1), C, { sp: Math.max(.0066, close(u, v) ? r * .17 : Math.min(sp * .60 + r * .07, r * .30)), k }); c.out(); return 1; });
const close = (u, v) => SPOTS.some(p => Math.hypot(p.u - u, p.v - v) < 1.15); // 蹲下来会看到的石头画细一档
export const leaf = (c, x, z, s, col, dy = .006) => stick(c, x, z, dy, rr(0, 6.28), c => { const cu = rr(-.10, .22), cv = rr(.05, .3); for (let i = -3; i <= 3; i++) { const w = [.30, .72, .95, 1, .86, .56, .20][i + 3]; for (let j = -1; j <= 1; j++) { if (Math.abs(i) === 3 && j) continue; const q = rr(.88, 1.08) * (j ? 1 : .86); c.push(j * s * .30 * w, Math.abs(j) * s * cv * w + cu * s * (i / 3) ** 2 + rr(0, .002), i * s * .25, j * .5, 1, -i * cu * .3, 0, 0, 1, s * .20, s * .22 * w + .002, col[0] * q, col[1] * q, col[2] * q, 0, K.BODY, 0); } } c.push(0, .004, -s * .98, 0, 1, 0, 0, 0, 1, s * .20, s * .035, col[0] * .7, col[1] * .7, col[2] * .7, 0, K.BODY, 0); });
export const LEAVES = [[150, 92, 48], [118, 70, 40], [172, 122, 62], [92, 60, 42], [134, 108, 58]];
export const leaves = (c, R, tries, max, ok, s = .055) => scatter(R, tries, max, (x, z, y, u, v) => { if (!ok(x, z, y, u, v)) return 0; leaf(c, x, z, s * rr(.7, 1.3), LEAVES[rnd() * 5 | 0]); return 1; });
// 水面上淌着的水纹。两层高度，水位在哪都看得见。dir(u,v) 往哪边流 [du,dv]
export function ripple(h, R, n, dir, C = [150, 164, 160], L = .5) { C = C.map(v => v * .62); n = n * .62 | 0; for (const y of [-.32, .16, .66]) for (let i = 0; i < n; i++) { const u = rr(R[0], R[1]), v = rr(R[2], R[3]), [x, z] = XZ(u, v); if (height(x, z) > y + .1) continue; const [a, b] = dir(u, v), l = Math.hypot(a, b) || 1, dx = (a + b) / l * .70711, dz = (a - b) / l * .70711, q = rr(.6, 1.1); h.push(x, y, z, 0, 1, 0, dx, 0, dz, rr(.05, .15), rr(.004, .008), C[0] * q, C[1] * q, C[2] * q, 0, K.FLOW, L * rr(.6, 1.4)); } }
export const motes = (w, z, n = 260, lo = .3, hi = 2.2, C = [214, 206, 190]) => { for (let i = 0; i < n; i++) { const u = rr(z.u0 + .3, z.u1 - .3), v = rr(z.v0 + .3, z.v1 - .3), [x, y] = XZ(u, v), g = height(x, y); w.push(x, g + rr(lo, hi), y, 0, 1, 0, 1, 0, 0, rr(.004, .008), rr(.004, .008), ...C, 0, K.MOTE, 0); } };
// 调查的人留下的小灯：一根铁脚，一只罩子。返回一盏 light
export function lamp(h, u, v, s = 1) { const [x, z] = XZ(u, v), y = height(x, z), M = { c: [92, 90, 86], d: [66, 64, 62], rust: .3 }; for (const a of [0, 2.1, 4.2]) h.seg([x + Math.cos(a) * .13 * s, y, z + Math.sin(a) * .13 * s], [x, y + .42 * s, z], .010, .008, M, .018, true); h.in(x, y + .42 * s, z).cyl(.050 * s, .062 * s, .07 * s, M, .014).in(0, .07 * s, 0).ball(.048 * s, .055 * s, .048 * s, { c: [255, 214, 140], k: K.GLOW, a: 3 }, .014).out().in(0, .13 * s, 0).cyl(.062 * s, .02 * s, .035 * s, M, .014).out().out(); SOLID.push({ x, z, r: .12 }); return [x, y + .62 * s, z]; }
// 灯只跟着头灯一起亮；红灯、紫外灯、关灯的时候都熄着
export const ON = (k = 1) => (n, t, E) => E.mood === 'head' ? k * .40 : 0;
export const day = (n, t, E) => E.mood === 'off' ? .55 : E.mood === 'head' ? 1 : .6;

/* ---------- 一块洞里的地。o.flow / mud / sand / dirt 都是 (x,z,u,v,y) → 0 到 1，说这里是什么 ---------- */
// 人蹲在旁边一点，别挡住要看的东西
const side = (u, v, q) => { const a = q.st?.[0] ?? .95, b = q.st?.[1] ?? .95, w = Math.min(1.7, Math.max(1.15, .98 * (q.h || 1.2))); return [u + a, v + (Math.abs(a) < .5 ? b : Math.sign(b || 1) * Math.max(Math.abs(b), w))]; };
// 滴水：干洞里清脆、隔得久；河边混着河声；水下只有闷闷的咕咚
const drips = r => { let t = 0; return E => { const n = E.now(); if (n < t || n > t + 40) { if (n > t + 40) t = n + 1; return; } t = n + (r === 0 ? 1.2 + Math.random() * 3.6 : r === 1 ? 2.5 + Math.random() * 5 : 4 + Math.random() * 7); const v = .10 + Math.random() * .22; if (r === 2) return E.blip(120 + Math.random() * 90, .22, 80, v * .7); const f = 900 + Math.random() * 1300; E.blip(f, .05, f * 1.7, v); E.blip(f * .98, .05, f * 1.6, v * .3, .17); E.blip(f * .97, .05, f * 1.5, v * .12, .36); }; };
export function cave(o) {
  const cu = CU(o.r), cv = CV(o.k), edge = (x, z, n = 5) => (noise(x * n, 3, z * n) - .5) * .5, W = { mud: mudC, sand: sandC, flow, ...o.C };
  const shape = o.shape || (h => h), raw = (x, z, u, v) => { let h = base(x, z, u) + wall(x, z, u, v, o.H); h = shape(h, x, z, u, v); for (const f of o.flat || []) { const d = Math.hypot(u - cu - f[0], v - cv - f[1]); if (d < f[2] + .5) { f.y ??= f[3] ?? shape(base(...XZ(cu + f[0], cv + f[1]), cu + f[0]), ...XZ(cu + f[0], cv + f[1]), cu + f[0], cv + f[1]); h = lerp(h, f.y, sm(f[2] + .5, f[2], d)); } } for (const p of Z.spots) if (!p.free) { const d = Math.hypot(u - p.u, v - p.v); if (d < 1.1) h = lerp(h, h - (noise(x * 1.9, 9, z * 1.9) - .5) * .04, .5 * sm(1.1, .5, d)); } return h; };
  const spots = o.spots.map(([id, name, du, dv, q = {}]) => ({ id, name, u: cu + du, v: cv + dv, ru: .5, rv: .7, h: 1.2, el: .74, fine: 2, ...q, stand: side(cu + du, cv + dv, q) }));
  const Z = {
    id: o.id, name: o.name, start: [cu + o.start[0], cv + o.start[1]], spots, lights: o.lights || [], raw, rock: 1, soft: o.soft, lift: o.lift, sound: o.sound || drips(o.r), fine: o.fine, wade: o.wade, fill: o.fill, dye: o.dye, dry: o.dry, smoky: o.smoky, bake: o.bake,
    tint(x, y, z, ny, lv, u, v) { let c = lime(x, y, z, ny); if (u > -2.5) c = mix(c, bed(x, y, z), .75 * sm(-1.5, 2.5, u)); const F = sm(7.6, 5.5, Math.max(Math.abs(u - cu), Math.abs(v - cv)) + edge(x, z, 1.1) * 1.6); for (const k of ['mud', 'sand', 'flow']) if (o[k]) { const t = o[k](x, z, u, v, y, ny) * F; if (t > .02) c = mix(c, W[k](x, y, z, ny), sm(.18, .82, t + edge(x, z, 1.6) * .7 + edge(x, z, 6) * .35)); } if (o.over) c = o.over(c, x, y, z, ny, lv, u, v); const d = Math.min(o.k === 0 ? v - cv + 7 : 9, o.k === 6 ? cv + 7 - v : 9, o.r === 0 ? u - cu + 7 : 9, o.r === 2 ? cu + 7 - u : 9) + edge(x, z, 1.6) * .8; return d < 1.5 ? mix([20, 24, 28], c, sm(-.1, 1.5, d)) : c; },
    stone: o.stone || ((x, y, z, ny) => lime(x, y, z, ny)),
    grain(q, x, z, u, v, y) { q.su = q.sv = 1.15; if (o.grain?.(q, x, z, u, v, y)) return; const s = Math.max(o.flow?.(x, z, u, v, y, 1) || 0, o.mud?.(x, z, u, v, y, 1) || 0, o.sand?.(x, z, u, v, y, 1) || 0); if (s > .45) return smooth(q, x, z); q.bx = (noise(x * 12, 3, z * 12) - .5) * .52; q.bz = (noise(x * 12 + 40, 3, z * 12) - .5) * .52; },
    *build(g, h, w) { if (o.flow) fluo(g, (x, z, u, v, y) => o.flow(x, z, u, v, y, .95) + edge(x, z) * .5 - (o.mud?.(x, z, u, v, y, .95) > .6 ? .3 : 0)); yield; yield* o.build(g, h, w, Z); yield; lids(g, h); }
  };
  for (const p of spots) if (p.rim === undefined) { const [x, z] = XZ(p.u, p.v); p.rim = raw(x, z, p.u, p.v) + (p.dy || 0); }
  Z.keep = (u, v, r = .85) => spots.every(p => Math.hypot(u - p.u, v - p.v) > r) && Math.hypot(u - Z.start[0], v - Z.start[1]) > .7; Z.C = [cu, cv]; return Z;
}
// 水里漂着的碎屑，被灯照到才看得见
export function snow(w, z, n = 400) { for (let i = 0; i < n; i++) { const [x, y] = XZ(rr(z.u0 + .3, z.u1), rr(z.v0 + .3, z.v1 - .3)), r = rr(.005, .010); w.push(x, rr(-1.7, .2), y, 0, 1, 0, 1, 0, 0, r, r, 196, 206, 194, 0, K.MOTE, 0); } }
// 陡的坎子上，一格地只有一片，会露出缝来。这里顺着坎子上下再贴一层。R 是范围，C 给颜色
export function* faces(g, R, C, { sp = .026, min = .045, a = 0 } = {}) { let n = 0; for (let u = R[0]; u < R[1]; u += sp) for (let v = R[2]; v < R[3]; v += sp) { const U = u + rr(-.3, .3) * sp, V = v + rr(-.3, .3) * sp, [x, z] = XZ(U, V), y = height(x, z), n0 = normal(x, z, sp * .6); if (n0.y > .74) { let lo = 9, hi = -9; for (const [a, b] of [[-.75, -.75], [.75, -.75], [-.75, .75], [.75, .75]]) { const t = height(...XZ(U + a * sp, V + b * sp)); lo = Math.min(lo, t); hi = Math.max(hi, t); } if (hi - lo < sp * 2.6) continue; const e = normal(x, z, sp * 1.5), l = Math.hypot(e.x, e.z) || 1; for (let Y = lo; Y < hi; Y += sp * .7) { const c = C(x, Y, z, .9, U, V), q = rr(.95, 1.04); g.push(x, Y, z, e.x / l * .3, 1, e.z / l * .3, -e.z / l, 0, e.x / l, sp * .84, sp * .84, c[0] * q, c[1] * q, c[2] * q, a, K.HARD, 0); } continue; } const s = Math.sqrt(1 - n0.y * n0.y) / Math.max(.05, n0.y), k = Math.min(20, Math.ceil(s)), dx = n0.x / Math.hypot(n0.x, n0.z), dz = n0.z / Math.hypot(n0.x, n0.z); for (let i = 0; i < k; i++) { const t = (i + rnd()) / k - .5, X = x + dx * t * sp, Z = z + dz * t * sp, Y = height(X, Z), c = C(X, Y, Z, n0.y, U, V), q = rr(.95, 1.04); g.push(X + n0.x * .004, Y + n0.y * .004, Z + n0.z * .004, n0.x, n0.y + (rnd() - .5) * .2, n0.z, -dz, 0, dx, sp * .80, sp * .74, c[0] * q, c[1] * q, c[2] * q, a, K.HARD, 0); } if (++n % 4000 === 0) yield; } }
