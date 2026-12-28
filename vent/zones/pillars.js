// 熔岩柱林：几米高的空心石柱，几个小时长成的。熔岩湖的盖子塌了，只剩柱子和边角。
import { base, basalt, rough, mid, plates, lobes, sm, noise, fbm, mix, stones, shards, dust, snow, crust, pillar, polyp, goose, scatter, stick, XZ, height, K, rnd, rr, spotter, marker, brittle, lerp, solid } from '../base.js';
export const [U, C] = mid(0, 2);
// 每根柱子：位置，多高，脚多粗，顶多粗
export const P = [[-.4, -2.3, 3.5, .46, .27], [-2.0, -4.6, 2.7, .42, .25], [-2.6, -.2, 3.1, .50, .30], [-1.0, 1.0, 2.4, .36, .22], [-2.4, 3.2, 3.3, .48, .28], [-.2, 3.4, 1.9, .34, .21], [.8, -4.9, 1.5, .32, .21], [1.6, 4.9, 2.2, .36, .22], [-3.6, 1.6, 2.9, .44, .26], [-3.4, -2.6, 3.2, .44, .27], [.6, 5.8, 2.6, .38, .23], [-1.2, -6.0, 2.1, .34, .2], [.95, 1.75, 1.5, .26, .18], [.95, 3.85, 1.55, .26, .18]], CUT = [1.7, -.9]; // CUT：断在脚边的那一根
const foot = (u, v) => { let k = 0; for (const [a, b, , r] of P) k = Math.max(k, sm(r * 2.6, r * .8, Math.hypot(u - U - a, v - C - b))); return k; };
const raw = (x, z, u, v) => base(x, z, u, v) + plates(u, v, 1.1, .20, 61) * (1 - foot(u, v)) + .22 * foot(u, v);
const S = spotter(raw, U, C); export const TOP = [], TOPS = [3.3, 4.4];
export default {
  id: 'pillars', name: '熔岩柱林', start: [U + 4.2, C + .8], lift: 1.5, raw, grain: rough, fine: .036,
  tint: (x, y, z, ny, l, u, v) => basalt(x, y, z, ny, .28),
  spots: [
    S('ptall', '最高的柱子', .1, -2.4, { h: 4.4, el: .34, st: [2.6, -4.8], far: 1, up: 1, dy: 1.7 }),
    S('pcut', '断掉的半截柱子', ...CUT, { h: 1.6, el: .82, st: [3.6, -2.8], dy: .75, up: 1 }),
    S('pgap', '两根柱子中间的缝', -.1, 2.35, { h: 1.35, el: .54, st: [1.9, .9] }),
    S('ptop', '矮柱子的顶', .8, -4.9, { h: 1.2, el: .60, st: [2.7, -6.3], dy: 1.55, up: 1 }),
    S('pspace', '柱子之间的空地', 1.6, 2.4, { h: 2.4, el: .42, st: [3.6, 4.3], far: 1, dy: .5 })
  ],
  lights: [{ p: [0, 0, 0], c: [3.6, 3.3, 2.9], r: 6.4, on: (n, t, E) => E.mood === 'head' ? 1 : E.mood === 'red' ? .15 : 0 }, { p: [0, 0, 0], c: [2.4, 2.2, 1.9], r: 5.0, on: (n, t, E) => E.mood === 'head' ? .8 : E.mood === 'red' ? .10 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + 1.4, C - 1.8); this.lights[0].p = [x, 3.4, z]; const [a, b] = XZ(U + 1.2, C + 3.0); this.lights[1].p = [a, 3.0, b]; }
    for (const [i, [a, b, H, r0, r1]] of P.entries()) { TOP[i] = pillar(g, U + a, C + b, H, r0, r1, i * 7.3 + 1, i === 6 ? {} : {}); yield; }
    TOP.cut = pillar(g, U + CUT[0], C + CUT[1], .85, .40, .36, 91, { hollow: .8, sp: .026 });
    // 断下来躺着的半截
    for (const [a, b, L, r, y] of [[2.7, .3, 1.5, .27, 1.0], [.4, -.2, .9, .22, 2.4], [2.9, -3.6, 1.1, .24, .3], [-.6, 4.8, 1.2, .22, 1.9]]) { const [x, z] = XZ(U + a, C + b), sd = rr(0, 50), sp = .032; g.in(x, height(x, z) + r * .8, z, y, .05, 0); for (let i = 0; i < L / sp; i++) { const t = i * sp - L / 2, n = Math.round(6.283 * r / sp), ring = Math.sin(t * 39) > .5; for (let j = 0; j < n; j++) { const q = (j + rnd() * .5) / n * 6.283, R = r * (.9 + .25 * noise(Math.cos(q) * 1.6 + sd, t * 2, Math.sin(q) * 1.6)) * (ring ? 1.08 : 1), p = g.world(Math.cos(q) * R, Math.sin(q) * R, t), c = basalt(p.x, p.y, p.z, .6 + .4 * Math.sin(q), .3), k = ring ? 1.3 : .92; g.push(Math.cos(q) * R, Math.sin(q) * R, t, Math.cos(q), Math.sin(q), 0, 0, 0, 1, sp * 1.15, sp * 1.15, c[0] * k, c[1] * k, c[2] * k, 0, K.HARD, 0); if (Math.abs(t) > L / 2 - .5) g.push(Math.cos(q) * r * .7, Math.sin(q) * r * .7, t, -Math.cos(q), -Math.sin(q), 0, 0, 0, 1, sp * 1.2, sp * 1.2, 44, 48, 56, 0, K.HARD, 0); } } g.out(); yield; }
    // 没塌完的石拱：搭在两根柱子顶上，边上断得齐齐的
    for (const [i, j, w0] of [[2, 3, 1.1], [0, 9, 1.2], [4, 8, 1.3], [12, 13, .62]]) { const A = TOP[i], B = TOP[j], n = i === 12 ? 5 : 7; for (let q = 0; q <= n; q++) { const f = q / n; if (j !== 9 && f > .82 && f < .95) continue; const x = lerp(A[0], B[0], f), z = lerp(A[2], B[2], f), y = lerp(A[1], B[1], f) + .22 * Math.sin(f * 3.14), u = (x + z) * .70711, v = (x - z) * .70711; crust(g, u, v, w0 * rr(.75, 1.05), w0 * rr(.7, 1), i === 12 ? .09 : .13, { y, yaw: rr(-.4, .4), drip: .05, age: .3, rz: rr(-.05, .05) }); yield; } }
    // 塌下来的盖子
    for (let i = 0; i < 26; i++) { const u = U + rr(-4.8, 4.6), v = C + rr(-6, 6); if (foot(u, v) > .1 || Math.hypot(u - U - CUT[0], v - C - CUT[1]) < 1 || Math.hypot(u - U + .1, v - C - 2.35) < .8) continue; crust(g, u, v, rr(.5, 1.3), rr(.4, 1), rr(.05, .11), { yaw: rr(0, 6), rx: rr(-.3, .3), rz: rr(-.3, .3), dy: rr(.02, .1), age: .25 }); yield; }
    yield* stones(g, [U - 6, U + 6.6, C - 6.6, C + 6.6], 5200, 420, (x, z, y, u, v) => foot(u, v) < .3 && noise(u * .8, 6, v * .8) > .42, .03, .18, .3);
    yield* shards(h, [U - 5, U + 6.6, C - 6.6, C + 6.6], 5200, 1500, (x, z, y, u, v) => foot(u, v) < .8);
    // 柱脚柱顶的海葵和茗荷：第四年起
    yield* scatter([U - 4, U + 3, C - 6, C + 6], 3000, 26, (x, z, y, u, v) => { if (foot(u, v) < .3 || foot(u, v) > .8 || Math.hypot(u - U + .1, v - C - 2.35) < .7) return 0; h.when(rr(.28, .6)); w.when(h.w0 ?? .3); polyp(h, w, x, z, rr(.035, .07), [186, 118, 104], [232, 190, 176]); return 1; }); h.when(); w.when();
    h.when(.30); w.when(.30); for (const i of [3, 5, 7]) for (let q = 0; q < 6; q++) { const a = q * 1.05, r = P[i][4] * .55; polyp(h, w, TOP[i][0] + Math.cos(a) * r, TOP[i][2] + Math.sin(a) * r, rr(.04, .07), [206, 142, 120], [240, 206, 190], TOP[i][1] - .02); } h.when(); w.when();
    yield* scatter([U - 2, U + 6.4, C - 6.4, C + 6.4], 500, 18, (x, z) => { h.when(rr(.3, .9)); brittle(h, x, z, rr(.10, .18)); return 1; }); h.when();
    snow(w, this, 340); yield* dust(h, this, 5200, (x, z, y, u, v) => foot(u, v) < .4, .1); marker(h, U + 4.6, C - 2.6, 4);
  }
};
