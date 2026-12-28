// 出水口黑泥：靠岸一座砖砌的出水口，拱洞里黑乎乎的。洞口往外摊开一大片黑泥，上头一撮一撮红毛一样的颤蚓。
import { motes, plant, bank, XZ, height, mix, lerp, rnd, rr, noise, fbm, sm, K, C, log, SOLID, YAW } from '../base.js';
import { bottom, cobbles, tape, litter, rock, front } from '../life/props2.js';
const c = C(2), B = K.BODY; export const FACE = 9.3, SHELF = -.24; // 砖墙的正面在哪个 u；洞口左边那块泥台子的高度
const fan = (u, b, x, z) => Math.hypot((u - 9.3) / 8.6, b / (2.3 + .55 * Math.max(0, u - 9.3))) + (fbm(x * .7, 6, z * .7) - .5) * .42; // 小于 1 就是黑泥
const HOLES = Array.from({ length: 60 }, (_, i) => { const f = Math.sqrt((i + .5) / 60), a = i * 2.4; return [10.3 + f * 6.4 * Math.abs(Math.cos(a * 1.3)) + .3, Math.sin(a) * (1.2 + 3.2 * f), .06 + .07 * ((i * .618) % 1)]; });
const WET = { c: [82, 64, 48], d: [52, 42, 34], grain: .2, f: 5 };
// 一堵砖墙：正面朝镜头，中间一个拱洞
function wall(h) {
  const [x, z] = XZ(FACE, c), W = 2.05, top = .44, bot = -1.25, R = .56, cy = -.74, sp = .052; h.in(x, 0, z, YAW);
  const brick = (a, y) => { const r = Math.floor(y / .125), s = (a + (r % 2 ? .17 : 0)) / .34, i = Math.floor(s), fx = s - i, fy = y / .125 - r, g = noise(i * 7.3, r * 3.1, 2), m = fx < .10 || fy < .16; let q = m ? [120, 112, 96] : g > .62 ? [172, 88, 62] : g < .36 ? [112, 62, 50] : [146, 76, 56]; if (y < .02) q = mix(q, [58, 62, 40], .30 + .35 * sm(0, -.7, y)); if (y > -.13 && y < .10) q = mix(q, [186, 178, 152], .28); return q; };
  const arch = (a, y) => Math.abs(a) < R && y < cy + Math.sqrt(Math.max(0, R * R - a * a));
  for (let y = bot; y < top; y += sp * .92) for (let a = -W; a < W; a += sp * .92) { if (arch(a, y)) continue; const e = Math.hypot(a, Math.max(0, y - cy)), ring = e < R + .20 && y > cy - .42, A = Math.atan2(y - cy, a), q = ring ? (Math.floor(A * 9 + 40) % 2 ? [156, 84, 60] : [120, 66, 52]) : brick(a, y), k = rr(.9, 1.1); h.push(a, y, ring ? .05 : 0, 0, .1, 1, 1, 0, 0, sp * .62, sp * .62, q[0] * k, q[1] * k, q[2] * k, 0, B, 0); }
  for (const s of [-1, 1]) for (let y = bot; y < top; y += sp) for (let d = 0; d < 2.3; d += sp) { const q = brick(d + 5, y); h.push(s * W, y, -d, s, .1, .1, 0, 0, 1, sp * .62, sp * .62, ...q, 0, B, 0); }
  // 洞里：一圈一圈往里暗
  for (let d = 0; d < .8; d += .055) for (let i = 0; i < 46; i++) { const A = -.45 + 4.05 * i / 46, k = .55 * (1 - d) * (Math.floor(A * 9 + 40) % 2 ? 1 : .8); h.push(Math.cos(A) * R, cy + Math.sin(A) * R, -d, -Math.cos(A), -Math.sin(A), .3, 0, 0, 1, .034, .036, 128 * k, 78 * k, 62 * k, 0, B, 0); }
  for (let y = -1.2; y < cy + R; y += .06) for (let a = -R; a < R; a += .06) if (arch(a, y)) h.push(a, y, -.80, 0, 0, 1, 1, 0, 0, .036, .036, 14, 14, 14, 0, B, 0);
  // 压顶的花岗石
  for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) h.in((i - 2) * .86, top - .02, -.42 - j * 1.12).box(.83, .17, 1.10, { c: [176, 170, 158], d: [146, 140, 130], k: B, grain: .16, f: 7 }, .05).out();
  for (let a = -W; a < W; a += .06) for (let d = .02; d < 2.3; d += .06) { const k = rr(.88, 1.1), e = noise(a * 3, 1, d * 3); h.push(a, -.17, -d, 0, 1, 0, 1, 0, 0, .046, .046, (e > .5 ? 112 : 138) * k, (e > .5 ? 100 : 82) * k, (e > .5 ? 72 : 62) * k, 0, B, 0); }
  h.out(); for (let i = -6; i <= 6; i++) { for (const d of [.4, 1.1, 1.8]) { const [X, Z] = XZ(FACE - d, c + i * .33); SOLID.push({ x: X, z: Z, r: .45 }); } }
}
export default bottom('outfall', '出水口黑泥', 2, {
  start: [15.2, -.2],
  spots: [
    { id: 'ofpipe', name: '砖洞边的泥台子', u: 10.07, v: -1.36, ru: .5, rv: .8, h: 1.35, el: .56 },
    { id: 'ofmud', name: '一滩黑泥', u: 13.2, v: 2.3, ru: .5, rv: .8, h: 1.3, el: .64 },
    { id: 'oftube', name: '一地红毛', u: 14.4, v: -2.7, ru: .5, rv: .8, h: 1.3, el: .54 },
    { id: 'ofleech', name: '几块旧砖', u: 16.6, v: 3.7, ru: .5, rv: .8, h: 1.3, el: .60 }
  ],
  raw: (h, x, z, u, v, b) => {
    const f = Math.hypot((u - 9.3) / 8.6, b / (2.3 + .55 * Math.max(0, u - 9.3))); let q = h + .30 * sm(1, .1, f) + (noise(x * 2.2, 3, z * 2.2) - .5) * .08 * sm(1, .6, f);
    q -= .34 * Math.exp(-(((u - 10) / 1.1) ** 2) - ((b - .1) / .6) ** 2); // 洞口冲出来的一道沟
    for (const [a, d, r] of HOLES) { const e = Math.hypot(u - a, b - d) / r; if (e < 2.4) q += .035 * Math.exp(-(((e - 1.2) / .5) ** 2)) - .05 * sm(.8, .2, e); }
    const s = Math.max(Math.abs(b + 1.45) / .82, (u - 9.97) / .66); return lerp(q, SHELF - .10 * sm(9.55, 10.55, u) + .015 * (noise(x * 5, 2, z * 5) - .5), sm(1.25, .95, s));
  },
  tint: (a, x, y, z, ny, u, v, b) => { const d = fan(u, b, x, z), n = noise(x * 6, 2, z * 6), k = noise(x * 2.1, 8, z * 2.1); let q = mix([36, 33, 32], [56, 49, 43], sm(.45, .75, k)); q = mix(q, [96, 78, 52], sm(.60, .74, n) * .55); return mix(mix(a, [104, 92, 64], .35), q, sm(1.10, .92, d)); },
  *build(g, h, w, c, R, S) {
    yield* bank(w, 2, S); wall(h); yield; const Q = [8.2, 20.4, c - 6.8, c + 6.8], near = (u, v, d) => S.some(p => Math.hypot(u - p.u, v - p.v) < d), inFan = (x, z, u, v) => fan(u, v - c, x, z);
    // 颤蚓：一撮撮红褐色的细毛，竖在泥面上
    yield* plant([10.4, 18.5, c - 5, c + 5], S, 3600, 210, (x, z, y, u, v) => inFan(x, z, u, v) < .84 && noise(x * 1.1, 5, z * 1.1) > .55 && !front(S, u, v, -.2), (x, z, y) => { const r = rr(.07, .17), n = Math.round(r * 260); for (let i = 0; i < n; i++) { const a = i * 2.4, f = Math.sqrt((i + .5) / n) * r, X = x + Math.cos(a) * f, Z = z + Math.sin(a) * f, L = rr(.03, .075), k = rr(.78, 1.15), l = rr(-.5, .5), Y = height(X, Z); w.push(X, Y + L * .5, Z, .2, .6, .4, l * .6, 1, .3, L * .6, .0078, 124 * k, 40 * k, 34 * k, 1, K.GRASS, .10); w.push(X + l * L * .5, Y + L * 1.05, Z + L * .15, .2, .7, .4, l, .8, .3, L * .3, .0070, 154 * k, 58 * k, 46 * k, 1, K.GRASS, .3); } }, .9);
    // 掉下来的旧砖
    const bk = (u, b, a, t = 0, s = 1) => { const [x, z] = XZ(u, c + b), q = [[158, 82, 58], [126, 66, 52], [140, 92, 68]][rnd() * 3 | 0]; h.in(x, height(x, z) - .03, z, a, t).box(.34 * s, .11 * s, .17 * s, { c: q, d: q.map(v => v * .72), k: B, grain: .22, f: 9 }, .028).out(); };
    for (let i = 0; i < 26; i++) { const u = 9.9 + 5.8 * rnd() ** 1.4, b = rr(-2.6, 2.8); if (!near(u, c + b, .95) && !front(S, u, c + b)) bk(u, b, rr(0, 6.28), rr(-.3, .3), rr(.8, 1.05)); } for (const [u, b, a, t] of [[16.15, 3.15, .4, .1], [16.02, 3.62, 1.2, -.1], [16.10, 4.15, .1, .25], [15.72, 3.40, .8, 0], [15.75, 3.95, 1.5, .2]]) bk(u, b, a, t, 1.15); yield;
    // 半埋着的一只旧轮胎
    { const [x, z] = XZ(12.3, c - 4.6), y = height(x, z); h.in(x, y + .05, z, .6, .28); for (let i = 0; i < 1500; i++) { const a = i / 1500 * 6.283 * 34, A = i / 1500 * 6.283, X = Math.cos(A), Z = Math.sin(A), r = .40 + Math.cos(a) * .115, Y = Math.sin(a) * .10, k = rr(.85, 1.15) * (Math.floor(A * 14) % 2 && Math.cos(a) > .3 ? .7 : 1), q = Math.sin(a) > .5 && noise(X * 3, 2, Z * 3) > .5 ? [96, 88, 56] : [58, 56, 54]; h.push(X * r, Y, Z * r, X * Math.cos(a), Math.sin(a), Z * Math.cos(a), -Z, 0, X, .034, .034, q[0] * k, q[1] * k, q[2] * k, 0, B, 0); } h.out(); }
    log(h, w, [17.0, c - 4.9, .08], [15.7, c - 5.9, .05], .10, WET); log(h, w, [10.2, c + 4.6, .06], [11.6, c + 5.2, .10], .075, WET); yield;
    // 黑泥外头：碎石、几丛长带子草
    yield* cobbles(h, Q, 2600, .016, .055, (x, z, u, v) => near(u, v, .9) ? 0 : sm(.98, 1.25, inFan(x, z, u, v)) * sm(.40, .62, noise(x * .9, 4, z * .9)), [96, 104, 60], .2);
    yield* plant(Q, S, 2600, 190, (x, z, y, u, v) => y < -.45 && inFan(x, z, u, v) > 1.12 && !front(S, u, v) && noise(x * .6, 9, z * .6) > .40, (x, z) => tape(w, x, z, 9, rr(.3, .8), rnd() < .75 ? [96, 136, 64] : [134, 134, 66]));
    // 冲出来的叶子、小枝
    yield* plant([8.2, 20, c - 6.5, c + 6.5], S, 5200, 1500, (x, z, y, u, v) => noise(x * 1.5, 3, z * 1.5) > .42, (x, z, y) => litter(h, x, y, z, [[122, 88, 52], [82, 64, 44], [146, 108, 58]][rnd() * 3 | 0], 1.1), .7); motes(w, 2);
  }
});
