// 泉池、蒸汽、切开的泉眼三块地共用的东西：能改颜色的一片水、数字牌、珠子、一团汽，还有冷早晨才浓起来的热气。
import { C, K, XZ, height, fill as level, inSpot, puff, rr, rnd, clamp, lerp, mix, sm, noise, ringD, matc, bx, ob } from '../base.js';
import { deco, seg } from './tool.js';
import { grp, part, kids, line } from './kin.js';
import { meter } from '../../engine/life/kit.js';
const B = K.BODY;
export const wv = (k, a, b, c, d) => seg(k, a, b) * (1 - seg(k, c, d));
// 一片实心的颜色，正面朝镜头，底在 y = 0，左右对着 x = 0。c 可以是 (x, y) => 颜色，返回空就不画
export const wall = (q, w, h, z, c, sp = .0125, f = .74) => { const n = Math.max(1, Math.round(w / sp)), m = Math.max(1, Math.round(h / sp)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = (i + .5 - n / 2) * sp, y = (j + .5) * sp, a = typeof c === 'function' ? c(x, y) : c; if (a) q.push(x, y, z, 0, 0, 1, 1, 0, 0, sp * f, sp * f, a[0], a[1], a[2], 0, B, 0); } return q; };
// 平放的一片
export const floor = (q, w, d, y, c, sp = .0125, f = .74) => { const n = Math.round(w / sp), m = Math.round(d / sp); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = (i + .5 - n / 2) * sp, z = (j + .5 - m / 2) * sp, a = typeof c === 'function' ? c(x, z) : c; if (a) q.push(x, y, z, 0, 1, 0, 1, 0, 0, sp * f, sp * f, a[0], a[1], a[2], 0, B, 0); } return q; };
// 改网格里每一片的颜色：f(x, y, z, 原来的颜色, 第几片) 返回新颜色。key 没变就不重画
export const paint = m => { const a = m.geometry.attributes, P = a.aPos.array, A = a.aC.array, b = A.slice(), n = a.aC.count; let last; return (key, f) => { if (key === last) return; last = key; for (let i = 0; i < n; i++) { const o = i * 4, c = f(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], [b[o], b[o + 1], b[o + 2]], i); for (let j = 0; j < 3; j++) A[o + j] = clamp(c[j], 0, 255); } a.aC.needsUpdate = true; }; };
export const beads = (L, g, n, r, col) => kids(L, g, n, (q, i) => ob(q, 0, 0, 0, r, r, r, Array.isArray(col[0]) ? col[i % col.length] : col, Math.max(.010, r * .8)), 32);
// 写数的小牌
export function card(L, g, n, x, y, z, H = .12, lean = 0, bg = [38, 44, 52], fg = [255, 210, 96]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => { for (let i = -W / 2; i <= W / 2; i += .012) for (let j = -H * .82; j <= H * .82; j += .012) { const e = Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014; q.push(i, j, 0, 0, 0, 1, 1, 0, 0, .0105, .0105, ...(e ? [226, 206, 160] : bg), 0, B, 0); } }, 2048); const d = meter(L.mesh, n, H, fg); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
// 一团能染色的汽：一粒粒小方块，稀稀拉拉的。w h d 是半长、半高、半宽
export const cloud = (L, g, w, h, d, sp = .034, dens = .5, seed = 3) => { const m = part(L, g, q => { for (let x = -w; x <= w; x += sp) for (let y = -h; y <= h; y += sp) for (let z = -d; z <= d; z += sp) { const n = noise(x * 4 + seed, y * 4 + 5, z * 4 + seed), r = Math.hypot(x / w, y / h, z / d) + (n - .5) * .9; if (r > 1 || rnd() > dens * (1.25 - r * .6)) continue; q.push(x + rr(-.3, .3) * sp, y + rr(-.3, .3) * sp, z, 0, 1, 0, 1, 0, 0, sp * .40, sp * .40, 246, 249, 250, 0, B, 0); } }, 2048); m.tint = paint(m); return m; };
// 一小撮汽：n 粒细碎的小方块，散在 r 那么大的地方
export const fluff = (q, r, n, c = [246, 250, 252], s = .011, flat = .5) => { for (let j = 0; j < n; j++) { const a = j * 2.4 + rr(0, .8), d = r * Math.sqrt((j + .5) / n) * rr(.85, 1.1), k = rr(.95, 1.02); q.push(Math.cos(a) * d, rr(-1, 1) * r * flat, Math.sin(a) * d, 0, 1, 0, 1, 0, 0, s, s, c[0] * k, c[1] * k, c[2] * k, 0, B, 0); } };
// 一缕缕往上冒的白汽，y0 到 y1
export const wisps = (L, g, n, r, w, d, y0, y1, c = [246, 250, 252]) => { const a = kids(L, g, n, (q, i) => fluff(q, r * 2, Math.round(10 + r * 160), typeof c === 'function' ? c(i) : c, .009 + r * .06, .8), 64); a.go = (E, on = 1, lean = .1, amt = 1) => { for (const o of a) { const f = (E.t * (.10 + .06 * o.e) + o.f) % 1; const s = Math.min(1, f * 6, (1 - f) * 4) * on; const v = s > .05 && o.i < n * amt; if (o.visible !== v) o.visible = v; o.position.set((o.e - .5) * 2 * w + lean * f + .03 * Math.sin(E.t + o.i), lerp(y0, y1, f), (((o.i * .37) % 1) - .5) * 2 * d); o.scale.setScalar(Math.max(.05, s)); } }; return a; };

/* 冷早晨的热气：build 里用 mists 画下来，每一团带一个门槛；life 里用 thick 让这块地的热气认天光，不认日子 */
const LV = { day: 0, dusk: .3, night: .5, frost: 1 };
export const thick = (L, pid, at) => { const box = { value: 0 }, c = deco(L, pid, at, (g, d) => { d.tick = E => { const s = d.zone.steam, t = LV[E.mood] ?? 0; box.value += clamp(t - box.value, -E.dt * .5, E.dt * .5); if (s && s.material.uniforms.uDial !== box) s.material.uniforms.uDial = box; }; }); c.wide = 60; return c; };
// n 团，ok(u, v) 说哪儿有。越靠后的越要冷才出来
// 低角度看的地方，前后都让开，免得汽挡在眼前
export const clear = (S, u, v) => !S.some(p => p.el < .42 && Math.abs(v - p.v) < 2.4 && u > p.u - 1.4 && u < p.u + 5.6) && !inSpot(S, u, v, 2.0);
export function* mists(w, S, R, n, ok, o = {}) { let t = 0; for (let i = 0; i < n * 14 && t < n; i++) { if (i % 60 === 0) yield; const u = rr(R[0] + .5, R[1] - .5), v = rr(R[2] + .5, R[3] - .5); if (!ok(u, v) || !clear(S, u, v)) continue; const [x, z] = XZ(u, v), y = Math.max(height(x, z), level(u, v)), d = ringD(u, v), f = t / n, c = d < 1.0 ? mix([164, 200, 240], [206, 232, 232], sm(.4, 1, d)) : d < 2.4 ? [250, 226, 200] : [244, 246, 248]; t++; w.when(f < .2 ? .2 : f < .42 ? .4 : .7, 0); puff(w, x, y + .05, z, rr(1.0, 1.9) * (o.R || 1), rr(2.2, 4.6) * (o.H || 1), rr(.12, .22) * (o.a || 1), c, .4); w.when(); } }
export { C, bx, ob, line, grp, part, kids, matc, seg };
