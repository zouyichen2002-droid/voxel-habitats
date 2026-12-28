// 退干的熔岩湖：岩浆灌满过这个坑，又一截一截退下去，四壁留下一圈圈玻璃棱，像浴缸圈。
import { base, basalt, rough, mid, plates, lobes, sm, noise, fbm, mix, stones, shards, dust, snow, shimmer, fuzz, carpet, crust, XZ, height, put, K, rnd, rr, M, spotter, marker, scatter, brittle, lerp, rings } from '../base.js';
export const [U, C] = mid(0, 1);
export const O = [U + .3, C], R = [3.5, 5.0];
const rad = (u, v) => Math.hypot((u - O[0]) / R[0], (v - O[1]) / R[1]) * (1 + .12 * (noise(u * .7, 4, v * .7) - .5));
const gap = (u, v) => Math.abs(u - U - .5 - .35 * Math.sin((v - C) * 1.2)) + (Math.abs(v - C - .7) > 1.6 ? 9 : 0); // 坑底的黑缝
const D = 1.45, deep = (u, v) => { const r = rad(u, v), f = sm(.0, .8, (u - O[0]) / R[0]); return sm(1.0, lerp(.86, .52, f), r); };
const raw = (x, z, u, v) => { const k = deep(u, v), y = k * D; return base(x, z, u, v) * (1 - .6 * k) + plates(u, v, 1.4, .20, 51) * (1 - k) + .10 * sm(1.18, 1.0, rad(u, v)) * (1 - k) - y + .05 * k * noise(u * 1.4, 3, v * 1.4) - .55 * sm(.17, .04, gap(u, v)) * k; };
const S = spotter(raw, U, C);
export default {
  id: 'drain', name: '退干的熔岩湖', start: [U + 4.6, C + .6], lift: .3, raw, grain: rough, fine: .035,
  tint(x, y, z, ny, l, u, v) { const k = deep(u, v), w = sm(.05, .2, k) * sm(.99, .9, k); let c = basalt(x, y, z, ny, .10 + .12 * k); if (w > .1) c = mix(c, [66, 70, 79], w * .75); return mix(c, [12, 12, 15], sm(.16, .05, gap(u, v)) * k); },
  spots: [
    S('dwall', '湖壁', -2.45, -1.0, { h: 1.5, el: .56, st: [-.9, -2.9], dy: .5 }),
    S('ddrip', '悬着的石壳', -1.5, 2.6, { h: 1.6, el: .46, st: [.2, 4.0], dy: .4 }),
    S('dcrack', '坑底的黑缝', .85, .8, { h: 1.3, el: .72, st: [2.5, 2.4] }),
    S('dmid', '坑中央', .9, -1.9, { h: 1.5, el: .64, st: [2.5, -3.5] })
  ],
  lights: [{ p: [0, 0, 0], c: [4.4, 4.1, 3.7], r: 7.0, on: (n, t, E) => E.mood === 'head' ? .95 : E.mood === 'red' ? .15 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + .8, C - .2); this.lights[0].p = [x, height(x, z) + 3.0, z]; }
    // 湖壁：岩浆一截一截退下去，每停一下就冻出一道薄唇边，一圈圈都是平的
    { const at = (q, y) => { const a = .62 + q * 5.05, c = Math.cos(a), s = Math.sin(a); let lo = .5, hi = 1.16; for (let i = 0; i < 13; i++) { const m = (lo + hi) / 2, [x, z] = XZ(O[0] + c * R[0] * m, O[1] + s * R[1] * m); if (height(x, z) < y) lo = m; else hi = m; } return [O[0] + c * R[0] * (lo - .012), O[1] + s * R[1] * (lo - .012)]; };
      const [x, z] = XZ(O[0], O[1]), y0 = height(...XZ(O[0] - R[0] * .6, O[1])) + .01; let top = 9; for (let i = 0; i < 40; i++) { const a = .62 + i / 40 * 5.05; top = Math.min(top, height(...XZ(O[0] + Math.cos(a) * R[0] * 1.14, O[1] + Math.sin(a) * R[1] * 1.14))); } yield* rings(g, at, 21.5, y0, Math.max(y0 + 1.0, top - .02), .135); }
    // 后沿没塌完的半圈壳，底下挂着石头水滴
    for (let i = 0; i < 13; i++) { const a = 2.0 + i / 12 * 2.3, u = O[0] + Math.cos(a) * R[0] * .92, v = O[1] + Math.sin(a) * R[1] * .92, [x, z] = XZ(O[0] + Math.cos(a) * R[0] * 1.08, O[1] + Math.sin(a) * R[1] * 1.08); if (Math.abs(v - C + 1.0) < 1.1) continue; crust(g, u, v, 1.35, 1.0, .10, { y: height(x, z) - .02, yaw: -a + Math.PI, rx: 0, rz: rr(-.06, .06), drip: .14, age: .15 }); yield; }
    // 掉在坑底的壳
    for (let i = 0; i < 26; i++) { const a = rr(0, 6.28), r = Math.sqrt(rnd()) * .74, u = O[0] + Math.cos(a) * r * R[0], v = O[1] + Math.sin(a) * r * R[1]; if (gap(u, v) < .7 || Math.hypot(u - U - .9, v - C + 1.9) < .8) continue; crust(g, u, v, rr(.5, 1.2), rr(.4, .9), rr(.04, .09), { yaw: rr(0, 6), rx: rr(-.35, .35), rz: rr(-.35, .35), dy: rr(.02, .14), age: .1, drip: .03 }); yield; }
    for (let i = 0; i < 40; i++) { const a = rr(0, 6.28), r = rr(1.12, 1.7), u = O[0] + Math.cos(a) * r * R[0], v = O[1] + Math.sin(a) * r * R[1]; if (Math.abs(u - U) > 6.4 || Math.abs(v - C) > 6.4 || u < U - 3) continue; crust(g, u, v, rr(.4, 1.0), rr(.4, .8), rr(.04, .08), { yaw: rr(0, 6), rx: rr(-.3, .3), rz: rr(-.3, .3), dy: .03, age: .2 }); yield; }
    yield* stones(g, [U - 5.6, U + 6.6, C - 6.6, C + 6.6], 5200, 460, (x, z, y, u, v) => gap(u, v) > .4 && (deep(u, v) < .02 || deep(u, v) > .95) && noise(u * .8, 6, v * .8) > .42, .03, .18, .15);
    yield* shards(h, [U - 4, U + 6.6, C - 6.6, C + 6.6], 3600, 1100, (x, z, y, u, v) => gap(u, v) > .3 && (deep(u, v) < .02 || deep(u, v) > .95));
    // 坑底温水缝边上一小片白毯
    for (let i = 0; i < 26; i++) { const v = C + .7 + rr(-1.6, 1.6), u = U + .5 + .35 * Math.sin((v - C) * 1.2) + rr(-.45, .45); h.when(rr(.02, .2), rnd() < .5 ? 0 : rr(.7, .95)); carpet(h, u, v, rr(.12, .34), { ok: (x, z, y, u, v) => gap(u, v) > .16 }); yield; } h.when();
    w.when(.04); yield* fuzz(w, [U - .4, U + 1.6, C - 1.2, C + 2.6], 6000, 220, (x, z, y, u, v) => gap(u, v) > .16 && gap(u, v) < .55 && noise(x * 2.4 + 8, 3, z * 2.4) > .44); w.when();
    for (const b of [-.4, .8, 1.8]) { const [x, z] = XZ(U + .5 + .35 * Math.sin(b * 1.2), C + b); shimmer(h, x, height(x, z) + .3, z, 6, .8, .10); }
    yield* scatter([U - 5, U + 6.4, C - 6.4, C + 6.4], 500, 16, (x, z) => { h.when(rr(.4, .95)); brittle(h, x, z, rr(.10, .18)); return 1; }); h.when();
    snow(w, this, 320); yield* dust(h, this, 5600, (x, z, y, u, v) => gap(u, v) > .4, .2); marker(h, U + 4.4, C - .2, 2);
  }
};
