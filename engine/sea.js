// 浅海那一排共用的：沙底和沙纹、海底石头的颜色、海草、大海带、漂在水里的碎屑。
import { K, rnd, rr, noise, fbm, sm } from './splat.js';
import { XZ, UV, height, mix, lerp } from './coast.js';
import { scatter } from './growth.js';

// 海底的平均深度。最低潮上面还有八十厘米水，最高潮两米
export const BED = -1.42;
export const floor = (x, z, d = BED) => d + (fbm(x * .32 + 4, 3, z * .32) - .5) * .20 + (noise(x * 1.05, 5, z * 1.05) - .5) * .05;
/* ---------- 沙子 ---------- */
// 沙纹：浪在头顶来回推，海底就起一道道的波，差不多和岸平行。返回 [强弱, 相位]
export const rip = (x, z, u) => { const k = sm(.30, .54, noise(x * .42 + 4, 1, z * .42)); return k < .02 ? [0, 0] : [k, (u + .8 * (fbm(x * .55, 5, z * .55) - .5) + .07 * noise(x * 2.1, 4, z * 2.1)) * 27]; };
export function sand(x, y, z, u, a = [202, 186, 150], b = [168, 150, 116]) { let c = mix(a, b, sm(.34, .7, fbm(x * .5, 1, z * .5))); const [k, p] = rip(x, z, u); if (k) { const s = Math.sin(p); c = mix(c, s > 0 ? [224, 210, 174] : [134, 118, 92], Math.abs(s) * k * .38); } return c; }
export const grain = (o, x, z, u) => { const [k, p] = rip(x, z, u), d = -Math.cos(p) * k * .26, q = noise(x * 5, 2, z * 5) - .5; o.bx = d * .707 + q * .10; o.bz = d * .707 - q * .10; o.along = 1; o.su = 1.40; o.sv = 1.10 + 1.6 * Math.abs(d); }; // 朝外倾的片从镜头看过去会变窄，放宽一点补上
/* ---------- 海底的石头 ---------- */
// c 是石头本来的颜色。朝上的面长褐色的短藻和粉色的珊瑚藻，背光的侧面是橙色、黄色的海绵
export function reefy(c, x, y, z, ny, k = 1) {
  const a = noise(x * 1.6 + 3, y * 1.6, z * 1.6) * .7 + noise(x * 5, y * 5, z * 5) * .3, b = noise(x * 1.9 + 17, y * 2.2, z * 1.9) * .72 + noise(x * 6.3, y * 6.3, z * 6.3) * .28, d = noise(x * 1.7 + 40, y * 2, z * 1.7) * .75 + noise(x * 8, y * 8, z * 8) * .25, up = sm(.35, .8, ny), side = 1 - sm(.3, .75, ny);
  c = mix(c, [40, 40, 44], side * .45); c = mix(c, a > .62 ? [112, 104, 52] : [78, 76, 46], sm(.44, .54, a) * .75 * k * up); c = mix(c, b > .60 ? [218, 146, 156] : [176, 92, 114], sm(.50, .545, b) * .9 * k);
  c = mix(c, [216, 122, 50], sm(.60, .635, d) * side * .9 * k); return mix(c, [206, 176, 72], sm(.30, .27, d) * side * .8 * k);
}
/* ---------- 海草、海带 ---------- */
// 一条直立的带子：从 (x,y,z) 往上长 L 米。着色器认得 a=3：随水摆，碰到水面就顺着水流躺平
export function ribbon(w, x, y, z, L, W, c0, c1, k, bend, seg = .06) { const S = Math.max(5, Math.round(L / seg)), [dx, dz] = bend; for (let q = 0; q < S; q++) { const f = (q + .5) / S, g = f * L; w.push(x + dx * f * f * L, y + g * (1 - .12 * f * f), z + dz * f * f * L, 0, 1, 0, dx * f * 1.5, 1, dz * f * 1.5, L / S * .72, W * (1.1 - f * .4), lerp(c0[0], c1[0], f) * k, lerp(c0[1], c1[1], f) * k, lerp(c0[2], c1[2], f) * k, 3, K.GRASS, Math.min(.99, g / 2.6)); } }
// 海草床。ok(x,z,y,u,v) 给出这里有多密，0 到 1
export const eelgrass = (w, R, tries, max, ok, L0 = .42, L1 = .82) => scatter(R, tries, max, (x, z, y, u, v) => { const d = ok(x, z, y, u, v); if (rnd() > d) return 0; const T = rr(.82, 1.12), a0 = .4 + (noise(x * .6, 2, z * .6) - .5) * 2; for (let b = 0; b < 4; b++) { const a = a0 + rr(-.5, .5), X = x + rr(-.045, .045), Z = z + rr(-.045, .045); ribbon(w, X, height(X, Z) - .01, Z, rr(L0, L1) * (.62 + .38 * d), rr(.0085, .0125), [44, 78, 44], [148, 186, 84], T * rr(.85, 1.12), [Math.cos(a) * rr(.16, .34), Math.sin(a) * rr(.16, .34)]); } return 1; });
// 一棵大海带：一把细长的茎从石头上直奔水面，茎上一片片叶子，叶子根上一个小气囊。n 根茎，H 米高
export function giant(w, h, x, z, n, H = 2.5) {
  const y = height(x, z), T = rr(.88, 1.1); for (let i = 0; i < 46; i++) { const a = rr(0, 6.28), f = rnd(), r = .035 + .11 * f; h.push(x + Math.cos(a) * r, height(x + Math.cos(a) * r, z + Math.sin(a) * r) + .10 * (1 - f) + .012, z + Math.sin(a) * r, Math.cos(a) * .6, .7, Math.sin(a) * .6, Math.cos(a), -.8, Math.sin(a), .030, .012, 128 * T, 88 * T, 44 * T, 0, K.BODY, 0); } // 抓在石头上的根
  for (let s = 0; s < n; s++) {
    const a = s * 2.4 + rr(-.4, .4), l = rr(.05, .22), L = Math.min(2.55, H * rr(.86, 1.06)), k = T * rr(.88, 1.12), px = g => x + Math.cos(a) * l * Math.min(1, g * 1.4) + .05 * Math.sin(g * 2.2 + s), pz = g => z + Math.sin(a) * l * Math.min(1, g * 1.4) + .05 * Math.cos(g * 2.6 + s * 2);
    for (let g = .03; g < L; g += .055) { const f = g / L; w.push(px(g), y + g, pz(g), 0, 1, 0, Math.cos(a) * .12, 1, Math.sin(a) * .12, .040, .0105, 150 * k, (96 + 26 * f) * k, 36 * k, 3, K.GRASS, Math.min(.99, g / 2.6)); }
    for (let g = rr(.16, .28); g < L; g += rr(.060, .090)) {
      const b = rr(0, 6.28), f = g / L, Lb = rr(.24, .42) * (.75 + .4 * f), W = rr(.021, .032), dx = Math.cos(b), dz = Math.sin(b), up = rr(-.1, .5), q = Math.max(4, Math.round(Lb / .050)), c = [lerp(158, 216, f), lerp(104, 152, f), lerp(34, 48, f)], X = px(g), Z = pz(g), j = k * rr(.82, 1.14); w.push(X + dx * .014, y + g, Z + dz * .014, dx, .4, dz, dx, .2, dz, .015, .011, 206 * k, 158 * k, 72 * k, 3, K.LEAF, Math.min(.99, g / 2.6));
      for (let i = 0; i < q; i++) { const t = (i + .5) / q, e = .025 + t * Lb, wv = Math.sin(t * 9 + g * 20) * .25, m = Math.hypot(1, up - t * .5); w.push(X + dx * e, y + g + e * (up - t * .45), Z + dz * e, -dz * .5 + dx * wv, .75, dx * .5 + dz * wv, dx / m, (up - t * .5) / m, dz / m, Lb / q * .98, W * (1.15 - .9 * Math.abs(t - .38)), c[0] * j * (.86 + .2 * t), c[1] * j * (.86 + .2 * t), c[2] * j, 3, K.LEAF, Math.min(.99, g / 2.6)); }
    }
  }
}
// 海底石头上一丛丛矮的褐藻、红藻
export const turf = (w, R, tries, max, ok) => scatter(R, tries, max, (x, z, y, u, v) => { if (!ok(x, z, y, u, v)) return 0; const red = noise(x * 1.2 + 70, 2, z * 1.2) > .5, c = red ? [150, 46, 62] : [122, 94, 38], T = rr(.8, 1.12); for (let b = 0; b < 12; b++) { const a = rr(0, 6.28), X = x + rr(-.05, .05), Z = z + rr(-.05, .05); ribbon(w, X, height(X, Z) - .005, Z, rr(.07, red ? .17 : .26), red ? rr(.006, .011) : rr(.009, .015), c.map(q => q * .7), c.map(q => q * 1.35), T * rr(.85, 1.1), [Math.cos(a) * .5, Math.sin(a) * .5], .034); } return 1; });
// 水里漂着的碎屑，被光照到才看得见
export function snow(w, z, n = 520) { for (let i = 0; i < n; i++) { const [x, y] = XZ(rr(z.u0 + .3, z.u1 - 1.5), rr(z.v0 + .3, z.v1 - .3)); w.push(x, rr(-1.25, .15), y, 0, 1, 0, 1, 0, 0, rr(.006, .010), rr(.006, .010), 196, 214, 206, 0, K.MOTE, 0); } }
export const uv = UV;
