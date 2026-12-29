// 沼东小学共用的东西：大地势、水塘、山坡和石墙、水渠、拆掉的那一圈、体育馆、四季的草木、雪和冰。圆校舍在 school.js。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix, SOLID, deck as board } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb } from '../engine/land.js';
import { CFG } from '../engine/cfg.js';
import { pol, at, outR, inB, deck, shoreD, lineD, ringW, slab, F1, F2, F3, FR, OU, OV, RO, WALLS } from './plan.js';
import { school, floorC } from './school.js';
export * from './plan.js';
export { XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb, THREE };
export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });
// 日子：几月几号在滑杆上的哪儿
export const MD = (month, day = 1) => (month - 1 + (day - 1) / 30.5) / 12, START = MD(5, 5), sea = s => CFG.dial.sea(s);
export const SNOWS = [[MD(12, 2), 0], [0, MD(4, 16)]]; // 有雪的那两段
export const ICES = [[MD(12, 14), 0], [0, MD(3, 30)]]; // 水面结冰的那两段

/* ---------- 周围的东西摆在哪 ---------- */
export const WV = -26.9; // 山脚的石墙
export const RILL = [[-3.4, -41.4], [.2, -38.2], [4.2, -34.8], [7.4, -31], [9.6, -26.8], [10.2, -22.6]]; // 从渗水处流到塘里的小溪
export const rillD = (u, v) => lineD(RILL, u, v) + (noise(u * 1.3, 4, v * 1.3) - .5) * .3;
export const rillY = (u, v) => .13 + 1.05 * sm(-24, -40, v);
export const CV = 45.4, CW = .95, CY = .17; // 水渠：中线、半宽、水面
export const AU = 8.4, AV = 28.6, AR = 11.4; // 拆掉的 A 栋：圆心和半径
export const ringD = (u, v) => Math.abs(Math.hypot(u - AU, v - AV) - AR);
export const GYM = [-20.0, -8.6, 17.2, 41.2], GY = 1.32; // 体育馆和它的地面
export const inGym = (u, v, e = 0) => u > GYM[0] - e && u < GYM[1] + e && v > GYM[2] - e && v < GYM[3] + e;

/* ---------- 水面：塘水跟着滑杆涨落，小溪、水渠、楼顶那一圈自己有水面 ---------- */
export const RW = FR - .03, roofW = (u, v) => { const [r, a] = pol(u, v); return a > WALLS[6] + .3 && r < outR(a) - 1 && ringW(u, v) > .35; };
export const fill = (u, v) => { if (roofW(u, v)) return RW; if (Math.abs(v - CV) < CW) return CY; const r = rillD(u, v); return r < .5 && shoreD(u, v) > .1 && land(...XZ(u, v), u, v) < rillY(u, v) + .02 ? rillY(u, v) : -9; };
export const dye = (u, v) => Math.abs(v - CV) < CW ? [92, 124, 116, 40] : u < -6 && v > -8 && v < 8 ? [132, 116, 80, 40] : [96, 116, 88, 30];

/* ---------- 地势 ---------- */
export const hillM = (u, v) => sm(-29, -46, v) * lerp(1, .30, sm(-7, 17, u));
export const land = (x, z, u, v) => {
  const [r, a] = pol(u, v); if (r < outR(a) - .06) { const y = deck(r, a); return y === F1 ? F1 + .002 + .07 * sm(.5, .8, fbm(u * .5 + 3, 6, v * .5)) : y === FR ? FR + .002 - .12 * ringW(u, v) : y + .002; }
  const d = shoreD(u, v), n = fbm(u * .16 + 7, 2, v * .16) - .5; let h;
  if (d < 0) h = lerp(.02, -.64 + .5 * n, sm(.1, -3.0, d));
  else h = lerp(.02, .30 + .22 * sm(1, 6, d) + .5 * n, sm(0, 1.7, d));
  const w = sm(6.4, 1.6, u); if (v < WV) h = Math.max(h, lerp(h, 1.28 + .2 * n, w * sm(WV + .02, WV - .1, v)) + 4.6 * hillM(u, v) + 1.2 * hillM(u, v) * n * 2);
  h += (.95 - .3 * sm(12, 20, u)) * sm(9.6, 15.5, v) * sm(.3, 2.4, d); if (Math.abs(v - CV) < CW + .2) h = lerp(.0 + .05 * noise(u * .8, 3, 1), h, sm(CW - .02, CW + .10, Math.abs(v - CV)));
  if (inGym(u, v, .8)) h = lerp(GY + .10 * n, h, sm(0, .8, Math.max(GYM[0] - u, u - GYM[1], GYM[2] - v, v - GYM[3])));
  const q = rillD(u, v); if (q < 1.6 && d > -.6) h = Math.min(h, lerp(rillY(u, v) - .15, h, sm(.30, 1.5, q)));
  return h + (noise(u * 1.6, 5, v * 1.6) - .5) * .05;
};
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };
// raw: pads(k, [[u, 离中线多远, 平的半径, 过渡到多远, 抬高多少（小于 -5 时是「高度 - 10」的绝对高度）]])
export const pads = (k, list) => { let L; return (h, x, z, u, v) => { L ||= list.map(([a, b, r0 = .75, r1 = 1.5, up = 0]) => [a, C(k) + b, r0, r1, up < -5 ? up + 10 : land(...XZ(a, C(k) + b), a, C(k) + b) + up]); return flat(h, u, v, L); }; };
// 切开一道竖着的剖面：线在 u0，v 从 v0-W 到 v0+W；后面垫到 top，前面挖到 bot
export const cut = (h, u, v, u0, v0, W, top, bot, back = 1.0, front = 1.3) => { const a = sm(W + .4, W, Math.abs(v - v0)); if (!a) return h; if (u <= u0) return lerp(h, top, a * sm(u0 - back - .8, u0 - back, u)); return Math.min(h, lerp(h, bot, a * sm(u0 + front + 1.1, u0 + front, u))); };

/* ---------- 颜色 ---------- */
export const COL = { litter: [140, 122, 94], litter2: [112, 98, 76], moss: [108, 134, 70], mud: [92, 80, 60], silt: [104, 96, 68], dark: [62, 62, 50], gravel: [156, 150, 138], rock: [142, 140, 134], rock2: [108, 108, 104], conc: [172, 170, 162], green: [122, 154, 74], snow: [238, 244, 252], ice: [150, 178, 190] };
export const under = (u, v, y) => { const a = fbm(u * .5, 1, v * .5), b = noise(u * 1.9 + 4, 2, v * 1.9); let c = mix(COL.silt, [86, 82, 58], sm(.35, .65, a)); c = mix(c, [132, 112, 78], sm(.60, .78, b) * .6); return mix(c, COL.dark, sm(-.25, -.8, y) * .6); };
export function ground(x, y, z, ny, u, v) {
  if (inB(u, v, -.05)) { const [r, a] = pol(u, v), q = deck(r, a); if (y < q - .22) return [176, 172, 162]; return floorC(q === F1 ? 1 : q === F2 ? 2 : q === F3 ? 3 : 4, u, v); }
  const d = shoreD(u, v), n = noise(u * 1.9, 6, v * 1.9), f = fbm(u * .3 + 5, 2, v * .3); let c = mix(under(u, v, y), COL.mud, sm(-.8, 0, d) * .6); if (d < -.05 && v > WV) return c;
  c = mix(mix(COL.litter, COL.litter2, sm(.35, .65, n)), COL.moss, sm(.56, .72, fbm(u * .5 + 9, 3, v * .5)) * .8); c = mix(c, COL.green, sm(.50, .68, f) * .55 * sm(1, 3, d));
  c = mix(c, COL.mud, sm(.9, .1, d + (n - .5) * .5) * .85 * (v > WV ? 1 : 0)); { const r = rillD(u, v); if (r < .9) c = mix(c, mix(COL.gravel, COL.mud, n), sm(.85, .4, r)); }
  { const r = ringD(u, v); c = mix(c, COL.conc, sm(.42, .22, r) * .75); if (Math.hypot(u - AU, v - AV) < AR - .3) c = mix(c, [138, 148, 98], .45 * sm(.4, .6, f + n * .2)); }
  if (inGym(u, v)) c = mix(c, mix([150, 134, 108], COL.moss, sm(.45, .62, f)), .7); { const e = Math.abs(v - CV); if (e < CW + .42) c = e < CW - .05 ? mix([120, 116, 100], [96, 104, 74], sm(.4, .7, n)) : mix(COL.conc, [138, 142, 118], sm(.4, .7, n)); if (v > CV + CW + .6) c = mix(c, mix([158, 150, 136], [134, 126, 112], n), sm(.2, .8, v - CV - CW - .6) * .85); }
  if (ny < .72) c = mix(c, mix(COL.rock2, COL.litter2, n), .5); return c;
}
export const grain = (o, x, z) => { o.bx = (noise(x * 8, 3, z * 8) - .5) * .20; o.bz = (noise(x * 8 + 40, 3, z * 8) - .5) * .20; o.su = o.sv = 1.1; };

/* ---------- 一块地 ---------- */
export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inR = (u, v, [a, b, c, d]) => u > a && u < b && v > c && v < d;
export const inSpot = (S, u, v, k = 1.15) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
export const rimOut = (u, v) => u > 19.9 || Math.abs(v) > 48.2; // 最外一圈
export const blocks = (S, u, v, H = .5) => S.some(p => { const d = u - p.u, e = Math.abs(v - p.v); if (p.el < .42) { const D = Math.min(4.2, (H + .12) / Math.tan(p.el)), t = d / D; return d > -.12 && t < 1 && e < (p.rv + .75) * Math.sqrt(1 - .75 * t * t) + (noise(u * 1.4, 3, v * 1.4) - .5) * .5; } return Math.hypot(d / p.ru, e / p.rv) < 1.12 || (e < p.rv + .25 && d > 0 && d < p.ru + H * .95 + .15); });
const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.0;
// o：spots 能凑近看的地方，raw 改地势，tint 改颜色，build 摆东西，keep(u,v) 小于 1 就少长草木，trees 树多少倍，dive 潜到水下看，spotSnow 0 凑近看的地方不铺雪，spotIce 0 不结冰。在楼里、楼板上的近景要自己写 rim（高度）
const EVERY = [];
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], R = all(k)[r];
  const spots = (o.spots || []).map(p => ({ ru: .5, rv: .75, h: 1.4, el: .72, ...p, v: c + p.v, stand: p.stand ? [p.stand[0], c + p.stand[1]] : [Math.min(R[1] - .5, p.u + 1.1), c + p.v] }));
  const raw = (x, z, u, v) => { const h = land(x, z, u, v); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; };
  for (const p of spots) if (p.rim === undefined) { p.rim = p.under ? raw(...XZ(p.u, p.v), p.u, p.v) : Math.max(raw(...XZ(p.u, p.v), p.u, p.v), fill(p.u, p.v)); p.rim += p.lift || 0; }
  // 近景默认在水面上看；要潜到水下去看的写 dive: 1（stand 指到自己地块里水深过 .62 的地方）
  for (const p of spots) if (!p.dive) { p.dry = 1; const [a, b] = p.stand; board([a - .25, b], [a + .25, b], .25, Math.max(3, p.rim)); }
  EVERY.push(...spots);
  return { id, name, k, c, start, spots, lights: [], raw, tint: (x, y, z, ny, lv, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; return mix(a, o.tint(a, x, y, z, ny, u, v, v - c), o.hard ? 1 : sm(.1, 1.8, inner(R, x, z, u, v))); }, grain, dry: 1, fill: o.fill || fill, dye: o.dye || dye, lift: [.8, .3, .2][r], soft: null, smoky: 1, R, build: function* (g, h, w) { yield* school(h, R); if (o.build) yield* o.build(g, h, w, c, R, spots); yield* skin(g, h, w, R, spots, o); } };
}

/* ---------- 摆东西的帮手 ---------- */
export const plant = (R, S, n, max, ok, f, H = .3) => scatter(R, n, max, (x, z, y, u, v) => { if (blocks(S, u, v, H) || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
export const bx = (q, x, y, z, w, h, d, c, sp = .024, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).box(w, h, d, m(c, c.map(v => v * .90)), sp).out();
export const ob = (q, x, y, z, a, b, c, col, sp = .022, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).ball(a, b, c, m(col, col.map(v => v * .88)), sp).out();
export const stone = (h, u, v, r, c = COL.rock, f = .6) => { const [x, z] = XZ(u, v), y = height(x, z); h.in(x, y + r * f * .35, z, rr(0, 3), rr(-.2, .2)).ball(r, r * f, r * rr(.7, 1.1), m(c, c.map(q => q * .86)), .036).out(); };
// 竖着的一面墙：col(x, y) 给颜色，返回空就不画。cap 是墙顶往后盖多深
export function* face(h, u0, v0, W, y0, y1, col, sp = .024, cap = 0, capc = COL.conc) { const [X, Z] = XZ(u0, v0); h.in(X, 0, Z, YAW); let n = 0; for (let x = -W + sp / 2; x < W; x += sp) { if (++n % 8 === 0) yield; for (let y = y0 + sp / 2; y < y1; y += sp) { const q = col(x, y); if (!q) continue; const k = rr(.96, 1.04); h.push(x, y, .03 + (q[3] || 0), 0, 0, 1, 1, 0, 0, sp * .85, sp * .85, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } for (let z = 0; z > -cap; z -= sp) { const k = rr(.95, 1.05); h.push(x, y1 + .004, z, 0, 1, 0, 1, 0, 0, sp * .85, sp * .85, capc[0] * k, capc[1] * k, capc[2] * k, 0, K.BODY, 0); } } h.out(); }
export const bubbles = (h, x, y, z, n, R = .05, H = 1.0) => { for (let i = 0; i < n; i++) h.push(x + rr(-R, R), y, z + rr(-R, R), 0, 1, 0, 0, 0, 1, rr(.008, .016), rr(.008, .016), 214, 236, 244, 1, K.STEAM, H * rr(.7, 1) / 3); };
// 贴着水面往低处淌的一道光：方向 (du, dv)，淌 l 米
export const flow = (h, u, v, du, dv, l = .5, w = .02, c = [250, 246, 230], y) => { const [x, z] = XZ(u, v), [X, Z] = XZ(u + du, v + dv), q = Math.hypot(X - x, Z - z) || 1; h.push(x, (y ?? height(x, z)) + .035, z, 0, 1, 0, (X - x) / q, 0, (Z - z) / q, .05, w, ...c, 0, K.FLOW, l); };
// 有雪的日子才有的东西；winter(w, f) 里头画的只在有雪时出现
export const winter = (w, f) => { for (const [a, b] of SNOWS) { w.when(a, b); f(); w.when(); } };
export const summer = (w, f, a = .36, b = .8) => { w.when(a, b); f(); w.when(); };
export const GRASS = [[112, 154, 66], [186, 204, 100]], GOLD = [[178, 150, 90], [230, 206, 138]], SEDGE = [[84, 136, 62], [164, 194, 88]];
export const tuft = (w, x, z, H, n, [c0, c1], lie = .35, W = .014, o = {}) => { const y = (o.y ?? height(x, z)) - .02; for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.6, 1.1), S = Math.max(3, Math.round(l / .06)), b = lie * rr(.4, 1.3), X = x + Math.cos(a) * .05 * (o.r || 1), Z = z + Math.sin(a) * .05 * (o.r || 1), k = rr(.9, 1.08); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(X + Math.cos(a) * b * l * f * f, y + l * f * (1 - .25 * b * f), Z + Math.sin(a) * b * l * f * f, 0, 1, 0, Math.cos(a) * b * f, 1, Math.sin(a) * b * f, l / S * .6, W * (1.2 - .5 * f), lerp(c0[0], c1[0], f) * k, lerp(c0[1], c1[1], f) * k, lerp(c0[2], c1[2], f) * k, 1, K.LEAF, .25 * f); } } };
const T15 = k => k / 15;
// 随季节换色的一丛草：五月冒绿，十月黄，冬天倒伏着
export const grass = (w, x, z, H, n, y) => { const o = y === undefined ? {} : { y }, hi = y > 5; w.when(MD(5, hi ? 16 : 1), T15(11)); tuft(w, x, z, H, n, GRASS, .35, .014, o); w.when(); for (const [a, b] of [[MD(9, 22), 0], [0, T15(hi ? 6 : 5)]]) { w.when(a, b); tuft(w, x, z, H * .85, Math.ceil(n * .8), GOLD, .6, .014, o); w.when(); } };

/* ---------- 树 ---------- */
// 树皮算草木一类：凑近看时，镜头前面的树连干带叶一起让开
const bk = (c, d, o) => m(c, d, { k: K.LEAF, ...o });
export const BARK = bk([132, 124, 112], [98, 92, 84], { grain: .2, f: 4 }), BIRCH = bk([236, 232, 222], [150, 144, 138], { grain: .3, f: 5 });
// 品种：夏天、秋天的颜色。g 冒芽，t 开始变色；q 是 [夏叶没了, 秋叶落光]，只能是十五分之几（when 的第二个数按十五分之一取整）
export const KIND = {
  alder: { leaf: [84, 128, 62], fall: [122, 112, 66], fall2: [104, 96, 60], g: MD(5, 1), t: MD(10, 14), q: [12, 13], bud: [168, 156, 96], bark: bk([124, 120, 114], [92, 90, 86], { grain: .2, f: 4 }) }, ash: { leaf: [108, 150, 70], fall: [214, 190, 88], fall2: [186, 164, 82], g: MD(5, 12), t: MD(9, 28), q: [11, 12], bark: bk([156, 152, 142], [122, 118, 110], { grain: .2, f: 4 }) },
  birch: { leaf: [130, 168, 80], fall: [240, 206, 80], fall2: [226, 184, 70], g: MD(4, 28), t: MD(9, 28), q: [11, 13], bark: BIRCH }, walnut: { leaf: [118, 158, 70], fall: [218, 190, 84], fall2: [190, 158, 76], g: MD(5, 8), t: MD(9, 26), q: [11, 12] },
  maple: { leaf: [104, 152, 68], fall: [232, 120, 54], fall2: [238, 168, 62], g: MD(4, 30), t: MD(10, 2), q: [12, 13], bud: [214, 170, 110] }, willow: { leaf: [138, 170, 88], fall: [206, 190, 100], fall2: [178, 164, 90], g: MD(4, 20), t: MD(10, 8), q: [12, 13], bud: [212, 208, 120] }
};
const clump = (w, x, y, z, rx, ry, n0, c, o = {}) => { const n = Math.round(n0 * 1.7); for (let i = 0; i < n; i++) { const b = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - b * b), a = i * 2.4 + x, r = rr(.72, 1.05), k = (.80 + .26 * b) * rr(.88, 1.10), e = o.s || .055; if (b < (o.low ?? -.7) || (o.thin && rnd() < o.thin)) continue; const C2 = o.c2 && rnd() < .4 ? o.c2 : c; w.push(x + Math.cos(a) * q * rx * r, y + b * ry * r, z + Math.sin(a) * q * rx * r, Math.cos(a) * q, b + .3, Math.sin(a) * q, -Math.sin(a), 0, Math.cos(a), e, e * .92, C2[0] * k, C2[1] * k, C2[2] * k, 1, K.LEAF, .05); } };
// 凑近看时镜头压得低，前面的草木只要高过视线就不种
const sight = (u, v, H, wide) => { let y = null; return EVERY.some(p => { const d = u - p.u; if (p.el > .5 || d < -.1 || d > (H > 1.5 ? 2.6 : 16) || Math.abs(v - p.v) > p.rv + wide) return false; y ??= Math.max(land(...XZ(u, v), u, v), fill(u, v)); return y + H * 1.08 > p.rim - .85 + d * Math.tan(p.el); }); };
const MARKS = [];
export const bar = (u, v, H) => inB(u, v, H > 1.2 ? 1.3 : .35) || MARKS.some(q => Math.hypot(u - q[0], v - q[1]) < q[2]) || blocks(EVERY, u, v, Math.min(2.6, H)) || sight(u, v, H, H > 1.5 ? .25 + H * .42 : .15 + H * .5);
// 一棵阔叶树：id 是 KIND 里的品种，H 多高。春天冒芽、夏天绿、秋天变色、冬天光着压一点雪
export function broad(h, w, u, v, H, id = 'alder', o = {}) {
  if (!o.force && bar(u, v, H)) return; const q = { ...KIND[id], ...o }, [x, z] = XZ(u, v), y = (o.y ?? height(x, z)) - .1, r = o.r || .04 + H * .020, R = o.crown || H * .27, bk = q.bark || BARK, fk = o.fork || .46, l = o.lean || [rr(-.06, .06) * H, rr(-.06, .06) * H]; limb(h, [[x, y, z], [x + l[0] * .3, y + H * fk * .5, z + l[1] * .3], [x + l[0] * .6, y + H * fk, z + l[1] * .6]], r * 1.15, r * .8, bk, .045); if (!o.free) SOLID.push({ x, z, r: r + .05 });
  const N = o.n || 6, A = [x + l[0] * .6, y + H * fk * .95, z + l[1] * .6], tips = []; for (let i = 0; i < N; i++) { const a = i * 2.4 + u, e = i === N - 1 ? .08 : rr(.55, .9), X = x + l[0] + Math.cos(a) * R * e, Z = z + l[1] + Math.sin(a) * R * e, Y = y + H * lerp(.60, .94, 1 - e * .85) + rr(-.08, .08); limb(h, [A, [lerp(A[0], X, .5), lerp(A[1], Y, .62), lerp(A[2], Z, .5)], [X, Y, Z]], r * .5, .022, bk, .05); for (let j = 0; j < 2; j++) { const b = a + rr(-1.2, 1.2), L = R * rr(.25, .5); limb(h, [[lerp(A[0], X, .75), lerp(A[1], Y, .82), lerp(A[2], Z, .75)], [X + Math.cos(b) * L, Y + rr(0, .35) * R, Z + Math.sin(b) * L]], .026, .014, bk, .05); } tips.push([X, Y, Z, R * rr(.46, .60)]); }
  const put = (c, k, p = {}) => { for (const [X, Y, Z, s] of tips) clump(w, X, Y, Z, s, s * .70, Math.round(s * s * 300 * k * (o.thick || 1)) + 5, c, { s: .072, low: -.8, ...p }); };
  const [q0, q1] = q.q.map(T15), early = q.g < MD(5, 4); w.when(q.g, T15(6)); put(q.bud || [186, 196, 104], early ? .26 : .20, { s: .05 }); w.when(MD(5, 14), T15(6)); put(mix([184, 206, 98], q.leaf, .4), .7); w.when(T15(6) - .03, q0); put(q.leaf, 1); w.when(q.t, q1); put(q.fall, .85, { c2: q.fall2 }); w.when();
  winter(w, () => { for (const [X, Y, Z, s] of tips) for (let i = 0; i < 9; i++) { const a = i * 2.4, e = s * Math.sqrt(i / 9); w.push(X + Math.cos(a) * e, Y + rr(-.02, .08), Z + Math.sin(a) * e, 0, 1, 0, 1, 0, 0, .06, .05, ...COL.snow, 1, K.LEAF, .03); } }); return tips;
}
// 落叶松：五月冒嫩绿的针，十月底金黄，十一月落光
export function larch(h, w, u, v, H, o = {}) { if (!o.force && bar(u, v, H)) return; const [x, z] = XZ(u, v), y = (o.y ?? height(x, z)) - .1; limb(h, [[x, y, z], [x, y + H * .5, z], [x, y + H * .97, z]], .05 + H * .012, .022, bk([128, 104, 88], [96, 80, 70], { grain: .2, f: 4 }), .05); if (!o.free) SOLID.push({ x, z, r: .14 }); const N = Math.round(H * 2.0), P = []; for (let i = 0; i < N; i++) { const f = lerp(o.low ?? .32, 1, i / (N - 1)), q = H * .20 * (1.12 - f) + .10; for (let j = 0; j < 3; j++) { const A = i * 2.4 + u + j * 2.09; P.push([x + Math.cos(A) * q * .62, y + H * f, z + Math.sin(A) * q * .62, q * .56, f]); if (j < 2) limb(h, [[x, y + H * f - .06, z], [x + Math.cos(A) * q, y + H * f, z + Math.sin(A) * q]], .018, .012, BARK, .06); } } const put = (c, k) => { for (const [X, Y, Z, s, f] of P) clump(w, X, Y, Z, s, s * .5, Math.round((s * s * 200 + 6) * k), c.map(t => t * (.86 + .24 * f)), { s: .062 }); }; w.when(MD(5, 1), T15(6)); put([176, 206, 104], .55); w.when(T15(6) - .03, T15(12)); put([112, 156, 78], 1); w.when(MD(10, 10), T15(13)); put([236, 180, 74], .9); w.when(); winter(w, () => { for (const [X, Y, Z, s] of P) clump(w, X, Y + s * .2, Z, s * .7, s * .22, 4, COL.snow, { low: .1, s: .055 }); }); }
// 灌木：一团团，春夏绿，秋天黄红，冬天剩细枝
export const bush = (w, u, v, s = .5, c = [104, 146, 66], f = [214, 150, 72]) => { if (bar(u, v, s * 1.4)) return; const [x, z] = XZ(u, v), y = height(x, z), n = Math.round(s * s * 260) + 8, put = (q, k, e) => { for (let i = 0; i < 3; i++) clump(w, x + Math.cos(i * 2.1 + u) * s * .42, y + s * (.42 + .12 * i), z + Math.sin(i * 2.1 + u) * s * .42, s * .56, s * .46, n * k, q, { s: e }); }; w.when(MD(4, 26), T15(6)); put([176, 198, 98], .45, .05); w.when(T15(6) - .03, T15(12)); put(c, 1, .06); w.when(MD(10, 4), T15(13)); put(f, .85, .06); for (const [a, b] of [[T15(13), 0], [0, T15(6)]]) { w.when(a, b); for (let i = 0; i < 9; i++) { const a2 = i * 2.4, L = s * rr(.7, 1.2); for (let j = 1; j < 6; j++) w.push(x + Math.cos(a2) * L * .5 * j / 6, y + L * j / 6, z + Math.sin(a2) * L * .5 * j / 6, 0, 1, 0, 0, 1, 0, .035, .014, 122, 92, 76, 1, K.LEAF, .04); } } w.when(); };

/* ---------- 草本 ---------- */
// 一根秆子，从 (x,y,z) 往上 L 米，往 a 那边歪 b
const stalk = (w, x, y, z, L, a, b, c, W = .016) => { const S = Math.max(3, Math.round(L / .07)); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(x + Math.cos(a) * b * L * f * f, y + L * f, z + Math.sin(a) * b * L * f * f, 0, .2, 1, Math.cos(a) * b, 1, Math.sin(a) * b, L / S * .6, W, ...c, 1, K.LEAF, .15 * f); } return [x + Math.cos(a) * b * L, y + L, z + Math.sin(a) * b * L]; };
// 一片圆叶子，半径 r，微微下凹
const disc = (w, X, Y, Z, r, c, tilt = .15, a = 0) => { const n = Math.max(5, Math.round(r * r * 900)); for (let i = 0; i < n; i++) { const q = r * Math.sqrt((i + .5) / n), t = i * 2.4, k = rr(.88, 1.08) * (.86 + .2 * q / r); w.push(X + Math.cos(t) * q, Y + q * tilt * Math.cos(t - a) + q * q * .3, Z + Math.sin(t) * q, 0, 1, 0, 1, 0, 0, .034, .034, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .10); } };
// 蜂斗菜：四月先冒出一团黄绿的花，五月起撑开大圆叶子
export const fuki = (w, u, v, H = .7, n = 3, o = {}) => { if (!o.force && bar(u, v, H)) return; const [x, z] = XZ(u, v), y = o.y ?? height(x, z); w.when(MD(4, 8), T15(6)); for (let i = 0; i < 2; i++) { const a = i * 3 + u, X = x + Math.cos(a) * .16, Z = z + Math.sin(a) * .16; for (let j = 0; j < 12; j++) { const b = j * 2.4, q = .085 * Math.sqrt(j / 12); w.push(X + Math.cos(b) * q, y + .10 + .05 * (1 - j / 12), Z + Math.sin(b) * q, 0, 1, 0, 1, 0, 0, .026, .026, ...(j < 6 ? [232, 236, 180] : [176, 206, 98]), 1, K.LEAF, .03); } } w.when(MD(5, 10), T15(12)); for (let i = 0; i < n; i++) { const a = i * 2.4 + v, L = H * rr(.6, 1.05), t = stalk(w, x, y, z, L, a, .35, [150, 176, 88]); disc(w, ...t, L * .36 + .06, [122, 166, 78], .2, a); } w.when(MD(10, 5), T15(13)); for (let i = 0; i < n; i++) { const a = i * 2.4 + v; disc(w, x + Math.cos(a) * H * .3, y + .06, z + Math.sin(a) * H * .3, H * .28, [176, 146, 92], .1, a); } w.when(); };
// 蕨：一圈羽叶
export const fern = (w, u, v, H = .45, c = [104, 150, 66], o = {}) => { if (!o.force && bar(u, v, H)) return; const [x, z] = XZ(u, v), y = o.y ?? height(x, z), put = (q, k) => { for (let i = 0; i < 8; i++) { const a = i * .785 + u, L = H * rr(.8, 1.1), S = Math.ceil(L / .055); for (let j = 1; j < S; j++) { const f = j / S, X = x + Math.cos(a) * L * f * .85, Z = z + Math.sin(a) * L * f * .85, Y = y + L * (.95 * f - .62 * f * f) * k, e = L * .26 * Math.sin(3.0 * f + .14), p = rr(.88, 1.08); for (const s of [-1, 0, 1]) w.push(X - Math.sin(a) * e * s * .7, Y, Z + Math.cos(a) * e * s * .7, 0, 1, 0, -Math.sin(a), 0, Math.cos(a), Math.max(.022, e * .42), .024, q[0] * p, q[1] * p, q[2] * p, 1, K.LEAF, .12 * f); } } }; w.when(MD(5, 12), T15(12)); put(c, 1); w.when(MD(10, 2), T15(13)); put([196, 150, 84], .7); w.when(); };
// 高草一类：虎杖（c 绿叶子）、金光菊（开黄花）
export const tall = (w, u, v, H = 1.2, o = {}) => { if (!o.force && bar(u, v, H)) return; const [x, z] = XZ(u, v), y = height(x, z), n = o.n || 4, S = []; for (let i = 0; i < n; i++) S.push([i * 2.4 + u, H * rr(.7, 1.05), rr(.06, .22)]); w.when(MD(5, 24), T15(12)); for (const [a, L, b] of S) { const X = x + Math.cos(a) * .10, Z = z + Math.sin(a) * .10; stalk(w, X, y, Z, L, a, b, o.stem || [128, 150, 82], .018); const N = Math.ceil(L / .13); for (let j = 1; j < N; j++) { const f = j / N, t = a + j * 2.4, q = (o.leaf || .13) * (1.1 - .5 * f); for (const e of [.5, 1]) w.push(X + Math.cos(a) * b * L * f * f + Math.cos(t) * q * e, y + L * f, Z + Math.sin(a) * b * L * f * f + Math.sin(t) * q * e, 0, 1, 0, Math.cos(t), -.2, Math.sin(t), q * .45, q * .34, ...(o.c || [112, 152, 68]).map(k => k * rr(.86, 1.08)), 1, K.LEAF, .15 * f); } } if (o.bloom) { w.when(...o.bloom); for (const [a, L, b] of S) for (let e = 0; e < 3; e++) { const t = a + e * 2.1, X = x + Math.cos(a) * (.10 + b * L) + Math.cos(t) * .11 * (e ? 1 : 0), Z = z + Math.sin(a) * (.10 + b * L) + Math.sin(t) * .11 * (e ? 1 : 0), Y = y + L * (e ? .93 : 1.02); for (let j = 0; j < 7; j++) w.push(X + Math.cos(j * .9) * .052, Y, Z + Math.sin(j * .9) * .052, 0, 1, 0, 1, 0, 0, .026, .022, ...(o.fc || [246, 208, 52]), 1, K.LEAF, .15); w.push(X, Y + .02, Z, 0, 1, 0, 1, 0, 0, .022, .022, ...(o.eye || [142, 150, 62]), 1, K.LEAF, .15); } } for (const [p, q] of [[MD(10, 12), 0], [0, T15(6)]]) { w.when(p, q); for (const [a, L, b] of S) stalk(w, x + Math.cos(a) * .10, y, z + Math.sin(a) * .10, L * .8, a, b, [168, 128, 88], .016); } w.when(); };
export const knot = (w, u, v, H = 1.5, o) => tall(w, u, v, H, { leaf: .17, stem: [166, 122, 92], c: [122, 164, 74], ...o }), rud = (w, u, v, H = 1.1, o) => tall(w, u, v, H, { bloom: [MD(7, 24), T15(11)], ...o });
// 黄菖蒲：剑叶子，六月开黄花
export const iris = (w, u, v, H = .7, o = {}) => { if (!o.force && bar(u, v, H)) return; const [x, z] = XZ(u, v), y = Math.max(height(x, z), -.7), put = (c0, c1, L0) => { for (let i = 0; i < 12; i++) { const a = i * 2.4 + u, L = L0 * rr(.7, 1.08), b = rr(.04, .22), S = Math.ceil(L / .07); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(x + Math.cos(a) * (.07 + b * L * f * f), y + L * f, z + Math.sin(a) * (.07 + b * L * f * f), 0, .3, 1, Math.cos(a) * b, 1, Math.sin(a) * b, L / S * .6, .022, ...mix(c0, c1, f), 1, K.LEAF, .15 * f); } } }; w.when(MD(5, 1), T15(12)); put([72, 118, 60], [132, 168, 84], H - Math.min(0, y)); w.when(MD(6, 4), T15(7)); for (let i = 0; i < 3; i++) { const a = i * 2.1 + v, X = x + Math.cos(a) * .10, Z = z + Math.sin(a) * .10, Y = Math.max(y, -.15) + H * (.86 + .1 * i); for (let j = 0; j < 6; j++) w.push(X + Math.cos(j) * .045, Y - .012 * (j % 2), Z + Math.sin(j) * .045, 0, 1, 0, 1, 0, 0, .028, .024, 250, 214, 58, 1, K.LEAF, .15); } for (const [a, b] of [[MD(10, 14), 0], [0, T15(5)]]) { w.when(a, b); put([176, 150, 92], [206, 184, 124], (H - Math.min(0, y)) * .55); } w.when(); };
// 笹：常绿的矮竹叶
export const sasa = (w, u, v, H = .4, o = {}) => { if (!o.force && bar(u, v, H)) return; const [x, z] = XZ(u, v), y = height(x, z); for (let i = 0; i < 5; i++) { const a = i * 2.4 + u, L = H * rr(.6, 1.05), t = stalk(w, x + Math.cos(a) * .09, y, z + Math.sin(a) * .09, L, a, .3, [150, 156, 92], .012); for (let j = 0; j < 4; j++) { const b = a + j * 1.57, e = .12; for (const f of [.35, .85]) w.push(t[0] + Math.cos(b) * e * f, t[1] - .02 * f, t[2] + Math.sin(b) * e * f, 0, 1, 0, Math.cos(b), -.15, Math.sin(b), .05, .026, ...mix([96, 142, 72], [198, 204, 140], f > .5 && j % 2 ? .35 : 0), 1, K.LEAF, .08); } } };
export const DEAD = m([176, 164, 148], [130, 118, 104], { grain: .16, f: 3 });
export const fallen = (h, a, b, r = .07, o = {}) => { const p = q => { const [x, z] = XZ(q[0], q[1]); return [x, (q[2] ?? 0) + height(x, z) + r * .8, z]; }, A = p(a), B = p(b); limb(h, [A, A.map((e, i) => (e + B[i]) / 2), B], r, r * .6, o.m || DEAD, .036); };
// 木板：躺在地上或斜搭着。A、B 是 [u, v, 离地多高]
export const plank = (h, a, b, W = .14, c = [168, 146, 116], T = .035, y) => { const [x, z] = XZ(a[0], a[1]), [X, Z] = XZ(b[0], b[1]), ya = (y ?? height(x, z)) + (a[2] || 0) + .03, yb = (y ?? height(X, Z)) + (b[2] || 0) + .03, L = Math.hypot(X - x, Z - z, yb - ya); h.in((x + X) / 2, (ya + yb) / 2, (z + Z) / 2, Math.atan2(X - x, Z - z), -Math.asin((yb - ya) / L)).box(W, T, L, m(c, c.map(v => v * .82), { grain: .14, f: 5 }), .036).out(); };
// 毛石砌的墙：P 是一串 [u, v]，从 y0 砌到 y1，W 半厚
export function* rubble(h, P, y0, y1, W = .16, c = COL.rock2) { let n = 0; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [e, f] = P[i], L = Math.hypot(e - a, f - b), N = Math.ceil(L / .30); for (let j = 0; j < N; j++) { if (++n % 4 === 0) yield; const t = (j + .5) / N, u = lerp(a, e, t), v = lerp(b, f, t), [x, z] = XZ(u, v), ry = Math.atan2(XZ(e, f)[0] - XZ(a, b)[0], XZ(e, f)[1] - XZ(a, b)[1]), Y1 = typeof y1 === 'function' ? y1(u, v) : y1, Y0 = typeof y0 === 'function' ? y0(u, v) : y0; for (let k = 0; Y0 + k * .19 < Y1; k++) { const q = mix(mix(c, COL.rock, rr(.1, .8)), COL.moss, sm(.52, .68, fbm(u * .7, k * .4, v * .7)) * .75).map(v2 => v2 * rr(.86, 1.08)); h.in(x + rr(-.02, .02), Y0 + k * .19, z + rr(-.02, .02), ry + rr(-.06, .06)).box(W * 2, .185, .285, m(q, q.map(v2 => v2 * .85)), .042).out(); } } } }

/* ---------- 楼外头的东西 ---------- */
const RUSTY = bk([140, 82, 60], [104, 62, 50], { grain: .2, f: 5 }), BLOCK = m([146, 144, 138], [112, 112, 104], { grain: .14, f: 5 });
// 体育馆：只剩一圈矮墙、几根水泥柱和锈了的钢架，屋面塌在里头
const gym = function* (h, R) {
  const [a, b, c, d] = GYM, H0 = 2.6, H1 = 6.2, mid = (a + b) / 2, half = (b - a) / 2, y0 = GY, arc = t => [mid + half * t, y0 + H0 + (H1 - H0) * (1 - t * t)], rod = (p, q, r = .045) => { const [u, v] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!inR(u, v, R)) return; const [x, z] = XZ(p[0], p[1]), [X, Z] = XZ(q[0], q[1]); limb(h, [[x, p[2], z], [X, q[2], Z]], r, r, RUSTY, .055); };
  for (const [P, Q2] of [[[a, c], [a, d]], [[b, c], [b, d]], [[a, c], [b, c]], [[a, d], [b, d]]]) { const L = Math.hypot(Q2[0] - P[0], Q2[1] - P[1]); for (let s = .1; s < L; s += .2) { yield; const u = lerp(P[0], Q2[0], s / L), v = lerp(P[1], Q2[1], s / L); if (!inR(u, v, R) || noise(u * .5, 3, v * .5) > .80) continue; const [x, z] = XZ(u, v), H = .82 - .3 * sm(.55, .75, noise(u * .8, 9, v * .8)), q = mix([214, 190, 134], [168, 162, 148], sm(.4, .65, noise(u * .7, 1, v * .7))); h.in(x, y0 - .2, z, YAW).box(.20, H + .2, .20, m(q, q.map(e => e * .9)), .048).out(); } }
  for (let i = 0; i <= 6; i++) { const v = lerp(c + .2, d - .2, i / 6), N = 10, P = []; for (let j = 0; j <= N; j++) P.push(arc(j / N * 2 - 1)); for (let j = 0; j < N; j++) { rod([P[j][0], v, P[j][1]], [P[j + 1][0], v, P[j + 1][1]]); const lo = q => [q[0], v, q[1] - .55]; if (j) rod(lo(P[j]), lo(P[j + 1 > N - 1 ? j : j + 1]), .035); rod([P[j][0], v, P[j][1]], lo(P[Math.min(N - 1, j + 1)]), .03); yield; } for (const u of [a, b]) { rod([u, v, y0], [u, v, y0 + H0], .06); if (i % 2 && inR(u, v, R)) { const [x, z] = XZ(u + (u < mid ? -.25 : .25), v); h.in(x, y0 - .1, z, YAW).box(.36, 2.5, .36, m([206, 146, 126], [212, 186, 134], { grain: .1, f: 2 }), .048).out(); } } }
  for (let j = 0; j <= 10; j += 2) for (let i = 0; i < 6; i++) { const [u, y] = arc(j / 10 * 2 - 1); if (noise(i * 3, j, 4) > .30) rod([u, lerp(c + .2, d - .2, i / 6), y], [u, lerp(c + .2, d - .2, (i + 1) / 6), y], .03); yield; }
  // 塌下来的屋面，挂在后半截
  for (let u = a + .6; u < b - .8; u += .16) { yield; for (let v = c + 13; v < d - 2; v += .16) { if (!inR(u, v, R)) continue; const n = fbm(u * .35 + 4, 2, v * .35); if (n < .50) continue; const y = y0 + 2.3 - 1.7 * Math.sin((v - c - 13) * .5) ** 2 - 1.1 * sm(.5, .7, n), [x, z] = XZ(u, v), q = mix([74, 64, 60], [122, 84, 66], noise(u * 2, 1, v * 2)); h.push(x, y, z, 0, 1, 0, .707, 0, .707, .09, .09, ...q, 0, K.BODY, 0); } }
};
const gate = function* (h, u, v) { const [x, z] = XZ(u, v), y = height(x, z); h.in(x, y - .1, z, YAW).box(.95, .35, .95, BLOCK, .05).out(); for (let i = 0; i < 5; i++) h.in(x + rr(-.02, .02), y + .22 + i * .27, z + rr(-.02, .02), YAW + rr(-.04, .04)).box(.72 - i * .02, .26, .72 - i * .02, BLOCK, .046).out(); h.in(x, y + 1.56, z).ball(.30, .20, .30, BLOCK, .046).out(); SOLID.push({ x, z, r: .5 }); yield; };
// 铁塔：四根腿往上收，顶上一根弯杆
const tower = function* (h, u, v) { const [x, z] = XZ(u, v), y = height(x, z), H = 8.6, W = t => .72 * (1 - t) + .06, P = (i, t) => { const a = i * 1.571 + .785; return [x + Math.cos(a) * W(t), y + H * t, z + Math.sin(a) * W(t)]; }; for (let i = 0; i < 4; i++) { limb(h, [P(i, 0), P(i, .5), P(i, 1)], .045, .03, RUSTY, .055); for (let j = 0; j < 11; j++) { const a = j / 11, b = (j + 1) / 11; limb(h, [P(i, a), P(i + 1, b)], .022, .022, RUSTY, .06); limb(h, [P(i, b), P(i + 1, b)], .022, .022, RUSTY, .06); } yield; } limb(h, [[x, y + H, z], [x, y + H + .7, z], [x + .25, y + H + .75, z + .1], [x + .3, y + H + .2, z + .12]], .03, .025, RUSTY, .05); SOLID.push({ x, z, r: .7 }); };
const bridge = function* (h, u, v) { for (let i = 0; i < 16; i++) { yield; const [x, z] = XZ(u, v - 1.3 + i * .173), n = noise(i * 1.3, 2, 1); h.in(x, 1.06, z, YAW).box(2.3, .16, .17, m(mix(COL.conc, [128, 130, 112], n)), .048).out(); } for (const s of [-1.1, 1.1]) for (const t of [-1.1, 0, 1.1]) { const [x, z] = XZ(u + s, v + t); h.in(x, 1.2, z, YAW).box(.13, .42, .13, BLOCK, .045).out(); } };
// 拆掉的那栋：一圈断断续续的矮墙根
const ring = function* (h, R) { for (let a = 0; a < 360; a += .9) { if (a % 9 === 0) yield; const t = a / DEG2, u = AU + Math.cos(t) * AR, v = AV + Math.sin(t) * AR; if (!inR(u, v, R) || bar(u, v, .4)) continue; const n = fbm(Math.cos(t) * 2.2 + 5, 1, Math.sin(t) * 2.2), H = .34 * sm(.40, .56, n); if (H < .06) continue; const [x, z] = XZ(u, v), q = mix(COL.conc, COL.moss, sm(.45, .62, noise(u * .9, 4, v * .9)) * .7); h.in(x, height(x, z) - .08, z, YAW + Math.atan2(Math.cos(t), -Math.sin(t))).box(.22, H + .08, .20, m(q, q.map(e => e * .88)), .046).out(); } };
const DEG2 = 57.29578;
// [u, v, 让开多远, 画法]
MARKS.push([13.6, 42.6, .8, (g, h) => gate(h, 13.6, 42.6)], [17.4, 42.6, .8, (g, h) => gate(h, 17.4, 42.6)], [6.6, 42.9, 1.1, (g, h) => tower(h, 6.6, 42.9)], [15.5, CV, 1.6, (g, h) => bridge(h, 15.5, CV)]);

/* ---------- 地皮：树、草、雪、冰、落叶 ---------- */
// 山坡和校园边上的树：坡上落叶松，低处桤木、梣、桦
const WET = [[-15.6, -23.6, 6.4, 'alder'], [-9.4, -24.6, 5.6, 'ash'], [-3.2, -23.4, 6.8, 'alder'], [2.6, -23.2, 5.2, 'willow'], [7.4, -20.6, 4.6, 'alder']];
const treeAt = (u, v) => { const d = shoreD(u, v), H = hillM(u, v); if (d < .7 && v > WV - .3) return 0; if (Math.abs(v - CV) < 2.1 || v > CV + 1) return 0; const q = Math.hypot(u - AU, v - AV); if (q < AR + .8) return q < AR - 1.5 ? .07 : 0; if (inGym(u, v, .2)) return .28; return v < WV ? .95 : u > 8 ? (v < 10 ? .10 : .22) : u < -8 ? .5 : .26; };
function* skin(g, h, w, R, S, o) {
  yield* gym(h, R); yield* ring(h, R); for (const q of MARKS) if (inR(q[0], q[1], R)) { yield* q[3](g, h, w); yield; }
  if (R[2] < WV && R[3] > WV) yield* rubble(h, [[Math.max(R[0], -21), WV + .12], [Math.min(R[1], 4.6), WV + .12]], -.75, u => 1.34 * sm(6.2, 1.8, u) + .1, .17);
  // 冬天石墙顶上和楼顶圆盖上的雪
  winter(w, () => { if (R[2] < WV && R[3] > WV) for (let u = R[0] + .06; u < Math.min(R[1], 4.2); u += .13) for (const e of [-.08, .05, .18]) w.push(...(([x, z]) => [x, 1.34 * sm(6.2, 1.8, u) + .22, z])(XZ(u, WV + .12 + e)), 0, 1, 0, .707, 0, .707, .09, .09, ...COL.snow, 1, K.LEAF, 0); for (let i = -17; i <= 17; i++) for (let j = -17; j <= 17; j++) { const u = OU + i * .145, v = OV + j * .145, r = Math.hypot(u - OU, v - OV); if (r > 2.44 || r < 1.02 || !inR(u, v, R)) continue; const [x, z] = XZ(u, v); w.push(x, FR + .20, z, 0, 1, 0, .707, 0, .707, .10, .10, ...COL.snow, 1, K.LEAF, 0); } });
  let q = 0; const keep = o.keep || (() => 1), P = [], F0 = o.fill || fill;
  if (o.trees !== 0) for (let i = 0; i < 2200 && P.length < (R[2] < WV ? 13 : R[0] > 6 && R[3] < 8 ? 3 : 6) * (o.trees ?? 1); i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .5, R[1] - .4), v = rr(R[2] + .4, R[3] - .4), T = treeAt(u, v); if (!T || rnd() > T * keep(u, v) || rillD(u, v) < .8 || P.some(([a, b]) => Math.hypot(a - u, b - v) < (T > .9 ? 1.8 : 3.2)) || bar(u, v, 3.6)) continue; P.push([u, v]); const t = rnd(), up = hillM(u, v); if (up > .16 && t < .80) larch(h, w, u, v, rr(5.0, 7.6)); else { const low = u > 8 && v > -21 && v < 9, H = low ? rr(1.7, 2.6) : u > 8 ? rr(4.2, 6.2) : rr(4.0, 6.4), id = low ? (t < .6 ? 'willow' : 'alder') : t < .34 ? 'alder' : t < .62 ? 'birch' : t < .80 ? 'ash' : t < .92 ? 'walnut' : 'maple'; broad(h, w, u, v, H, id); } }
  // 站在水里的树，离东墙一两米
  for (const [u, v, H, id] of WET) if (inR(u, v, R) && !bar(u, v, H)) broad(h, w, u, v, H, id, { force: 1 });
  // 草木：靠水蜂斗菜，坡上笹和蕨，空地金光菊和虎杖
  for (let i = 0, t = 0; i < 4200 && t < 120; i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .1, R[1] - .1), v = rr(R[2] + .1, R[3] - .1), d = shoreD(u, v), n = noise(u * .33 + 12, 5, v * .33), f = noise(u * .5 + 3, 9, v * .5); if ((d < .3 && v > WV) || inB(u, v, .3) || rnd() > keep(u, v) || F0(u, v) > -8 || Math.abs(v - CV) < CW + .3 || inGym(u, v, .1) && rnd() < .4) continue; const open = u > 7 && v > 6 && v < 42; if (hillM(u, v) > .12) { if (n > .50) sasa(w, u, v, rr(.26, .46)); else if (f > .52) fern(w, u, v, rr(.32, .55)); else if (f > .44) fuki(w, u, v, rr(.4, .7), 2); else continue; } else if (d < 4.5 && n > .46) fuki(w, u, v, rr(.45, .85), 3); else if (open && n > .55) rud(w, u, v, rr(.8, 1.3)); else if (n < .33 && d > 1.6) knot(w, u, v, rr(1.0, 1.7)); else if (f > .55) fern(w, u, v, rr(.3, .5)); else if (f > .40) { const [x, z] = XZ(u, v); if (bar(u, v, .4)) continue; grass(w, x, z, rr(.18, .40), 7); } else continue; t++; }
  // 石墙底下浅水里的黄菖蒲
  for (let i = 0, t = 0; i < 700 && t < 16; i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .2, R[1] - .2), v = rr(R[2] + .2, R[3] - .2), d = shoreD(u, v); if (d > -.2 || d < -2.6 || inB(u, v, .5) || v > -20.5 || noise(u * .35, 2, v * .35) < .42 || rnd() > keep(u, v)) continue; iris(w, u, v, rr(.6, .85)); t++; }
  // 地上的一层：一格一格盖。早春的花、夏天的矮草、冬天的雪、水上的冰
  const B = .15; for (let u = R[0] + B / 2; u < R[1]; u += B) { if (++q % 2 === 0) yield; for (let v = R[2] + B / 2; v < R[3]; v += B) { const [x, z] = XZ(u, v), y = height(x, z), near = inSpot(S, u, v, 1.15), n = noise(u * .5 + 4, 2, v * .5) * .6 + .4 * noise(u * 1.9, 7, v * 1.9), d = shoreD(u, v), [r, a] = pol(u, v), inn = r < outR(a) + .1, dk = inn ? deck(r, a) : 0, f = F0(u, v), wet = y < -.10 && (d < 0 || inn);
    if ((wet && !(inn && slab(4, r, a))) || (f > -8 && dk !== FR)) { if (f > -8 || (near && o.spotIce === 0)) continue; const c = (inn ? mix(COL.ice, [96, 116, 126], sm(.40, .60, n)) : mix(COL.ice, COL.snow, .92)).map(k => k * rr(.985, 1.01)); for (const [p, e] of [[ICES[0][0] + .03 * n, 0], [0, ICES[1][1] - .03 * n]]) { w.when(p, e); w.push(x, inn || near ? -.03 : .03 + .10 * sm(.3, .7, n), z, 0, 1, 0, .707, 0, .707, .108, .108, ...c, 1, K.LEAF, 0); w.when(); } continue; }
    if (Math.abs(height(...XZ(u, v + .2)) - y) > .3 || Math.abs(height(...XZ(u + .2, v)) - y) > .3 || Math.abs(height(...XZ(u - .2, v)) - y) > .3 || Math.abs(height(...XZ(u, v - .2)) - y) > .3) continue; const sl = inn && slab(4, r, a), roof = dk === FR || sl, room = inn && !roof;
    if (!(near && o.spotSnow === 0) && (!room || (r > outR(a) - 1.5 - 1.2 * n && dk > 0 && !(slab(3, r, a) || slab(2, r, a))))) { const D = near ? .014 : room ? .05 : .10 + (roof ? .55 : .34 + .40 * sm(.25, .6, n)) * sm(1.1, 2.4, Math.min(...S.map(p => Math.hypot((u - p.u) / (p.ru + .2), (v - p.v) / (p.rv + .2))), 9)) * (roof ? 1 : sm(.1, 1.2, Math.max(0, d) + (v < WV ? 1 : 0))); for (let q2 = D; q2 > (D < .7 ? 0 : D - .12); q2 -= .1) for (const [p, e] of [[SNOWS[0][0] + .03 * n, 0], [0, SNOWS[1][1] - .03 * (1 - n) + (roof ? -.02 : 0)]]) { w.when(p, e); w.push(x, Math.max(y, f, sl ? FR + .05 : -9) + q2, z, 0, 1, 0, .707, 0, .707, .108, .108, ...COL.snow, 1, K.LEAF, 0); w.when(); } }
    if (near || inn && dk !== FR || f > -8 || rnd() > keep(u, v) || Math.abs(v - CV) < CW + .5 || (d < .4 && v > WV)) continue; const p = noise(u * .42 + 40, 3, v * .42), e = noise(u * 2.4, 8, v * 2.4);
    if (!roof && p > .52 && e > .46 && ringD(u, v) > .5) { const c = p > .66 ? [250, 250, 244] : [112, 150, 226]; w.when(MD(4, 20) + .01 * n, T15(6)); if (rnd() < .5) w.push(x, y + .07, z, 0, 1, 0, .707, 0, .707, .05, .05, ...c.map(k => k * rr(.92, 1.03)), 1, K.LEAF, 0); w.push(x, y + .03, z, 0, 1, 0, .707, 0, .707, .07, .07, 116, 158, 74, 1, K.LEAF, 0); w.when(); }
    if (e > .30) { const c = roof ? mix([128, 160, 74], [170, 178, 92], n) : mix([98, 142, 62], [140, 176, 80], n); w.when(MD(5, 12) + .02 * n, T15(11)); w.push(x, y + rr(.03, roof ? .10 : .13), z, 0, 1, 0, .707, 0, .707, .072, .072, ...c.map(k => k * rr(.90, 1.06)), 1, K.LEAF, 0); w.when(MD(9, 20) + .03 * n, T15(13)); if (e > .42) w.push(x, y + .05, z, 0, 1, 0, .707, 0, .707, .066, .066, ...mix([196, 164, 86], [168, 128, 74], n), 1, K.LEAF, 0); w.when(); } } }
  // 楼顶边上的高草
  for (let i = 0, t = 0; i < 1600 && t < 150; i++) { if (++q % 40 === 0) yield; const u = rr(R[0], R[1]), v = rr(R[2], R[3]), [r, a] = pol(u, v), e = outR(a) - r; if (e < .12 || e > (a <= -90 ? .55 : 2.7) || !(a > 91 || a <= -90) || rnd() > keep(u, v) || bar2(S, u, v)) continue; grass(w, ...XZ(u, v), a <= -90 ? rr(.25, .45) : rr(.5, .95), 7, FR + .04); t++; }
  if (o.sap !== 0) for (const [r, a, H] of [[7.6, 146, 1.5], [6.2, 168, 1.9], [7.4, 116, 1.3]]) { const [u, v] = at(r, a); if (inR(u, v, R) && !inSpot(S, u, v, 1.4)) broad(h, w, u, v, H, 'birch', { force: 1, free: 1, y: FR + .1, n: 4, r: .03, thick: 1.3 }); }
  // 秋天的落叶
  for (let i = 0; i < 1000; i++) { if (++q % 40 === 0) yield; const u = rr(R[0], R[1]), v = rr(R[2], R[3]); if (inSpot(S, u, v, 1) || inB(u, v, .1) || F0(u, v) > -8 || Math.abs(v - CV) < CW) continue; const [x, z] = XZ(u, v), a = rr(0, 6.28), c = [[206, 158, 70], [232, 190, 84], [172, 118, 62], [226, 138, 60]][rnd() * 4 | 0]; w.when(MD(10, 6) + rnd() * .06, SNOWS[0][0] + .03); w.push(x, Math.max(height(x, z), sea(MD(11, 1))) + .035, z, 0, 1, 0, Math.cos(a), 0, Math.sin(a), rr(.04, .065), .045, ...c, 1, K.LEAF, 0); w.when(); }
}
const bar2 = (S, u, v) => blocks(S, u, v, .5);
