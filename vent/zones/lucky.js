// 幸运丘：几千年堆出来的一座锈山，早就不冒热水了。顶上几根秃烟囱，坡上坐着小铃铛一样的栉水母。
import { base, basalt, sulfide, rough, mid, sm, noise, fbm, mix, stones, dust, snow, scatter, brittle, polyp, crinoid, goose, glass, chimney, log, blotch, boulder, XZ, height, normal, K, rnd, rr, spotter, marker, lerp } from '../base.js';
export const [U, C] = mid(2, 5);
export const PEAK = [-1.9, .2]; export const TOP = [];
const FLAT = [[1.4, -2.9, .75], [2.2, 1.0, .8], [.7, 3.3, .75], [3.4, -.9, .7]], calm = (u, v) => FLAT.reduce((k, [a, b, r]) => k * sm(r * .5, r * 1.15, Math.hypot(u - U - a, v - C - b)), 1);
const hump = (u, v) => { const d = Math.hypot((u - U - PEAK[0]) / 4.3, (v - C - PEAK[1]) / 5.6) + (noise(u * .5, 3, v * .5) - .5) * .22; return sm(1.0, .05, d); };
export const red = (u, v) => sm(.02, .45, hump(u, v) + (noise(u * .9, 7, v * .9) - .5) * .35);
const raw = (x, z, u, v) => { const k = hump(u, v), c = calm(u, v); return base(x, z, u, v) + 2.3 * k + (.42 * (noise(u * 1.4, 4, v * 1.4) - .5) + .20 * (noise(u * 3.6, 5, v * 3.6) - .5)) * lerp(.25, 1, k) * lerp(.18, 1, c); };
const S = spotter(raw, U, C), CH = [[-1.9, .3, 1.35, .30, .16, 3], [-2.6, -1.2, 1.0, .26, .15, 9], [-2.9, 1.7, 1.15, .27, .15, 21], [-1.2, 1.9, .62, .22, .15, 33], [-.75, -1.55, .55, .22, .16, 41]];
export default {
  id: 'lucky', name: '幸运丘', start: [U + 4.1, C - .6], lift: .9, raw, grain: rough, fine: .034,
  tint(x, y, z, ny, l, u, v) { const k = red(u, v), n = fbm(x * 1.6, y * 2, z * 1.6), q = noise(x * 5, y * 5, z * 5); let c = basalt(x, y, z, ny, .6), s = n > .56 ? [112, 68, 50] : n > .44 ? [92, 60, 48] : [70, 58, 54]; if (q > .72) s = mix(s, [140, 106, 66], .5); return mix(c, s, k); },
  spots: [
    S('lslope', '从丘脚到丘顶', .2, -.2, { h: 4.0, el: .52, st: [3.6, -1.2], far: 1, up: 1, dy: .1 }),
    S('lbell', '坐在坡上的小铃铛', 1.4, -2.9, { h: 1.15, el: .56, st: [3.0, -4.7], dy: .12 }),
    S('lsoft', '一条认不出的软东西', 2.2, 1.0, { h: 1.1, el: .68, st: [3.9, 2.6] }),
    S('lrust', '锈石头', .7, 3.3, { h: 1.2, el: .64, st: [2.6, 5.0] }),
    S('lpipe', '秃烟囱的口子', CH[4][0], CH[4][1], { h: 1.4, el: .66, st: [1.4, -3.4], dy: .50, up: 1 }),
    S('lwalk', '踮脚走路的虾', 3.4, -.9, { h: 1.35, el: .56, st: [4.2, .9] })
  ],
  lights: [{ p: [0, 0, 0], c: [3.3, 2.9, 2.5], r: 6.4, on: (n, t, E) => E.mood === 'head' ? .9 : E.mood === 'red' ? .13 : 0 }, { p: [0, 0, 0], c: [2.4, 2.1, 1.8], r: 4.2, on: (n, t, E) => E.mood === 'head' ? .7 : E.mood === 'red' ? .10 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + 2.0, C - .6); this.lights[0].p = [x, height(x, z) + 3.2, z]; const [a, b] = XZ(U - .6, C + .4); this.lights[1].p = [a, height(a, b) + 2.6, b]; }
    for (const [i, [a, b, H, r0, r1, sd]] of CH.entries()) { TOP[i] = chimney(g, U + a, C + b, H, r0, r1, sd, { rust: .75, hollow: i === 4 ? .5 : .25, sp: .024, solid: i === 4 ? 0 : 1 }); yield; }
    for (const [a, b, L, r, y] of [[-.2, .7, 1.0, .16, .5], [-1.0, -3.0, .8, .14, 2.0], [.3, 2.0, .7, .13, 1.1], [1.0, -.7, .8, .13, 2.6], [-2.2, 3.4, .9, .15, .2]]) { log(g, U + a, C + b, L, r, y, rr(-.12, .12), .85); yield; }
    // 坡上的锈碎块：越往上越红，棱角分明
    const R = [U - 6, U + 6.4, C - 6.6, C + 6.6], free = (u, v) => calm(u, v) > .55;
    yield* scatter(R, 12000, 1000, (x, z, y, u, v) => { const k = red(u, v); if (!free(u, v) || rnd() > k * .9 + .04 || noise(u * 1.1, 8, v * 1.1) < .38) return 0; const r = lerp(.028, .17, rnd() ** 2.8), q = rnd(), c = q < .42 ? [106, 66, 48] : q < .75 ? [82, 58, 48] : q < .93 ? [64, 56, 54] : [128, 100, 66], e = rr(.85, 1.15); boulder(g, x, y + r * .15, z, r * rr(.6, 1.7), r * rr(.35, .85), r * rr(.6, 1.7), Math.max(.018, r * .16), rr(0, 90), (a, b) => c.map(v => v * e * (.80 + .28 * b))); return 1; });
    // 掉下来的锈末，一摊一摊
    for (let i = 0; i < 110; i++) { const u = U + rr(-5, 4.6), v = C + rr(-5.8, 5.8), k = red(u, v); if (rnd() > k + .05) continue; const q = rnd() < .3 ? [142, 108, 68] : [108, 68, 48]; blotch(h, u, v, rr(.14, .42), (x, y, z) => { const n = noise(x * 8, 3, z * 8); return n < .3 ? null : q.map(v => v * (.75 + .5 * n)); }, { n: 2100, s: .046 }); if (i % 10 === 0) yield; }
    // 住户：样样都有几个
    yield* scatter(R, 5200, 170, (x, z, y, u, v) => { if (!free(u, v) || rnd() > .2 + red(u, v)) return 0; const q = rnd(); if (q < .30) goose(h, x, z, rr(.06, .13), 1.1); else if (q < .52) polyp(h, w, x, z, rr(.035, .08), rnd() < .5 ? [196, 144, 130] : [150, 96, 84], [232, 200, 186]); else if (q < .70) crinoid(h, w, x, z, rnd() < .3 ? rr(.15, .3) : .02, rr(.13, .22), rnd() < .5 ? [226, 186, 110] : [214, 110, 84]); else if (q < .82) glass(h, x, z, rr(.10, .20), rr(.03, .05)); else brittle(h, x, z, rr(.10, .18)); return 1; });
    yield* stones(g, R, 4200, 400, (x, z, y, u, v) => free(u, v) && red(u, v) < .5 && noise(u * .8, 6, v * .8) > .40, .03, .18, .6);
    snow(w, this, 520); yield* dust(h, this, 3000, (x, z, y, u, v) => free(u, v) && red(u, v) < .5, .05); marker(h, U + 4.3, C + 3.4, 12);
  }
};
