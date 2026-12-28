// 壳底下：掀开一块十厘米厚的石壳，底下住着一屋子管虫。2023 年才有人这么掀过。
import { base, basalt, stain, matted, rough, mid, lobes, sm, noise, fbm, mix, stones, shards, dust, snow, shimmer, fuzz, carpet, crust, tevnia, grove, mussels, scatter, stick, XZ, height, K, rnd, rr, spotter, marker, brittle } from '../base.js';
export const [U, C] = mid(0, 3);
export const LID = [1.1, .2], W = [.62, .95]; // 石壳在哪；洞的半宽（前后、左右）
export const crack = (u, v) => { const a = u - U, b = v - C; return Math.min(Math.abs(a - .15 - .35 * Math.sin(b * 1.1)) + 3 * sm(4.4, 5.6, Math.abs(b)), Math.abs(b + 2.6 - .3 * Math.sin(a * 1.4)) + 3 * sm(2.8, 4, Math.abs(a - 1)), Math.abs(b - 3.1 + .35 * a) + 3 * sm(2.6, 3.8, Math.abs(a - .5))); };
const hole = (u, v) => { const x = Math.abs(u - U - LID[0]) / W[0], y = Math.abs(v - C - LID[1]) / W[1]; return Math.pow(Math.pow(x, 4) + Math.pow(y, 4), .25) + (noise(u * 4, 3, v * 4) - .5) * .12; };
const raw = (x, z, u, v) => { const d = crack(u, v), k = hole(u, v), a = sm(1.9, 1.15, k); return base(x, z, u, v) * (1 - .3 * a) + lobes(u, v, 1.5, .20, 71) * (1 - a) - .30 * sm(.15, .02, d) * (1 - sm(1.5, 1.1, k)) - .42 * sm(1.02, .90, k); };
const S = spotter(raw, U, C), clear = (u, v) => hole(u, v) > 1.35 && Math.hypot(u - U - 1.3, v - C + 2.9) > .55;
export default {
  id: 'cavity', name: '壳底下', start: [U + 4.4, C + .4], raw, grain: rough, fine: .032,
  tint(x, y, z, ny, l, u, v) { const k = hole(u, v), e = sm(.9, .1, crack(u, v) + (noise(x * 1.2, 2, z * 1.2) - .5) * .7); let c = matted(stain(basalt(x, y, z, ny, .32), x, y, z, e * .6), x, y, z, e * .35); if (k < 1.04) c = mix(c, k < .92 ? (noise(x * 4, 3, z * 4) > .45 ? [206, 206, 194] : [168, 162, 134]) : [44, 46, 54], .85); return c; },
  spots: [
    S('clid', '能掀的石壳', 1.0, .2, { h: 2.6, el: .56, st: [3.6, -2.3], dy: .30 }),
    S('ccrack', '冒温水的裂缝', 1.3, -2.9, { h: 1.2, el: .66, st: [3.2, -4.6] })
  ],
  lights: [{ p: [0, 0, 0], c: [3.0, 2.7, 2.3], r: 5.0, on: (n, t, E) => E.mood === 'head' ? .75 : E.mood === 'red' ? .11 : 0 }],
  *build(g, h, w) {
    yield* stones(g, [U + LID[0] + .80, U + LID[0] + 1.02, C + LID[1] - .95, C + LID[1] + .25], 90, 11, () => 1, .05, .13, .25); // 石壳前沿碎下来的
    { const [x, z] = XZ(U + 1.8, C - .3); this.lights[0].p = [x, 2.8, z]; }
    const R = [U - 4, U + 4.6, C - 5.6, C + 5.6];
    for (let i = 0; i < 44; i++) { const u = U + rr(-3, 3.8), v = C + rr(-5, 5); if (crack(u, v) > .6 || !clear(u, v)) continue; h.when(rr(0, .1), rnd() < .5 ? 0 : rr(.5, .9)); carpet(h, u, v, rr(.14, .36), { ok: (x, z, y, u, v) => crack(u, v) > .10 && hole(u, v) > 1.2 }); yield; } h.when();
    yield* fuzz(w, R, 12000, 620, (x, z, y, u, v) => crack(u, v) > .1 && crack(u, v) < .6 && clear(u, v) && noise(x * 2.4 + 8, 3, z * 2.4) > .46);
    const near = (u, v) => clear(u, v) ? sm(.5, .08, crack(u, v)) * sm(.40, .55, noise(u * .9 + 3, 7, v * .9)) : 0;
    yield* tevnia(h, w, R, 420, near, { t: .10, end: 0, H: .24 }); yield* grove(h, w, R, 130, near, { H1: 1.05, t: .26, dt: .3 });
    yield* mussels(h, R, 12000, 520, (u, v) => clear(u, v) ? sm(.85, .2, crack(u, v)) * sm(.44, .56, noise(u * .8 + 20, 9, v * .8)) : 0, { t: .30, dt: .5 });
    for (let i = 0; i < 24; i++) { const u = U + rr(-4.6, 5.4), v = C + rr(-6, 6); if (crack(u, v) < .7 || hole(u, v) < 2.2 || Math.hypot(u - U - 1.3, v - C + 2.9) < .9) continue; crust(g, u, v, rr(.5, 1.2), rr(.4, 1), rr(.05, .10), { yaw: rr(0, 6), rx: rr(-.22, .22), rz: rr(-.22, .22), dy: .02, age: .35 }); yield; }
    yield* stones(g, [U - 6, U + 6.6, C - 6.6, C + 6.6], 5200, 520, (x, z, y, u, v) => crack(u, v) > .25 && clear(u, v) && noise(u * .8, 6, v * .8) > .42, .03, .19, .35);
    yield* shards(h, [U - 5, U + 6.6, C - 6.6, C + 6.6], 2600, 620, (x, z, y, u, v) => crack(u, v) > .3 && hole(u, v) > 1.2 && noise(u * .8, 6, v * .8) < .5);
    for (const [a, b] of [[.2, -3.6], [.35, -1.6], [-.1, 2.2], [1.6, -2.7], [-.4, 3.3], [1.8, 2.5]]) { const [x, z] = XZ(U + a, C + b); shimmer(h, x, height(x, z) + .2, z, 7, .9, .10); }
    yield* scatter([U - 2, U + 6.4, C - 6.4, C + 6.4], 500, 18, (x, z, y, u, v) => { if (!clear(u, v)) return 0; h.when(rr(.3, .9)); brittle(h, x, z, rr(.10, .18)); return 1; }); h.when();
    snow(w, this, 320); yield* dust(h, this, 5600, (x, z, y, u, v) => crack(u, v) > .5 && hole(u, v) > 1.3, .15); marker(h, U + 4.4, C - 2.2, 26);
  }
};
