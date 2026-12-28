// 裂口：熔岩就是从这道缝里出来的。刚喷完时缝底还有橙光，往后结壳、落灰，缝边长出一条白毯。
import { base, basalt, rough, mid, plates, sm, noise, fbm, mix, stones, shards, dust, snow, shimmer, fuzz, carpet, crust, smoke, tevnia, scatter, XZ, height, put, K, rnd, rr, M, spotter, marker, mussels } from '../base.js';
export const [U, C] = mid(0, 0);
export const mid0 = v => U + .5 + .5 * Math.sin((v - C) * .62) + .12 * Math.sin((v - C) * 2.7);
const hw = v => .64 * sm(6.3, 4.2, Math.abs(v - C + .2)) * (.75 + .5 * noise(v * 1.3, 4, 2));
export const off = (u, v) => Math.abs(u - mid0(v)) - hw(v); // 离缝边多远，缝里是负的
const small = (u, v) => Math.min(Math.abs(v - C - 2.2 - .4 * Math.sin((u - U) * 1.3)) + (u < U + 1 || u > U + 4.4 ? 9 : 0), Math.abs(v - C + 3.0 + .4 * Math.sin((u - U) * 1.1)) + (u < U + 1 || u > U + 3.6 ? 9 : 0));
const raw = (x, z, u, v) => { const d = off(u, v) + (noise(x * 5, 2, z * 5) - .5) * .10, w = hw(v); return base(x, z, u, v) + plates(u, v, 1.25, .34, 41) * sm(.0, .7, d) * sm(.1, .5, small(u, v)) + .30 * sm(1.5, .05, d) * sm(0, .06, d + .05) - (w > .06 ? 1.35 * sm(.02, -.16, d) * sm(.06, .3, w) : 0) - .30 * sm(.13, .02, small(u, v)); };
const S = spotter(raw, U, C);
export default {
  id: 'fissure', name: '裂口', start: [U + 4.6, C - .4], raw, grain: rough, fine: .040,
  tint(x, y, z, ny, l, u, v) { const d = Math.min(off(u, v), small(u, v) * 2); const o = off(u, v) + (noise(x * 6, y * 6, z * 6) - .5) * .09, lip = sm(-.04, .0, o) * sm(.19, .11, o) * sm(.05, .2, hw(v)) * sm(.45, .7, ny); const K1 = 1 + .75 * sm(1.7, .5, Math.hypot(u - U - .9, v - C - .2)); return mix(mix(basalt(x, y, z, ny, .04 + .3 * sm(3, 6, u - U)), mix([48, 51, 60], [98, 105, 116], sm(.1, .8, Math.sin(y * 31 + 2.5 * noise(x * .9, 3, z * .9)))), sm(.45, .05, d) * .85), noise(x * 15, y * 15, z * 15) > .45 ? [168, 176, 186] : [128, 136, 148], lip * .8).map(q => q * K1); },
  spots: [
    S('fedge', '裂缝边', 1.05, .2, { h: 1.8, el: .70, st: [2.9, -1.6] }),
    S('fhot', '直接冒水的石缝', 2.4, 2.35, { h: 1.2, el: .62, st: [4.2, 3.9] }),
    S('fseis', '半埋的黄色仪器', 3.0, -3.1, { h: 1.3, el: .66, st: [4.6, -4.8] })
  ],
  lights: [{ p: [0, 0, 0], c: [3.5, 3.25, 3.0], r: 5.4, on: (n, t, E) => E.mood === 'head' ? .75 : E.mood === 'red' ? .11 : 0 }, { p: [0, 0, 0], c: [3.4, 1.0, .18], r: 3.6, on: (n, t, E) => E.dial < .03 ? (1 - E.dial / .03) * (.9 + .1 * Math.sin(t * 2.1)) : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + 1.6, C + .6); this.lights[0].p = [x, 3.0, z]; const [a, b] = XZ(mid0(C), C); this.lights[1].p = [a, height(a, b) + .5, b]; }
    // 缝底的橙光：一块块黑壳，壳缝里透出来
    h.when(0, .03); for (let i = 0; i < 9000; i++) { const v = C + rr(-4.8, 4.6), w0 = hw(v), u = mid0(v) + rr(-1, 1) * w0 * .95; if (w0 < .1) continue; const [x, z] = XZ(u, v), n = noise(x * 5, 3, z * 5), e = Math.abs(n - .5); if (e > .17) continue; const k = 1 - e / .17, y = height(x, z); h.push(x, y + .02, z, 0, 1, 0, rr(-1, 1), 0, rr(-1, 1), .040, .030, 255 * (.5 + .4 * k), 116 * k + 24, 18 * k, 2, K.GLOW, 0); if (i % 200 === 0) yield; }
    for (let i = 0; i < 7; i++) { const v = C - 3.6 + i * 1.2 + rr(-.3, .3), [x, z] = XZ(mid0(v), v); smoke(h, x, height(x, z) + .3, z, 13, 3.0, .17, { lit: [186, 130, 84] }); }
    h.when(0, .10); for (const [a, b] of [[2.2, 2.3], [3.3, 2.0], [2.0, -3.4]]) { const [x, z] = XZ(U + a, C + b); smoke(h, x, height(x, z) + .25, z, 14, 1.9, .11, { dark: [58, 56, 58], lit: [170, 160, 150] }); shimmer(h, x, height(x, z), z, 8, .5, .07, .10); } h.when();
    // 缝两边翘起来的石皮，一层压一层
    for (let i = 0; i < 34; i++) { const v = C + rr(-5.6, 5.6), s = rnd() < .5 ? -1 : 1, u = mid0(v) + s * (hw(v) + rr(.25, 1.2)); if (Math.hypot(u - U - 1.1, v - C - .2) < .8 || Math.abs(u - U - .5) > 4) continue; const n = 1 + (rnd() * 3 | 0); for (let q = 0; q < n; q++) crust(g, u + s * q * .10, v + rr(-.1, .1), rr(.5, 1.1), rr(.4, .9), rr(.03, .06), { yaw: rr(-.6, .6), rx: s * rr(.05, .4), rz: rr(-.15, .15), dy: .03 + q * .07, age: .03 }); yield; }
    for (let i = 0; i < 5; i++) crust(g, mid0(C + .2) + hw(C + .2) + .30 + i * .05, C + .2, 1.5 - i * .12, .5 - i * .04, .030, { dy: -.10 + i * .042, age: .03, rx: .05, sp: .024, keep: 1, lit: 1.55 });
    yield* stones(g, [U - 3, U + 6.6, C - 6.6, C + 6.6], 5200, 480, (x, z, y, u, v) => off(u, v) > .25 && small(u, v) > .3 && noise(u * .8, 6, v * .8) > .42, .03, .20, .08);
    yield* stones(g, [U - 5.6, U - 2.6, C - 6.6, C + 6.6], 1600, 150, () => 1, .08, .36, .5);
    yield* shards(h, [U - 4, U + 6.6, C - 6.6, C + 6.6], 5200, 1500, (x, z, y, u, v) => off(u, v) > .1 && small(u, v) > .2);
    // 后来：缝边一条白毯，零星的细管虫和贻贝
    for (let i = 0; i < 40; i++) { const v = C + rr(-5, 5), s = rnd() < .5 ? -1 : 1, u = mid0(v) + s * (hw(v) + rr(.05, .3)); h.when(rr(.03, .16), rr(.55, .97)); carpet(h, u, v, rr(.12, .32), { ok: (x, z, y, u, v) => off(u, v) > .04 }); yield; } h.when();
    for (const [a, b] of [[2.4, 2.3], [2.2, -3.2]]) { h.when(.05); carpet(h, U + a, C + b, .4, { ok: (x, z, y, u, v) => small(u, v) > .08 }); } h.when();
    const R = [U - 1.4, U + 4.4, C - 5, C + 5], ed = (u, v) => Math.min(Math.max(0, off(u, v)), small(u, v)); w.when(.05); yield* fuzz(w, R, 9000, 380, (x, z, y, u, v) => ed(u, v) > .06 && ed(u, v) < .42 && noise(x * 2.4 + 8, 3, z * 2.4) > .46); w.when();
    const free = (u, v) => Math.hypot(u - U - 1.1, v - C - .2) > .6 && Math.hypot(u - U - 2.4, v - C - 2.35) > .5; yield* tevnia(h, w, R, 240, (u, v) => ed(u, v) > .05 && free(u, v) ? sm(.45, .1, ed(u, v)) * sm(.42, .56, noise(u, 7, v)) : 0, { end: .34 });
    yield* mussels(h, R, 7000, 210, (u, v) => ed(u, v) > .05 && free(u, v) ? sm(.6, .1, ed(u, v)) * sm(.46, .58, noise(u + 9, 7, v)) : 0, { t: .4, dt: .5 });
    snow(w, this, 380, -.6, 3, [150, 156, 160]); yield* dust(h, this, 6000, (x, z, y, u, v) => off(u, v) > .3, .18); marker(h, U + 4.2, C + 1.0, 1);
  }
};
