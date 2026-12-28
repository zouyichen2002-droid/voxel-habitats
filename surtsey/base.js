// 叙尔特塞岛共用的东西：岛的高低、海岸、年份怎么改样子、岩石和沙的颜色、只有这儿有的几样草木。
// u 朝镜头（朝海），v 朝右。海面一直是 0。左边低、是沙，右边高、是崖；后头两座凝灰岩山。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, fbm, sm } from '../engine/splat.js';
import { XZ, UV, height, pool, clamp, lerp, mix, SOLID, ZONES } from '../engine/coast.js';
import { scatter } from '../engine/growth.js';
import { limb } from '../engine/land.js';
import { year, at, step, START } from './years.js';
export { XZ, UV, height, pool, lerp, mix, clamp, SOLID, ZONES, scatter, rnd, rr, noise, fbm, sm, K, Cloud, limb, THREE, year, at, step, START };
export const C = k => -42 + 14 * k, YAW = Math.PI / 4;
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .10, f: 9, ...o });
const line = (A, u) => { if (u <= A[0][0]) return A[0][1]; for (let i = 1; i < A.length; i++) if (u < A[i][0]) { const [a, b] = A[i - 1], [c, d] = A[i], t = (u - a) / (c - a); return b + (d - b) * t * t * (3 - 2 * t); } return A[A.length - 1][1]; };

/* ---------- 海岸 ---------- */
const FRONT = [[-49, 7.6], [-44, 8.8], [-38, 11.6], [-34, 12.6], [-28, 15.6], [-19, 14.9], [-11, 13.4], [-6, 13.6], [0, 12.4], [6, 13.0], [13, 12.8], [18, 11.4], [22, 9.8], [28, 8.4], [34, 9.0], [38, 9.7], [43, 9.0], [46, 6]], SIDE = [[-21, 45.6], [-14, 44.9], [-8, 45.5], [.2, 45.2], [1.5, 44.6], [2.1, 40.2], [6, 40.0], [11, 41]];
const SPIT = [[7, -42.4], [12, -41.6], [16.4, -39.6], [18.6, -36.8]];
const seg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = clamp(((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y)); return [Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t), t]; };
const spitD = (u, v) => { if (v > -31 || u < 3) return -9; let b = -9; for (let i = 1; i < SPIT.length; i++) { const [d, t] = seg([u, v], SPIT[i - 1], SPIT[i]); b = Math.max(b, lerp(3.0 - .55 * i, 2.45 - .55 * i, t) - d); } return b; };
export const hard = (u, v) => Math.max(sm(17.5, 22.5, v), sm(38, 41, v)); // 1 是崖，0 是滩
// 离海边多远（米）。正的在岸上，负的在海里
export const shore = (u, v) => { const n = (fbm(u * .32 + 8, 2, v * .32) - .5) * 2.0, a = line(FRONT, v) + n - u, b = line(SIDE, u) + n * .8 - v; return Math.max(Math.min(a, b), spitD(u, v) + n * .25); };

/* ---------- 山。A 在右，B 在左，都朝镜头这边缺一块，好看见里头 ---------- */
export const CONE = { a: { u: -14.8, v: 14, r: 4.9, R: 10.6, back: 5.4, front: 3.6, bot: 2.75 }, b: { u: -14.6, v: -15.2, r: 5.2, R: 11.6, back: 5.2, front: 3.4, bot: 2.55 } };
export const WALL = { v: -.4, W: 5.0, u: -13.6, top: 4.7, bot: 2.1 }; // 两座山中间那面风啃出来的凝灰岩墙，朝镜头
const cone = (q, P, u, v) => { const a = u - q.u, b = v - q.v, d0 = Math.hypot(a, b); if (d0 > q.R * 1.2) return P; const d = d0 * (1 + (fbm(u * .3 + q.v, 3, v * .3) - .5) * .26), f = a / (d0 || 1), top = lerp(q.back, q.front, sm(-.35, .85, f)) + (noise(u * .7, 2, v * .7) - .5) * .4; if (d < q.r) return lerp(q.bot + (noise(u * .9, 5, v * .9) - .5) * .12, top, Math.pow(sm(.30, 1.02, d / q.r), 1.15)); const t = clamp((d - q.r) / (q.R - q.r)); return Math.max(P, P + (top - P) * Math.pow(1 - t, 1.55)); };
const wallW = v => sm(WALL.W + 1.5, WALL.W - .6, Math.abs(v - WALL.v)), wallU = v => WALL.u + .5 * Math.sin(v * .9 + 1) + .55 * (noise(v * .8, 3, 1) - .5);
// 冲沟：左后头一整面山坡，雨水冲出一道一道
export const gullyD = (u, v) => { const x = v + .9 * Math.sin(u * .34) + (noise(u * .3, 4, v * .2) - .5) * 1.6, t = x / 2.7; return Math.abs(t - Math.round(t)) * 2; }; // 0 在沟底，1 在梁上
const mass = (P, u, v) => { const w = sm(-24.5, -31, v + (u + 14) * .25); if (!w || u > -5) return P; const k = sm(-6.2, -20.5, u + (noise(v * .25, 6, 2) - .5) * 3), h = 3.2 * Math.pow(k, 1.25), g = (1 - sm(0, .62, gullyD(u, v))) * .62 * sm(0, .18, k) * sm(1.0, .75, k); return P + w * Math.max(0, h - g); };
const hills = (P, u, v) => { let h = mass(cone(CONE.b, cone(CONE.a, P, u, v), u, v), u, v); const w = wallW(v); if (w) { const f = u - wallU(v); h = f < 0 ? Math.max(h, lerp(h, WALL.top + (fbm(u * .5, 2, v * .5) - .5) * .9 + .16 * Math.min(4.5, Math.max(0, -f - 1)), w)) : f < .75 ? Math.max(h, lerp(h, lerp(WALL.top, WALL.bot, f / .75), w)) : h; } return h; };

/* ---------- 熔岩 ---------- */
// 一股一股叠着的熔岩：前沿是一道坎，面上一道道绳子
const lobe = (u, v) => { const q = fbm(u * .115 + 3.1, 7, v * .10 + 1.7), r = fbm(u * .20 + 20, 9, v * .17); return .34 * sm(.40, .425, q) + .40 * sm(.52, .545, q) + .34 * sm(.62, .645, q) + .30 * sm(.55, .575, r) - .30; };
export const ropeA = (u, v) => { const a = (fbm(u * .16 + 2, 1, v * .16) - .5) * 5, x = u * Math.cos(a * .35) + 1.5 * noise(u * .3, 5, v * .42) + .9 * Math.sin(v * .75 + a); return [x * 5.4, x * 16]; }; // 大绳子和小绳子的相位
export const lavaM = (u, v) => 1 - Math.max(sandM(u, v), sm(.10, .45, tuffH(u, v))); // 是不是熔岩
const ropes = (u, v) => { const [a, b] = ropeA(u, v), p = sm(.36, .55, fbm(u * .22 + 40, 3, v * .22)); return p * (.085 * Math.sin(a) + .025 * Math.sin(b)); };
const w2 = (u, v) => (fbm(u * .26 + 5, 8, v * .26) - .5) * 5;
export const sandM = (u, v) => { const w = w2(u, v); return Math.max(sm(6.3, 8.2, u + w * .55 + .10 * Math.max(0, v + 24)) * sm(6, 1, v + w), sm(-29, -37, v + w - (u - 7) * .35) * sm(3.2, 6, u + w * .4)); };
const flat0 = (u, v) => lerp(.92, 2.55, sm(-24, 24, v)) + .95 * sm(5, -11, u) + (fbm(u * .13 + 9, 3, v * .13) - .5) * .7 + 1.0 * sm(17, 26, v) * sm(2, -12, u); // 右后头是盾形的熔岩台
export const plain = (u, v) => { const s = sandM(u, v), P = flat0(u, v); return lerp(P + lobe(u, v) + ropes(u, v), .92 + .16 * noise(u * .3, 3, v * .3), s); };
export const duneM = (u, v) => sm(-36, -33, v) * sm(-17, -21, v) * sm(8.2, 9.6, u) * sm(14, 12, u) * sm(.42, .66, fbm(u * .34 + 3, 7, v * .30)) * 1.5; // 海滨的小沙丘在哪儿
export const MOUND = [[1974, .10], [1982, .24], [1991, .42], [2002, .66], [2013, 1]]; // 滨麦沙丘：哪一年堆到 2020 年的几成
export const mound = (u, v, y = 2020) => { const d = Math.min(1, duneM(u, v)); if (d < .03) return 0; let k = 0; for (const [a, b] of MOUND) if (y >= a) k = b; return .85 * d * k; }; // 沙丘比平地高多少米。height() 里没有它，摆在丘上的东西自己加上
export const tuffH = (u, v) => u > -1.5 ? 0 : hills(2, u, v) - 2; // 山比平地高出多少

/* ---------- 留好的剖面。u 是切面那条线，朝镜头；top 墙顶，bot 墙脚 ---------- */
export const CUTS = { tube: { u: -10.2, v: 28.2, W: 4.4, top: 4.2, bot: 2.0, back: 3.4, front: 2.0 }, drill: { u: -9.8, v: -28.4, W: 3.4, top: 3.75, bot: 1.10, back: 1.6, front: 2.2 }, soil: { u: -.4, v: -.4, W: 3.0, top: 2.30, bot: .72, back: 1.6, front: 1.9 } };
export const TUBE = { v: 28.6, r: 1.25, deep: 4.2 }; // 洞口中间在哪、半宽、往里多深。洞是真的凹进去的，顶上盖着石头
export const TANK = { u: 12.4, v: 28.0, W: 2.5, back: 2.3, top: 1.70, bot: -.16 }; // 立在海里的一块切下来的海，前面这一面看得见水和礁石
export const reefY = b => .22 + .20 * Math.exp(-(((b + 1.4) / .4) ** 2)) + .16 * Math.exp(-(((b + .6) / .3) ** 2)) + 1.02 * sm(-.1, 2.1, b) + .05 * Math.sin(b * 7); // 礁石在切面上多高，b 是离正中多远
const cuts = (h, u, v) => { for (const k in CUTS) { const q = CUTS[k], b = Math.abs(v - q.v); if (b > q.W + 1.6 || u < q.u - q.back - 2.2 || u > q.u + q.front + 2.4) continue; const a = sm(q.W + 1.4, q.W + .1, b), e = u - q.u; if (e <= 0) h = lerp(h, q.top + (noise(u * 1.2, 4, v * 1.2) - .5) * .10, a * sm(-q.back - 2, -q.back + .2, e)); else h = lerp(h, e < .3 ? lerp(q.top, q.bot, e / .3) : q.bot + (noise(u, 2, v) - .5) * .06, sm(q.W + .5, q.W + .1, b) * sm(q.front + 2.2, q.front, e)); if (k === 'tube' && e <= .3 && e > -TUBE.deep) { const c = Math.abs(v - TUBE.v); if (c < TUBE.r) h = q.bot + .06 + .25 * Math.pow(c / TUBE.r, 3) + .05 * -e; } } return h; };
const tank = (h, u, v) => { if (u < TANK.u - 3.2 || u > TANK.u + 2.6 || Math.abs(v - TANK.v) > TANK.W + 1) return h; const e = u - TANK.u, b = Math.abs(v - TANK.v); if (e <= .04 && e > -TANK.back && b < TANK.W) return TANK.top; return e > 0 ? lerp(h, Math.max(h, TANK.bot), sm(2.5, 1.7, e) * sm(TANK.W + 1, TANK.W + .3, b)) : h; };
export const inCut = (u, v, p = .4) => { for (const k in CUTS) { const q = CUTS[k]; if (Math.abs(v - q.v) < q.W + p && u > q.u - .1 && u < q.u + q.front + 1.4) return k; } return Math.abs(v - TUBE.v) < TUBE.r + .1 && u <= CUTS.tube.u && u > CUTS.tube.u - TUBE.deep ? 'tube' : null; };
export const inTank = (u, v, p = 0) => Math.abs(v - TANK.v) < TANK.W + p && u > TANK.u - TANK.back - p && u < TANK.u + .1 + p;

/* ---------- 1993 年的水泥停机坪。岛上没有天然的淡水洼，只有这块水泥上积得住雨 ---------- */
export const PAD = { u: .2, v: -28.2, ru: 2.4, rv: 3.1, y: 0 }; // 半边长，水泥面多高
PAD.y = +(flat0(PAD.u, PAD.v) + .30).toFixed(2);
export const padD = (u, v) => Math.max(Math.abs(u - PAD.u) - PAD.ru, Math.abs(v - PAD.v) - PAD.rv); // 离水泥边多远，负的在上面
export const POOLS = { p1: { id: 'p1', u: PAD.u + .3, v: PAD.v + .2, ru: 1.5, rv: 2.2, d: .10, y: PAD.y - .035 } };
export const rho = (q, u, v) => Math.hypot((u - q.u) / q.ru, (v - q.v) / q.rv) * (1 + (noise(u * 1.3 + q.v, 4, v * 1.3) - .5) * .4), level = id => POOLS[id]?.y ?? -9;
export const inPool = (u, v) => { const q = POOLS.p1; if (padD(u, v) > 0) return null; const d = rho(q, u, v); return d < 1.3 ? [q, d] : null; };
export const fill = (u, v) => { const p = inPool(u, v); return p && p[1] < 1.12 ? p[0].y : -9; };

/* ---------- 地势 ---------- */
// 没有海的时候这里多高，早年的岛也照它往外伸
export const inland = (u, v) => { let P = hills(plain(u, v), u, v); const e = padD(u, v); if (e < 1.5) { const p = inPool(u, v); P = e > 0 ? lerp(PAD.y - .08, P, sm(.05, 1.5, e)) : PAD.y - (p && p[1] < 1 ? POOLS.p1.d * (1 - Math.pow(p[1], 4)) : 0); } return P; };
const bedY = (u, v, d) => { const n = fbm(u * .4 + 3, 5, v * .4) - .5, c = hard(u, v), a = d > -2.6 ? -.17 + n * .34 : lerp(-.2, -1.95, sm(-2.6, -5.2, d)) + n * .9, b = -Math.min(1.95, .06 - d * .20) + n * .25; return lerp(b, a, c); };
export const land = (x, z, u, v) => {
  const d = shore(u, v), P = inland(u, v); let h;
  if (d >= 6) h = P; else if (d <= 0) h = bedY(u, v, d); else { const c = hard(u, v), b = lerp(-.06, P, Math.pow(sm(0, 5.6, d), .85)), k = lerp(-.17, P, sm(.02, .62, d)); h = lerp(b, k, c); }
  return tank(cuts(h, u, v), u, v);
};
export const flat = (h, u, v, list) => { for (const [a, b, r0, r1, y] of list) { const d = Math.hypot(u - a, v - b); if (d < r1) h = lerp(h, y, sm(r1, r0, d)); } return h; };
// 自己地里再切一道小剖面：线在 u0，v 从 v0-W 到 v0+W，后面垫到 top（写 null 就不垫），前面挖到 bot
export const cut = (h, u, v, u0, v0, W, top, bot, back = 1.0, front = 1.3) => { const a = sm(W + .4, W, Math.abs(v - v0)); if (!a) return h; if (u <= u0) return top === null ? h : lerp(h, top, a * sm(u0 - back - .8, u0 - back, u)); const e = sm(u0 - .02, u0 + .32, u); return Math.min(h, lerp(h, bot, a * e * sm(u0 + front + 1.1, u0 + front, u))); };

/* ---------- 年份：哪儿什么时候变绿 ---------- */
const G0 = [[0, 10.0, 6.6, 11.0], [-1.2, 41.0, 3.4, 4.6]]; // 两片绿地：[中心 u, v, 半径 u, v]。大的是海鸥的，小的在崖边的鸟那块
// 0 在绿地正中，1 在最外头。[多远, 哪一片]
export const padG = (u, v) => { const e = padD(u, v); return e >= 0 && e < .75 + 1.1 * noise(u * .8 + 2, 3, v * .8); }; // 停机坪边上那一圈肥草
export const greenR = (u, v) => { let b = 9, i = 0; G0.forEach(([a, c, p, q], j) => { const d = Math.hypot((u - a) / p, (v - c) / q) + (fbm(u * .30 + 7, 4, v * .30) - .5) * .85; if (d < b) { b = d; i = j; } }); return [b, i]; };
export const greenY = (u, v) => { const [r, i] = greenR(u, v), e = padD(u, v); if (e < 0) return 9999; if (padG(u, v)) return 1997 + 9 * e; return r > 1 ? 9999 : i ? lerp(1996, 2016, sm(.2, 1, r)) : lerp(1984.6, 2016, Math.pow(clamp(r), 1.25)); }; // 这儿哪一年变绿。没绿过的是 9999
export const isGreen = (u, v) => greenR(u, v)[0] < 1 || padG(u, v);
export const mossM = (u, v) => sm(33, 37, v + w2(u, v) * .5) * sm(-4, -7, u + w2(u, v) * .3) * sm(.54, .60, fbm(u * .42 + 60, 5, v * .42)); // 右后头的苔藓
export const lichM = (u, v) => sm(-34, -36.5, v + w2(u, v) * .3) * sm(6.5, 4, u) * sm(-8.5, -6.5, u) * sm(.50, .56, fbm(u * .42 + 30, 6, v * .42)); // 左边石面上的地衣

/* ---------- 颜色 ---------- */
export const COL = { lava: [50, 49, 58], lava2: [96, 94, 106], pit: [28, 27, 35], rust: [112, 66, 54], tuff: [168, 124, 88], tuff2: [188, 150, 112], tuff3: [122, 84, 60], ash: [92, 86, 88], ash2: [120, 112, 110], sand: [130, 120, 112], sand2: [110, 102, 98], wet: [76, 72, 74], dark: [100, 95, 94], green: [78, 136, 58], green2: [104, 154, 66], green3: [58, 112, 52], moss: [126, 138, 76], moss2: [100, 118, 66], lichen: [206, 210, 190], soil: [74, 56, 46], sulf: [240, 226, 150], white: [246, 242, 232], sandb: [76, 72, 78], conc: [182, 184, 186], weed: [122, 96, 44], cobble: [138, 134, 150] };
// 熔岩：高的地方发亮，凹的发黑，绳纹一明一暗，坎子前头锈红
export const lavac = (u, v, y, ny) => { const [a, b] = ropeA(u, v), p = sm(.36, .55, fbm(u * .22 + 40, 3, v * .22)), l = lobe(u, v) + .30, n = fbm(u * .5 + 4, 2, v * .5); let c = mix(COL.lava, COL.lava2, clamp(.10 + l * .42 + (n - .5) * .8)); c = mix(c, Math.sin(a) > .15 ? [122, 120, 134] : COL.pit, p * (.26 + .30 * Math.abs(Math.sin(a)))); c = mix(c, Math.sin(b) > .3 ? [128, 126, 140] : COL.pit, p * .20); if (ny < .80) c = mix(c, COL.pit, .72); return mix(c, COL.rust, sm(.70, .80, noise(u * .42 + 9, 5, v * .42)) * .5); };
// 凝灰岩：一层一层，按高低走。cut 是切开的墙，层看得更清
export const tuffc = (u, v, y, ny) => { const w = y * 5.2 + .8 * Math.sin(v * .5 + u * .2) + 1.2 * noise(u * .4, 1, v * .4), i = Math.floor(w), f = w - i, n = noise(i * 3.7, 2, 5), a = fbm(u * .2 + 2, 3, v * .2); let c = mix(COL.tuff, COL.tuff2, sm(.42, .66, a) * .8); c = mix(c, n > .62 ? COL.tuff2 : n < .36 ? COL.tuff3 : COL.tuff, ny < .86 ? .62 : .22); if (f < .16 && ny < .9) c = mix(c, COL.tuff3, .55); return c; };
export const sandc = (u, v, y, ny) => { const a = fbm(u * .2 + 3, 2, v * .2), k = sm(-26, -10, v); let c = mix(COL.sand, COL.sand2, sm(.42, .64, a)); c = mix(c, COL.dark, k * .62); const r = Math.sin((u + .5 * Math.sin(v * .5) + a * 3) * 8); return mix(c, r > .2 ? [152, 142, 130] : COL.sand2, .14 * (1 - k)); };
export const greenc = (u, v) => { const a = fbm(u * .32 + 3, 6, v * .32), b = noise(u * .9 + 5, 2, v * .9); let c = mix(COL.green, COL.green2, sm(.42, .62, a)); return mix(c, COL.green3, sm(.60, .72, b) * .7); };
// 切面上的颜色。y 多高，b 离正中多远。每块地都可以在自己的 tint 里盖掉
export const FACE = {
  soil: (y, b) => { const t = CUTS.soil.top - y + .04 * Math.sin(b * 2.3) + .03 * Math.sin(b * 5), k = sm(-.5, .5, b); return t < .10 ? (k > .5 ? COL.green : COL.sandb) : t < .10 + .32 * k ? COL.soil : t < .10 + .50 * k ? [106, 84, 66] : t < .86 ? (Math.sin(b * 2 + y * 22) > .7 ? [98, 92, 94] : COL.sandb) : Math.sin(b * 3 + y * 9) > .8 ? COL.lava2 : COL.lava; },
  tube: (y, b) => { const t = CUTS.tube.top - y, i = Math.floor((t + .06 * Math.sin(b * 1.6)) / .36), f = (t + .06 * Math.sin(b * 1.6)) / .36 - i; return f < .2 ? COL.rust : i % 2 ? COL.lava2 : COL.lava; },
  drill: (y, b) => { const t = (CUTS.drill.top - y) / (CUTS.drill.top - CUTS.drill.bot); return t < .32 ? mix(COL.tuff2, COL.tuff, sm(.4, .6, noise(b, y * 7, 3))) : t < .74 ? (Math.floor(y * 9 + .3 * Math.sin(b * 2)) % 3 ? COL.tuff : COL.tuff3) : noise(b * 2, y * 5, 1) > .5 ? [118, 116, 122] : [94, 94, 104]; }
};
const tankc = (u, v, y, ny) => { const b = v - TANK.v, r = reefY(b); if (ny > .85 && y > TANK.top - .12) return noise(u * 3, 1, v * 1.2) > .62 ? [56, 98, 130] : [22, 58, 94]; if (y > r) return mix([34, 88, 130], [12, 42, 84], clamp((TANK.top - y) / 1.3)); if (b > .05 && r - y < .20) return y > .98 ? [190, 142, 54] : y > .66 ? [120, 92, 48] : y > .36 ? [172, 60, 72] : noise(b * 5, y * 6, 1) > .5 ? [240, 234, 224] : COL.lava; return noise(b * 2.4, y * 3, 5) > .55 ? COL.lava2 : COL.lava; };
export function ground(x, y, z, ny, u, v) {
  if (inTank(u, v, .12)) return tankc(u, v, y, ny);
  for (const k in CUTS) { const q = CUTS[k]; if (Math.abs(v - q.v) < q.W + .45 && u > q.u - .06 && u < q.u + .42 && y > q.bot + .08 && ny < .85) return k === 'tube' && Math.abs(v - TUBE.v) < TUBE.r ? COL.pit : FACE[k](y, v - q.v, u); }
  if (inCut(u, v, 0) === 'tube' && u <= CUTS.tube.u) return mix(COL.pit, COL.rust, noise(u * 2, 1, v * 2) > .6 ? .5 : .1);
  const d = shore(u, v), n = noise(u * 1.9, 6, v * 1.9), hd = hard(u, v), sd = sandM(u, v), T = tuffH(u, v);
  if (y < -.05 && d < .9) { // 海底：崖那边是黑石头带褐藻，滩那边是沙
    const e = sm(-.2, -1.6, y); let c = mix(mix(COL.sand2, COL.wet, n), mix(COL.lava, COL.weed, sm(.46, .6, fbm(u * .5, 4, v * .5))), Math.max(hd, sm(-4, 6, v) * .7)); return mix(c, [54, 84, 104], e * .55); }
  if (hd > .5 && d < 1.15 && ny < .82) { const t = y * 2.3 + .25 * Math.sin(v * 1.1), i = Math.floor(t); return t - i < .16 ? COL.rust : noise(i * 2.1, v * .5, 3) > .5 ? COL.lava2 : COL.lava; } // 崖面：一层一层的熔岩
  let c = lavac(u, v, y, ny); if (sd > .02) c = mix(c, sandc(u, v, y, ny), sd);
  if (T > .06) { c = mix(c, tuffc(u, v, y, ny), sm(.08, .42, T + (n - .5) * .25)); const g = u < -5 && v < -26 ? 1 - sm(.12, .5, gullyD(u, v)) : 0; if (g) c = mix(c, COL.tuff3, g * .75 * sm(.2, .6, T)); }
  if (T <= .3) { // 沙地和熔岩上的绿
    const G = padG(u, v) ? .5 : greenR(u, v)[0]; if (G < 1 && !inCut(u, v, .1)) c = mix(c, greenc(u, v), sm(1, .93, G) * sm(.55, .74, ny)); }
  const mo = mossM(u, v); if (mo > .02) c = mix(c, mix(COL.moss, COL.moss2, sm(.4, .65, n)), mo * .95 * sm(.60, .8, ny)); const li = lichM(u, v); if (li > .02) c = mix(c, n > .55 ? [176, 188, 160] : COL.lichen, li * .8);
  // 滩：越靠水越湿；中间一段是圆石头
  if (d < 6 && hd < .9) { const co = sm(4, 8, v) * sm(5.6, 3.6, d + n); if (co) c = mix(c, mix(COL.cobble, [106, 104, 122], n), co * .9); if (y < .22 && sd > .3) c = mix(c, COL.wet, sm(.22, .0, y) * .85); }
  const e = padD(u, v); if (e < 0) return mix(COL.conc, Math.abs(((v - PAD.v) / 1.55 + 9.5) % 1 - .5) > .47 ? [120, 124, 128] : [158, 162, 164], n > .6 ? .8 : Math.abs(((v - PAD.v) / 1.55 + 9.5) % 1 - .5) > .47 ? .8 : .25 * n);
  // B 山口里头：热气熏过的，发白发黄
  const s = Math.hypot(u - CONE.b.u, v - CONE.b.v); if (s < 4.6) c = mix(c, n > .55 ? COL.sulf : COL.white, sm(.56, .66, fbm(u * .55 + 9, 3, v * .55)) * sm(4.6, 3.2, s) * .75);
  const a = Math.hypot(u - CONE.a.u, v - CONE.a.v); if (a < 3) c = mix(c, lavac(u, v, y, 1), sm(3, 2.2, a)); // A 山口底下是一潭冷了的熔岩
  return c;
}
export const grain = (o, x, z) => { o.bx = (noise(x * 8, 3, z * 8) - .5) * .22; o.bz = (noise(x * 8 + 40, 3, z * 8) - .5) * .22; o.su = o.sv = 1.1; };

/* ---------- 一块地 ---------- */
export const all = k => [0, 1, 2].map(r => [-21 + 14 * r, -7 + 14 * r, C(k) - 7, C(k) + 7]);
export const inSpot = (S, u, v, k = 1.15) => S.some(p => Math.hypot((u - p.u) / p.ru, (v - p.v) / p.rv) < k);
export const inner = ([u0, u1, v0, v1], x, z, u, v) => Math.min(u - u0, u1 - u, v - v0, v1 - v) + (fbm(x * .55 + 60, 4, z * .55) - .5) * 3.0;
// 高 H 的东西长在这儿，会不会挡住能凑近看的地方
export const blocks = (S, u, v, H = .5) => S.some(p => { const d = u - p.u, e = Math.abs(v - p.v), hw = p.h * .82; if (Math.hypot(d / p.ru, e / p.rv) < 1.2 || Math.hypot(d, e) < p.h * .45) return true; const D = Math.min(6, (H + .3) / Math.tan(p.el) + .5); return d > -.1 && d < D && e < Math.max(p.rv, hw * .8) + .3; });
/* zone(编号, 名字, 第几排, 第几列, o)。o 里：
   start [u 坐标, 离这块地中线多远]，spots [{ id, name, u, v（离中线多远）, ru, rv, h, el, rim?, y?, pad?, edge?, lift?, on? }]
   raw(h, x, z, u, v, b) 改高低，tint(c, x, y, z, ny, u, v, b) 改颜色（离边两米以内淡回公共底色；hard: 1 不淡）
   *build(g, h, w, c, R, S) 摆东西；meadow 草密几成、gulls 站几只鸥、rocks 圆石几块、plants 海滨植物几丛、cobble 卵石几颗、seals 躺几头海豹、kelp 海带几棵，都可以改，写 0 就是不要 */
export function zone(id, name, r, k, o) {
  const c = C(k), start = [o.start?.[0] ?? -14 + 14 * r, c + (o.start?.[1] ?? 0)], R = all(k)[r];
  const spots = (o.spots || []).map(p => ({ ru: .5, rv: .75, h: 1.4, el: .72, ...p, v: c + p.v, stand: [Math.min(R[1] - .5, p.u + 1.1), c + p.v] }));
  let FL; const lv = (h, u, v) => { FL ||= [...(o.flat || []), ...(o.spots || []).filter(p => p.pad).map(p => [p.u, p.v, p.pad, p.pad + (p.edge ?? .8), p.y])].map(([a, b, r0 = .75, r1 = 1.5, y]) => [a, c + b, r0, r1, y ?? land(...XZ(a, c + b), a, c + b)]); return flat(h, u, v, FL); };
  const raw = (x, z, u, v) => { const h = lv(land(x, z, u, v), u, v); return o.raw ? o.raw(h, x, z, u, v, v - c) : h; };
  for (const p of spots) if (p.rim === undefined) { const h = raw(...XZ(p.u, p.v), p.u, p.v); p.rim = +((p.on ? Math.max(level(p.on), h) : Math.max(h, p.under ? -9 : 0)) + (p.lift || 0)).toFixed(3); }
  // 站的地方水一深，画面就潜下去，看不见水面。站位都挪到最近的浅处或岸上；剖面跟前的不许站到墙顶上去
  for (const p of spots) { const ok = (u, v) => { const h = raw(...XZ(u, v), u, v); return h > -.30 && h < p.rim + 1.2; }; if (ok(...p.stand)) continue; let bd = 1e9, bs = null; for (let u = R[0] + .5; u < R[1]; u += .4) for (let v = c - 6.5; v < c + 6.6; v += .4) { const d = Math.hypot(u - p.u, v - p.v); if (d < bd && ok(u, v)) { bd = d; bs = [u, v]; } } if (bs) p.stand = bs; }
  return { id, name, k, c, start, spots, lights: o.lights || [], raw, tint: (x, y, z, ny, l, u, v) => { const a = ground(x, y, z, ny, u, v); if (!o.tint) return a; const t = o.tint(a, x, y, z, ny, u, v, v - c); return t ? mix(a, t, o.hard ? 1 : sm(.1, 1.8, inner(R, x, z, u, v))) : a; }, grain, fill, lift: [1.5, .7, .5][r], soft: null, smoky: 1, R, build: function* (g, h, w) { NOW = spots; if (o.build) yield* o.build(g, h, w, c, R, spots); yield* skin(h, w, R, spots, r, c, k, o); yield* before(h, R, o); } };
}

/* ---------- 摆东西的帮手 ---------- */
let NOW = []; const bar = (u, v, H) => blocks(NOW, u, v, Math.min(2.6, H));
export const plant = (R, S, n, max, ok, f, H = .3) => scatter(R, n, max, (x, z, y, u, v) => { if (blocks(S, u, v, H) || !ok(x, z, y, u, v)) return 0; f(x, z, y, u, v); return 1; });
export const bx = (q, x, y, z, w, h, d, c, sp = .024, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).box(w, h, d, m(c, c.map(v => v * .90)), sp).out();
export const ob = (q, x, y, z, a, b, c, col, sp = .022, ry = 0, rx = 0, rz = 0) => q.in(x, y, z, ry, rx, rz).ball(a, b, c, m(col, col.map(v => v * .88)), sp).out();
export const stone = (h, u, v, r, c = COL.cobble, f = .62) => { const [x, z] = XZ(u, v), y = height(x, z); h.in(x, y + r * f * .45, z, rr(0, 3), rr(-.2, .2)).ball(r, r * f, r * rr(.75, 1.1), m(c, c.map(q => q * .84)), .036).out(); };
// 带棱角的熔岩块
export const block = (h, u, v, r, c = COL.lava2) => { const [x, z] = XZ(u, v), y = height(x, z); bx(h, x, y + r * .15, z, r * 1.5, r * 1.1, r * 1.3, c, .036, rr(0, 3), rr(-.3, .3), rr(-.3, .3)); };
// 草丛：一根根细叶子。c0 根上的颜色，c1 尖上的
export const tuft = (w, x, z, H, n, c0, c1, lie = .35, W = .013, o = {}) => { const y = (o.y ?? height(x, z)) - .02; for (let i = 0; i < n; i++) { const a = rr(0, 6.28), l = H * rr(.6, 1.1), S = Math.max(3, Math.round(l / .06)), b = lie * rr(.4, 1.3), X = x + Math.cos(a) * .05 * (o.r || 1), Z = z + Math.sin(a) * .05 * (o.r || 1), k = rr(.9, 1.08); for (let j = 0; j < S; j++) { const f = (j + .5) / S; w.push(X + (Math.cos(a) * b + .16) * l * f * f, y + l * f * (1 - .25 * b * f), Z + (Math.sin(a) * b - .16) * l * f * f, 0, 1, 0, Math.cos(a) * b * f, 1, Math.sin(a) * b * f, l / S * .6, W * (1.2 - .5 * f), lerp(c0[0], c1[0], f) * k, lerp(c0[1], c1[1], f) * k, lerp(c0[2], c1[2], f) * k, 1, K.LEAF, .3 * f); } } };
export const GRASS = [[66, 118, 48], [128, 168, 80]], LYME = [[110, 156, 118], [186, 206, 138]], SEDGE = GRASS;
// 一团叶子。n 片
export const clump = (w, x, y, z, rx, ry, n0, c, o = {}) => { const n = Math.round(n0 * (o.s ? 1 : 1.7)); for (let i = 0; i < n; i++) { const b = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - b * b), a = i * 2.4 + x, r = rr(.72, 1.05), k = (.80 + .26 * b) * rr(.88, 1.10), e = o.s || .052; if (b < (o.low ?? -.7)) continue; w.push(x + Math.cos(a) * q * rx * r, y + b * ry * r, z + Math.sin(a) * q * rx * r, Math.cos(a) * q, b + .3, Math.sin(a) * q, -Math.sin(a), 0, Math.cos(a), e, e * .92, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, o.sway ?? .06); } };
// 贴地的一团：苔藓、地衣。hgt 鼓起来多高
export const cushion = (w, x, z, r, c = COL.moss, hgt = .06, n = 1) => { const N = Math.round(r * r * 900 * n) + 5; for (let i = 0; i < N; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / N), X = x + Math.cos(a) * q * r, Z = z + Math.sin(a) * q * r * .8, k = rr(.86, 1.10) * (1.05 - .15 * q); w.push(X, height(X, Z) + hgt * (1.1 - q * q * .8), Z, 0, 1, 0, 1, 0, 0, .034, .034, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .01); } };
const buds = (w, x, z, r, n, c, up, s = .026) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + x, q = r * Math.sqrt((i + .5) / n) * .9, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; w.push(X, height(X, Z) + up, Z, 0, 1, 0, 1, 0, 0, s, s, ...c, 1, K.LEAF, .05); } };
/* 岛上的几样草木。x、z 是世界坐标，s 大小。出现的年份在外面用 w.when(at(年)) 包 */
export const honck = (h, w, x, z, s = 1) => { const r = .30 * s; cushion(w, x, z, r, [132, 186, 84], .10 * s); cushion(w, x, z, r * .7, [160, 208, 96], .15 * s); buds(w, x, z, r, 9, [252, 252, 232], .17 * s); }; // 海滨蚤缀：肉乎乎一大垫，小白花
export const lyme = (h, w, x, z, s = 1, y0) => { tuft(w, x, z, .62 * s, Math.round(16 * s) + 4, ...LYME, .45, .017, { y: y0 }); for (let i = 0; i < 3; i++) { const X = x + rr(-.1, .1), Z = z + rr(-.1, .1), y = y0 ?? height(X, Z); for (let j = 0; j < 7; j++) w.push(X, y + .66 * s * (.55 + j * .075), Z, 0, 1, 0, 0, 1, 0, .034, .022, 226, 204, 130, 1, K.LEAF, .3); } }; // 滨麦：高高的蓝绿叶子，麦穗
export const rocket = (h, w, x, z, s = 1) => { clump(w, x, height(x, z) + .10 * s, z, .17 * s, .12 * s, 34, [112, 168, 88], { s: .034 }); buds(w, x, z, .16 * s, 7, [214, 160, 220], .24 * s); }; // 海芥菜：淡紫的小花
export const oyster = (h, w, x, z, s = 1) => { cushion(w, x, z, .24 * s, [138, 184, 172], .06); buds(w, x, z, .24 * s, 10, [96, 140, 232], .12, .022); }; // 滨紫草：灰蓝的叶子，蓝花，贴着沙
export const scurvy = (h, w, x, z, s = 1) => { clump(w, x, height(x, z) + .07 * s, z, .15 * s, .09 * s, 26, [74, 148, 62], { s: .032 }); buds(w, x, z, .15 * s, 9, [255, 255, 250], .18 * s); }; // 岩荠：一团白花
export const butter = (h, w, x, z, s = 1) => { tuft(w, x, z, .20 * s, 8, ...GRASS); buds(w, x, z, .14 * s, 5, [238, 202, 66], .26 * s); }; // 毛茛
export const sorrel = (h, w, x, z, s = 1) => { tuft(w, x, z, .20 * s, 6, [96, 140, 64], [120, 160, 76]); tuft(w, x, z, .40 * s, 4, [150, 90, 66], [214, 92, 74], .12, .016); }; // 酸模：红穗子
// 柳丛：矮，往四面趴。kind：tea 茶叶柳，woolly 毛柳（灰白），dwarf 草柳（贴地）
export const WILLOW = { tea: { c: [92, 146, 68], H: .24 }, woolly: { c: [158, 176, 142], H: .20 }, dwarf: { c: [92, 160, 76], H: .16 } };
export const willow = (h, w, u, v, kind = 'tea', s = 1, o = {}) => { const q = WILLOW[kind], [x, z] = XZ(u, v), y = height(x, z) - .04, H = q.H * s, R = Math.max(.34 * s, H * .9), n = o.n || 8, wd = m([146, 98, 68], [112, 76, 56]); if (!o.free && bar(u, v, H)) return; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rr(-.3, .3), l = R * rr(.5, 1), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l, Y = height(X, Z) + H * rr(.55, 1); limb(h, [[x, y, z], [(x + X) / 2, lerp(y, Y, .62), (z + Z) / 2], [X, Y, Z]], .024, .013, wd, .036); const r = Math.max(.09, H * .24); clump(w, X, Y, Z, r * 1.2, r * .8, Math.round(r * r * 1000) + 10, q.c, { s: .042, sway: .14 }); clump(w, (x + X) / 2, lerp(y, Y, .7), (z + Z) / 2, r, r * .7, 10, q.c.map(t => t * .84), { s: .04, sway: .1 }); } };
// 海带、礁石上的藻
export const kelp = (w, x, z, H = .9, c = [150, 110, 44]) => { const y = height(x, z); for (let i = 0; i < 5; i++) { const a = i * 1.257 + x, L = H * rr(.7, 1.1); for (let j = 0; j < 14; j++) { const f = j / 13, k = rr(.85, 1.1); w.push(x + Math.cos(a) * L * .7 * f * f, y + L * (f - .35 * f * f), z + Math.sin(a) * L * .7 * f * f, Math.cos(a), .5, Math.sin(a), Math.cos(a) * f, 1 - f * .7, Math.sin(a) * f, .05, .04 * (1.2 - f), c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .3 * f); } } };
/* 站着不动的动物，远看就是一个个小白点、小黑点。头朝 yaw（世界坐标的方向） */
const beast = f => (h, u, v, s = 1, yaw = rr(0, 6.28), y0 = 0) => { const [x, z] = XZ(u, v); h.in(x, height(x, z) + y0, z, yaw); f(h, s); h.out(); };
export const gullS = beast((q, s) => { const W = [250, 250, 248]; ob(q, 0, .20 * s, 0, .09 * s, .085 * s, .19 * s, W, .034); ob(q, 0, .25 * s, -.07 * s, .10 * s, .05 * s, .17 * s, [84, 88, 102], .034); ob(q, 0, .37 * s, .16 * s, .065 * s, .065 * s, .07 * s, W, .034); bx(q, 0, .35 * s, .26 * s, .04 * s, .04, .09 * s, [252, 196, 56], .03); for (const e of [-1, 1]) bx(q, e * .05 * s, .05 * s, 0, .035, .14 * s, .035, [240, 170, 150], .03); }); // 大黑背鸥那样的鸥
export const puffS = beast((q, s) => { ob(q, 0, .15 * s, 0, .075 * s, .11 * s, .08 * s, [36, 36, 46], .03); ob(q, 0, .15 * s, .045 * s, .06 * s, .10 * s, .06 * s, [252, 252, 250], .03); ob(q, 0, .29 * s, .01 * s, .062 * s, .06 * s, .06 * s, [40, 40, 50], .03); ob(q, 0, .29 * s, .045 * s, .05 * s, .045 * s, .04 * s, [240, 238, 232], .03); bx(q, 0, .28 * s, .11 * s, .04, .06 * s, .07 * s, [250, 116, 40], .026); for (const e of [-1, 1]) bx(q, e * .04 * s, .02, .02 * s, .035, .05, .05, [250, 130, 50], .026); }); // 北极海鹦
export const sealS = beast((q, s) => { const c = s < .75 ? [250, 246, 232] : rnd() < .5 ? [132, 132, 142] : [176, 166, 150]; ob(q, 0, .15 * s, 0, .19 * s, .15 * s, .52 * s, c, .036); ob(q, 0, .21 * s, .50 * s, .12 * s, .12 * s, .16 * s, c, .036); ob(q, 0, .19 * s, .64 * s, .07 * s, .06 * s, .06 * s, c.map(t => t * .7), .034); for (const e of [-1, 1]) { ob(q, e * .19 * s, .05 * s, .16 * s, .10 * s, .03 * s, .06 * s, c.map(t => t * .8), .034); ob(q, e * .07 * s, .08 * s, -.58 * s, .05 * s, .03 * s, .12 * s, c.map(t => t * .8), .034); } }); // 灰海豹，s 小于 .75 是白毛崽
export const fulmarS = beast((q, s) => { ob(q, 0, .10 * s, 0, .10 * s, .09 * s, .18 * s, [246, 246, 244], .034); ob(q, 0, .15 * s, -.05 * s, .11 * s, .06 * s, .18 * s, [156, 164, 176], .034); ob(q, 0, .21 * s, .15 * s, .065 * s, .065 * s, .07 * s, [250, 250, 248], .034); bx(q, 0, .20 * s, .23 * s, .04, .04, .06 * s, [206, 184, 110], .03); }); // 蹲着的暴风鹱
export const kittiS = beast((q, s) => { const W = [252, 252, 252]; ob(q, 0, .12 * s, 0, .07 * s, .07 * s, .14 * s, W, .03); ob(q, 0, .16 * s, -.05 * s, .075 * s, .045 * s, .14 * s, [166, 176, 192], .03); bx(q, 0, .15 * s, -.18 * s, .06 * s, .04, .08 * s, [40, 40, 48], .026); ob(q, 0, .24 * s, .10 * s, .055 * s, .055 * s, .055 * s, W, .03); bx(q, 0, .235 * s, .17 * s, .03, .03, .05 * s, [240, 214, 84], .026); }); // 三趾鸥，翅尖黑
export const tystieS = beast((q, s) => { ob(q, 0, .13 * s, 0, .075 * s, .10 * s, .10 * s, [34, 34, 42], .03); ob(q, 0, .25 * s, .06 * s, .05 * s, .05 * s, .06 * s, [34, 34, 42], .03); bx(q, 0, .25 * s, .13 * s, .025, .025, .07 * s, [28, 28, 34], .024); for (const e of [-1, 1]) { bx(q, e * .075 * s, .15 * s, -.01, .025, .06 * s, .08 * s, [250, 250, 250], .024); bx(q, e * .04 * s, .02, .02, .035, .045, .05, [226, 60, 44], .024); } }); // 黑海鸽：一身黑，翅上一块白，红脚
export const nest = (h, u, v, s = 1) => { const [x, z] = XZ(u, v), y = height(x, z); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .15 * s * (.8 + .3 * (i % 3) / 2), k = rr(.85, 1.1); h.push(x + Math.cos(a) * r, y + .04 + .04 * (i % 2), z + Math.sin(a) * r, 0, 1, 0, -Math.sin(a), 0, Math.cos(a), .036, .028, 206 * k, 178 * k, 104 * k, 0, K.BODY, 0); } for (const e of [-1, 0, 1]) ob(h, x + e * .05, y + .06, z + (e ? 0 : .05), .034, .036, .034, [136, 138, 104], .022); };

/* ---------- 每块地面上都有的东西 ---------- */
function* skin(h, w, R, S, r, c, k, o) {
  let q = 0; const go = function* (n, max, f, u0 = R[0] + .1, u1 = R[1] - .1) { let t = 0; for (let i = 0; i < n && t < max; i++) { if (++q % 40 === 0) yield; const u = rr(u0, u1), v = rr(c - 6.9, c + 6.9); if (f(u, v)) t++; } }, clear = (u, v, H = .3) => !blocks(S, u, v, H) && !inCut(u, v, .1) && !inTank(u, v, .3);
  // 绿地：草、花、鸥和窝
  const ME = o.meadow ?? 1; yield* go(5200 * ME, 1050 * ME, (u, v) => { const Y = greenY(u, v); if (Y > 2100 || !clear(u, v, .25) || shore(u, v) < .8) return 0; const [x, z] = XZ(u, v), e = noise(u * .7 + 3, 2, v * .7); w.when(at(Y + 1)); if (e > .70 && rnd() < .6) scurvy(h, w, x, z, rr(.8, 1.2)); else if (e < .28 && rnd() < .3) butter(h, w, x, z); else if (rnd() < .05) sorrel(h, w, x, z); else tuft(w, x, z, rr(.13, .30), 7, ...GRASS, .4, .015); w.when(); return 1; });
  yield* go(500, o.gulls ?? [0, 14, 2][r], (u, v) => { const Y = greenY(u, v); if (Y > 2012 || k === 6 || !clear(u, v, .5) || inSpot(S, u, v, 1.6)) return 0; h.when(at(Math.max(1986, Y))); gullS(h, u, v, rr(1.0, 1.25)); if (rnd() < .5) nest(h, u + .4, v + .3, 1.1); h.when(); return 1; });
  // 滨麦沙丘
  if (r === 2 && k < 3) for (const [a, f] of MOUND) { w.when(at(a)); for (let u = R[0] + .025; u < R[1]; u += .05) { if (++q % 4 === 0) yield; for (let v = R[2] + .025; v < R[3]; v += .05) { const y = mound(u, v) * f; if (y < .04) continue; const [x, z] = XZ(u, v), t = sandc(u, v, 0, 1), e = rr(.96, 1.04); for (const b of f < 1 ? [0] : [0, .05]) w.push(x, height(x, z) + y - b, z, 0, 1, 0, .707, 0, .707, .031, .031, t[0] * e, t[1] * e, t[2] * e, 0, K.BODY, 0); } } } w.when();
  // 沙地上的海滨植物
  yield* go(3000, o.plants ?? 34, (u, v) => { if (sandM(u, v) < .7 || !clear(u, v, .5)) return 0; const d = shore(u, v), [x, z] = XZ(u, v), y = height(x, z), dn = duneM(u, v); if (d < 2.4 || y < .32 || fbm(u * .4 + 2, 4, v * .4) < .46 - dn * .2) return 0; const t = rnd(); if (dn > .22 && t < .8) { for (let i = 0; i < MOUND.length; i++) { w.when(at(MOUND[i][0]), i < 4 ? at(MOUND[i + 1][0]) : 0); lyme(h, w, x, z, .7 + .12 * i, height(x, z) + mound(u, v, MOUND[i][0])); } } else if (t < .72) { w.when(at(rr(1972, 1998))); honck(h, w, x, z, rr(.7, 1.6)); } else if (t < .86) { w.when(at(rr(1968, 1990))); rocket(h, w, x, z, 1.1); } else { w.when(at(rr(1975, 2000))); oyster(h, w, x, z, 1.2); } w.when(); return 1; });
  // 熔岩上零星的：蚤缀、苔藓、碎石
  yield* go(1500, 26, (u, v) => { if (lavaM(u, v) < .8 || isGreen(u, v) || shore(u, v) < 1.5 || padD(u, v) < 0 || !clear(u, v, .2)) return 0; const [x, z] = XZ(u, v), g = greenR(u, v)[0]; if (Math.abs(height(...XZ(u + .3, v)) - height(x, z)) > .25) return 0; if (g < 1.8 && rnd() < .7) { w.when(at(rr(1990, 2012))); rnd() < .5 ? honck(h, w, x, z, rr(.5, .9)) : tuft(w, x, z, .2, 8, ...GRASS); } else { w.when(at(rr(1972, 1990))); cushion(w, x, z, rr(.10, .24), rnd() < .5 ? COL.moss : COL.moss2, .06); } w.when(); return 1; });
  yield* go(700, 22, (u, v) => { if (lavaM(u, v) < .8 || isGreen(u, v) || shore(u, v) < 1 || padD(u, v) < 0 || !clear(u, v, .3)) return 0; block(h, u, v, rr(.06, .17), rnd() < .3 ? COL.rust : rnd() < .5 ? COL.lava2 : COL.lava); return 1; });
  // 苔藓垫子
  yield* go(2600, 240, (u, v) => { if (mossM(u, v) < .5 || !clear(u, v, .2)) return 0; const [x, z] = XZ(u, v); if (Math.abs(height(...XZ(u + .3, v)) - height(x, z)) > .3) return 0; w.when(at(rr(1974, 1992))); cushion(w, x, z, rr(.16, .34), rnd() < .5 ? COL.moss : [148, 160, 86], rr(.06, .13)); w.when(); return 1; });
  // 圆石头：崖脚、圆石滩、沙嘴边上
  yield* go(3000, o.rocks ?? 90, (u, v) => { const d = shore(u, v), hd = hard(u, v), co = v > 3 ? 1 : v < -33 ? .30 : .10; if (hd > .5 ? d > .1 || d < -2.6 : d > 4.6 * co + .6 || d < -1.6 || rnd() > co) return 0; if (!clear(u, v, .5)) return 0; const g = rr(.10, .34) * (hd > .5 ? 1.25 : 1); stone(h, u, v, g, [COL.cobble, [112, 110, 128], [164, 158, 168], [92, 90, 106]][rnd() * 4 | 0], .7); return 1; });
  // 海底：石头和海带
  yield* go(1600, o.kelp ?? 60, (u, v) => { const d = shore(u, v); if (d > -1.8 || v < 0 || !clear(u, v, .4)) return 0; const [x, z] = XZ(u, v); if (rnd() < .45) stone(h, u, v, rr(.14, .4), rnd() < .5 ? COL.lava : COL.weed); else { w.when(at(rr(1967, 1985))); kelp(w, x, z, rr(.5, 1)); w.when(); } return 1; });
  // 熔岩洞的顶：两层石头，前头露一个黑口子
  if (r === 0 && k === 5) { const q0 = CUTS.tube, B = .05; for (let e = -TUBE.deep - .1; e < .16; e += B) { yield; if (e < -2.5 && e > -3.5) continue; for (let b = -TUBE.r - .06; b < TUBE.r + .06; b += B) { const [x, z] = XZ(q0.u + e, TUBE.v + b), top = q0.top + (noise(e * 2, 4, b * 2) - .5) * .12, arch = q0.bot + 1.42 * Math.sqrt(Math.max(0, 1 - (b / (TUBE.r + .1)) ** 2)) + .06, face = e > .06, t0 = lavac(q0.u + e, TUBE.v + b, top, 1); h.push(x, top, z, 0, 1, 0, .707, 0, .707, .031, .031, ...t0, 0, K.BODY, 0); h.push(x, arch, z, 0, -1, 0, .707, 0, .707, .031, .031, ...COL.pit, 0, K.BODY, 0); if (face || (e > -2.55 && e < -2.45) || (e < -3.45 && e > -3.55)) for (let y = arch; y < top; y += B) h.push(x, y, z, .707, 0, .707, 0, 1, 0, .031, .031, ...FACE.tube(y, TUBE.v + b - q0.v), 0, K.BODY, 0); } } }
  // 海豹、暴风鹱
  if (r === 2) yield* go(500, o.seals ?? (k === 3 ? 9 : k === 0 ? 4 : 0), (u, v) => { const d = shore(u, v); if (d < 1.2 || d > 4.6 || sandM(u, v) < .5 || !clear(u, v, .6) || inSpot(S, u, v, 1.6)) return 0; const b = rnd() < .3; h.when(at(rr(1983, 1996))); sealS(h, u, v, b ? .6 : rr(1.0, 1.35)); h.when(); return 1; });
  if (k === 6 && r === 1) yield* go(500, o.fulmars ?? 7, (u, v) => { if (!isGreen(u, v) || !clear(u, v, .5) || inSpot(S, u, v, 1.6)) return 0; h.when(at(rr(1970, 2004))); fulmarS(h, u, v, 1.3); h.when(); return 1; });
}

/* ---------- 从前的样子：盖在上面，到年份就没了 ---------- */
export const OLD = [step(1971), step(1975), step(1981), step(1990), step(2000), step(2012)]; // 被海啃掉的几圈，从外往里各是哪一年没的
const lost = (u, v) => { const d = shore(u, v); if (d > .62 || d < -13 || u > 20.3) return -1; const k = sm(6, 15, v), wd = lerp(4.4, 11.8, k), t = (-d + .62) / wd; if (v > 47.6 || t >= 1 || (k < .5 && d > -.4 && v < 4)) return -1; const n = clamp(1 - t + (noise(u * .5, 3, v * .5) - .5) * .24, 0, .999); return Math.floor(n * OLD.length); }; // 第几圈，-1 就是没有
export const oldTop = (u, v) => { const P = Math.max(.9, inland(u, v)); return lerp(.42, lerp(P, Math.min(P, 1.95 + (P - 2.6) * .15), sm(-.3, -3, shore(u, v))), sm(4, 13, v)); }; // 那时候那儿的地面多高
// 早年的地面是什么颜色、哪一年没的。null 是一直没变
export const early = (u, v) => { const T = tuffH(u, v), n = fbm(u * .3 + 4, 6, v * .3), ash = mix(COL.ash, COL.ash2, sm(.4, .62, n) * .8), W = shore(u, v); if (W < -.05) return null; if (T > .12) { const q = Math.min(Math.hypot(u - CONE.a.u, v - CONE.a.v), Math.hypot(u - CONE.b.u, v - CONE.b.v)) / 12 + (n - .5) * 1.6; return [q < .45 ? 4 / 15 : q < .8 ? 5 / 15 : 6 / 15, ash]; } /* 热的地方先变褐，1971 到 1979 年 */; if (padD(u, v) < 0) return [step(1993), lavac(u, v, 0, 1)]; const Y = greenY(u, v), S = sandM(u, v); if (Y < 2100) return [step(Y), S > .35 ? sandc(u, v, 0, 1) : lavac(u, v, 0, 1)]; if (S > .35) return [step(1967.5), mix(ash, COL.pit, .35)]; if (mossM(u, v) > .3) return [step(1976 + 10 * n), lavac(u, v, 0, 1)]; if (lichM(u, v) > .3) return [step(1974 + 12 * n), lavac(u, v, 0, 1)]; return null; };
export const VENT = { a: [-14.8, 14], b: [-14.6, -15.2] };
// 熔岩往海里流的几条红沟：[u, v] 的折线。最后一段到海边
export const FLOWS = [[[-13.6, 14], [-9, 15.6], [-4, 13], [1, 16.6], [6, 15.2], [10, 18], [14, 17.4], [18, 19.2]], [[-9.6, 16.4], [-5, 22], [0, 25], [5, 24.2], [9.6, 27.4], [13.6, 26.4], [18.4, 28.2]], [[-11, 18], [-7, 29], [-1, 34.4], [4, 35.4], [9, 38.6], [14, 38], [17.6, 39.4]], [[-13, -14.6], [-8, -11.6], [-3, -13], [3, -10.4], [8, -12.4], [13, -10.6], [16, -11.4]], [[-8, -11.6], [-4, -5], [2, -3.2], [7, .4], [12, -.6], [15, .2]]];
// 前三条是右边东口（VENT.a）的，后两条是左边西口（VENT.b）的。[从, 到] 是滑杆上的数：西口 1964 年 4 月到 1965 年 5 月，东口 1966 年 8 月到 1967 年 6 月
export const RED = { a: [.16, 3 / 15], b: [.04, 2 / 15] };
export const whose = (u, v) => { let b = 99, w = 'a'; FLOWS.forEach((F, j) => { for (let i = 1; i < F.length; i++) { const d = seg([u, v], F[i - 1], F[i])[0]; if (d < b) { b = d; w = j < 3 ? 'a' : 'b'; } } }); return w; };
export const flowD = (u, v) => { let b = 9; for (const F of FLOWS) for (let i = 1; i < F.length; i++) b = Math.min(b, seg([u, v], F[i - 1], F[i])[0]); return b + (noise(u * .9, 7, v * .9) - .5) * .5; };
export const hot = (u, v) => { const d = flowD(u, v); return d < .22 ? [255, 214, 84] : d < .42 ? [255, 132, 34] : d < .60 ? [214, 52, 24] : null; };
export const dry = (S, u, v) => S.some(p => !p.wet && Math.hypot((u - p.u) / 1.25, (v - p.v) / 1.75) < 1); // 熔岩绕开能凑近看的地方，写了 wet 的不绕
export const EARLY = 3 / 15; // 滑杆到这儿（1967 年 6 月）熔岩就不红了
// 山口上的烟柱。全景烘焙时直接画进去，thin 是只剩一点白汽；近处由 life/common.js 当会动的东西画，不然看不见的烟会把山口压暗
export const smoke = (k, h, big = .085, thin = 0) => { const [a, b] = VENT[k], s = thin ? .34 : 1, col = thin ? [232, 234, 236] : [84, 80, 86]; for (let i = 0; i < 34; i++) { const f = i / 33, y = 2.7 + 9.5 * f * s, r = (.5 + 1.35 * Math.pow(f, .7)) * s * (.7 + .6 * noise(i * 1.7, 2, 7)), da = -.8 * f + 1.2 * Math.sin(i * 2.4) * f, db = 2.0 * f * f + 1.4 * Math.cos(i * 2.4) * f, [x, z] = XZ(a + da, b + db), n = Math.round(r * r * 1.88 / big / big) + 20; for (let j = 0; j < n; j++) { const e = 1 - 2 * (j + .5) / n, g = Math.sqrt(1 - e * e), A = j * 2.4 + i, t = (.80 + .24 * e) * rr(.92, 1.08) * (.86 + .3 * f); h.push(x + Math.cos(A) * g * r, y + e * r * .8, z + Math.sin(A) * g * r, Math.cos(A) * g, e, Math.sin(A) * g, -Math.sin(A), 0, Math.cos(A), big, big, Math.min(255, col[0] * t), Math.min(255, col[1] * t), Math.min(255, col[2] * t), 0, K.LEAF, 0); } } };
function* before(h, R, o) {
  const B = .1, H = B / 2 * 1.26, P = (x, y, z, nx, ny, nz, tx, ty, tz, c, q = H) => { const k = rr(.93, 1.07); h.push(x, y, z, nx, ny, nz, tx, ty, tz, q, q, c[0] * k, c[1] * k, c[2] * k, 0, K.LEAF, 0); }; let q = 0;
  for (let u = R[0] + B / 2; u < R[1]; u += B) { if (++q % 2 === 0) yield; for (let v = R[2] + B / 2; v < R[3]; v += B) {
    const L = lost(u, v), [x, z] = XZ(u, v);
    if (L >= 0) { const y = oldTop(u, v), g = height(x, z); if (y > g + .08) { h.when(0, OLD[L]); const c = hot(u, v) && L < 9 ? null : lavac(u, v, y, 1); P(x, y, z, 0, 1, 0, .707, 0, .707, c || COL.pit); for (const [a, b] of [[B, 0], [-B, 0], [0, B], [0, -B]]) { const M = lost(u + a, v + b), [X, Z] = XZ(u + a, v + b); if (M >= L || (M < 0 && height(X, Z) > y - .2)) continue; const n = XZ(a / B, b / B), t = XZ(b / B, a / B); for (let e = y - B; e > Math.max(-.25, g - .1); e -= B) { const l = Math.floor(e * 2.3 + .25 * Math.sin(v * 1.1)); P(x, e, z, n[0], 0, n[1], t[0], 0, t[1], noise(l * 2.1, v * .5, 3) > .5 ? COL.lava2 : COL.lava); } } } }
    else if (!inCut(u, v, .1) && !inTank(u, v, .2)) { const thin = sandM(u, v) > .35 && tuffH(u, v) <= .12 && inSpot(NOW, u, v, 1.9), e = early(u, v); if (e) { const y = height(x, z), gx = (height(x + .05, z) - height(x - .05, z)) * 10, gz = (height(x, z + .05) - height(x, z - .05)) * 10, gl = Math.hypot(gx, gz), nl = 1 / Math.sqrt(1 + gl * gl), n = Math.min(9, Math.ceil(1 / nl)); h.when(0, e[0]); const tx = gl ? -gz / gl : .707, tz = gl ? gx / gl : .707; for (let i = 0; i < n; i++) { const t = ((i + .5) / n - .5) * B, X = x + (gl ? gx / gl : 0) * t, Z = z + (gl ? gz / gl : 0) * t; for (const k of thin ? [0] : [.05, .15]) P(X - gx * nl * k, height(X, Z) + nl * k + .01, Z - gz * nl * k, -gx * nl, nl, -gz * nl, tx, 0, tz, e[1], .076); } } }
    const c = tuffH(u, v) < 2 && shore(u, v) > -12.5 && !inCut(u, v, .1) && !dry(NOW, u, v) ? hot(u, v) : null; if (c && (L >= 0 || shore(u, v) > .3)) { const y = (L >= 0 ? Math.max(height(x, z), oldTop(u, v)) : height(x, z)) + .24; h.when(...RED[whose(u, v)]); h.push(x, y, z, 0, 1, 0, .707, 0, .707, .052, .052, ...c, 2, K.GLOW, 0); }
  } }
  // 两个山口喷出来的烟柱，还有口子里的红
  for (const k of ['a', 'b']) { const [a, b] = VENT[k]; if (a < R[0] || a > R[1] || b < R[2] || b > R[3]) continue; for (let i = 0; i < 900; i++) { const A = i * 2.4, r = 2.0 * Math.sqrt(i / 900) + (noise(i, 1, 2) - .5) * .4, [x, z] = XZ(a + Math.cos(A) * r, b + Math.sin(A) * r); h.when(...RED[k]); h.push(x, height(x, z) + .1, z, 0, 1, 0, .707, 0, .707, .052, .052, ...(noise(x * 2, 1, z * 2) > .5 ? [255, 196, 70] : [238, 84, 28]), 2, K.GLOW, 0); }
    if (typeof document === 'undefined') { yield; h.when(...RED[k]); smoke(k, h); if (k === 'b') { h.when(2 / 15, 4 / 15); smoke(k, h, .085, 1); } } }
  h.when();
}
export const tide = () => { }; // 海面不动，留个空的，免得抄来的代码找不到它
