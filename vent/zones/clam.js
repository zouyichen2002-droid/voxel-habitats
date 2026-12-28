// 白瓜贝的裂缝：老石头上几道细长的缝。头几年是空的，第九年起，一排排白壳竖着插在缝里，像插在架上的盘子。
import { base, basalt, stain, matted, rough, mid, lobes, plates, sm, noise, fbm, mix, stones, shards, dust, snow, shimmer, fuzz, carpet, clam, bivalve, CLAMCOL, tevnia, mussels, scatter, stick, XZ, height, K, rnd, rr, spotter, marker, brittle, serpulid, polyp, goose } from '../base.js';
export const [U, C] = mid(2, 1);
export const LINES = [v => U - .7 + .5 * Math.sin((v - C) * .7 + .5), v => U + 1.5 + .35 * Math.sin((v - C) * .9 + 2), v => U - 3.0 + .4 * Math.sin((v - C) * .6)];
const END = [[-5.4, 5.2], [-4.2, 4.6], [-3.4, 5.6]];
export const crack = (u, v) => { let d = 9; for (let i = 0; i < 3; i++) d = Math.min(d, Math.abs(u - LINES[i](v)) + 2 * (sm(END[i][0] + .8, END[i][0] - .4, v - C) + sm(END[i][1] - .8, END[i][1] + .4, v - C))); return d; };
const FLAT = [[1.7, -1.9, .85], [1.6, 1.6, .8], [3.2, 3.7, .8]], calm = (u, v) => FLAT.reduce((k, [a, b, r]) => k * sm(r * .55, r * 1.1, Math.hypot(u - U - a, v - C - b)), 1);
const raw = (x, z, u, v) => { const d = crack(u, v) + (noise(x * 4, 2, z * 4) - .5) * .07; return base(x, z, u, v) + (plates(u, v, 1.9, .20, 121) + lobes(u, v, 1.2, .10, 123)) * calm(u, v) * sm(.1, .5, d) + .16 * sm(.75, .16, d) - .46 * sm(.17, .05, d); };
const S = spotter(raw, U, C), free = (u, v) => FLAT.every(([a, b, r]) => Math.hypot(u - U - a, v - C - b) > r * .6);
export default {
  id: 'clam', name: '白瓜贝的裂缝', start: [U + 4.2, C - .2], raw, grain: rough, fine: .039,
  tint(x, y, z, ny, l, u, v) { const d = crack(u, v), e = sm(.7, .12, d + (noise(x * 2, 2, z * 2) - .5) * .4); return mix(matted(stain(basalt(x, y, z, ny, .7), x, y, z, e * .5), x, y, z, e * .3), [16, 15, 17], sm(.15, .05, d) * .9); },
  spots: [
    S('kstand', '竖着的一只', 1.48, -2.1, { h: .95, el: .54, st: [3.4, -3.7], dy: .36 }),
    S('kcrack', '一段裂缝', 1.6, 1.6, { h: 1.6, el: .62, st: [3.5, -.3] }),
    S('kshell', '两片空壳', 3.2, 3.7, { h: 1.05, el: .70, st: [4.2, 2.0] })
  ],
  lights: [{ p: [0, 0, 0], c: [3.1, 2.8, 2.4], r: 5.8, on: (n, t, E) => E.mood === 'head' ? .8 : E.mood === 'red' ? .12 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + 1.4, C - .2); this.lights[0].p = [x, height(x, z) + 3.0, z]; }
    // 白瓜贝：一个挨一个竖在缝里，三道缝，越靠近热水来得越早
    for (let i = 0; i < 3; i++) for (let v = C + END[i][0] + .5; v < C + END[i][1] - .4; v += rr(.05, .12)) { const u = LINES[i](v); if (!free(u, v) || noise(v * 1.1 + i * 9, 3, 5) < .30) continue; const [x, z] = XZ(u + rr(-.05, .05), v), L = rr(.20, .34), t = rr(.66, .84) + .03 * i; clam(h, x, z, L, rr(-.5, .5) + (rnd() < .4 ? 1.5 : 0), t, crack(u, v) < .06 ? .34 : .1); if (rnd() < .3) yield; }
    for (let i = 0; i < 14; i++) { const u = U + rr(-3.4, 2.6), v = C + rr(-5, 5); if (!free(u, v) || crack(u, v) > .9) continue; const L = rr(.16, .24); h.when(0); stick(h, ...XZ(u, v), .02, rr(0, 6.28), c => { c.in(0, 0, 0, 0, 0, rr(-.2, .2)); const n = Math.round(L * 1100); for (let q = 0; q < n; q++) { const a = q * 2.39996, f = Math.sqrt(q / n), k = f > .9 ? .6 : rr(.9, 1.05); c.push(Math.cos(a) * f * L * .30, L * .13 * (1 - f * f), Math.sin(a) * f * L * .5, Math.cos(a) * f * .6, 1, Math.sin(a) * f * .5, 0, 0, 1, .015, .013, 178 * k, 174 * k, 160 * k, 0, K.HARD, 0); } c.out(); }); yield; } h.when();
    for (let i = 0; i < 70; i++) { const q = i % 3, v = C + rr(END[q][0], END[q][1]), u = LINES[q](v) + rr(-.35, .35); if (!free(u, v)) continue; h.when(rr(0, .5), rnd() < .3 ? rr(.7, .97) : 0); carpet(h, u, v, rr(.10, .28), { ok: (x, z, y, u, v) => crack(u, v) > .10 }); yield; } h.when();
    const R = [U - 4, U + 3, C - 5.6, C + 5.6]; yield* fuzz(w, R, 14000, 620, (x, z, y, u, v) => crack(u, v) > .1 && crack(u, v) < .5 && noise(x * 2.4 + 8, 3, z * 2.4) > .46);
    yield* tevnia(h, w, R, 160, (u, v) => free(u, v) ? sm(.35, .1, crack(u, v)) * sm(.48, .6, noise(u, 7, v)) : 0, { t: .1, end: .34, H: .2 });
    yield* mussels(h, R, 9000, 260, (u, v) => free(u, v) && crack(u, v) > .1 ? sm(.7, .15, crack(u, v)) * sm(.5, .62, noise(u * .9 + 20, 9, v * .9)) : 0, { t: .35, dt: .45 });
    yield* stones(g, [U - 6, U + 6.6, C - 6.6, C + 6.6], 7000, 760, (x, z, y, u, v) => crack(u, v) > .35 && calm(u, v) > .6 && noise(u * .8, 6, v * .8) > .42, .03, .22, .7);
    // 离缝远一点：龙介虫、海葵、茗荷、蛇尾
    yield* scatter([U - 6, U + 6.4, C - 6.4, C + 6.4], 3400, 210, (x, z, y, u, v) => { if (crack(u, v) < .7 || calm(u, v) < .7 || noise(u * .7 + 3, 3, v * .7) < .42) return 0; const q = rnd(); if (q < .5) { h.when(rr(.05, .7)); serpulid(h, x, z, 1.2); } else if (q < .72) brittle(h, x, z, rr(.10, .2)); else if (q < .86) { h.when(.2); w.when(.2); polyp(h, w, x, z, rr(.03, .06), [178, 120, 112], [226, 190, 180]); } else { h.when(.15); w.when(.15); for (let i = 0; i < 5; i++) goose(w, x + rr(-.05, .05), z + rr(-.05, .05), rr(.06, .12)); } h.when(); w.when(); return 1; });
    for (let i = 0; i < 3; i++) for (const b of [-2.6, .4, 2.8]) { const [x, z] = XZ(LINES[i](C + b), C + b); shimmer(h, x, height(x, z) + .3, z, 4, .5, .09); }
    snow(w, this, 320); yield* dust(h, this, 5600, (x, z, y, u, v) => crack(u, v) > .5, .05); marker(h, U + 4.6, C + 1.8, 20);
  }
};
