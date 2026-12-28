// 海里的动物共用的：一根能弯的身子、一片片的鳍、小鱼和鱼群、会变的颜色、会亮的点。
import { Cloud, K, rnd, rr } from '../splat.js';
import { XZ, height, clamp, lerp } from '../coast.js';
import { V, G, damp, turn, any, urchin, anemone } from './kit.js';

export const at = (p, a, b) => XZ(p.u + a * p.ru, p.v + b * p.rv);
/* 身子：头在 +z，尾巴在 -z，t 从头到尾是 0 到 1。shape(t) 这一截的 [半宽, 半高, 中线多高]；col(t, v, x) 颜色，v 从肚皮 -1 到背上 1；
   sway(t) 弯的时候跟着动多少，和网格上的 uBend 配着用 */
export function loft(c, z0, len, shape, col, sp, { k = K.TENT, sway = () => 0, fat = .78 } = {}) {
  const N = Math.max(2, Math.round(len / sp)); for (let i = 0; i < N; i++) {
    const t = (i + .5) / N, [w, h, y = 0] = shape(t), a0 = shape(Math.max(0, t - .02)), a1 = shape(Math.min(1, t + .02)), nz = clamp((a1[1] + a1[0] - a0[1] - a0[0]) / 2 / (.04 * len), -1.4, 1.4), n = Math.max(3, Math.round(Math.PI * (w + h) / sp)), o = rnd();
    for (let j = 0; j < n; j++) { const a = (j + o + rnd() * .3) / n * 6.2832, x = Math.cos(a), v = Math.sin(a), C = col(t, v, x); if (!C) continue; const nx = x / w, ny = v / h, l = Math.hypot(nx, ny), m = Math.hypot(1, nz), q = rr(.93, 1.07); c.push(x * w, y + v * h, z0 - t * len, nx / l / m, ny / l / m, nz / m, 0, 0, 1, sp * fat, sp * fat, C[0] * q, C[1] * q, C[2] * q, 0, k, sway(t, v, x)); }
  } return c;
}
// 鳍：一片四边形，根在 A→B，梢在 D→E，条纹顺着根往梢走。col 是两种颜色，或者 (s, t) → 颜色
export function fin(c, A, B, D, E, col, sp, { k = K.TENT, sway = () => 0, ny } = {}) {
  const L = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), n = V(B[0] - A[0], B[1] - A[1], B[2] - A[2]).cross(V(D[0] - A[0], D[1] - A[1], D[2] - A[2])).normalize(); if (ny && n.y * ny < 0) n.negate(); if (!n.lengthSq()) n.set(1, 0, 0);
  const T = V(D[0] + E[0] - A[0] - B[0], D[1] + E[1] - A[1] - B[1], D[2] + E[2] - A[2] - B[2]).normalize(), m = Math.max(1, Math.round(Math.max(d(A, D), d(B, E)) / sp)), W = Math.max(d(A, B), d(D, E));
  for (let j = 0; j < m; j++) { const t = (j + .5) / m, p = L(A, D, t), q = L(B, E, t), w = d(p, q), N = Math.max(1, Math.round(w / sp)); for (let i = 0; i < N; i++) { const s = (i + rr(.35, .65)) / N, P = L(p, q, s), C = typeof col === 'function' ? col(s, t) : col[Math.floor(s * W / sp * .5) % 2]; if (!C) continue; const j2 = rr(.92, 1.08); c.push(P[0], P[1], P[2], n.x, n.y, n.z, T.x, T.y, T.z, sp * .82, sp * .70, C[0] * j2, C[1] * j2, C[2] * j2, 0, k, sway(s, t)); } }
  return c;
}
/* 一条鱼，长 L，H、W 是最高最宽的地方的一半。col(t, v) 身上的颜色，f 是鳍的两种颜色，fork 尾巴分叉多深，top、bot 背鳍臀鳍多高（按 H 算） */
export function fish({ L, H, W, col, f, sp = L * .055, fork = .45, top = .55, bot = .4, tail = 1, eye = [226, 210, 150], c = new Cloud(1024) }) {
  const B = L * .8, z0 = L / 2, r = t => Math.pow(Math.sin(Math.PI * Math.pow(t * .94 + .03, .78)), .8), sw = z => clamp(((z0 - z) / L - .28) / .72), S = { sway: t => sw(z0 - t * B) }, Z = t => z0 - t * B;
  loft(c, z0, B, t => [W * r(t), H * r(t)], col, sp, S); const e = Z(.98), h = H * .16, q = L * .20, g = H * .92 * tail;
  for (const s of [-1, 1]) fin(c, [0, 0, e], [0, s * h, e], [0, s * g * .12, e - q * (1 - fork)], [0, s * g, e - q], f, sp, { sway: (a, t) => sw(e - q * t) });
  const ridge = (s, a, b, k) => { const n = 5; for (let i = 0; i < n; i++) { const t0 = lerp(a, b, i / n), t1 = lerp(a, b, (i + 1) / n), y = t => s * H * r(t) * .94, u = t => s * H * k * Math.sin(Math.PI * (.22 + .70 * (t - a) / (b - a))); fin(c, [0, y(t0), Z(t0)], [0, y(t1), Z(t1)], [0, y(t0) + u(t0), Z(t0) - L * .03], [0, y(t1) + u(t1), Z(t1) - L * .03], f, sp, { sway: a2 => sw(Z(lerp(t0, t1, a2))) }); } };
  if (top) ridge(1, .28, .86, top); if (bot) ridge(-1, .56, .88, bot);
  for (const s of [-1, 1]) { fin(c, [s * W * .92, -H * .16, Z(.27)], [s * W * .92, -H * .34, Z(.29)], [s * (W + H * .42), -H * .10, Z(.44)], [s * (W + H * .36), -H * .52, Z(.42)], f, sp, { k: K.BODY }); const y = H * .26, z = Z(.115), x = s * W * r(.115) * .98; c.push(x, y, z, s, .2, .1, 0, 0, 1, sp * .92, sp * .92, ...eye, 0, K.BODY, 0); c.push(x + s * sp * .25, y, z + sp * .1, s, .2, .1, 0, 0, 1, sp * .54, sp * .54, 14, 14, 18, 0, K.BODY, 0); }
  return c;
}
/* ---------- 颜色和亮点 ---------- */
export const base = m => (m.base ??= m.geometry.attributes.aC.array.slice());
// 换颜色：f(i, 原来的 r g b) → [r, g, b]，都是 0 到 255
export function paint(m, f) { const b = base(m), a = m.geometry.attributes.aC, A = a.array; for (let i = 0; i < a.count; i++) { const o = i * 4, c = f(i, b[o], b[o + 1], b[o + 2]); A[o] = Math.max(0, Math.min(255, c[0])); A[o + 1] = Math.max(0, Math.min(255, c[1])); A[o + 2] = Math.max(0, Math.min(255, c[2])); } a.needsUpdate = true; }
// 自己会亮的点，n 是朝哪边。glow(m, i => 亮不亮，0 到 1)
export const dots = (mesh, P, r, n = [0, .5, .87]) => { const c = new Cloud(P.length); for (const p of P) c.push(p[0], p[1], p[2], ...n, 1, 0, 0, r, r, ...(p[3] || [120, 255, 170]), 2, K.GLOW, 0); const m = mesh(c); m.visible = false; m.sz = m.geometry.attributes.aS.array.slice(); return m; };
export function glow(m, f) { const a = m.geometry.attributes.aS, A = a.array; let on = false; for (let i = 0; i < a.count; i++) { const k = clamp(f(i)); if (k > .05) on = true; A[i * 4] = m.sz[i * 4] * k; A[i * 4 + 1] = m.sz[i * 4 + 1] * k; } if (on || m.visible) a.needsUpdate = true; m.visible = on; }

/* ---------- 鱼群 ---------- */
// o：cloud 一条鱼的片，n 几条，u v 在哪一带，ru rv 游多宽，y 离海底多高，R 鱼群多大，sp 多快。人游进去或者手指伸过来就散开
export function school(L, type, pid, o) {
  const { add, mesh, U, all } = L, c = add(type, pid, ...XZ(o.u, o.v), .30 + o.R * .5, { sc: 0, t: rr(0, 50), wide: 12, h: .02, ...o.more }); c.o = o; const g = mesh(o.cloud); c.fs = Array.from({ length: o.n }, (_, i) => { const m = G(), a = i * 2.39996, y = 1 - 2 * (i + .5) / o.n, r = Math.cbrt((i % 7 + 1) / 7); m.add(i ? g.clone() : g); m.p = [Math.cos(a) * Math.sqrt(1 - y * y) * r, y * r * .55, Math.sin(a) * Math.sqrt(1 - y * y) * r]; m.f = rr(0, 6.28); m.s = rr(.86, 1.12); m.scale.setScalar(m.s); m.yaw = 0; c.root.add(m); return m; }); c.root.position.set(0, 0, 0); c.root.quaternion.identity(); c.fresh = 1;
  U[type] ||= (c, E) => {
    const o = c.o, dt = E.dt; c.t += dt * o.sp * (1 + c.sc * 1.2); const u = o.u + o.ru * Math.sin(c.t * .53 + o.v), v = o.v + o.rv * Math.sin(c.t * .37), [x, z] = XZ(u, v), top = E.sea - .10; c.x = x; c.z = z; c.y = Math.min(top - .1, height(x, z) + o.y); c.root.position.set(0, 0, 0); c.root.quaternion.identity();
    const near = (p, r) => Math.hypot(p.x - x, p.z - z) < r, me = E.me, scare = (near(me, .55 + o.R) && me.still < .1) || (E.pt.on && near(E.pt, .30 + o.R * .6) && E.pt.v > .5); if (scare) { if (c.sc < .3) { E.splash(.16, 1300, .22); c.hit = 1; } c.sc = 1; } else c.sc = Math.max(0, c.sc - dt * .42); const a = c.t * .22, ca = Math.cos(a), sa = Math.sin(a), k = o.R * (1 + 1.7 * c.sc);
    c.fs.forEach((m, i) => { const [p, q, r] = m.p; let X = x + (p * ca + r * sa) * k, Z = z + (r * ca - p * sa) * k, Y = c.y + q * k; const dx = X - me.x, dz = Z - me.z, d = Math.hypot(dx, dz); if (E.dive && d < .75) { X += dx / (d + .01) * (.75 - d); Z += dz / (d + .01) * (.75 - d); } const s = c.fresh ? 1 : damp(1.5 + 5 * c.sc + (i % 5) * .2, dt), ox = m.position.x, oz = m.position.z, oy = m.position.y; Y = clamp(Y, height(ox || X, oz || Z) + .10, top); m.position.set(lerp(ox, X, s), lerp(oy, Y, s), lerp(oz, Z, s)); const vx = (m.position.x - ox) / Math.max(dt, .001), vz = (m.position.z - oz) / Math.max(dt, .001), w = Math.hypot(vx, vz); if (w > .03 && !c.fresh) m.yaw = turn(m.yaw, Math.atan2(vx, vz), damp(7, dt)); m.rotation.set(clamp((oy - m.position.y) / Math.max(dt, .001) * .5, -.5, .5), m.yaw + Math.sin(E.t * (9 + 9 * c.sc) + m.f) * .13, 0, 'YXZ'); }); c.fresh = 0; o.tick?.(c, E);
  }; return c;
}
// 一圈接一圈绕着游的路：给几个 [u, v] 点，返回 s（0 到 1）→ [u, v]
export const loop = P => { const n = P.length, q = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); return s => { const f = ((s % 1) + 1) % 1 * n, i = f | 0, t = f - i, g = k => P[(i + k + n) % n]; return [0, 1].map(k => q(g(-1)[k], g(0)[k], g(1)[k], g(2)[k], t)); }; };
/* ---------- 海胆。海里好几处都有 ---------- */
export function spine(L, type, pid, x, z, r = .036, o = {}) { const c = L.add(type, pid, x, z, r * 1.9, { name: '海胆', h: r, ...o }); L.ur ||= {}; const g = L.ur[r] ||= L.mesh(urchin(r)); c.root.add(g.clone()); c.R = r; return c; }
// 海里的海葵一直泡着水，所以一直开着，碰了才收
export const FLOWER = { green: [[104, 128, 70], [96, 178, 92], [226, 190, 214]], white: [[196, 186, 164], [230, 222, 204], [246, 240, 228]], rose: [[150, 62, 60], [206, 96, 92], [240, 196, 178]] };
export function bloom(L, pid, x, z, R, C) { const c = L.add('anemone', pid, x, z, R * 1.7, { shut: 0 }); c.R = R; c.m = L.soft(anemone(R, R * .95, ...C, [[12, .54, .72, .80], [16, .60, .90, .45], [20, .66, .98, .12]])); c.root.add(c.m); return c; }
export { any };
