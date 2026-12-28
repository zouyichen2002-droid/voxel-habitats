// 哨兵尖塔：右边尽头一座熄了火的高塔。越高水流越快，等饭漂过来的动物就越挤。
import { base, basalt, sulfide, rough, mid, lobes, sm, noise, fbm, mix, stones, shards, dust, snow, scatter, brittle, polyp, crinoid, glass, chimney, log, crust, boulder, XZ, height, K, rnd, rr, spotter, marker, lerp, clamp } from '../base.js';
export const [U, C] = mid(2, 6);
export const A = [-1.9, -.3], H0 = 3.9; export const PT = [], TOP = [];
const FLAT = [[1.6, 1.9, .8], [2.6, -2.3, .85]], calm = (u, v) => FLAT.reduce((k, [a, b, r]) => k * sm(r * .55, r * 1.1, Math.hypot(u - U - a, v - C - b)), 1), foot = (u, v) => sm(3.4, .9, Math.hypot(u - U - A[0], (v - C - A[1]) * .85) + (noise(u, 3, v) - .5) * .8);
const raw = (x, z, u, v) => base(x, z, u, v) + (lobes(u, v, 1.5, .26, 171) + .05) * lerp(.2, 1, calm(u, v)) * (1 - foot(u, v) * .7) + .55 * foot(u, v);
const S = spotter(raw, U, C); export const LEDGE = [A[0] + 1.02, A[1] + .15, 1.55], CROWN = [A[0] + .72, A[1] + .05, 2.95], base0 = raw(...XZ(U + A[0], C + A[1]), U + A[0], C + A[1]);
export default {
  id: 'spire', name: '哨兵尖塔', start: [U + 2.5, C - .5], lift: 2.9, raw, grain: rough, fine: .034,
  tint(x, y, z, ny, l, u, v) { const k = foot(u, v), n = fbm(x * 1.4, 4, z * 1.4); return mix(mix(basalt(x, y, z, ny, .7), [124, 118, 106], sm(.05, -.2, l) * .5), n > .52 ? [112, 74, 52] : [78, 66, 60], k * .85); },
  spots: [
    S('stall', '从塔脚到塔顶', -.4, -.3, { h: 5.0, el: .36, st: [3.0, -1.4], far: 1, up: 1, dy: 1.6 }),
    S('sledge', '塔腰上的石台', LEDGE[0], LEDGE[1], { h: 1.6, el: .50, st: [1.9, 1.3], up: 1, rim: base0 + LEDGE[2] + .05 }),
    S('scrown', '塔顶下面的石台', CROWN[0], CROWN[1], { h: 1.5, el: .50, st: [1.6, -2.0], up: 1, rim: base0 + CROWN[2] + .05 }),
    S('sfoot', '塔脚下的一根羽毛', 1.6, 1.9, { h: 1.35, el: .60, st: [3.4, 3.6] }),
    S('stree', '小树一样的海绵', 2.6, -2.3, { h: 1.2, el: .56, st: [4.2, -4.0], dy: .10 })
  ],
  lights: [{ p: [0, 0, 0], c: [2.9, 2.6, 2.3], r: 6.2, on: (n, t, E) => E.mood === 'head' ? 1 : E.mood === 'red' ? .15 : 0 }, { p: [0, 0, 0], c: [3.2, 2.9, 2.5], r: 5.2, on: (n, t, E) => E.mood === 'head' ? .85 : E.mood === 'red' ? .11 : 0 }],
  *build(g, h, w) {
    const [tx, tz] = XZ(U + A[0], C + A[1]), y0 = height(tx, tz); { const [x, z] = XZ(U + 1.4, C - .8); this.lights[0].p = [x, y0 + 3.6, z]; const [a, b] = XZ(U + 2.4, C + .6); this.lights[1].p = [a, y0 + 2.0, b]; }
    // 塔：一根主干，旁边挤着几根矮的。画的时候顺手记下表面的点，后面往上挂东西
    const rec = (x, y, z, ny, f) => { if (rnd() < .07) PT.push([x, y, z, (y - y0) / H0]); return sulfide(x, y, z, ny, .5); }; PT.length = 0;
    TOP[0] = chimney(g, U + A[0], C + A[1], H0, 1.12, .34, 5, { C: rec, rust: .5, sp: .032, shelf: .10 }); yield;
    for (const [a, b, H, r0, r1, sd] of [[-2.7, .9, 2.5, .62, .22, 12], [-2.4, -1.5, 2.9, .66, .24, 27], [-1.0, .75, 1.35, .42, .20, 39], [-.95, -1.25, 1.0, .38, .19, 51], [-3.3, -.3, 3.1, .60, .24, 63]]) { chimney(g, U + a, C + b, H, r0, r1, sd, { C: rec, sp: .030, shelf: .16 }); yield; }
    // 两块凸出来的石台
    for (const [a, b, y] of [LEDGE, CROWN]) { for (let i = 0; i < 6; i++) crust(g, U + a - .16 * i + (i ? .10 : 0), C + b + (i ? rr(-.16, .16) : 0), 1.05 + (i ? rr(-.35, .1) : 0), .74 - i * .03, .10, { y: y0 + y - .10 - i * .085, yaw: i ? rr(-.35, .35) : .1, sp: .028, C: (x, y, z, ny) => sulfide(x, y, z, ny, .4) }); const [x, z] = XZ(U + a, C + b); for (let i = 0; i < 260; i++) { const q = i * 2.39996, r = Math.sqrt(i / 260), n = noise(Math.cos(q) * r * 3 + a * 9, 2, Math.sin(q) * r * 3), c = n > .55 ? [120, 78, 52] : [84, 70, 62]; h.push(x + Math.cos(q) * r * .30 + Math.sin(q) * r * .22, y0 + y + .012, z + Math.sin(q) * r * .30 - Math.cos(q) * r * .18, 0, 1, 0, 1, 0, 0, .034, .028, ...c, 0, K.HARD, 0); } yield; }
    // 挂在塔上的：越往上越密
    const near = (x, y, z) => [LEDGE, CROWN].some(([a, b, q]) => { const [X, Z] = XZ(U + a, C + b); return Math.hypot(x - X, z - Z) < .55 && Math.abs(y - y0 - q) < .55; }); let n = 0;
    for (const [x, y, z, f] of PT) { if (f < .06 || near(x, y, z) || rnd() > .014 + .46 * f * f) continue; const q = rnd(); if (n++ > 420) break; if (q < .34) crinoid(h, w, x, z, .02, rr(.13, .24), rnd() < .6 ? [228, 190, 116] : [216, 118, 86], y); else if (q < .50) crinoid(h, w, x, z, rr(.16, .34), rr(.12, .19), [232, 206, 150], y, 9); else if (q < .74) glass(h, x, z, rr(.12, .30), rr(.035, .075), y - .02); else if (q < .92) polyp(h, w, x, z, rr(.035, .075), [206, 150, 140], [240, 214, 204], y - .01); else { const [ex, ez] = [x, z]; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; for (let j = 0; j < 14; j++) { const e = (j + 1) / 14; w.push(ex + Math.cos(a) * e * .13, y + .04 + e * .20 * (1 - .3 * e), ez + Math.sin(a) * e * .13, 0, .6, .7, Math.cos(a), 1, Math.sin(a), .013, .0075, 226, 118, 76, 1, K.LEAF, .3 * e); } } } if (n % 20 === 0) yield; }
    // 塔脚的塌块和灰地
    for (const [a, b, L, r, y] of [[.4, -2.6, 1.0, .20, .5], [.3, 1.5, .8, .17, 2.2], [-.3, 3.3, 1.1, .20, 1.0]]) { log(g, U + a, C + b, L, r, y, rr(-.1, .1), .7); yield; }
    const R = [U - 6, U + 6.4, C - 6.6, C + 6.4], free = (u, v) => calm(u, v) > .6;
    yield* stones(g, R, 6000, 560, (x, z, y, u, v) => free(u, v) && noise(u * .8, 6, v * .8) > .42 - .2 * foot(u, v), .03, .24, .6);
    yield* scatter(R, 1800, 90, (x, z, y, u, v) => { if (!free(u, v)) return 0; const q = rnd(); q < .72 ? brittle(h, x, z, rr(.10, .2)) : q < .9 ? polyp(h, w, x, z, rr(.03, .06), [190, 136, 122], [232, 200, 188]) : glass(h, x, z, rr(.08, .15), rr(.03, .045)); return 1; });
    yield* shards(h, R, 2400, 420, (x, z, y, u, v) => free(u, v));
    snow(w, this, 620, -.6, 4.6); yield* dust(h, this, 4600, (x, z, y, u, v) => free(u, v) && foot(u, v) < .4, .05); marker(h, U + 4.3, C + 1.0, 18);
  }
};
