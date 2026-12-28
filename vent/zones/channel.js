// 熔岩河道：一条从谷里往外流的浅槽，底上是拉直的流纹。左岸新石头发亮，右岸旧石头蒙灰，接缝一眼看得出。
import { base, basalt, rough, mid, lobes, plates, lines, sm, noise, fbm, mix, stones, shards, dust, snow, crust, scatter, XZ, height, K, rnd, rr, spotter, marker, brittle, lerp, serpulid, crinoid, boulder, blotch } from '../base.js';
export const [U, C] = mid(0, 6);
export const axis = u => C - .3 + .9 * Math.sin((u - U) * .42), seam = u => axis(u) + 2.55 + .45 * Math.sin((u - U) * 1.3); // 河道中线；新旧接缝在右岸
const wide = u => 1.75 + .25 * Math.sin((u - U) * .8), FLAT = [[1.3, 3.15, 1.15], [2.4, -3.0, .9], [3.4, 4.4, .8]];
const calm = (u, v) => FLAT.reduce((k, [a, b, r]) => k * sm(r * .5, r * 1.2, Math.hypot(u - U - a, v - C - b)), 1);
export const TUBE = [-.9, -2.75]; // 熔岩管的口
const cut = (u, v) => sm(wide(u) + .25, wide(u) - .45, Math.abs(v - axis(u)));
const raw = (x, z, u, v) => { const k = cut(u, v), d = v - axis(u), old = sm(-.15, .25, v - seam(u)), back = sm(U - 4.6, U - 5.6, u); return base(x, z, u, v) + k * (-.95 - .16 * (u - U) * .5 + .035 * Math.sin(d * 21 + 1.6 * noise(u * .5, 3, d * 2)) + .05 * Math.sin(d * 7 + u * .3)) * (1 - back) + (1 - k) * (.22 * sm(1.3, .1, Math.abs(d) - wide(u)) + (1 - old) * (plates(u, v, 1.15, .26, 101) * calm(u, v) + .22) + old * lobes(u, v, 1.6, .16, 103) * calm(u, v)); };
const S = spotter(raw, U, C);
export default {
  id: 'channel', name: '熔岩河道', start: [U + 4.6, C + .4], lift: .2, raw, grain: rough, fine: .034,
  tint(x, y, z, ny, l, u, v) { const k = cut(u, v), d = v - axis(u), old = sm(-.08, .08, v - seam(u) + (noise(x * 4, 3, z * 4) - .5) * .4); let c = mix(basalt(x, y, z, ny, .02).map(q => q * .92), basalt(x, y, z, ny, .85), old * (1 - k)); if (k > .3) c = mix(c, Math.sin(d * 21 + 1.6 * noise(u * .5, 3, d * 2)) > .2 ? [104, 114, 126] : [40, 43, 50], .55 * k); return c; },
  spots: [
    S('cbed', '河道当中', 1.2, -.1, { h: 3.0, el: .60, st: [3.7, -2.4], far: 1 }),
    S('cseam', '新旧石头的接缝', 1.3, 3.15, { h: 1.3, el: .72, st: [3.1, 4.8] }),
    S('ctube', '槽边的圆洞', -.6, -2.7, { h: 1.7, el: .44, st: [1.4, -4.4], dy: .3 }),
    S('cnew', '光秃秃的新石头', 2.4, -3.0, { h: 1.05, el: .70, st: [4.0, -4.6] }),
    S('cping', '声呐台', 3.4, 4.4, { h: 1.7, el: .60, st: [5.1, 2.6] })
  ],
  lights: [{ p: [0, 0, 0], c: [3.2, 3.0, 2.7], r: 6.0, on: (n, t, E) => E.mood === 'head' ? .85 : E.mood === 'red' ? .13 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + 1.0, C + .2); this.lights[0].p = [x, height(x, z) + 3.6, z]; }
    // 两岸翻起来的壳，一块压一块，都朝外歪
    for (let i = 0; i < 46; i++) { const u = U + rr(-4.4, 5.8), s = i % 2 ? 1 : -1, v = axis(u) + s * (wide(u) + rr(.05, .75)); if (calm(u, v) < .95 || Math.hypot(u - U - TUBE[0], v - C - TUBE[1]) < 1.0) continue; crust(g, u, v, rr(.6, 1.2), rr(.4, .9), rr(.05, .11), { yaw: rr(-.4, .4), rz: s * rr(-.55, -.12), rx: rr(-.15, .15), dy: rr(.04, .16), age: s > 0 ? .25 : .05 }); yield; }
    // 漂在熔岩河上、冻在半路的薄壳
    for (let i = 0; i < 24; i++) { const u = U + rr(-4, 5.6), v = axis(u) + rr(-1.2, 1.2); if (Math.hypot(u - U - 1.2, v - C) < 1.1) continue; crust(g, u, v, rr(.4, 1.0), rr(.35, .8), rr(.04, .07), { yaw: rr(0, 6), rx: rr(-.18, .18), rz: rr(-.18, .18), dy: .02, age: .05 }); yield; }
    // 熔岩管的口子：一圈厚壳搭成的拱
    { const u0 = U + TUBE[0], v0 = C + TUBE[1], [x, z] = XZ(u0 + .5, v0), y0 = height(x, z) - .1, q = Math.SQRT1_2; for (let i = 0; i < 5200; i++) { const a = rr(-.25, Math.PI + .25), d = rnd(), lay = i % 3, r = lay === 0 ? .52 : lerp(.52, .80, rnd()) + .10 * noise(a * 2, 3, 1), D = lay === 0 ? -1.6 * d : -.02 * d, X = Math.cos(a) * r * 1.15, Y = Math.sin(a) * r, k = rr(.8, 1.2) * (lay === 0 ? 1 - .92 * d : 1), c = basalt(a * 3, r * 4, d, .8, .15); const px = x + (D * q + X * q), pz = z + (D * q - X * q), nn = lay === 0 ? [-Math.cos(a), -Math.sin(a), .35] : [0, .15, 1]; g.push(px, y0 + Y, pz, nn[2] * q + nn[0] * q, nn[1], nn[2] * q - nn[0] * q, q, 0, -q, .046, .040, c[0] * k * 1.2, c[1] * k * 1.2, c[2] * k * 1.25, 0, K.HARD, 0); if (i % 3 === 1) { const D2 = -1.3 * rnd(), R = .82 + .12 * noise(a * 2, D2 * 2, 4); const Xx = Math.cos(a) * R * 1.15; g.push(x + D2 * q + Xx * q, y0 + Math.sin(a) * R, z + D2 * q - Xx * q, Math.cos(a) * q, Math.sin(a), -Math.cos(a) * q, q, 0, q, .056, .050, c[0] * k, c[1] * k, c[2] * k, 0, K.HARD, 0); } } yield; }
    // 接缝：新熔岩停下来的前沿，一个个小脚趾压在老石头上，脚跟前散着冻裂的玻璃渣，缝里积着灰
    for (let i = 0; i < 64; i++) { const u = U - 5.8 + i * .195 + rr(-.06, .06), big = noise(i * .7, 3, 1), d = rr(-.10, .26) + .30 * big, v = seam(u) + d, f = Math.hypot(u - U - 1.3, v - seam(U + 1.3)); if (Math.abs(u - U - 1.3) < .30) continue; const [x, z] = XZ(u, v), k = f < 1.0 ? .62 : 1, L = k * rr(.20, .34), r = k * rr(.12, .19), sd = rr(0, 90), q = Math.SQRT1_2; boulder(g, x, height(x, z) + r * .28, z, r * 1.15, r * .82, L, .024, sd, (a, b, e) => { const c = basalt(x + a * r * 3, b * 2, z + e * L * 3, .5 + .5 * b, .02), g2 = Math.abs(Math.sin(a * 5 + sd)) > .93 ? 1.5 : 1; return c.map(w => w * .92 * g2); }); if (i % 4 === 0) yield; }
    yield* shards(h, [U - 5.6, U + 6.4, C + .6, C + 4.6], 9000, 420, (x, z, y, u, v) => { const d = v - seam(u); return d > .12 && d < .95 && Math.abs(u - U - 1.3) > .2 && rnd() < 1.1 - d; });
    for (let i = 0; i < 26; i++) { const u = U + rr(-4.6, 6), v = seam(u) + rr(.35, 1.0); if (Math.abs(u - U - 1.3) < .55) continue; blotch(h, u, v, rr(.18, .42), (x, y, z, e) => mix([142, 134, 114], [98, 95, 88], e), { s: .034, flat: .85 }); if (i % 5 === 0) yield; }
    yield* scatter([U - 3, U + 6.4, C + 1.6, C + 4.6], 900, 34, (x, z, y, u, v) => { const d = v - seam(u); if (d < .3 || d > 1.3 || Math.abs(u - U - 1.3) < .35) return 0; serpulid(h, x, z, rr(1.0, 1.5)); return 1; });
    yield* stones(g, [U - 6, U + 6.6, C - 6.6, C + 6.6], 7000, 620, (x, z, y, u, v) => (cut(u, v) < .05 || rnd() < .25) && calm(u, v) > .6 && noise(u * .8, 6, v * .8) > .42, .03, .22, .3);
    yield* shards(h, [U - 5, U + 6.6, C - 6.6, C + 3], 6400, 1500, (x, z, y, u, v) => v < seam(u) && cut(u, v) < .5);
    // 右岸老石头上早就住着的几样
    yield* scatter([U - 3, U + 6.4, C + 2.4, C + 6.4], 1400, 60, (x, z, y, u, v) => { if (v < seam(u) + .3 || calm(u, v) < .5) return 0; rnd() < .5 ? serpulid(h, x, z, 1.2) : brittle(h, x, z, rr(.10, .2)); return 1; });
    yield* scatter([U - 3, U + 6.4, C + 3, C + 6.4], 300, 7, (x, z, y, u, v) => { if (v < seam(u) + .5 || calm(u, v) < .8) return 0; crinoid(h, w, x, z, .02, rr(.16, .24), [226, 190, 120]); return 1; });
    yield* scatter([U - 3, U + 6.4, C - 6.4, C + 2], 700, 22, (x, z) => { h.when(rr(.25, .95)); brittle(h, x, z, rr(.10, .18)); return 1; }); h.when();
    snow(w, this, 340); yield* dust(h, this, 6400, () => 1, .15); marker(h, U + 5.0, C - 1.2, 7);
  }
};
