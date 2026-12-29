// Fellsmere 公园共用的东西：照真岸线缩出来的池塘、半岛、两条小沟、老坝、石台、小路、草坡、四季的树、冰和雪。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp, mix, SOLID } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb } from '../engine/land.js';
export { XZ, UV, height, lerp, mix, clamp, SOLID, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb, THREE };
export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });
// 日子：几月几号在滑杆上的哪儿
export const MD = (month, day = 1) => (month - 1 + (day - 1) / 30.5) / 12, START = MD(6, 15);
export const SNOWS = [[MD(12, 18), 0], [0, MD(3, 8)]]; // 有雪的那两段
export const ICES = [[MD(12, 24), 0], [0, MD(3, 5)]]; // 池面结冰的那两段（日子是照波士顿的气温画的）

/* ---------- 真公园的坐标换到这里 ---------- */
// 真坐标：原点是池心，x 向东、y 向北，米（OpenStreetMap，ODbL）。这里左边是南、右边是北，靠里是西、靠外是东。长向缩 4 倍，横向缩 4.6 倍
export const P2 = (x, y) => [(x * .9063 - y * .4226) / 4.6 - 2.9, (x * .4226 + y * .9063) / 4];
const SHORE = [[15, 151], [33, 162], [46, 159], [59, 126], [87, 108], [107, 65], [110, 45], [66, 13], [48, -7], [21, -67], [-5, -100], [-32, -120], [-76, -142], [-97, -139], [-111, -119], [-110, -85], [-99, -56], [-65, -11], [-48, 1], [-24, -25], [-10, -27], [6, -3], [15, 33], [9, 61], [-5, 87], [-8, 114]].map(p => P2(...p));
const segD = (u, v, [a, c], [e, f]) => { const t = clamp(((u - a) * (e - a) + (v - c) * (f - c)) / ((e - a) ** 2 + (f - c) ** 2)); return Math.hypot(u - lerp(a, e, t), v - lerp(c, f, t)); };
export const lineD = (P, u, v) => { let d = 99; for (let i = 1; i < P.length; i++) d = Math.min(d, segD(u, v, P[i - 1], P[i])); return d; };
// 离岸多远：水里是负的，岸上是正的
export const shoreD = (u, v) => { let d = 99, ins = false; for (let i = 0, j = SHORE.length - 1; i < SHORE.length; j = i++) { const A = SHORE[i], B = SHORE[j]; d = Math.min(d, segD(u, v, A, B)); if ((A[1] > v) !== (B[1] > v) && u < (B[0] - A[0]) * (v - A[1]) / (B[1] - A[1]) + A[0]) ins = !ins; } return (ins ? -d : d) + (noise(u * .7 + 3, 1, v * .7) - .5) * .7; };
// 两条进水的小沟
export const RILLS = [[[2, 191], [-7, 173], [-5, 156], [10, 142]], [[-60, 97], [-48, 98], [-34, 95], [-22, 102], [2, 110]]].map(P => P.map(p => P2(...p)));
export const rillD = (u, v) => Math.min(lineD(RILLS[0], u, v), lineD(RILLS[1], u, v)) + (noise(u * 1.3, 4, v * 1.3) - .5) * .25;
// 小路：绕池一圈、半岛、北草坡、上石台
export const PATHS = [[[-106, -158], [-120, -124], [-122, -100], [-118, -74], [-92, -35], [-74, -2], [-57, 36], [-53, 70], [-36, 92], [-14, 104], [-14, 133], [2, 155], [17, 166], [32, 174], [48, 185]], [[-103, -161], [-54, -142], [-6, -116], [32, -66], [56, -12], [79, 12], [119, 36], [132, 64], [104, 112], [76, 128], [62, 160], [48, 185]], [[-14, 104], [-15, 49], [-6, 10], [-14, -13], [-26, -12], [-32, 4], [-44, 47], [-53, 70]], [[48, 185], [53, 199], [67, 228]], [[-36, 189], [2, 206], [48, 185]], [[76, 128], [92, 150], [97, 215]]].map(P => P.map(p => P2(...p)));
export const pathD = (u, v) => { let d = 99; for (const P of PATHS) d = Math.min(d, lineD(P, u, v)); return d; };
export const TIP = P2(-15, -20), STAND = P2(74, 146), DAM = -44.2, FOUNT = [P2(-49, -95), P2(32, 118)], KIOSK = [P2(-105, -144), P2(124, 47)];

/* ---------- 水面：池子和两条沟 ---------- */
export const POOLY = 0;
export const fill = (u, v) => shoreD(u, v) < .55 ? POOLY : rillD(u, v) < .42 && land(...XZ(u, v), u, v) < rillY(u, v) + .02 ? rillY(u, v) : -9;
export const rillY = (u, v) => .03 + .62 * sm(.6, 6.5, shoreD(u, v));
export const dye = (u, v) => { const d = shoreD(u, v); return [...mix([58, 92, 70], [128, 132, 78], sm(-2.4, .1, d)), Math.round(lerp(26, 60, sm(-3, 0, d)))]; };

/* ---------- 地势 ---------- */
// 有几分是林子：西坡、半岛、东北山头
export const penin = (u, v) => sm(-2.6, -5, u) * sm(-9, -6, v) * sm(21, 16, v);
export const forestM = (u, v) => { const n = (fbm(u * .24 + 2, 8, v * .24) - .5) * 4, d = shoreD(u, v); if (d < .5) return 0; return sm(.5, 1.4, d) * Math.max(sm(-13.5, -17, u + n * .4) * sm(37, 33, v), penin(u, v) * .9, sm(12, 16, u + n) * sm(33, 38, v + n), sm(15, 18.5, u + n * .5) * sm(-30, -24, v) * sm(12, 6, v)); };
const DEEP = -1.75; // 池子多深没有查到实测，这是画的
export const land = (x, z, u, v) => {
  const d = shoreD(u, v), n = fbm(u * .16 + 7, 2, v * .16) - .5; let h;
  if (d < 0) h = lerp(-.16, DEEP + .5 * n, sm(0, -4.6, d)) - .06 * sm(0, -.5, d);
  else {
    const west = sm(-11, -20, u) * sm(-46, -36, v) * sm(.8, 4.4, d), pen = penin(u, v), hill = Math.exp(-(((u - STAND[0] - 2) / 5.5) ** 2 + ((v - STAND[1] - 1) / 5.2) ** 2)), ne = sm(10, 18, u) * sm(28, 42, v), lawn = sm(38, 48, v) * sm(4, -6, u);
    h = .30 + .28 * sm(1, 7, d) + n * .4 + 1.75 * west + 1.0 * pen + 1.75 * hill + 1.2 * ne + .95 * lawn; h = lerp(.12, h, sm(0, 2.6, d));
    h -= 2.0 * sm(DAM - .9, DAM - 4.2, v) * sm(-19, -13, u); // 老坝外头低下去
    const p = pathD(u, v); if (p < 1.4) { const L = .30 + .28 * sm(1, 7, d) + 1.75 * west + 1.0 * pen + 1.75 * hill + 1.2 * ne + .95 * lawn; h = lerp(h, Math.max(.16, lerp(.12, L, sm(0, 2.6, d))) - 2.0 * sm(DAM - .9, DAM - 4.2, v) * sm(-19, -13, u), sm(1.4, .8, p) * .8); }
    const r = rillD(u, v); if (r < 1.5) h = Math.min(h, lerp(rillY(u, v) - .14, h, sm(.25, 1.3, r)));
  }
  return h + (noise(u * 1.6, 5, v * 1.6) - .5) * .04;
};
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };
// raw: pads(k, [[u, 离中线多远, 平的半径, 过渡到多远, 抬高多少（小于 -5 时是「高度 - 10」的绝对高度）]])
export const pads = (k, list) => { let L; return (h, x, z, u, v) => { L ||= list.map(([a, b, r0 = .75, r1 = 1.5, up = 0]) => [a, C(k) + b, r0, r1, up < -5 ? up + 10 : land(...XZ(a, C(k) + b), a, C(k) + b) + up]); return flat(h, u, v, L); }; };
// 切开一道竖着的剖面：线在 u0，v 从 v0-W 到 v0+W；后面垫到 top，前面挖到 bot
export const cut = (h, u, v, u0, v0, W, top, bot, back = 1.0, front = 1.3) => { const a = sm(W + .4, W, Math.abs(v - v0)); if (!a) return h; if (u <= u0) return lerp(h, top, a * sm(u0 - back - .8, u0 - back, u)); return Math.min(h, lerp(h, bot, a * sm(u0 + front + 1.1, u0 + front, u))); };

/* ---------- 颜色 ---------- */
export const COL = { lawn: [108, 148, 70], lawn2: [132, 162, 80], dry: [168, 170, 104], litter: [118, 96, 70], litter2: [94, 80, 62], moss: [96, 128, 66], path: [168, 164, 160], path2: [142, 140, 140], mud: [104, 88, 66], silt: [118, 108, 74], dark: [70, 70, 54], gravel: [150, 142, 128], rock: [150, 140, 132], rock2: [112, 106, 104], rust: [196, 160, 118], dike: [70, 70, 76], granite: [186, 182, 176], snow: [238, 244, 252], ice: [176, 208, 224] };
export const under = (u, v, y) => { const a = fbm(u * .5, 1, v * .5), b = noise(u * 1.9 + 4, 2, v * 1.9); let c = mix(COL.silt, [98, 96, 62], sm(.35, .65, a)); c = mix(c, [146, 134, 92], sm(.62, .8, b) * .5); return mix(c, COL.dark, sm(-.7, -1.6, y) * .75); };
export function ground(x, y, z, ny, u, v) {
  const d = shoreD(u, v), n = noise(u * 1.9, 6, v * 1.9), f = fbm(u * .3 + 5, 2, v * .3); if (d < -.05) return mix(under(u, v, y), COL.gravel, sm(-.7, 0, d) * sm(.45, .6, n));
  let c = mix(mix(COL.lawn, COL.lawn2, sm(.36, .64, f * .6 + n * .4)), COL.dry, sm(.66, .82, n) * .4); const F = forestM(u, v); c = mix(c, mix(mix(COL.litter, COL.litter2, sm(.35, .65, n)), COL.moss, sm(.56, .7, fbm(u * .5 + 9, 3, v * .5))), sm(.25, .7, F + (n - .5) * .3));
  const rk = sm(.63, .70, fbm(u * .42 + 60, 4, v * .42)) * Math.max(sm(.4, .8, F), Math.exp(-(((u - STAND[0]) / 4) ** 2 + ((v - STAND[1] + 3) / 4) ** 2))); if (rk > .02 && pathD(u, v) > 1.3) c = mix(c, mix(COL.rock, COL.rust, sm(.45, .7, n)), rk); if (ny < .72) c = mix(c, mix(COL.rock2, COL.litter2, n), .6);
  c = mix(c, COL.mud, sm(.7, .1, d + (n - .5) * .5) * .8); { const r = rillD(u, v); if (r < .8) c = mix(c, mix(COL.gravel, COL.mud, n), sm(.75, .4, r)); }
  const p = pathD(u, v) + .12 + (noise(u * 5, 4, v * 5) - .5) * .10; if (p < 1 && d > .1) c = mix(c, mix(COL.path, COL.path2, sm(.3, .7, fbm(u * .9, 3, v * .9))), sm(.68, .54, p)); return c;
}
export const grain = (o, x, z) => { o.bx = (noise(x * 8, 3, z * 8) - .5) * .20; o.bz = (noise(x * 8 + 40, 3, z * 8) - .5) * .20; o.su = o.sv = 1.1; };

/* ---------- 一块地 ---------- */
export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inR = (u, v, [a, b, c, d]) => u > a && u < b && v > c && v < d;
export const inSpot = (S, u, v, k = 1.15) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
export const rimOut = (u, v) => u > 19.9 || Math.abs(v) > 48.2; // 最外一圈
export const blocks = (S, u, v, H = .5) => S.some(p => { const d = u - p.u, e = Math.abs(v - p.v); if (p.el < .42) { const D = Math.min(4.2, (H + .12) / Math.tan(p.el)), t = d / D; return d > -.12 && t < 1 && e < (p.rv + .75) * Math.sqrt(1 - .75 * t * t) + (noise(u * 1.4, 3, v * 1.4) - .5) * .5; } return Math.hypot(d / p.ru, e / p.rv) < 1.12 || (e < p.rv + .25 && d > 0 && d < p.ru + H * .95 + .15); });
const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.0;
// o：spots 能凑近看的地方，raw 改地势，tint 改颜色，build 摆东西，keep(u,v) 小于 1 就少长草木，dye2 改水色，trees 树多少倍，steam 0 不要公共的蒸汽，spotSnow 0 凑近看的地方不铺雪
// 所有地块的近景：长树长草时连隔壁的视线也让开
const EVERY = [];
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], R = all(k)[r];
  const spots = (o.spots || []).map(p => ({ ru: .5, rv: .75, h: 1.4, el: .72, ...p, v: c + p.v, stand: p.stand ? [p.stand[0], c + p.stand[1]] : [Math.min(R[1] - .5, p.u + 1.1), c + p.v] }));
  const raw = (x, z, u, v) => { const h = land(x, z, u, v); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; };
  for (const p of spots) if (p.rim === undefined) { p.rim = p.under ? raw(...XZ(p.u, p.v), p.u, p.v) : Math.max(raw(...XZ(p.u, p.v), p.u, p.v), fill(p.u, p.v)); p.rim += p.lift || 0; }
  EVERY.push(...spots);
  return { id, name, k, c, start, spots, lights: [], raw, tint: (x, y, z, ny, lv, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; return mix(a, o.tint(a, x, y, z, ny, u, v, v - c), o.hard ? 1 : sm(.1, 1.8, inner(R, x, z, u, v))); }, grain, dry: 1, fill: o.fill || fill, dye: o.dye || dye, lift: [.8, .3, .2][r], soft: null, smoky: 1, R, build: function* (g, h, w) { if (o.build) yield* o.build(g, h, w, c, R, spots); yield* skin(g, h, w, R, spots, o); } };
}

/* ---------- 摆东西的帮手 ---------- */
export const plant = (R, S, n, max, ok, f, H = .3) => scatter(R, n, max, (x, z, y, u, v) => { if (blocks(S, u, v, H) || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
export const bx = (q, x, y, z, w, h, d, c, sp = .024, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).box(w, h, d, m(c, c.map(v => v * .90)), sp).out();
export const ob = (q, x, y, z, a, b, c, col, sp = .022, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).ball(a, b, c, m(col, col.map(v => v * .88)), sp).out();
export const stone = (h, u, v, r, c = COL.rock, f = .6) => { const [x, z] = XZ(u, v), y = height(x, z); h.in(x, y + r * f * .35, z, rr(0, 3), rr(-.2, .2)).ball(r, r * f, r * rr(.7, 1.1), m(c, c.map(q => q * .86)), .036).out(); };
// 竖着的一面墙：col(x, y) 给颜色，返回空就不画。cap 是墙顶往后盖多深
export function* face(h, u0, v0, W, y0, y1, col, sp = .024, cap = 0, capc = COL.granite) { const [X, Z] = XZ(u0, v0); h.in(X, 0, Z, YAW); let n = 0; for (let x = -W + sp / 2; x < W; x += sp) { if (++n % 8 === 0) yield; for (let y = y0 + sp / 2; y < y1; y += sp) { const q = col(x, y); if (!q) continue; const k = rr(.96, 1.04); h.push(x, y, .03 + (q[3] || 0), 0, 0, 1, 1, 0, 0, sp * .85, sp * .85, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } for (let z = 0; z > -cap; z -= sp) { const k = rr(.95, 1.05); h.push(x, y1 + .004, z, 0, 1, 0, 1, 0, 0, sp * .85, sp * .85, capc[0] * k, capc[1] * k, capc[2] * k, 0, K.BODY, 0); } } h.out(); }
// 一团热气：从 (x,y,z) 升起来，R 多粗，H 升多高，a 多浓，c 颜色
export const puff = (h, x, y, z, R = .5, H = 1.6, a = .16, c = [232, 236, 238], drift = .3) => h.push(x, y, z, a, 1, rr(.10, .20), drift * rr(.6, 1.3), 0, -drift * rr(.2, .6), R, R * .9, ...c, 0, K.STEAM, H / 3);
export const bubbles = (h, x, y, z, n, R = .05, H = 1.0) => { for (let i = 0; i < n; i++) h.push(x + rr(-R, R), y, z + rr(-R, R), 0, 1, 0, 0, 0, 1, rr(.008, .016), rr(.008, .016), 214, 236, 244, 1, K.STEAM, H * rr(.7, 1) / 3); };
// 贴着水面往低处淌的一道光：方向 (du, dv)，淌 l 米
export const flow = (h, u, v, du, dv, l = .5, w = .02, c = [250, 246, 230]) => { const [x, z] = XZ(u, v), [X, Z] = XZ(u + du, v + dv), q = Math.hypot(X - x, Z - z) || 1; h.push(x, height(x, z) + .035, z, 0, 1, 0, (X - x) / q, 0, (Z - z) / q, .05, w, ...c, 0, K.FLOW, l); };
// 有雪的日子才有的一片雪；winter(w, f) 里头画的东西只在有雪时出现
export const winter = (w, f) => { for (const [a, b] of SNOWS) { w.when(a, b); f(); w.when(); } };
export const summer = (w, f, a = .285, b = .86) => { w.when(a, b); f(); w.when(); };
export const GRASS = [[104, 146, 62], [190, 202, 100]], GOLD = [[178, 150, 84], [236, 206, 128]], SEDGE = [[84, 136, 62], [164, 194, 88]];
export const tuft = (w, x, z, H, n, [c0, c1], lie = .35, W = .014, o = {}) => { const y = (o.y ?? height(x, z)) - .02; for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.6, 1.1), S = Math.max(3, Math.round(l / .06)), b = lie * rr(.4, 1.3), X = x + Math.cos(a) * .05 * (o.r || 1), Z = z + Math.sin(a) * .05 * (o.r || 1), k = rr(.9, 1.08); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(X + Math.cos(a) * b * l * f * f, y + l * f * (1 - .25 * b * f), Z + Math.sin(a) * b * l * f * f, 0, 1, 0, Math.cos(a) * b * f, 1, Math.sin(a) * b * f, l / S * .6, W * (1.2 - .5 * f), lerp(c0[0], c1[0], f) * k, lerp(c0[1], c1[1], f) * k, lerp(c0[2], c1[2], f) * k, 1, K.LEAF, .25 * f); } } };
// 随季节换色的一丛草：夏天绿，秋天黄，冬天枯着
export const grass = (w, x, z, H, n) => { w.when(.30, .68); tuft(w, x, z, H, n, GRASS); w.when(); for (const [a, b] of [[.68, 0], [0, .30]]) { w.when(a, b); tuft(w, x, z, H * .85, Math.ceil(n * .8), GOLD, .5); w.when(); } };
/* ---------- 树 ---------- */
export const BARK = m([126, 112, 98], [88, 78, 70], { grain: .2, f: 4 }), BIRCH = m([226, 222, 212], [150, 144, 138], { grain: .3, f: 5 });
// 树的品种：夏天、秋天的颜色。g 冒芽，t 开始变色（这两个随便写）；q 是 [夏叶没了, 秋叶落光]，只能是十五分之几（when 的第二个数按十五分之一取整）。keep 是冬天还挂着的枯叶
const T15 = k => k / 15;
export const KIND = {
  oak: { leaf: [84, 128, 58], fall: [186, 92, 50], fall2: [150, 80, 46], g: MD(4, 24), t: MD(10, 14), q: [12, 14], keep: [150, 112, 76] }, maple: { leaf: [92, 142, 62], fall: [226, 78, 44], fall2: [238, 146, 52], g: MD(4, 12), t: MD(9, 22), q: [11, 13], bud: [206, 92, 78] },
  norway: { leaf: [74, 118, 56], fall: [234, 196, 66], fall2: [214, 176, 60], g: MD(4, 14), t: MD(10, 12), q: [12, 13], bud: [190, 206, 92] }, beech: { leaf: [98, 146, 70], fall: [212, 148, 66], fall2: [188, 122, 60], g: MD(4, 22), t: MD(10, 10), q: [12, 13], keep: [206, 172, 124], bark: m([168, 166, 162], [140, 138, 136], { grain: .1 }) },
  willow: { leaf: [138, 170, 78], fall: [222, 206, 92], fall2: [204, 184, 84], g: MD(3, 30), t: MD(10, 14), q: [12, 14], bud: [214, 206, 96] }, birch: { leaf: [122, 162, 76], fall: [240, 206, 80], fall2: [226, 184, 70], g: MD(4, 16), t: MD(9, 24), q: [11, 13], bark: BIRCH }
};
const clump = (w, x, y, z, rx, ry, n0, c, o = {}) => { const n = Math.round(n0 * 1.7); for (let i = 0; i < n; i++) { const b = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - b * b), a = i * 2.4 + x, r = rr(.72, 1.05), k = (.80 + .26 * b) * rr(.88, 1.10), e = o.s || .055; if (b < (o.low ?? -.7) || (o.thin && rnd() < o.thin)) continue; const C2 = o.c2 && rnd() < .4 ? o.c2 : c; w.push(x + Math.cos(a) * q * rx * r, y + b * ry * r, z + Math.sin(a) * q * rx * r, Math.cos(a) * q, b + .3, Math.sin(a) * q, -Math.sin(a), 0, Math.cos(a), e, e * .92, C2[0] * k, C2[1] * k, C2[2] * k, 1, K.LEAF, .05); } };
// 凑近看时镜头压得低，前面的草木只要高过视线就不种
const sight = (u, v, H, wide) => { let y = null; return EVERY.some(p => { const d = u - p.u; if (p.el > .5 || d < -.1 || d > 16 || Math.abs(v - p.v) > p.rv + wide) return false; y ??= Math.max(land(...XZ(u, v), u, v), fill(u, v)); return y + H * 1.08 > p.rim - .85 + d * Math.tan(p.el); }); };
const bar = (u, v, H) => MARKS.some(q => Math.hypot(u - q[0], v - q[1]) < q[2]) || blocks(EVERY, u, v, Math.min(2.6, H)) || sight(u, v, H, H > 1.5 ? .25 + H * .42 : .15 + H * .5);
// 一棵阔叶树：id 是 KIND 里的品种，H 多高。春天冒芽、夏天绿、秋天变色、冬天光着
export function broad(h, w, u, v, H, id = 'oak', o = {}) {
  if (!o.force && bar(u, v, H)) return; const q = { ...KIND[id], ...o }, [x, z] = XZ(u, v), y = (o.y ?? height(x, z)) - .1, r = o.r || .05 + H * .028, R = o.crown || H * .36, bk = q.bark || BARK, fk = o.fork || .38, l = o.lean || [rr(-.05, .05) * H, rr(-.05, .05) * H]; limb(h, [[x, y, z], [x + l[0] * .3, y + H * fk * .5, z + l[1] * .3], [x + l[0] * .6, y + H * fk, z + l[1] * .6]], r * 1.15, r * .8, bk, .045); if (!o.free) SOLID.push({ x, z, r: r + .05 });
  const N = o.n || 7, A = [x + l[0] * .6, y + H * fk * .95, z + l[1] * .6], tips = []; for (let i = 0; i < N; i++) { const a = i * 2.4 + u, e = i === N - 1 ? .08 : rr(.55, .9), X = x + l[0] + Math.cos(a) * R * e, Z = z + l[1] + Math.sin(a) * R * e, Y = y + H * lerp(.60, .92, 1 - e * .85) + rr(-.08, .08); limb(h, [A, [lerp(A[0], X, .5), lerp(A[1], Y, .62), lerp(A[2], Z, .5)], [X, Y, Z]], r * .5, .022, bk, .05); for (let j = 0; j < 2; j++) { const b = a + rr(-1.2, 1.2), L = R * rr(.25, .45); limb(h, [[lerp(A[0], X, .75), lerp(A[1], Y, .82), lerp(A[2], Z, .75)], [X + Math.cos(b) * L, Y + rr(0, .3) * R, Z + Math.sin(b) * L]], .028, .014, bk, .05); } tips.push([X, Y, Z, R * rr(.46, .60)]); }
  const put = (c, k, p = {}) => { for (const [X, Y, Z, s] of tips) clump(w, X, Y, Z, s, s * .70, Math.round(s * s * 300 * k * (o.thick || 1)) + 5, c, { s: .072, low: -.8, ...p }); };
  const [q0, q1] = q.q.map(T15), e = q.g < .28 ? T15(5) : T15(6); w.when(q.g, T15(5)); put(q.bud || [186, 190, 104], .32, { s: .05 }); w.when(Math.max(T15(5), q.g + .03) - (q.g < .28 ? .03 : 0), T15(6)); put(mix([184, 202, 98], q.leaf, .4), .7); w.when(e - .03, q0); put(q.leaf, 1); w.when(q.t, T15(q.q[1])); put(q.fall, .9, { c2: q.fall2 }); if (q.keep) for (const [a, b] of [[q1, 0], [0, T15(5)]]) { w.when(a, b); put(q.keep, .07); } w.when();
  winter(w, () => { for (const [X, Y, Z, s] of tips) for (let i = 0; i < 9; i++) { const a = i * 2.4, e = s * Math.sqrt(i / 9); w.push(X + Math.cos(a) * e, Y + rr(-.02, .08), Z + Math.sin(a) * e, 0, 1, 0, 1, 0, 0, .06, .05, ...COL.snow, 1, K.LEAF, .03); } }); return tips;
}
// 白松和铁杉：一年到头绿着，冬天压雪
export function pine(h, w, u, v, H, o = {}) { if (!o.force && bar(u, v, H)) return; const [x, z] = XZ(u, v), y = (o.y ?? height(x, z)) - .1, at = f => [x, y + H * f, z]; limb(h, [at(0), at(.5), at(.97)], .05 + H * .014, .025, BARK, .05); if (!o.free) SOLID.push({ x, z, r: .14 }); const N = Math.round(H * 2.2), y0 = o.low ?? .25; for (let i = 0; i < N; i++) { const f = lerp(y0, 1, i / (N - 1)), q = H * .24 * (1.10 - f) + .10; for (let j = 0; j < 3; j++) { const A = i * 2.4 + u + j * 2.09, X = x + Math.cos(A) * q * .62, Z = z + Math.sin(A) * q * .62, s = q * .56, c = (o.c || [70, 116, 74]).map(t => t * (.84 + .28 * f)); clump(w, X, y + H * f, Z, s, s * .5, Math.round(s * s * 280) + 7, c, { s: .062 }); winter(w, () => clump(w, X, y + H * f + s * .36, Z, s * .85, s * .32, Math.round(s * s * 130) + 4, COL.snow, { low: .1, s: .062 })); } } }
// 岸边的灌木：一团团，春夏绿，秋天红，冬天剩细枝
export const bush = (w, u, v, s = .5, c = [104, 146, 66], f = [204, 92, 58]) => { if (bar(u, v, s * 1.4)) return; const [x, z] = XZ(u, v), y = height(x, z), n = Math.round(s * s * 260) + 8, put = (q, k, e) => { for (let i = 0; i < 3; i++) clump(w, x + Math.cos(i * 2.1 + u) * s * .42, y + s * (.42 + .12 * i), z + Math.sin(i * 2.1 + u) * s * .42, s * .56, s * .46, n * k, q, { s: e }); }; w.when(MD(4, 8), T15(5)); put([176, 198, 98], .5, .05); w.when(T15(5), T15(12)); put(c, 1, .06); w.when(MD(9, 28), T15(13)); put(f, .85, .06); for (const [a, b] of [[T15(13), 0], [0, T15(5)]]) { w.when(a, b); for (let i = 0; i < 9; i++) { const a2 = i * 2.4, L = s * rr(.7, 1.2); for (let j = 1; j < 6; j++) w.push(x + Math.cos(a2) * L * .5 * j / 6, y + L * j / 6, z + Math.sin(a2) * L * .5 * j / 6, 0, 1, 0, 0, 1, 0, .035, .014, 122, 92, 76, 1, K.LEAF, .04); } } w.when(); };
// 香蒲、芦苇：高秆子。冬天是枯黄的
export const reeds = (w, u, v, H, n = 7, c = [116, 152, 72], club = 1) => { if (bar(u, v, H)) return; const [x, z] = XZ(u, v), y0 = Math.max(height(x, z), -.5), put = q => { for (let i = 0; i < n; i++) { const a = i * 2.4 + u * 3, L = H * rr(.7, 1.05), b = rr(.05, .22), S = Math.ceil(L / .11); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(x + Math.cos(a) * (.10 + b * L * f * f), y0 + L * f, z + Math.sin(a) * (.10 + b * L * f * f), 0, .4, 1, Math.cos(a) * b, 1, Math.sin(a) * b, L / S * .56, .021, ...q.map(t => t * (.8 + .3 * f)), 1, K.LEAF, .25 * f); } } if (club) for (let i = 0; i < 2; i++) { const a = i * 3 + u, X = x + Math.cos(a) * .12, Z = z + Math.sin(a) * .12; for (let j = 0; j < 5; j++) w.push(X, y0 + H * .84 + j * .035, Z, 0, 1, 0, 1, 0, 0, .026, .026, 112, 70, 44, 1, K.LEAF, .2); } }; w.when(MD(4, 25), T15(12)); put(c); for (const [a, b] of [[MD(10, 5), 0], [0, T15(5)]]) { w.when(a, b); put([200, 172, 112]); } w.when(); };
export const DEAD = m([176, 164, 148], [130, 118, 104], { grain: .16, f: 3 });
export const fallen = (h, a, b, r = .07, o = {}) => { const p = q => { const [x, z] = XZ(q[0], q[1]); return [x, (q[2] ?? 0) + height(x, z) + r * .8, z]; }, A = p(a), B = p(b); limb(h, [A, A.map((e, i) => (e + B[i]) / 2), B], r, r * .6, o.m || DEAD, .036); };
// 毛石砌的矮墙：P 是一串 [u, v]，H 高，W 半厚
export function* wall(h, P, H = .45, W = .16, c = COL.rock2) { let n = 0; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [e, f] = P[i], L = Math.hypot(e - a, f - b), N = Math.ceil(L / .26); for (let j = 0; j < N; j++) { if (++n % 6 === 0) yield; const t = (j + .5) / N, [x, z] = XZ(lerp(a, e, t), lerp(b, f, t)), y = height(x, z), ry = Math.atan2(XZ(e, f)[0] - XZ(a, b)[0], XZ(e, f)[1] - XZ(a, b)[1]); SOLID.push({ x, z, r: W + .04 }); for (let k = 0; k * .15 < H; k++) { const q = mix(c, noise(j * 3.1, k * 2.3, i) > .55 ? COL.rust : COL.rock, rr(.1, .7)).map(v2 => v2 * rr(.86, 1.08)); h.in(x + rr(-.015, .015), y - .06 + k * .15, z + rr(-.015, .015), ry + rr(-.05, .05)).box(W * 2, .145, .25, m(q, q.map(v2 => v2 * .85)), .036).out(); } } } }

/* ---------- 公园里的东西：喷泉、石台、小桥、亭子、长椅、路灯 ---------- */
const WOOD = m([168, 128, 88], [136, 102, 72], { grain: .16, f: 4 }), IRON = m([58, 66, 64], [44, 50, 50]);
// 喷泉：四月到十一月开着，w 上的水点轻轻晃
const fount = function* (h, w, u, v) { const [x, z] = XZ(u, v); h.in(x, -.06, z).cyl(.20, .24, .16, m(COL.rock2), .05).out(); w.when(MD(4, 20), MD(11, 5)); for (let i = 0; i < 1100; i++) { const a = i * 2.4, k = rnd(), r0 = i % 3 ? 1 : .45, R = r0 * 1.05 * k, H = (i % 3 ? 1.7 : 2.5) * 4 * k * (1 - k) + .06, W = lerp(.045, .085, k); w.push(x + Math.cos(a) * R, H, z + Math.sin(a) * R, Math.cos(a), .6, Math.sin(a), 0, 1, 0, W, W * .8, ...mix([246, 252, 252], [196, 226, 232], rnd()), 1, K.LEAF, .12); } for (let i = 0; i < 260; i++) { const a = rnd() * 6.28, R = rr(.8, 1.7); w.push(x + Math.cos(a) * R, .03, z + Math.sin(a) * R, 0, 1, 0, 1, 0, 0, .05, .03, 232, 244, 244, 1, K.LEAF, .05); } w.when(); yield; };
// 过小沟的小桥：顺着 (du, dv) 的方向，L 长
const bridge = function* (h, u, v, du, dv, L, stoneb) { const q = Math.hypot(du, dv), [x, z] = XZ(u, v), [X, Z] = XZ(u + du / q, v + dv / q), ry = Math.atan2(X - x, Z - z), y = Math.max(height(...XZ(u + du / q * L / 2, v + dv / q * L / 2)), height(...XZ(u - du / q * L / 2, v - dv / q * L / 2))) + .10; h.in(x, y, z, ry); if (stoneb) h.box(1.05, .16, L, m(COL.granite, COL.rock2), .045); else for (let i = 0; i * .17 < L; i++) h.in(0, 0, -L / 2 + .085 + i * .17).box(1.0, .06, .13, WOOD, .038).out(); for (const s of [-.5, .5]) { for (const t of [-.42, 0, .42]) h.in(s, 0, t * L).box(.07, .46, .07, stoneb ? m(COL.rock2) : WOOD, .035).out(); h.in(s, .44, 0).box(.06, .06, L, stoneb ? m(COL.granite) : WOOD, .035).out(); } h.out(); yield; };
export const bench = (h, u, v, ry = 0) => { const [x, z] = XZ(u, v), y = height(x, z); h.in(x, y, z, YAW + ry); h.in(0, .22, 0).box(.86, .05, .26, WOOD, .034).out(); h.in(0, .30, -.14, 0, -.15).box(.86, .24, .04, WOOD, .034).out(); for (const s of [-.34, .34]) h.in(s, -.02, 0).box(.05, .22, .24, IRON, .034).out(); h.out(); SOLID.push({ x, z, r: .4 }); };
export const lamp = (g, h, u, v) => { const [x, z] = XZ(u, v), y = height(x, z); h.in(x, y - .05, z).box(.07, 1.5, .07, IRON, .034).out().in(x, y + 1.58, z).ball(.13, .15, .13, m([250, 240, 206]), .036).out().in(x, y + 1.71, z).box(.24, .05, .24, IRON, .034).out(); SOLID.push({ x, z, r: .08 }); };
const kiosk = function* (h, u, v) { const [x, z] = XZ(u, v), y = height(x, z); h.in(x, y, z, YAW); for (const a of [-.75, .75]) for (const b of [-.55, .55]) h.in(a, -.05, b).box(.11, 1.36, .11, WOOD, .04).out(); for (let i = 0; i < 6; i++) h.in(0, 1.29 + i * .095, 0).box(2.0 - i * .32, .10, 1.6 - i * .26, m([98, 116, 104], [78, 94, 86]), .05).out(); yield; h.in(0, .30, -.40).box(1.2, .07, .26, WOOD, .04).out().out(); SOLID.push({ x, z, r: .9 }); };
// 1936 年的石头看台：一道弯墙朝着水，三根旗杆
const stand = function* (h, u, v) { for (let i = 0; i < 26; i++) for (let j = 0; j < 15; j++) { const a = (i + .5) / 26 * 3.7 - 1.85 + 3.1416, r = .14 + j * .145, U = u + Math.cos(a) * r, V = v + Math.sin(a) * r, [x, z] = XZ(U, V); h.push(x, height(x, z) + .03, z, 0, 1, 0, 1, 0, 0, .10, .10, ...mix(COL.granite, COL.rock, noise(i, j, 2)), 0, K.BODY, 0); } yield; const P = []; for (let i = 0; i <= 14; i++) { const a = 3.1416 - 1.75 + 3.5 * i / 14; P.push([u + Math.cos(a) * 2.35, v + Math.sin(a) * 2.35]); } yield* wall(h, P, .50, .15); for (const k of [-1, 0, 1]) { const [x, z] = XZ(u + 1.35, v + k * 1.25), y = height(x, z), H = k ? 3.5 : 4.0; h.in(x, y, z).box(.065, H, .065, m([236, 238, 238]), .034).out().in(x, y + H + .06, z).ball(.08, .08, .08, m([222, 182, 86]), .034).out().in(x, y - .04, z).box(.34, .28, .34, m(COL.granite), .045).out(); } yield; };
const steps = function* (h, u, v, n, du, y0, dy) { for (let i = 0; i < n; i++) { const [x, z] = XZ(u + du * i, v); h.in(x, y0 + dy * i, z, YAW).box(1.5, .20, .34, m(mix(COL.granite, COL.rock, rnd()), COL.rock2), .045).out(); } yield; };
const cross = (() => { const A = []; for (const P of PATHS) for (let i = 1; i < P.length; i++) for (let t = 0; t < 1; t += .02) { const u = lerp(P[i - 1][0], P[i][0], t), v = lerp(P[i - 1][1], P[i][1], t), d = rillD(u, v); const q = A.find(a => Math.hypot(a.u - u, a.v - v) < 2.2); if (d < .5 && (!q || d < q.d)) { const o = { u, v, d, du: P[i][0] - P[i - 1][0], dv: P[i][1] - P[i - 1][1] }; q ? Object.assign(q, o) : A.push(o); } } return A; })();
// [u, v, 让开多远, 画法]
const MARKS = [...FOUNT.map(p => [...p, 1.6, (g, h, w) => fount(h, w, ...p)]), [...STAND, 3.6, (g, h) => stand(h, ...STAND)], ...KIOSK.map(p => [...p, 1.9, (g, h) => kiosk(h, ...p)]), ...cross.map((q, i) => [q.u, q.v, 1.4, (g, h) => bridge(h, q.u, q.v, q.du, q.dv, 1.9, i === 0)]),
  [-8, DAM - .3, .5, (g, h) => wall(h, [[-17.5, DAM - .2], [-12.4, DAM - .35], [-7.5, DAM - .3], [-2.5, DAM + .3]], .34, .17)],
  ...[[9.3, -29], [10.4, -11.5], [10.6, 3], [15.8, 19.5], [1.8, 42.6], [-12, -45.6], [-19.6, -26]].map(([u, v]) => [u, v, .7, function* (g, h) { bench(h, u, v); }]), ...[[8.9, -34], [9.8, -20.5], [9.4, -4], [13.2, 12.4], [17.6, 29.5], [5.6, 37.5], [-6.4, 45.6], [-15.4, -42.4]].map(([u, v]) => [u, v, .6, function* (g, h) { lamp(g, h, u, v); }]),
  [9.9, 10.6, 1.3, (g, h) => steps(h, 9.0, 10.6, 5, .30, -.24, .13)]];

/* ---------- 地皮：树、草、雪、冰、岸边的石头 ---------- */
function* skin(g, h, w, R, S, o) {
  for (const q of MARKS) if (inR(q[0], q[1], R) && !(o.marks === 0)) { yield* q[3](g, h, w); yield; }
  let q = 0; const keep = o.keep || (() => 1), P = [], F0 = o.fill || fill;
  if (o.trees !== 0) for (let i = 0; i < 1800 && P.length < 15 * (o.trees ?? 1); i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .4, R[1] - .4), v = rr(R[2] + .4, R[3] - .4), F = forestM(u, v), d = shoreD(u, v), lone = F < .3 && d > 1.6 && noise(u * .4 + 8, 2, v * .4) > .62; if ((F < .5 && !lone) || d < 1.1 || pathD(u, v) < 1.1 || rillD(u, v) < .9 || rnd() > keep(u, v) || P.some(([a, b]) => Math.hypot(a - u, b - v) < (lone ? 2.8 : 1.7)) || bar(u, v, 3.4)) continue; P.push([u, v]); const t = rnd(), H = rr(2.6, 4.2) * (lone ? .85 : 1); if (t < .13 && !lone) pine(h, w, u, v, H * 1.12); else broad(h, w, u, v, H, t < .46 ? 'oak' : t < .68 ? 'maple' : t < .84 ? 'norway' : t < .93 ? 'beech' : 'birch'); }
  // 草
  for (let i = 0, t = 0; i < 3600 && t < 130; i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .1, R[1] - .1), v = rr(R[2] + .1, R[3] - .1), d = shoreD(u, v); if (d < .35 || pathD(u, v) < .85 || rnd() > keep(u, v) || F0(u, v) > -8 || bar(u, v, .4) || (d > 1.8 && forestM(u, v) > .4 ? rnd() > .25 : noise(u * .5 + 3, 9, v * .5) < .44)) continue; const [x, z] = XZ(u, v); grass(w, x, z, d < 1.4 ? rr(.26, .44) : rr(.12, .22), 6); t++; }
  // 岸边：灌木、香蒲、条石
  for (let i = 0, t = 0; i < 900 && t < 26; i++) { if (++q % 40 === 0) yield; const u = rr(R[0] + .2, R[1] - .2), v = rr(R[2] + .2, R[3] - .2), d = shoreD(u, v), n = noise(u * .35 + 12, 5, v * .35); if (Math.abs(d) > 1 || pathD(u, v) < .8 || rnd() > keep(u, v)) continue; if (d > .2 && n > .52) { bush(w, u, v, rr(.3, .55), n > .64 ? [86, 134, 62] : [116, 154, 72]); t++; } else if (d < .1 && d > -.7 && n < .40) { reeds(w, u, v, rr(.8, 1.35)); t++; } else if (d > -.2 && d < .3 && !bar(u, v, .3) && rnd() < .5) { stone(h, u, v, rr(.10, .24), rnd() < .5 ? COL.rock : COL.granite); t++; } }
  // 雪和冰：一格一格盖上，冬天才有
  const B = .15; for (let u = R[0] + B / 2; u < R[1]; u += B) { if (++q % 2 === 0) yield; for (let v = R[2] + B / 2; v < R[3]; v += B) { const f = F0(u, v), near = inSpot(S, u, v, 1.15), [x, z] = XZ(u, v), n = noise(u * .5 + 4, 2, v * .5) * .6 + .4 * noise(u * 1.9, 7, v * 1.9); if (f > -8 && height(x, z) <= f + .03) { if (o.ice === 0 || (near && o.spotIce === 0) || openW(u, v) > n || rillD(u, v) < .5) continue; const c = mix(COL.ice, COL.snow, near ? .1 : sm(.48, .68, n)).map(k => k * rr(.985, 1.01)); for (const [a, b] of [[ICES[0][0] + .035 * n, 0], [0, ICES[1][1] - .05 * n]]) { w.when(a, b); w.push(x, f + (near ? .016 : .035), z, 0, 1, 0, .707, 0, .707, .108, .108, ...c, 1, K.LEAF, 0); w.when(); } continue; } if (near && o.spotSnow === 0) continue; const y = height(x, z); if (Math.abs(height(...XZ(u, v + .2)) - y) > .3 || Math.abs(height(...XZ(u + .2, v)) - y) > .3) continue; const p = pathD(u, v) < .6; for (const [a, b] of [[SNOWS[0][0] + .04 * n + (p ? .02 : 0), 0], [0, SNOWS[1][1] - .06 * (1 - n) - (p ? .05 : 0)]]) { w.when(a, b); w.push(x, y + (near ? .014 : .055), z, 0, 1, 0, .707, 0, .707, .108, .108, ...COL.snow, 1, K.LEAF, 0); w.when(); } } }
  // 秋天的落叶
  for (let i = 0; i < 900; i++) { if (++q % 40 === 0) yield; const u = rr(R[0], R[1]), v = rr(R[2], R[3]), f = F0(u, v); if (inSpot(S, u, v, 1) || shoreD(u, v) < -2.4 || rnd() > .3 + forestM(u, v)) continue; const [x, z] = XZ(u, v), a = rr(0, 6.28), c = [[214, 92, 48], [232, 172, 66], [172, 98, 54], [226, 138, 56]][rnd() * 4 | 0]; w.when(MD(10, 10) + rnd() * .07, SNOWS[0][0] + .03); w.push(x, (f > -8 ? f + .03 : height(x, z) + .035), z, 0, 1, 0, Math.cos(a), 0, Math.sin(a), rr(.04, .065), .045, ...c, 1, K.LEAF, 0); w.when(); }
  // 夏末水边的藻花：一片片绿
  if (o.bloom !== 0) for (let i = 0; i < 1500; i++) { if (++q % 40 === 0) yield; const u = rr(R[0], R[1]), v = rr(R[2], R[3]), d = shoreD(u, v); if (d > -.05 || d < -3.2 || inSpot(S, u, v, 1.15) || noise(u * .45 + 30, 3, v * .45) < .50 + .10 * sm(-.8, -3, d)) continue; const [x, z] = XZ(u, v), k = rr(.88, 1.1); w.when(MD(7, 20) + rnd() * .04, MD(9, 25) + rnd() * .03); w.push(x, .028, z, 0, 1, 0, 1, 0, 0, rr(.05, .085), rr(.05, .085), 126 * k, 168 * k, 66 * k, 1, K.LEAF, 0); w.when(); }
}
// 冬天没冻上的地方：北岸进水那一带（照 2016 年 12 月的照片）和小沟口
export const openW = (u, v) => Math.max(sm(3.4, 1.2, Math.hypot(u + 10.5, v - 36.4)), sm(1.8, .6, rillD(u, v)));
