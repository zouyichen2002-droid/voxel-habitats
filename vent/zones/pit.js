// 鱼洞：石壳塌出一个圆坑，坑沿是断开的薄壳，角上一个黑洞口，水比外头暖一点，大鱼蹲在里面。
import { base, basalt, stain, rough, mid, plates, lobes, cell, W, sm, noise, fbm, mix, stones, shards, dust, snow, shimmer, fuzz, carpet, crust, tevnia, grove, scatter, XZ, height, K, rnd, rr, spotter, marker, brittle, lerp, polyp, mussels, boulder } from '../base.js';
export const [U, C] = mid(0, 4);
export const O = [U - .1, C + .1], HOLE = [-2.15, -.9], FLAT = [[-1.6, -.9, 1.0], [-2.6, -.9, 1.1], [-.4, 1.0, 1.0]]; // 坑心；洞口在哪
const rad = (u, v) => Math.hypot(u - O[0], (v - O[1]) * .86) + .55 * (noise(u * 1.1, 4, v * 1.1) - .5) + .18 * (noise(u * 4, 4, v * 4) - .5);
const mouth = (u, v) => Math.hypot(Math.max(0, u - U - HOLE[0]) / .55, (v - C - HOLE[1]) / .62), calm = (u, v) => FLAT.reduce((k, [a, b, r]) => k * sm(r * .6, r * 1.3, Math.hypot(u - U - a, v - C - b)), 1);
const hall = (u, v) => sm(.80, .64, Math.abs(v - C - HOLE[1]) + .10 * noise(u * 2, 3, v * 2)) * sm(U - 3.75, U - 3.45, u) * sm(U - 1.2, U - 1.6, u); // 洞往里通进去一段
const deep = (u, v) => Math.max(hall(u, v), sm(2.75, lerp(2.45, 1.6, sm(.2, 1.8, u - O[0])), rad(u, v)));
const raw = (x, z, u, v) => { const k = deep(u, v); return base(x, z, u, v) * (1 - .5 * k) + lobes(u, v, 1.7, .24, 81) * (1 - k) + .16 * sm(3.4, 2.8, rad(u, v)) * (1 - k) - 1.5 * k + k * plates(u, v, .9, .30, 83) * .8 * calm(u, v); };
const S = spotter(raw, U, C), height0 = () => raw(...XZ(U - 3.1, C + 1.7), U - 3.1, C + 1.7) - .1;
export default {
  id: 'pit', name: '鱼洞', start: [U + 4.4, C - .2], lift: .2, raw, grain: rough, fine: .034,
  tint(x, y, z, ny, l, u, v) { const k = deep(u, v), wall = sm(.03, .12, k) * sm(.98, .8, k); let c = stain(basalt(x, y, z, ny, .30), x, y, z, sm(1.9, .9, mouth(u, v)) * .5); c = mix(c, mix([62, 65, 73], [92, 97, 106], sm(-.2, .7, Math.sin(y * 27 + 2 * noise(x * .8, 2, z * .8)))), wall * .75); const lo = height(...XZ(U + HOLE[0] + .9, C + HOLE[1])), up = (y - lo) / .62, m = Math.hypot((v - C - HOLE[1]) / .56, Math.max(0, up)); return mix(c, [58, 52, 48], u < U - 1.2 && k > .2 ? .55 * sm(1.05, .8, m) * sm(U - 1.55, U - 2.0, u) : 0); },
  spots: [
    S('pithole', '坑角的黑洞口', -1.75, -.9, { h: 1.9, el: .50, st: [.6, -2.7], dy: .22 }),
    S('pitfloor', '坑底的碎石', -.4, 1.0, { h: 1.5, el: .74, st: [2.2, 2.9] }),
    S('pitlip', '断开的坑沿', -2.5, 1.7, { h: 1.9, el: .46, st: [-.3, 3.6], up: 1, dy: .0, rim: height0() })
  ],
  lights: [{ p: [0, 0, 0], c: [5.2, 4.8, 4.3], r: 6.8, on: (n, t, E) => E.mood === 'head' ? .85 : E.mood === 'red' ? .13 : 0 }, { p: [0, 0, 0], c: [2.6, 2.2, 1.7], r: 1.9, on: (n, t, E) => E.mood === 'head' ? .85 : E.mood === 'red' ? .10 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + .8, C - .2); this.lights[0].p = [x, height(x, z) + 2.7, z]; const [a, b] = XZ(U - 2.25, C + HOLE[1]); this.lights[1].p = [a, height(a, b) + .48, b]; }
    // 坑沿：一圈悬空的薄壳
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = 2.62 + .1 * Math.sin(i * 3), u = O[0] + Math.cos(a) * r, v = O[1] + Math.sin(a) * r / .86, [x, z] = XZ(O[0] + Math.cos(a) * 3.25, O[1] + Math.sin(a) * 3.25 / .86); if (Math.cos(a) > .35 || (u < U - 1.4 && Math.abs(v - C - HOLE[1]) < 1.05)) continue; crust(g, u, v, 1.0, .75, .13, { y: height(x, z) - .05, yaw: -a + Math.PI, rz: rr(-.05, .05), drip: .06, age: .3 }); yield; }
    // 塌下去的大块
    for (let i = 0; i < 34; i++) { const a = rr(0, 6.28), r = Math.sqrt(rnd()) * 2.0, u = O[0] + Math.cos(a) * r, v = O[1] + Math.sin(a) * r / .86; if (calm(u, v) < .8) continue; crust(g, u, v, rr(.5, 1.25), rr(.4, .95), rr(.08, .14), { yaw: rr(0, 6), rx: rr(-.6, .6), rz: rr(-.6, .6), dy: rr(.03, .28), age: .25 }); yield; }
    for (let i = 0; i < 30; i++) { const u = U + rr(-5, 6), v = C + rr(-6, 6); if (rad(u, v) < 3.4) continue; crust(g, u, v, rr(.5, 1.2), rr(.4, 1), rr(.04, .09), { yaw: rr(0, 6), rx: rr(-.25, .25), rz: rr(-.25, .25), dy: .02, age: .3 }); yield; }
    // 洞顶：三大片还没塌的壳，盖在洞上，前沿往外挑
    { const y0 = height(...XZ(U + HOLE[0] + .5, C + HOLE[1])); for (const [a, b, w0, d0, dy, rx] of [[.04, -.42, 1.1, .95, .70, .06], [-.04, .44, .95, 1.0, .76, .02], [-.95, .02, 2.1, 2.3, 1.10, .27]]) crust(g, U + HOLE[0] + a, C + HOLE[1] + b, d0, w0, .12, { y: y0 + dy, rx, rz: rr(-.03, .03), age: .3, drip: .05, sp: .034 }); yield;
      for (const s of [-1, 1]) for (const [i, [q, e, R, H]] of [[.30, .86, .26, .20], [.02, .80, .20, .15], [.62, 1.08, .17, .11], [.10, .92, .15, .34]].entries()) { const [x, z] = XZ(U + HOLE[0] + q + s * .06, C + HOLE[1] + s * e); boulder(g, x, y0 + H * .4 + (i === 3 ? .26 : 0), z, R, H * (i === 3 ? .4 : 1), R * .85, .024, 7 + i * 3 + s * 5, (a, b, d) => basalt(x + a * .3, y0 + b * .3 + i, z + d * .3, .6 + .4 * b, .3)); } yield; }
    yield* stones(g, [U - 6, U + 6.6, C - 6.6, C + 6.6], 7000, 700, (x, z, y, u, v) => calm(u, v) > .7 && !(u < U - 1.2 && Math.abs(v - C - HOLE[1]) < 1.0) && Math.abs(rad(u, v) - 2.6) > .3 && noise(u * .8, 6, v * .8) > (rad(u, v) < 2.4 ? .3 : .44), .03, .22, .3);
    yield* shards(h, [U - 5, U + 6.6, C - 6.6, C + 6.6], 2600, 760, (x, z, y, u, v) => calm(u, v) > .4 && noise(u * .8, 6, v * .8) < .52);
    for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1; h.when(rr(.04, .3)); carpet(h, U + HOLE[0] + rr(.45, 1.0), C + HOLE[1] + s * rr(1.0, 1.5), rr(.14, .28), {}); yield; } h.when();
    const near = (u, v) => mouth(u, v) > 1.05 && Math.abs(v - C - HOLE[1]) > 1.0 && u < U - 1.2 ? sm(2.4, 1.4, mouth(u, v)) : 0; yield* tevnia(h, w, [U - 2.4, U, C - 3.4, C + .7], 100, near, { t: .1, end: .4 }); yield* grove(h, w, [U - 2.4, U, C - 3.4, C + .7], 16, (u, v) => near(u, v) * .5, { t: .3, H1: .8 });
    yield* mussels(h, [U - 2.3, U + .4, C - 3.6, C + .8], 3000, 90, (u, v) => Math.abs(v - C - HOLE[1]) > .95 ? sm(2.6, 1.3, mouth(u, v)) * .7 : 0, { t: .4, dt: .4 });
    yield* scatter([U - 4, U + 6.4, C - 6.4, C + 6.4], 700, 30, (x, z, y, u, v) => { if (calm(u, v) < .5) return 0; h.when(rr(.15, .9)); brittle(h, x, z, rr(.10, .2)); return 1; }); h.when();
    snow(w, this, 340); yield* dust(h, this, 6400, (x, z, y, u, v) => mouth(u, v) > 1.6, .1); marker(h, U + 4.5, C + 2.2, 12);
  }
};
