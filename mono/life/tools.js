// 这个场景的动物和机关共用的写法：摆一样东西、碰一下、等一会儿、拖一段路、对着放大镜看。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, sm, noise } from '../../engine/splat.js';
import { XZ, UV, height, clamp, lerp } from '../../engine/coast.js';
import { YAW } from '../../engine/props.js';
import { G, V, UP, damp, lens as rim, gauge, parts, rod, strand, m, big, turn } from '../../engine/life/kit.js';
export { Cloud, K, rnd, rr, sm, noise, XZ, UV, height, clamp, lerp, YAW, G, V, UP, damp, rim, gauge, parts, rod, strand, m, big, turn, THREE };

const TICK = (c, E) => { c.tick?.(c, E); }, TAP = (c, E) => { c.tap?.(c, E); };
export const step01 = (c, k, dt, s) => { c[k] = Math.min(1, c[k] + dt / s); return c[k] >= 1; };
export function tools(L) {
  const { by, mesh, soft, scene, U, POKE } = L, hot = (pid, E) => E.me.focus?.id === pid;
  // 摆一样东西。o：r 能碰的半径，h 指着它的哪个高度，y 绝对高度 / up 离地多高，yaw（0 是朝镜头），cloud 不会弯的片，soft 会摆的片，tick 每帧，tap 被碰
  const put = (type, pid, u, v, o = {}) => {
    U[type] = TICK; POKE[type] = TAP; const [x, z] = XZ(u, v), { cloud, soft: sf, yaw = 0, ...q } = o, c = L.add(type, pid, x, z, o.r ?? .1, { h: .03, t: 0, k: 0, on: 0, u, v, ...q, yaw: YAW + yaw }); c.g = G(); c.root.add(c.g);
    if (o.y !== undefined || o.up !== undefined) { c.Y = o.y ?? height(x, z) + o.up; c.at = () => c.Y; } L.sit(c, o.flat ?? 1); if (cloud) c.g.add(c.m = mesh(cloud)); if (sf) c.g.add(c.m = soft(sf)); return c;
  };
  // 挪到 (u, v)；给了 y 就挪到那么高
  const go = (c, u, v, y) => { c.u = u; c.v = v; [c.x, c.z] = XZ(u, v); if (y !== undefined) { c.Y = y; c.at ||= () => c.Y; } L.sit(c, c.flat ?? 1); };
  // 往 (u, v) 走，每秒 s 米，头朝着走的方向（模型的头在 +z）。到了返回 true
  const walk = (c, u, v, s, dt, off = 0) => { const du = u - c.u, dv = v - c.v, l = Math.hypot(du, dv); if (l < s * dt + .004) return true; const a = Math.atan2(du * .70711 + dv * .70711, du * .70711 - dv * .70711); c.yaw = turn(c.yaw, a + off, damp(10, dt)); go(c, c.u + du / l * s * dt, c.v + dv / l * s * dt); return false; };
  const world = c => { const g = G(); g.visible = false; scene.add(g); c.extra = g; return g; }; // 不跟着 c 走的东西放这里
  // 只负责盯着，自己不露面
  const eye = (pid, tick, o = {}) => { const p = by[pid] || { u: L.zone.cu, v: L.zone.c }; return put('eye', pid || '', p.u, p.v, { tick, hidden: true, wide: 12, ...o }); };
  // 碰一下就开始，time 秒走到头才算数。can(E, c) 返回要说的话就是还不行
  const act = (type, pid, u, v, o) => put(type, pid, u, v, { ...o, tap(c, E) { if (c.on) return o.again?.(c, E); const no = o.can?.(E, c); if (no) return E.say(no, 4); c.on = 1; c.k = 0; o.go?.(c, E); E.blip(o.f || 420, .07, (o.f || 420) * 1.35, .5); }, tick(c, E) { c.t += E.dt; if (c.on === 1) { if (step01(c, 'k', E.dt, o.time || 1.5)) { c.on = 2; c.t = 0; c.did = 1; if (o.key) E.note(o.key); o.done?.(c, E); } } else if (c.on === 2 && o.back && c.t > (o.hold || 4)) { c.k -= E.dt / o.back; if (c.k <= 0) { c.k = 0; c.on = 0; o.rest?.(c, E); } } o.draw?.(c.k, c, E); } });
  // 手别乱动，等 secs 秒。cond(E) 不成立就不算
  const wait = (pid, secs, cond, key, o = {}) => eye(pid, (c, E) => { const ok = hot(pid, E) && (!cond || cond(E)); if (ok && E.pt.on && E.pt.v > (o.still || .7)) { c.k = Math.max(0, c.k - E.dt * 2.5 / secs); if (o.shy && E.t > (c.said || 0)) { c.said = E.t + 6; E.say(o.shy, 4); } } else if (ok) c.k = Math.min(1, c.k + E.dt / secs); else c.k = Math.max(0, c.k - E.dt * .5); if (c.k >= 1 && !c.done) { c.done = 1; if (key) E.note(key); o.done?.(E); } if (c.k < .2) c.done = 0; o.draw?.(c.k, c, E, ok); }, o);
  // 手指顺着一串点走过去。r 多近算到。draw(走到第几个, 一共几个)
  const trace = (pid, pts, r, key, o = {}) => eye(pid, (c, E) => { if (!hot(pid, E)) { c.i = 0; } else if (E.pt.on && (!o.cond || o.cond(E))) { const [u, v] = UV(E.pt.x, E.pt.z), p = pts[c.i]; if (p && Math.hypot(u - p[0], v - p[1]) < r) { c.i++; o.step?.(c.i, E); if (c.i === pts.length) { if (key) E.note(key); o.done?.(E); c.t = E.t; } } else if (!p && E.t - c.t > 5) c.i = 0; } o.draw?.(c.i, c, E); }, { i: 0, ...o });
  // 人从一串点走过去
  const stroll = (pts, r, key, o = {}) => eye(o.pid || '', (c, E) => { if (o.cond && !o.cond(E)) { c.i = 0; return; } const p = pts[c.i]; if (p && !E.me.focus && Math.hypot(E.me.u - p[0], E.me.v - p[1]) < r) { c.i++; o.step?.(c.i, E); if (c.i === pts.length) { E.note(key); o.done?.(E); c.t = E.t; } } else if (!p && E.t - c.t > 8) c.i = 0; o.draw?.(c.i, c, E); }, { i: 0, ...o });
  // 盯着这里，把滑杆从 a 拖到 b。tol：差多少算到
  const Z0 = L.zone, drag = (pid, a, b, key, o = {}) => eye(pid, (c, E) => { const at = pid ? hot(pid, E) : Math.hypot(E.me.u - Z0.cu, E.me.v - Z0.c) < 9, T = o.tol || .025; if (!at) { c.on = 0; c.k = 0; } else if (Math.abs(E.dial - a) < T) { c.on = 1; c.k = 0; } else if (c.on === 1 && Math.abs(E.dial - b) < T) { if (step01(c, 'k', E.dt, o.time || 1.4)) { c.on = 2; E.note(key); } } o.draw?.(c, E, at); }, o);
  /* 一面正对镜头的圆玻璃或者牌子：里头的 x 往右、y 往上。loc(E) 是手指在玻璃上的哪儿，不在上头就是空的 */
  const glass = (type, pid, u, v, y, R, o = {}) => {
    const p = by[pid], c = put(type, pid, u, v, { r: R, h: 0, y, ...o }); c.R = R; c.root.quaternion.setFromEuler(new THREE.Euler(-p.el, YAW, 0, 'YXZ')); c.still = 1;
    if (o.frame !== 0) { c.g.add(rim(mesh, R, o.col || [26, 56, 58])); const s = new Cloud(256); if (o.arm) rod(s, [[0, -R - .01, -.01], [o.arm[0], -R - o.arm[1], -.02]], .011, [120, 98, 76]); if (s.n) c.g.add(mesh(s)); }
    c.loc = E => { if (!E.pt.on || !hot(pid, E)) return null; const [a, b] = UV(E.pt.x, E.pt.z), Y = E.pt.y ?? p.rim, q = [b - v, (Y - y) * Math.cos(p.el) - (a - u) * Math.sin(p.el)]; return Math.abs(q[0]) < R * 1.25 && Math.abs(q[1]) < R * 1.25 ? q : null; };
    c.aim = (a, b, Y = p.rim) => [u - (b - (Y - y) * Math.cos(p.el)) / Math.sin(p.el), v + a]; return c;
  };
  // 玻璃里一层自己发亮的片：f 往 k 里画
  const layer = (c, f, z = .012, glow = 1) => { const k = new Cloud(1024); f(k); if (glow) for (let i = 0; i < k.n; i++) { k.f[i * 20 + 14] = 2; k.f[i * 20 + 15] = K.GLOW; } const M = mesh(k), g = G(); g.position.z = z; g.add(M); (c.g || c).add(g); g.m = M; return g; };
  // 一群小东西合在一张网格里，每只 n 片，自己每帧改位置
  const herd = (f, cap = 4096) => { const k = new Cloud(cap); f(k); const M = mesh(k); M.frustumCulled = false; const w = parts(M); w.x0 = w.P.slice(); return { m: M, w }; };
  // 手指离它在屏幕上多远（米）；蹲着才算
  const over = (c, E, dy = 0) => { const p = E.me.focus; if (!p || !E.pt.on || p.id !== c.pid) return 9; const [a, b] = UV(E.pt.x, E.pt.z), [u, v] = UV(c.x, c.z); return Math.hypot(b - v, ((E.pt.y ?? p.rim) - c.y - (c.h || 0) - dy) * Math.cos(p.el) - (a - u) * Math.sin(p.el)); };
  // 今天的水边在哪：沿着 v 每 step 米找一次，湖面变了才重算
  const shore = (v0, v1, step = .25, u0 = L.zone.u0, u1 = L.zone.u1) => { const n = Math.round((v1 - v0) / step) + 1, W = new Float32Array(n); let s0 = 99; return { at(v) { const f = clamp((v - v0) / step, 0, n - 1.001), i = f | 0; return lerp(W[i], W[i + 1], f - i); }, sync(sea) { if (Math.abs(sea - s0) < .003) return false; s0 = sea; for (let i = 0; i < n; i++) { let a = u0, b = u1; const v = v0 + i * step; for (let k = 0; k < 9; k++) { const u = (a + b) / 2; height(...XZ(u, v)) > sea ? a = u : b = u; } W[i] = a; } return true; } }; };
  // n 样都做过了才记：mark(第几样, E)
  const many = (key, n, done) => { const s = new Set(); return (i, E) => { s.add(i); if (s.size < n) return n - s.size; s.clear(); if (key) E.note(key); done?.(E); return 0; }; };
  /* 会扭的细长东西（虫、细菌、丝），合成一张网格。list 里每条 {x,y,a 朝向,L 长,W 粗,C 颜色,amp 摆幅,k 几个弯,sp 多快,vis 0到1}，改了下一帧就变 */
  const wig = (c, list, o = {}) => { const n = o.n || 22, H = herd(k => { for (const w of list) for (let i = 0; i < n; i++) { const f = i / (n - 1), t = o.taper ? Math.sin(Math.PI * Math.min(1, .12 + f * .84)) ** .6 : 1, C = w.f ? w.f(f) : w.C; k.push(0, 0, 0, 0, 0, 1, 1, 0, 0, w.L / n * .85, w.W * t, C[0], C[1], C[2], o.glow === 0 ? 0 : 2, o.glow === 0 ? K.BODY : K.GLOW, 0); } }), g = G(); g.position.z = o.z ?? .02; g.add(H.m); (o.to || c.g || c).add(g); const { P, T, S, s0, q } = H.w; for (const w of list) { w.p ??= rnd() * 6; w.vis ??= 1; }
    g.draw = dt => { list.forEach((w, j) => { w.p += dt * (w.sp || 0); const ca = Math.cos(w.a), sa = Math.sin(w.a), kk = (w.k || 1) * 6.283, am = w.amp || 0; for (let i = 0; i < n; i++) { const f = i / (n - 1), X = (f - .5) * w.L, ph = kk * f - w.p, Y = am * Math.sin(ph) + (w.bend || 0) * (f - .5) * (f - .5) * w.L * 4, dy = (am * kk * Math.cos(ph) + (w.bend || 0) * (f - .5) * 8 * w.L) / w.L, l = Math.hypot(1, dy), o3 = (j * n + i) * 3, o4 = (j * n + i) * 4; P[o3] = w.x + X * ca - Y * sa; P[o3 + 1] = w.y + X * sa + Y * ca; P[o3 + 2] = 0; T[o4] = (ca - dy * sa) / l * q; T[o4 + 1] = (sa + dy * ca) / l * q; S[o4] = s0[o4] * w.vis; S[o4 + 1] = s0[o4 + 1] * w.vis; } }); H.w.up('aPos', 'aT', 'aS'); }; g.draw(0); return g; };
  return { many, wig, over, shore, put, go, walk, world, eye, act, wait, trace, stroll, drag, glass, layer, herd, hot, meter: (pid, k, f, read, tap) => gauge(L, pid, k, f, read, tap), all: t => L.all.filter(c => c.type === t), one: t => L.all.find(c => c.type === t) };
}
/* ---------- 画在玻璃上的点、线、圆。颜色 [r,g,b] ---------- */
export const dot = (k, x, y, r, C, r2 = r, a = 0, z = 0) => k.push(x, y, z, 0, 0, 1, Math.cos(a), Math.sin(a), 0, r, r2, C[0], C[1], C[2], 0, K.BODY, 0);
export const line = (k, P, w, C, st = .007) => { for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / st)), t = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let j = 0; j < n; j++) { const f = (j + .5) / n; dot(k, lerp(a[0], b[0], f), lerp(a[1], b[1], f), l / n * .8, C, w, t); } } };
export const disc = (k, x, y, R, C, sp = .010, C2 = C) => { const n = Math.max(1, Math.round(3.14 * R * R / sp / sp * 1.2)); for (let i = 0; i < n; i++) { const q = Math.sqrt((i + .5) / n), a = i * 2.39996, t = rr(.94, 1.05); dot(k, x + Math.cos(a) * q * R, y + Math.sin(a) * q * R, sp * .95, [0, 1, 2].map(e => lerp(C[e], C2[e], q) * t)); } };
export const ring = (k, x, y, R, w, C, st = .007) => { const n = Math.max(6, Math.round(6.283 * R / st)); for (let i = 0; i < n; i++) { const a = i / n * 6.283; dot(k, x + Math.cos(a) * R, y + Math.sin(a) * R, 6.283 * R / n * .7, C, w, a + 1.5708); } };
export const inR = (R, f = 1) => (x, y) => Math.hypot(x, y) < R * f;
// 一只玻璃瓶子：高 H，粗 R，里头装到 fill，颜色 C。底在原点
export function bottle(H, R, C, fill = .8, o = {}) {
  const k = new Cloud(1024), sp = o.sp || .010; for (let y = sp / 2; y < H; y += sp) { const f = y / H, r = f > .80 ? lerp(R, R * .42, sm(.80, .90, f)) : R, w = f < fill, n = Math.max(5, Math.round(6.283 * r / sp)); for (let i = 0; i < n; i++) { const a = (i + rnd() * .3) / n * 6.283, x = Math.cos(a), z = Math.sin(a), q = (w ? 1 : .8) * rr(.95, 1.05) * (x < -.5 && z > .3 ? 1.35 : 1), D = w ? C : [176, 196, 192]; if (!w && i % 2) continue; k.push(x * r, y, z * r, x, .05, z, -z, 0, x, sp * .95, sp * .95, D[0] * q, D[1] * q, D[2] * q, 0, K.BODY, 0); } }
  for (let i = 0; i < 40; i++) { const q = Math.sqrt((i + .5) / 40) * R * .95, a = i * 2.4; k.push(Math.cos(a) * q, H * Math.min(fill, .8), Math.sin(a) * q, 0, 1, 0, 1, 0, 0, sp, sp, C[0] * 1.12, C[1] * 1.12, C[2] * 1.12, 0, K.BODY, 0); } if (o.cork !== 0) k.in(0, H - .004, 0).cyl(R * .40, R * .44, H * .10, m([168, 126, 84], [140, 104, 70]), sp * .9).out(); return k;
}
// 一只浅碗：半径 R，深 D
export function bowl(R, D, C, W, lv = .75, sp = .011) { const k = new Cloud(2048); for (let r = sp / 2; r < R; r += sp) { const f = r / R, y = D * f * f, n = Math.max(4, Math.round(6.283 * r / sp)); for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = Math.cos(a), z = Math.sin(a), q = rr(.94, 1.04), wet = y < D * lv; k.push(x * r, y + .003, z * r, -x * f, 1, -z * f, 1, 0, 0, sp * .95, sp * .95, C[0] * q * (wet ? .8 : 1), C[1] * q * (wet ? .85 : 1), C[2] * q * (wet ? .9 : 1), 0, K.BODY, 0); if (f > .55) k.push(x * r * 1.03, y - .006, z * r * 1.03, x, -.1, z, -z, 0, x, sp, sp, C[0] * .72 * q, C[1] * .72 * q, C[2] * .72 * q, 0, K.BODY, 0); } }
  const rw = R * Math.sqrt(lv); for (let i = 0, n = Math.round(rw * rw * 3.14 / sp / sp * .8); i < n; i++) { const q = Math.sqrt((i + .5) / n) * rw, a = i * 2.39996; k.push(Math.cos(a) * q, D * lv, Math.sin(a) * q, 0, 1, 0, 1, 0, 0, sp * 1.05, sp * .85, ...W, 0, K.BODY, 0); } return k; }
// 一块木牌、桌面
export const plank = (w, d, y = 0, C = [138, 116, 90]) => { const k = new Cloud(2048); k.in(0, y - .03, 0).box(w, .03, d, m(C, C.map(v => v * .8), { f: 5 }), .024).out(); return k; };
// 一只敞口的玻璃缸：半径 R，高 H；o.w 装多高的水，o.C 水的颜色
export function jar(R, H, o = {}) { const k = new Cloud(1024), st = .011 / R; for (const y of [0, H]) for (let a = 0; a < 6.283; a += st) k.push(Math.cos(a) * R, y, Math.sin(a) * R, Math.cos(a), .3, Math.sin(a), -Math.sin(a), 0, Math.cos(a), .0075, .0052, 214, 232, 226, 0, K.BODY, 0); for (let y = .01; y < H; y += .018) for (let a = .2; a < 6.28; a += .45) k.push(Math.cos(a) * R, y, Math.sin(a) * R, Math.cos(a), 0, Math.sin(a), 0, 1, 0, .009, .0024, 172, 208, 204, 0, K.BODY, 0); if (o.C) for (let i = 0, n = Math.round(R * R * 5200); i < n; i++) { const q = Math.sqrt((i + .5) / n) * R * .96, a = i * 2.39996, e = rr(.92, 1.06); k.push(Math.cos(a) * q, .006, Math.sin(a) * q, 0, 1, 0, 1, 0, 0, .012, .012, o.C[0] * e, o.C[1] * e, o.C[2] * e, 0, K.BODY, 0); } return k; }
// 溪面上一溜溜往下游走的亮纹；溪干了就没有，水位也跟着重算
import { brookY, brookS } from '../base.js';
// 斜着流的水：引擎把水面画成一格一格的小台阶，这里把每个角抹到真正的高度上
export function smoothen(zn, S) { const g = zn.water?.geometry; if (!g || g === zn.smoothed) return; zn.smoothed = g; const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [u, v] = UV(p.getX(i), p.getZ(i)), y = S(u, v, p.getY(i)); if (Number.isFinite(y)) p.setY(i, y); } p.needsUpdate = true; }
export function flowing(T, L, brook, wet, u0, u1, n = 90) {
  const zn = L.zone, H = T.herd(k => { for (let i = 0; i < n; i++) k.push(0, -9, 0, 0, 1, 0, .7, 0, .7, rr(.03, .10), rr(.0010, .0024), 176, 196, 190, 0, K.BODY, 0); }), c = T.put('flow_' + L.zone.id, '', (u0 + u1) / 2, brook.v((u0 + u1) / 2), { r: .01, wide: 16, name: '' }), g = T.world(c), F = Array.from({ length: n }, () => ({ f: rnd(), b: rr(-.8, .8), s: rr(.4, .8) })); g.add(H.m);
  c.tick = (c, E) => { const w = wet(E.dial); if (w !== zn.wetNow) { brook.on = w; if (zn.wetNow !== undefined || !w) E.refill(zn); zn.wetNow = w; } smoothen(zn, (u, v, y) => brook.d(u, v) < brook.W * 1.3 ? brookS(u, v) : y); const { P, T: Q, S, s0, q } = H.w; F.forEach((o, i) => { o.f = (o.f + E.dt * o.s / (u1 - u0)) % 1; const u = lerp(u0, u1, o.f), v = brook.v(u) + o.b * brook.W * .8, [x, z] = XZ(u, v), e = brook.v(u + .1) - brook.v(u), y = brookS(u, v) + .006, on = w && y > E.sea + .01 ? Math.sin(o.f * 3.14) ** .3 : 0; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; const a = .1 + e, b = .1 - e, l = Math.hypot(a, b); Q[i * 4] = a / l * q; Q[i * 4 + 2] = b / l * q; S[i * 4] = s0[i * 4] * on; S[i * 4 + 1] = s0[i * 4 + 1] * on; }); H.w.up('aPos', 'aT', 'aS'); }; return c;
}
/* ---------- 水边的黑带：密密一层蝇，跟着水边走。人走到哪儿，哪儿就一片一片飞起来，等人过去再落下 ---------- */
// n 几只、mat 底下那层黑、dens(b) 沿着岸有多密、pid 哪个观察点里手能碰
export function flyband(T, L, type, { n, mat, dens = () => 1, wd = () => 1, pid = '', name = '' }) {
  const { put, herd, world, shore, hot } = T, zn = L.zone, C = zn.c, W = shore(C - 7.2, C + 7.2), NC = 40, cell = v => clamp(Math.floor((v - C + 7.05) / 14.1 * NC), 0, NC - 1), kick = new Float32Array(NC), lift = new Float32Array(NC);
  const pick = () => { let b = 0; for (let i = 0; i < 80; i++) { b = rr(-7, 7); if (rnd() < dens(b) * (.4 + .9 * sm(.3, .6, noise(b * .9 + C, 5, 2)))) break; } return C + b; }, wide = v => (.38 + .22 * noise(v * 1.3, 2, 7)) * wd(v - C);
  const H = herd(k => { for (let i = 0; i < n; i++) { const q = i < n * .2 ? rr(2.0, 3.0) : rr(1.05, 1.6), e = rr(.7, 1.3); k.push(0, -9, 0, 0, 1, 0, 1, 0, 0, .0118 * q, .0060 * q, 22 * e, 20 * e, 22 * e, 0, K.BODY, 0); k.push(0, -9, 0, 0, 1, 0, 1, 0, 0, .0080 * q, .0036 * q, 74 * e, 72 * e, 74 * e, 0, K.BODY, 0); } }, n * 2 + 64);
  const M = herd(k => { for (let i = 0; i < mat; i++) { const a = rr(0, 6.28), e = rr(.7, 1.5); k.push(0, -9, 0, rr(-.2, .2), 1, rr(-.2, .2), Math.cos(a), 0, Math.sin(a), rr(.022, .040), rr(.011, .021), 12 * e, 10 * e, 11 * e, 0, K.BODY, 0); } }, mat + 64);
  const F = Array.from({ length: n }, (_, i) => { const v = pick(), e = rnd(); return { v, d: i < n * .2 ? .02 + wide(v) * rnd() : e < .86 ? .01 + wide(v) * 1.15 * rnd() ** 1.25 : -.02 - rnd() * .10, a: rr(0, 6.28), u: 99, w: 0, j: rnd(), t: rr(0, 9), s: rnd() < .5 ? -1 : 1, i: cell(v + rr(-.55, .55)) }; }), D = Array.from({ length: mat }, () => { const v = pick(); return [v, .015 + wide(v) * .95 * rnd(), 0, cell(v + rr(-.45, .45) + .3 * (noise(v * 2.2, 8, 3) - .5))]; });
  const c = put(type, pid, 3.3, C + .9, { r: .34, wide: 14, name, h: 0 }), g = world(c); g.add(H.m); g.add(M.m); c.W = W; let pu0 = 0, pv0 = 0;
  c.tick = (c, E) => {
    const moved = W.sync(E.sea), { P, T: Q, S, s0, q } = H.w, dt = E.dt, me = E.me, pt = E.pt, f0 = pid && hot(pid, E), out = me.focus || E.dive; c.boo = Math.max(0, (c.boo || 0) - dt);
    const [pu, pv] = pt.on && f0 ? UV(pt.x, pt.z) : [99, 99], mu = out ? 99 : me.u, mv = me.v, sp = Math.hypot(me.u - pu0, me.v - pv0) / Math.max(dt, .004); pu0 = me.u; pv0 = me.v; T.go(c, clamp(W.at(C + .9) - .25, zn.u0 + .3, zn.u1 - .3), C + .9);
    const by = !out && Math.abs(W.at(clamp(mv, C - 7.2, C + 7.2)) - mu) < 1.3; for (let i = 0; i < NC; i++) { const v = C - 7.05 + (i + .5) * 14.1 / NC, w = by && sp > .25 && Math.abs(v - mv) < 1.0 || c.boo > .1 && Math.abs(v - pv) < .3; if (w && kick[i] <= 0) E.splash(.05, 3200, .22); if (w) kick[i] = .7 + .7 * noise(i * 3.3, 1, 4); else kick[i] -= dt; const t = kick[i] > 0 ? 1 : 0; lift[i] += (t - lift[i]) * damp(t ? 6 : 1.7, dt); }
    for (let i = 0; i < n; i++) { const o = F[i], e = i * 8; let u = W.at(o.v) - o.d - .05 * noise(o.v * 3, 1, 2), v = o.v + .02 * Math.sin(E.t * .7 + o.t * 9); for (let h = 0; h < 2; h++) { const a = h ? pu : mu, b = h ? pv : mv, R = h ? .13 + .3 * c.boo : .62, x = u - a, y = v - b, d2 = x * x + y * y; if (d2 < R * R) { const d = Math.sqrt(d2) || .01, k = (R + .05 * o.j) / d; u = a + x * k; v = b + y * k; } }
      if (u < zn.u0 + .1 || u > zn.u1 - .1) { S[e] = S[e + 1] = S[e + 4] = S[e + 5] = 0; o.u = 99; continue; } if (o.u === 99 || moved && Math.abs(o.u - u) > 1) { o.u = u; o.w = v; }
      const du = u - o.u, dv = v - o.w, l = Math.hypot(du, dv), s = Math.min(l, (l > .06 ? 2.2 : .10) * dt), k = lift[o.i], big = 1 + .9 * k; if (l > .003) { o.u += du / l * s; o.w += dv / l * s; if (l > .02) o.a = Math.atan2(du, dv); } else if (Math.sin(E.t * .8 + o.t * 7) > .97) o.a += dt * 3 * (o.j - .5);
      let U = o.u, V0 = o.w, up = l > .06 ? .05 + .08 * o.j : 0; if (k > .01) { const a = E.t * (2.2 + 2.4 * o.j) * o.s + o.t * 7, R = k * (.06 + .26 * o.j); U += Math.cos(a) * R; V0 += Math.sin(a) * R * 1.3; up += k * (.04 + .34 * o.t / 9 + .05 * Math.sin(a * 2.3)); o.a = -a; }
      const x = (U + V0) * .70711, z = (U - V0) * .70711, y = Math.max(height(x, z), E.sea) + .008 + up, j = i * 6, cx = Math.sin(o.a + .785), cz = Math.cos(o.a + .785); P[j] = x; P[j + 1] = y; P[j + 2] = z; P[j + 3] = x - cx * .005; P[j + 4] = y + .006; P[j + 5] = z - cz * .005; Q[e] = Q[e + 4] = cx * q; Q[e + 1] = Q[e + 5] = 0; Q[e + 2] = Q[e + 6] = cz * q; S[e] = s0[e] * big; S[e + 1] = s0[e + 1] * big; S[e + 4] = s0[e + 4] * big; S[e + 5] = s0[e + 5] * big; }
    H.w.up('aPos', 'aT', 'aS');
    // 底下那层黑：位置只在水位变了时重算；附近没人没手就不动它
    const mw = M.w, stir = lift.some(k => k > .01) || by || pt.on && f0 || c.boo > 0; if (moved || !c.mk) for (let i = 0; i < mat; i++) { const o = D[i], u = o[2] = W.at(o[0]) - o[1] - .05 * noise(o[0] * 3, 1, 2), x = (u + o[0]) * .70711, z = (u - o[0]) * .70711; mw.P[i * 3] = x; mw.P[i * 3 + 1] = height(x, z) + .005; mw.P[i * 3 + 2] = z; }
    if (moved || !c.mk || stir || c.st0) { for (let i = 0; i < mat; i++) { const o = D[i], u = o[2], j = i * 4, k = u < zn.u0 + .1 || u > zn.u1 - .1 ? 0 : sm(.56, .74, Math.hypot(u - mu, o[0] - mv)) * sm(.10, .20, Math.hypot(u - pu, o[0] - pv) - .3 * c.boo) * (1 - sm(.05, .75, lift[o[3]])); mw.S[j] = mw.s0[j] * k; mw.S[j + 1] = mw.s0[j + 1] * k; } mw.up(...(moved || !c.mk ? ['aPos', 'aS'] : ['aS'])); } c.st0 = stir; c.mk = 1;
  };
  return c;
}
