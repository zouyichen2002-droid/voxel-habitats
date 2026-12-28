// 长在石头上、池子里的东西。每个函数铺一块地，隔一会儿 yield 一次。
import { K, rnd, rr, noise, fbm } from './splat.js';
import { XZ, height, normal, pool, near, stick, barn, rocky, mix, lerp } from './coast.js';

export function barnacle(c, r) {
  const h = r * rr(.6, .95), w = rr(.86, 1.06), n = 6; for (let i = 0; i < n; i++) { const a = (i + rnd() * .3) / n * 6.283, x = Math.cos(a), z = Math.sin(a), k = (i % 2 ? .82 : 1) * w; c.push(x * r * .66, h * .5, z * r * .66, x * .72, .69, z * .72, -z, 0, x, r * .72, r * .62, 208 * k, 200 * k, 182 * k, 0, K.HARD, 0); }
  c.push(0, h * .86, 0, 0, 1, 0, 1, 0, 0, r * .34, r * .24, 92, 82, 78, 0, K.HARD, 0);
}
export function shell(c, L, half, sp, k = K.HARD) { // 一片贻贝壳，合页在 -z 端
  const W = L * .25, D = L * .20, nu = Math.max(4, Math.round(L / sp)), nv = Math.max(3, Math.round(W * 2.6 / sp));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const t = (i + .5) / nu, w = Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), .7), a = (j + .5) / nv * Math.PI, x = -Math.cos(a) * W * w, y = Math.sin(a) * D * w * half, z = (t - .5) * L, e = Math.sin(a); let nx = -Math.cos(a) / W, ny = Math.sin(a) * half / D; const l = Math.hypot(nx, ny); const m = t < .2 ? [122, 104, 104] : t > .86 ? [38, 42, 62] : e < .3 ? [70, 76, 104] : [36, 40, 60], q = .94 + .12 * Math.sin(t * 17) + rnd() * .08; c.push(x, y, z, nx / l, ny / l, 0, 0, 0, 1, L / nu * .78, W * 2.3 / nv, m[0] * q, m[1] * q, m[2] * q, 0, k, 0); }
}
// 在 [u0,u1]×[v0,v1] 里随机试 tries 次，最多长 max 个
export function* scatter(R, tries, max, f) { const [u0, u1, v0, v1] = R; for (let i = 0, n = 0; i < tries && n < max; i++) { if (i % 60 === 0) yield; const u = rr(u0, u1), v = rr(v0, v1), [x, z] = XZ(u, v); if (f(x, z, height(x, z), u, v)) n++; } }

// 藤壶：成片长，片与片之间留空
export const barnacles = (h, R, tries, max) => scatter(R, tries, max, (x, z, y) => { if (pool(x, z) > y - .01 || barn(x, y, z) < .5 || !rocky(x, z)) return 0; stick(h, x, z, -.001, rr(0, 6), c => barnacle(c, rr(.010, .020) * (y < .55 ? 1.12 : .85))); return 1; });
// 贻贝床：贴着石壁一只挤一只，下边界很齐
export const mussels = (h, R, tries, max, mask) => scatter(R, tries, max, (x, z, y) => { if (mask(x, y, z) < .5) return 0; const L = rr(.055, .088), dir = Math.PI / 4 + rr(-.6, .6) + (rnd() < .2 ? 1.6 : 0); stick(h, x, z, L * .20, dir, c => { c.in(0, 0, 0, 0, -rr(.5, 1.05), rr(-.45, .45)); shell(c, L, 1, .0125); c.out(); }); return 1; });
// 高处的地衣岩上长几丛海石竹
export function* thrift(w, list) {
  for (const [u, v, s] of list) {
    yield; const [x0, z0] = XZ(u, v); for (let i = 0; i < 420 * s; i++) { const a = rr(0, 6.28), r = Math.sqrt(rnd()) * .19 * s, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r, y = height(x, z), t = rnd(), L = rr(.05, .11) * (1.1 - r / s * 2.4), k = .7 + t * .5; for (let q = 0; q < 3; q++) { const f = (q + .5) / 3; w.push(x + Math.cos(a) * f * L * .5, y + f * L, z + Math.sin(a) * f * L * .5, 0, 1, 0, Math.cos(a) * .4, .9, Math.sin(a) * .4, L / 3 * .8, .006, 74 * k * (.6 + f * .6), 92 * k * (.6 + f * .6), 52 * k * (.6 + f * .6), 1, K.GRASS, f * L * 2); } }
    for (let i = 0; i < 26 * s; i++) { const a = rr(0, 6.28), r = Math.sqrt(rnd()) * .19 * s, x = x0 + Math.cos(a) * r * 1.15, z = z0 + Math.sin(a) * r * 1.15, y = height(x, z), L = rr(.12, .2); for (let q = 0; q < 4; q++) w.push(x, y + (q + .5) / 4 * L, z, 0, 1, 0, 0, 1, 0, L / 4 * .7, .004, 104, 116, 70, 1, K.GRASS, (q + .5) / 4 * L * 2); for (let q = 0; q < 9; q++) { const p = rr(0, 6.28), s2 = rr(0, .014); w.push(x + Math.cos(p) * s2, y + L + rr(-.006, .012), z + Math.sin(p) * s2, Math.cos(p) * .5, .8, Math.sin(p) * .5, 1, 0, 0, .009, .008, rr(200, 232), rr(112, 146), rr(150, 178), 1, K.LEAF, L * 2); } }
  }
}
// 墨角藻：一丛一丛的带子，退潮就塌在石头上
export const fucus = (w, R, tries, max, skip, C = [112, 98, 40]) => scatter(R, tries, max, (x, z, y, u, v) => {
  if (y < -.55 || y > .27 || pool(x, z) > -8 || near(x, z, 1.06) || skip?.(u, v, y) || fbm(x * 1.1 + 30, 0, z * 1.1) < .50 || !rocky(x, z)) return 0;
  const T = rr(.75, 1.2), gr = normal(x, z, .08); for (let b = 0; b < 15; b++) { let a = rr(0, 6.28), px = x + rr(-.05, .05), pz = z + rr(-.05, .05); const L = rr(.14, .30), dk = rr(.8, 1.15), seg = 6; for (let q = 0; q < seg; q++) { const f = (q + .5) / seg, g = f * L; a += rr(-.3, .3); px += (Math.cos(a) * .5 + gr.x * 1.3) * L / seg * .8; pz += (Math.sin(a) * .5 + gr.z * 1.3) * L / seg * .8; const by = height(px, pz), k = T * dk * (.5 + f * .75); w.push(px, by + .006 + g, pz, 0, 1, 0, Math.cos(a) * .7, .6, Math.sin(a) * .7, L / seg * .98, .010 + (q === 5 ? .004 : 0), C[0] * k, C[1] * k, C[2] * k, 0, K.GRASS, g * 2); } } return 1;
});
// 石莼：薄薄的绿片
export const ulva = (w, R, tries, max, skip) => scatter(R, tries, max, (x, z, y, u, v) => {
  const lv = pool(x, z), wet = lv > -8 && y < lv; if (y < -.75 || y > (wet ? .5 : .16) || (wet && rnd() < .72) || (wet && lv - y > .2) || fbm(x * 1.3 + 60, 0, z * 1.3) < .51 || skip?.(u, v, y) || !rocky(x, z)) return 0; const T = rr(.8, 1.15), Q = wet ? .06 : .10;
  for (let b = 0; b < 26; b++) { const a = rr(0, 6.28), r = Math.sqrt(rnd()) * Q, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, g = rr(.006, .075) * (1.2 - r / Q * .6), Y = height(X, Z) + g, k = T * rr(.72, 1.1) * (.7 + g * 6), n1 = Math.cos(a) * .6, n3 = Math.sin(a) * .6; w.push(X, Y, Z, n1, .8, n3, -Math.sin(a), 0, Math.cos(a), rr(.013, .026), rr(.010, .017), 104 * k, 152 * k, 54 * k, 0, K.LEAF, g * 2); } return 1;
});
// 海带：低潮线外的长叶子
export const kelp = (w, R, tries, max) => scatter(R, tries, max, (x, z, y) => {
  if (y > -.42 || y < -1.1 || pool(x, z) > -8 || near(x, z, 1.5) || fbm(x * .9 + 80, 0, z * .9) < .47 || !rocky(x, z)) return 0;
  for (let b = 0; b < 7; b++) { let a = rr(0, 6.28); const L = rr(.4, .75), W = rr(.016, .026), dk = rr(.75, 1.15); for (let q = 0; q < 14; q++) { const f = (q + .5) / 14; a += rr(-.12, .12); const X = x + Math.cos(a) * f * L * .45, Z = z + Math.sin(a) * f * L * .45, k = dk * (.6 + f * .6); w.push(X, y + f * L, Z, Math.cos(a), .3, Math.sin(a), Math.cos(a) * .4, .85, Math.sin(a) * .4, L / 14 * 1.05, W * (1.1 - f * f * .7), 118 * k, 84 * k, 34 * k, 0, K.GRASS, Math.min(.99, f * L * 2)); } } return 1;
});
// 池子里：珊瑚藻的粉色小枝丛、碎贝壳、小卵石
export const coralline = (h, R, tries, max) => scatter(R, tries, max, (x, z, y) => { const lv = pool(x, z); if (lv < -8 || lv > .7 || lv - y < .03 || !near(x, z) || noise(x * 2.4 + 17, y * 3, z * 2.4) < .5) return 0; for (let b = 0; b < 16; b++) { const a = rr(0, 6.28), t = rr(.1, .8), L = rr(.018, .042), k = rr(.75, 1.1); for (let q = 0; q < 3; q++) { const f = (q + .5) / 3 * L; h.push(x + Math.cos(a) * f * t + Math.cos(a) * .012, y + f, z + Math.sin(a) * f * t + Math.sin(a) * .012, Math.cos(a) * .6, .8, Math.sin(a) * .6, Math.cos(a) * t, .8, Math.sin(a) * t, .009, .0065, (178 + q * 24) * k, (96 + q * 30) * k, (116 + q * 26) * k, 0, K.BODY, 0); } } return 1; });
const PEB = [[214, 204, 184], [120, 84, 76], [92, 94, 100], [160, 138, 110]];
export const pebbles = (h, R, tries, max, ok) => scatter(R, tries, max, (x, z, y, u, v) => { if (!ok(x, z, y, u, v) || normal(x, z).y < .93) return 0; const r = rnd() < .25 ? rr(.016, .034) : rr(.005, .012), t = rnd(), col = PEB[t < .3 ? 0 : t < .5 ? 1 : t < .75 ? 2 : 3]; h.in(x, y + r * .25, z, rr(0, 6)); h.ball(r, r * .6, r * rr(.7, 1), { c: col, d: mix(col, [90, 84, 78], .4), f: 9, k: K.BODY }, Math.max(.006, r * .42)); h.out(); return 1; });
export const inPool = (x, z, y) => { const lv = pool(x, z); return lv > -8 && lv < .7 && lv - y > .10; };
// 沙丘上的草、岸边的芦草：一丛丛细长的叶子往外弯，风一吹就晃
export const grass = (w, R, tries, max, ok, { L0 = .26, L1 = .5, n = 34, r = .10, c0 = [92, 108, 62], c1 = [186, 178, 112] } = {}) => scatter(R, tries, max, (x, z, y, u, v) => {
  if (!ok(x, z, y, u, v)) return 0; const T = rr(.85, 1.12), big = rr(.7, 1.15);
  for (let b = 0; b < n * big; b++) { const a = rr(0, 6.28), q = Math.sqrt(rnd()) * r, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, Y = height(X, Z), L = rr(L0, L1) * big * (1.1 - q / r * .35), dx = Math.cos(a) * (.25 + q / r * .5) * rr(.6, 1.3), dz = Math.sin(a) * (.25 + q / r * .5) * rr(.6, 1.3), S = Math.max(3, Math.round(L / .065)), k = T * rr(.82, 1.12); for (let i = 0; i < S; i++) { const f = (i + .5) / S, g = f * L; w.push(X + dx * L * f * f, Y + g * (1 - .22 * f * f), Z + dz * L * f * f, 0, 1, 0, dx * f * 1.6, 1 - .5 * f, dz * f * 1.6, L / S * .62, .0062 * (1.15 - f * .55), lerp(c0[0], c1[0], f) * k, lerp(c0[1], c1[1], f) * k, lerp(c0[2], c1[2], f) * k, 1, K.GRASS, Math.min(.99, g * 1.6)); } } return 1;
});
