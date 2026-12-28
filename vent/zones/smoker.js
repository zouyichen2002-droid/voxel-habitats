// 黑烟囱：三根歪歪扭扭的硫化物管子，从口子里喷三百多度的水。照 Bio9 画，2006 年没被熔岩盖住，所以哪一年都在冒。
import { base, basalt, stain, sulfide, rough, mid, lobes, sm, noise, fbm, mix, stones, shards, dust, snow, shimmer, fuzz, smoke, chimney, solid, XZ, height, put, marker, log, K, rr, rnd, M, matted, serpulid, tube } from '../base.js';
export const [U, C] = mid(1, 0);
const near = (u, v) => sm(4.4, 1.2, Math.hypot(u - U + 1.4, (v - C) * .85) + (noise(u, 3, v) - .5) * 1.4);
const raw = (x, z, u, v) => base(x, z, u, v) + lobes(u, v, 1.3, .16, 5) + near(u, v) * (.55 + .5 * (fbm(x * 1.2, 4, z * 1.2) - .5)) + .10 * sm(.5, .62, noise(x * 3.2, 2, z * 3.2)) * near(u, v);
const S = (id, name, a, b, q) => ({ id, name, u: U + a, v: C + b, ru: .6, rv: .8, h: 1.7, el: .62, rim: raw(...XZ(U + a, C + b), U + a, C + b) + .05, ...q, stand: [U + q.st[0], C + q.st[1]] });
export const TOP = {}, SMALL = [1.5, 1.55]; // 每根烟囱的口子在哪；SMALL 是能掰断的那个小的
export default {
  id: 'smoker', name: '黑烟囱', start: [U + 3.2, C + .2], lift: 1.9, raw, grain: rough, fine: .032,
  tint(x, y, z, ny, l, u, v) { const e = near(u, v); return stain(mix(basalt(x, y, z, ny, .45), sulfide(x, y, z, ny, .55), sm(.1, .55, e)), x, y, z, e * .35); },
  spots: [
    S('smouth', '最高那根的口子', -1.45, -.55, { h: 1.7, el: .50, up: 1, rim: raw(...XZ(U - 1.6, C - .6), U - 1.6, C - .6) + 2.95, st: [1.2, -2.4] }),
    S('snap', '断了一截的小烟囱', ...SMALL, { h: 1.3, el: .52, st: [2.2, 3.3], rim: raw(...XZ(U + SMALL[0], C + SMALL[1]), U + SMALL[0], C + SMALL[1]) + .35 }),
    S('slog', '记温度的老仪器', 2.4, -2.3, { h: 1.3, el: .72, st: [3.2, -4.1] })
  ],
  lights: [{ p: [0, 0, 0], c: [3.6, 3.0, 2.3], r: 5.6, on: (n, t, E) => E.mood === 'head' ? .95 : E.mood === 'red' ? .15 : 0 }, { p: [0, 0, 0], c: [2.6, .35, .10], r: 1.5, on: (n, t, E) => E.mood === 'off' ? .10 * sm(6, 16, E.me.still) : 0 }],
  *build(g, h, w) {
    const T = [[-1.6, -.6, 3.05, .62, .15, 3, [.02, .02]], [-2.6, 1.35, 2.2, .50, .13, 17, [-.03, -.05]], [-.6, 2.4, 1.5, .40, .11, 29, [.04, .05]]]; for (const [i, [a, b, H, r0, r1, sd, lean]] of T.entries()) { TOP[i] = chimney(g, U + a, C + b, H, r0, r1, sd, { lean, sp: .026, C: (x, y, z, ny, f) => mix(mix(sulfide(x, y, z, ny, .30), [206, 160, 70], sm(.90, .99, f) * .8), [206, 204, 190], sm(.50, .20, f) * sm(.52, .62, noise(x * 3, y * 3, z * 3)) * .8) }); yield; }
    this.lights[0].p = [TOP[0][0] + 1.4, 2.9, TOP[0][2] + 1.6]; this.lights[1].p = [TOP[0][0], TOP[0][1] + .15, TOP[0][2]];
    for (const [i, n] of [[0, 44], [1, 32], [2, 24]]) smoke(h, TOP[i][0], TOP[i][1] - .02, TOP[i][2], n, [4.0, 3.2, 2.3][i], [.235, .185, .14][i], { bits: [16, 10, 6][i] });
    // 刚喷完那几个月，冲得更高更粗
    h.when(0, .07); for (const i of [0, 1]) smoke(h, TOP[i][0], TOP[i][1], TOP[i][2], 18, [5.0, 4.2][i], [.27, .22][i]); h.when();
    { const [x, z] = XZ(U + SMALL[0], C + SMALL[1]); smoke(h, x, height(x, z) + .52, z, 12, 1.2, .065); }
    // 檐：从烟囱外壁横着长出来的薄片，底下兜着热水
    for (const [i, y, a, r] of [[0, 1.0, .4, .38], [0, 1.65, 2.4, .30], [1, .9, 5.6, .32], [1, 1.35, .9, .24], [2, .6, .3, .26]]) { const [u, v] = [U + T[i][0], C + T[i][1]], [x, z] = XZ(u + Math.cos(a) * .42, v + Math.sin(a) * .42), Y = height(...XZ(u, v)) + y; for (let j = 0; j < 520; j++) { const f = Math.sqrt(j / 520), q = j * 2.39996, R = r * (.7 + .5 * noise(Math.cos(q) * 2 + y, 3, Math.sin(q) * 2)), X = x + Math.cos(q) * f * R, Z = z + Math.sin(q) * f * R, c = sulfide(X, Y, Z, .9, .2), k = rr(.9, 1.1); g.push(X, Y - .10 * f * f, Z, Math.cos(q) * f * .6, .8, Math.sin(q) * f * .6, 1, 0, 0, .026, .024, c[0] * k, c[1] * k, c[2] * k, 0, K.HARD, 0); if (f > .75) g.push(X, Y - .10 * f * f - .05, Z, Math.cos(q), -.1, Math.sin(q), 0, 1, 0, .034, .022, 196 * k, 188 * k, 170 * k, 0, K.HARD, 0); } yield; }
    // 倒下来的碎块
    for (const [a, b, L, r, y] of [[.6, -2.1, .8, .17, .6], [1.2, .5, .55, .13, 2.2], [-.2, 3.5, .7, .15, 1.1], [-3.4, -2.6, .9, .19, .2], [3.0, 1.7, .5, .11, 2.8]]) { log(g, U + a, C + b, L, r, y); yield; }
    yield* stones(g, [U - 5, U + 4.5, C - 5, C + 5], 5000, 520, (x, z, y, u, v) => near(u, v) > .1 && noise(u * 1.5, 2, v * 1.5) > .4, .025, .13, .3, (x, y, z, b) => sulfide(x, y, z, .7 + .3 * b, .5));
    yield* stones(g, [U - 6.6, U + 6.6, C - 6.6, C + 6.6], 2400, 200, (x, z, y, u, v) => near(u, v) < .1 && noise(u * .8, 6, v * .8) > .5, .03, .14, .5);
    yield* shards(h, [U - 6, U + 6.6, C - 6.6, C + 6.6], 900, 160, (x, z, y, u, v) => near(u, v) < .3 && noise(u * .8, 6, v * .8) < .45);
    yield* fuzz(w, [U - 5, U + 3.5, C - 5, C + 5], 12000, 900, (x, z, y, u, v) => near(u, v) > .12 && noise(x * 2.2 + 8, 3, z * 2.2) > .60);
    // 烟囱下半截开始有庞贝虫的管子
    yield* (function* () { for (let i = 0; i < 420; i++) { const [a, b, H, r0] = T[i % 3], q = rr(-1.6, 1.9), y = rr(.10, .55) * H, R = r0 * (1.05 - .45 * y / H), [x, z] = XZ(U + a + Math.cos(q) * R, C + b + Math.sin(q) * R); if (noise(q * 2 + i % 3, y * 2, 4) < .45) continue; const dx = (Math.cos(q) + Math.sin(q)) * .707, dz = (Math.cos(q) - Math.sin(q)) * .707, Y = height(...XZ(U + a, C + b)) + y; for (let j = 0; j < 4; j++) h.push(x + dx * j * .013, Y + j * .004, z + dz * j * .013, dx, .5, dz, dx, .3, dz, .011, .012, 176 - j * 6, 166 - j * 6, 146, 0, K.HARD, 0); h.push(x + dx * .06, Y + .02, z + dz * .06, dx, .5, dz, dx, .3, dz, .014, .009, 196, 60, 48, 0, K.HARD, 0); if (i % 40 === 0) yield; } })();
    for (const [a, b] of [[.9, -.9], [-.4, .9], [1.6, .2], [-1.2, 3.4]]) { const [x, z] = XZ(U + a, C + b); shimmer(h, x, height(x, z), z, 7, 1.1, .12); }
    marker(h, U + 3.4, C - 1.6, 9); snow(w, this, 360); solid(U + 1.55, C + 1.6, .22); yield* dust(h, this, 3000, (x, z, y, u, v) => near(u, v) < .1, .1, .9);
  }
};
