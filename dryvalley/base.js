// 干谷共用的东西：冰川、谷底、小溪、湖底的大地势和底色，还有石头、冰盖、毯子、泡泡的画法。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, profile, clamp, lerp, mix, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb } from '../engine/land.js';
export { XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb, THREE, profile };
export const C = k => -42 + 14 * k, YAW = Math.PI / 4, B = K.BODY;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });

/* ---------- 大地势 ---------- */
export const ICE = { top: [203, 221, 233], blue: [128, 184, 218], deep: [84, 148, 196], dirt: [138, 118, 98] }, BLOOD = [[122, 38, 36], [156, 54, 44], [192, 104, 70]];
export const SOIL = { a: [198, 170, 134], b: [170, 138, 108], c: [214, 194, 162], wet: [116, 92, 72], d: [156, 122, 92] };
export const MAT = { or: [240, 152, 74], pk: [234, 146, 138], gr: [112, 178, 92], pu: [164, 124, 186], dk: [84, 60, 104], bk: [44, 44, 48], ol: [168, 172, 96], pale: [226, 200, 176] };
// 冰川的边：u 比它小就是冰
const GE = profile([[-49, -2.6], [-42, -2.9], [-36.5, -3.6], [-33.5, -6.2], [-29, -8.2], [-22, -9.6], [-15, -11.6], [-9.5, -14.2], [-6.5, -19], [-4.8, -26]]);
export const edge = v => GE(v) + (noise(v * .55 + 3, 1, 0) - .5) * 1.0 + (noise(v * 2.1, 2, 0) - .5) * .35;
export const ICEH = profile([[-49, 2.75], [-35, 2.6], [-20, 2.35], [-8, 1.95], [0, 1.8]]);
const VAL = profile([[-21, 1.75], [-14, 1.12], [-8, .72], [-3, .46], [2, .30], [5.2, .17], [6.3, .02], [7.2, -.16], [8.2, -.52], [10, -1.02], [14, -1.52], [21, -1.86]]);
// 小溪：从冰川脚下的水坑流到湖里
const poly = P => (u, v) => { let d = 9, s = 0, L = 0, at = 0; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, e] = P[i], x = c - a, y = e - b, q = x * x + y * y, t = clamp(((u - a) * x + (v - b) * y) / q), r = Math.hypot(u - a - x * t, v - b - y * t); if (r < d) { d = r; at = L + t * Math.sqrt(q); s = (x * (v - b) - y * (u - a)) > 0 ? 1 : -1; } L += Math.sqrt(q); } return [d, at, s]; };
export const STREAM = [[-1.2, -28], [.9, -24.5], [-.4, -20.5], [1.0, -16], [-.7, -11.5], [-.2, -7], [1.2, -3], [.4, .2], [2.4, 2.6], [5, 3.2], [8, 3.6]], stream = poly(STREAM);
export const OLD = [[-4.6, 6.4], [-3.4, 9.5], [-1.2, 12], [-.6, 15.5], [1.8, 17.2], [4.6, 17.0], [7.6, 18.2]], old = poly(OLD);
export const wob = (u, v) => (noise(u * 1.3 + 5, 7, v * 1.3) - .5) * .40;
export const land = (x, z, u, v) => {
  let h = VAL(u - (noise(v * .3, 9, 0) - .5) * 1.5 * sm(-2, 4, u)) + (fbm(x * .20 + 7, 2, z * .20) - .5) * (u < 6 ? .34 : .40) * sm(4.5, 1, Math.abs(u - 6)) ** 0 * (u > 3 && u < 9 ? .35 : 1) + (fbm(x * .8 + 2, 5, z * .8) - .5) * .08;
  h += sm(16, 34, v) * sm(-4, -16, u) * .35;
  const [d] = stream(u, v), w = d + wob(u, v) * .5; if (w < 2.2 && u < 7.4) h = lerp(Math.min(h, -.075 + (noise(x * 2.6, 3, z * 2.6) - .5) * .035), h, sm(.62, 1.9, w));
  const [e] = old(u, v), q = e + wob(u, v) * .5; if (q < 1.9 && u < 7.4) h = lerp(Math.min(h, .115 + Math.max(0, h - .3) * .5), h, sm(.55, 1.7, q));
  const pd = Math.hypot((u + 1.3) / 1.15, (v + 28.2) / 1.5) + wob(u, v) * .6; if (pd < 2.8) h = lerp(Math.min(h, lerp(-.34, -.08, sm(.3, 1.6, pd))), h, sm(1.5, 2.7, pd));
  const g = edge(v) - u; if (g > -.25) { const top = ICEH(v) + (fbm(x * .35 + 4, 8, z * .35) - .5) * .50 - .55 * sm(2.2, .2, g) + (fbm(x * 1.6, 3, z * 1.6) - .5) * .10; h = lerp(h, Math.max(h, top), sm(-.18, .22, g)); }
  return h;
};
export const level = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };

/* ---------- 底色 ---------- */
// 冰的颜色：朝上的发白，侧面一层蓝一层白，脚下夹着泥
export function icec(x, y, z, ny, foot = 9) {
  if (ny > .62) { const a = fbm(x * .5 + 3, 1, z * .5), b = noise(x * 1.5, 4, z * 1.5); return mix(mix(ICE.top, [168, 204, 228], sm(.38, .60, a)), ICE.blue, sm(.66, .82, b) * .55); }
  const l = noise(x * .5, y * 5.5, z * .5), q = noise(x * 1.8, y * 14, z * 1.8); let c = mix(ICE.blue, ICE.top, sm(.34, .62, l)); c = mix(c, ICE.deep, sm(.60, .78, q) * .7); return mix(c, ICE.dirt, sm(.30, .05, foot) * .7);
}
export const soilc = (x, y, z) => { const a = fbm(x * .30 + 30, 2, z * .30), b = noise(x * 1.3 + 9, 6, z * 1.3); let c = mix(SOIL.a, SOIL.b, sm(.36, .64, a)); return mix(c, SOIL.c, sm(.60, .82, b) * .7); };
// 湖底：岸边是橙的毯子，往深处变紫
export const bed = (x, y, z, u, v) => { const n = (fbm(x * .4, 1, z * .4) - .5) * .7, a = noise(x * .9 + 4, 2, z * .9), d = y + n; let c = mix(SOIL.b, MAT.or, sm(-.32, -.62, d)); c = mix(c, MAT.pk, sm(-.80, -1.15, d) * .85); c = mix(c, MAT.pu, sm(-1.18, -1.55, d)); c = mix(c, MAT.ol, sm(.60, .76, a) * .55 * sm(-.4, -.8, d)); return c.map(q => q * (.90 + .2 * noise(x * 3, 5, z * 3))); };
export function ground(x, y, z, ny, u, v) {
  const g = edge(v) - u; if (g > -.12 && u < 0) return icec(x, y, z, ny, y - VAL(u));
  if (u > 5.6 && y < -.10) return bed(x, y, z, u, v);
  let c = soilc(x, y, z); const [d] = stream(u, v), w = d + wob(u, v) * .5, wet = Math.max(sm(.16, -.02, y), sm(1.5, .9, w)); c = mix(c, SOIL.wet, wet * .85);
  c = mix(c, [170, 122, 92], sm(-.8, -.25, g) * .6 * (u < 0 ? 1 : 0)); return mix(c, [150, 116, 84], sm(.9, .7, ny) * .4);
}
export const grain = (o, x, z, u, v, y) => { o.bx = (noise(x * 15, 3, z * 15) - .5) * .4; o.bz = (noise(x * 15 + 40, 3, z * 15) - .5) * .4; o.su = o.sv = 1.06; };

/* ---------- 一块地 ---------- */
export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.0;
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], spots = o.spots.map(p => ({ ru: .55, rv: .8, h: 1.3, el: .72, ...p, v: c + p.v, stand: [p.u + 1.2, c + p.v + .4] })), R = all(k)[r];
  const Z = { id, name, k, c, start, spots, lights: o.lights || [], raw: (x, z, u, v) => { const h = land(x, z, u, v); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; }, tint: (x, y, z, ny, lv, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; const b = o.tint(a, x, y, z, ny, u, v, v - c); return mix(a, b, sm(.1, 1.7, inner(R, x, z, u, v))); }, grain: o.grain || grain, dry: 1, fill: o.fill && ((u, v) => o.fill(u, v, v - c)), dye: o.dye && ((u, v) => o.dye(u, v, v - c)), lift: o.lift ?? [1.25, .55, .5][r], soft: null, smoky: 1, sound: o.sound, R, build: function* (g, h, w) { yield* o.build(g, h, w, c, R, spots); yield* skin(h, R, spots, o.skin ?? 1, Z.tint, o.odd); } }; for (const p of spots) p.rim ??= Math.round((Z.raw(...XZ(p.u, p.v), p.u, p.v) + .03) * 100) / 100; return Z;
}
// 每块地最后铺一层碎的：颜色跟着地面走，深一点浅一点；干地上再掺几颗别的颜色的小石子
export function* skin(h, R, S, many, tint, odd = .12) { const N = Math.round(120000 * many); for (let i = 0; i < N; i++) { if (i % 3000 === 0) yield; const u = rr(R[0], R[1]), v = rr(R[2], R[3]), [x, z] = XZ(u, v), y = height(x, z); if (y < -2.3 || Math.abs(height(x + .06, z) - y) > .07 || Math.abs(height(x, z + .06) - y) > .07) continue; const n = noise(x * 1.1, 6, z * 1.1), wet = u > 7; if (rnd() > .30 + n || (inSpot(S, u, v, 1.0) && rnd() < .8) || (u < 6.5 && y < .12 && rnd() < .8)) continue;
  let c = tint(x, y, z, 1, 0, u, v), r = rnd() < .5 ? rr(.0255, .030) : rr(.0165, .0225), up = .016 + (wet ? .05 * rnd() * sm(.45, .7, n) : .012 * rnd()); { const k = rr(.84, 1.13); c = c.map(q => q * k); } if (wet) { if (rnd() < .5) continue; if (rnd() < .05) c = mix(c, [255, 224, 184], .35); } else if (!wet && u - edge(v) > .3 && rnd() < odd) c = [[122, 96, 84], [226, 214, 194], [150, 108, 88], [100, 88, 84]][Math.floor(rnd() * 4)];
  h.push(x, y + up, z, 0, 1, 0, 1, 0, 0, r, r, ...c, 0, B, 0); if (up > .04) h.push(x, y + up - .035, z, 0, 1, 0, 1, 0, 0, r, r, ...c.map(q => q * .9), 0, B, 0); } }
export const inSpot = (S, u, v, k = 1.1) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
export const plant = (R, S, n, max, ok, f, gap = 1.1) => scatter(R, n, max, (x, z, y, u, v) => { if (inSpot(S, u, v, gap) || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
export const P3 = (u, v, up = 0) => { const [x, z] = XZ(u, v); return [x, height(x, z) + up, z]; };

/* ---------- 摆设 ---------- */
// 一块石头：一团表面片，朝天的一面亮。cut 把它磨出几个平面（风磨石）
const STONE = [[168, 134, 108], [126, 104, 92], [196, 170, 138], [98, 86, 84], [150, 96, 74]];
export function rock(h, u, v, r, o = {}) {
  const [x, z] = XZ(u, v), y = (o.y ?? height(x, z)) + r * (o.sink ?? .28), c = o.c || STONE[Math.floor(rnd() * 5)], s = rnd() * 99, sq = o.sq || [rr(.8, 1.25), rr(.55, .8), rr(.8, 1.2)], n = Math.round(clamp(26 * (r / .04) ** 2 * .22, 14, 9000)), F = o.cut ? Array.from({ length: 5 }, (_, i) => { const a = i * 1.257 + s, b = rr(.2, .75); return [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b), rr(.62, .8)]; }) : [];
  h.in(x, y, z, rr(0, 6)); const q = r * 3.5 / Math.sqrt(n) * 1.3; for (let i = 0; i < n; i++) { const b = 1 - 2 * (i + .5) / n, S = Math.sqrt(1 - b * b), a = i * 2.39996, X = Math.cos(a) * S, Z = Math.sin(a) * S; let f = 1 + (fbm(X * 1.6 + s, b * 1.6, Z * 1.6) - .5) * (o.rough ?? .5); for (const [p, t, w, d] of F) { const e = X * p + b * t + Z * w; if (e * f > d) f = d / e; } const k = (.80 + .26 * Math.max(0, b)) * rr(.95, 1.05), g = noise(X * 3 + s, b * 6, Z * 3) > .62 ? 1.1 : 1; h.push(X * f * r * sq[0], b * f * r * sq[1], Z * f * r * sq[2], X, b, Z, Z, 0, -X, q, q, c[0] * k * g, c[1] * k * g, c[2] * k * g, 0, B, 0); } h.out(); if (r > .3) SOLID.push({ x, z, r }); return [x, y, z];
}
export const stones = (h, R, S, n, r0 = .05, r1 = .16, o = {}) => plant(R, S, n * 3, n, (x, z, y, u, v) => edge(v) - u < -.4 && y > (o.y0 ?? -.05) && (!o.ok || o.ok(u, v, y)), (x, z, y, u, v) => rock(h, u, v, r0 + (r1 - r0) * rnd() ** 2.4, o), o.gap ?? 1.5);
// 冰块
export function chunk(h, u, v, s, o = {}) { const [x, z] = XZ(u, v), y = (o.y ?? height(x, z)) - s * .15; h.in(x, y, z, rr(0, 6), rr(-.25, .25), rr(-.25, .25)).box(s * rr(.8, 1.3), s * rr(.6, 1), s * rr(.7, 1.1), m(o.c || [206, 234, 248], o.d || [164, 210, 236], { f: 3 }), clamp(s * .12, .02, .05)).out(); }
// 一块切开的冰盖：顶上白，往下蓝，中间夹一层沙。a 到 b 是 u，前沿歪歪扭扭
export const lidEdge = (v, u1) => u1 + (noise(v * .7, 4, 1) - .5) * .7 + (noise(v * 2.4, 5, 1) - .5) * .22;
export const icelayer = (x, y, v, top, th) => { const f = (top - y) / th, w = (noise(v * .8, 3, 0) - .5) * .12; if (Math.abs(f - .5 - w) < .045 + .05 * noise(v * 1.7, 8, 2)) return noise(v * 9, y * 30, 1) > .45 ? [142, 108, 78] : [96, 76, 60]; const b = noise(v * 7, y * 7, x * 7); return f < .16 ? mix([246, 251, 254], [214, 236, 248], b) : f < .46 ? (b > .72 ? [246, 252, 255] : mix([190, 226, 244], [158, 208, 236], b)) : mix([142, 198, 230], [100, 170, 214], sm(.5, 1, f) * .8 + b * .2); };
export function* slab(h, c, o = {}) {
  const top = o.top ?? .11, th = o.th ?? .78, u0 = o.u0 ?? 7.35, u1 = o.u1 ?? 9.5, sp = .046; let n = 0;
  for (let v = c - 7; v < c + 7; v += sp) { const e = lidEdge(v, typeof u1 === 'function' ? u1(v - c) : u1), s = u0 + (noise(v * .9, 6, 2) - .5) * .5; if (++n % 24 === 0) yield;
    for (let u = s; u < e; u += sp) { if (o.hole?.(u, v - c)) continue; const [x, z] = XZ(u, v), k = noise(x * .8, 2, z * .8), q = Math.abs(noise(x * .9 + 4, 7, z * .9) - .5) < .012 ? 1 : 0, y = top + (fbm(x * 1.3, 4, z * 1.3) - .5) * .09, a = q ? [128, 190, 224] : mix([238, 247, 252], [198, 228, 244], sm(.4, .7, k)), d = noise(x * 2.2 + 8, 1, z * 2.2) > .74 ? .5 : 0; h.push(x, y, z, 0, 1, 0, 1, 0, 0, .03, .03, ...mix(a, [186, 156, 122], d), 0, B, 0); }
    for (let y = top - th; y < top; y += sp) { const [x, z] = XZ(e, v); if (o.hole?.(e - .05, v - c)) continue; h.push(x, y, z, .7, 0, .7, .7, 0, -.7, .03, .03, ...icelayer(x, y, v, top, th), 0, B, 0); const [x2, z2] = XZ(s, v); h.push(x2, y, z2, -.7, 0, -.7, .7, 0, -.7, .03, .03, ...icelayer(x2, y, v, top, th), 0, B, 0); if (o.hole) for (const uu of o.rimU || []) { const [x3, z3] = XZ(uu, v); if (o.hole(uu + .06, v - c) !== o.hole(uu - .06, v - c)) h.push(x3, y, z3, .7, 0, .7, .7, 0, -.7, .03, .03, ...icelayer(x3, y, v, top, th), 0, B, 0); } } }
}
// 毯子：帐篷一样鼓起来的一片，f(X, Z) 是高度。颜色 c0 到 c1
export function tent(q, W, D, H, c0, c1, o = {}) { const sp = o.sp || .022, e = o.s || 0, n = 2 + Math.floor(Math.abs(e * 7) % 2); for (let X = -W * 1.2; X <= W * 1.2; X += sp) for (let Z = -D * 1.2; Z <= D * 1.2; Z += sp) { const a = Math.atan2(Z / D, X / W), r = Math.hypot(X / W, Z / D) / (1 + .10 * Math.sin(a * n + e) + .05 * Math.sin(a * 7 + e * 3)); if (r > 1) continue; const f = Math.cos(a * n + e), y = H * Math.pow(1 - r, .72) * (1 + .22 * f * r) + .012, k = noise(X * 14, 3 + e, Z * 14); q.push(X, y, Z, X / W * .6, .8, Z / D * .6, 1, 0, 0, sp * .8, sp * .8, ...mix(mix(mix(c0, c1, sm(.3, .95, r) * .8 + .2 * k), c1.map(v => v * .7), f < -.4 ? .35 : 0), r > .84 ? [70, 36, 66] : [255, 228, 190], r > .84 ? .5 : sm(.30, 0, r) * .55), 0, B, 0); } }
// 小尖塔：一簇
export function spire(q, x, y, z, H, r, c0, c1) { const n = Math.max(3, Math.round(H / .018)); for (let i = 0; i < n; i++) { const f = i / n, R = r * Math.pow(1 - f, 1.2) + .006, N = Math.max(3, Math.round(R * 6.3 / .022)); for (let j = 0; j < N; j++) { const a = j / N * 6.283 + i; q.push(x + Math.cos(a) * R, y + f * H, z + Math.sin(a) * R, Math.cos(a), .4, Math.sin(a), 0, 1, 0, .014, .014, ...mix(mix(c0, c1, f), f < .2 ? [50, 30, 64] : [255, 205, 230], f < .2 ? .55 * (1 - f / .2) : sm(.55, 1, f) * .6).map(k => k * rr(.92, 1.08)), 0, B, 0); } } }
export function mats(h, R, S, n, o = {}) { return plant(R, S, n * 3, n, (x, z, y, u, v) => y < (o.y1 ?? -.45) && y > (o.y0 ?? -2.4) && u > (o.u0 ?? 0) && (!o.ok || o.ok(u, v)), (x, z, y, u, v) => { const [a, b] = o.c || [MAT.or, MAT.pk]; h.in(x, y, z, rr(0, 6)); if (o.spire) { for (let i = 0; i < 5; i++) spire(h, rr(-.11, .11) * (o.s || 1), -.01, rr(-.11, .11) * (o.s || 1), rr(.10, .30) * (o.s || 1), rr(.03, .05) * (o.s || 1), a, b); } else { const s = rr(.5, 1.2) * (o.s || 1); tent(h, .34 * s, .26 * s, .20 * s, a, b, { s: x, sp: .034 }); } h.out(); }, o.gap ?? 1.1); }
export const bubbles = (h, c, n, u0 = 8, u1 = 20, y0 = -1.4, y1 = -.2) => { for (let i = 0; i < n; i++) { const [x, z] = XZ(rr(u0, u1), rr(c - 6.7, c + 6.7)), y = rr(y0, y1); if (y < height(x, z) + .1) continue; h.push(x, y, z, 0, 1, 0, 1, 0, 0, .016, .016, 226, 246, 252, 0, B, 0); } };
// 蓝紫灯底下才亮的红：叶绿素。贴地的点要抬高一格
export const glowDots = (h, P) => { for (const [x, y, z, r = .018, c = [150, 26, 34]] of P) h.push(x, y, z, 0, 1, 0, 1, 0, 0, r, r, ...c, 12, B, 0); };
