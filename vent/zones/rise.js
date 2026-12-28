// 平地：最空的一块。旧石头上一层薄灰，满地细胳膊的蛇尾，等海面掉下来的一点点吃的。
import { base, basalt, rough, mid, lobes, sm, noise, fbm, mix, stones, shards, snow, scatter, brittle, crinoid, polyp, stick, blotch, XZ, height, K, rnd, rr, spotter, marker, lerp } from '../base.js';
export const [U, C] = mid(2, 4);
const FLAT = [[.8, -2.9, .9], [1.7, -.3, .9], [.4, 2.6, .85], [3.0, 3.2, .8], [3.1, -2.6, .75]], calm = (u, v) => FLAT.reduce((k, [a, b, r]) => k * sm(r * .55, r * 1.1, Math.hypot(u - U - a, v - C - b)), 1);
// 灰：低处厚，石头尖露在外面
export const ash = (u, v) => sm(.10, -.12, lobes(u, v, 1.7, .30, 151) + (noise(u * 1.3, 4, v * 1.3) - .5) * .16);
const raw = (x, z, u, v) => { const l = lobes(u, v, 1.7, .30, 151); return base(x, z, u, v) + Math.max(-.05, l) * .9 * lerp(.15, 1, calm(u, v)) + .10 * (noise(u * .5, 6, v * .5) - .5) + .012 * Math.sin(u * 7 + 3 * noise(u, 3, v)) * ash(u, v); };
const S = spotter(raw, U, C);
export default {
  id: 'rise', name: '平地', start: [U + 4.0, C + .8], raw, grain: rough, fine: .034,
  tint(x, y, z, ny, l, u, v) { const k = Math.max(ash(u, v), 1 - calm(u, v)), n = fbm(x * 1.1, 4, z * 1.1), c = basalt(x, y, z, ny, .75); return mix(c, n > .52 ? [138, 132, 116] : [112, 110, 104], k * .82); },
  spots: [
    S('hflat', '摊着蛇尾的灰地', .8, -2.9, { h: 1.75, el: .74, st: [2.8, -4.7] }),
    S('htrack', '一道干净的印子', 1.7, -.3, { h: 1.55, el: .70, st: [3.4, 1.0] }),
    S('hlump', '像土块的东西', .4, 2.6, { h: 1.05, el: .62, st: [2.2, 4.4] }),
    S('hbait', '放饵的地方', 3.0, 3.2, { h: 1.6, el: .68, st: [4.2, 5.2] }),
    S('hlegs', '高脚的走过来', 3.1, -2.6, { h: 1.35, el: .56, st: [4.2, -.9] })
  ],
  lights: [{ p: [0, 0, 0], c: [3.1, 2.9, 2.6], r: 6.4, on: (n, t, E) => E.mood === 'head' ? .75 : E.mood === 'red' ? .12 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + 1.8, C + .2); this.lights[0].p = [x, height(x, z) + 3.4, z]; }
    const R = [U - 6, U + 6.6, C - 6.6, C + 6.6], free = (u, v) => calm(u, v) > .55;
    // 蛇尾：到处都是，胳膊搭着胳膊
    yield* scatter(R, 6000, 620, (x, z, y, u, v) => { if (!free(u, v) || noise(u * .6 + 3, 3, v * .6) < .34) return 0; const k = rnd(); brittle(h, x, z, rr(.09, .24), k < .6 ? [206, 168, 140] : k < .85 ? [176, 128, 104] : [222, 200, 176]); return 1; });
    // 灰上的爬痕、小土堆、粪便条
    for (let i = 0; i < 46; i++) { let a = rr(0, 6), u = U + rr(-5, 6), v = C + rr(-6, 6); const n = 30 + rnd() * 70 | 0; for (let j = 0; j < n; j++) { a += rr(-.16, .16); u += Math.cos(a) * .035; v += Math.sin(a) * .035; if (ash(u, v) < .3 || !free(u, v)) continue; const [x, z] = XZ(u, v), y = height(x, z); for (const s of [-1, 1]) h.push(x + Math.sin(a) * s * .022, y + .007, z + Math.cos(a) * s * .022, s * .3, 1, 0, Math.cos(a - .785), 0, -Math.sin(a - .785), .026, .010, 146, 140, 124, 0, K.HARD, 0); h.push(x, y + .004, z, 0, 1, 0, 1, 0, 0, .020, .016, 76, 74, 72, 0, K.HARD, 0); } if (i % 8 === 0) yield; }
    yield* scatter(R, 900, 130, (x, z, y, u, v) => { if (!free(u, v) || ash(u, v) < .4) return 0; let a = rr(0, 6), X = x, Z = z; for (let i = 0; i < 26; i++) { a += .42 * Math.cos(i * .5); X += Math.cos(a) * .013; Z += Math.sin(a) * .013; h.push(X, height(X, Z) + .010, Z, 0, 1, .3, Math.cos(a), 0, Math.sin(a), .013, .011, 120, 112, 98, 0, K.HARD, 0); } return 1; });
    // 絮：落在石头窝里的一小摊一小摊
    for (let i = 0; i < 90; i++) { const u = U + rr(-5.6, 6), v = C + rr(-6.2, 6.2); if (!free(u, v) || ash(u, v) < .3) continue; blotch(h, u, v, rr(.10, .30), () => { const k = rr(.88, 1.1); return [150 * k, 152 * k, 128 * k]; }, { n: 2100, s: .046 }); if (i % 12 === 0) yield; }
    yield* scatter([U - 5, U + 6, C - 6.4, C + 6.4], 1200, 46, (x, z, y, u, v) => { if (!free(u, v) || ash(u, v) > .5) return 0; rnd() < .5 ? crinoid(h, w, x, z, .02, rr(.14, .24), [222, 176, 104]) : polyp(h, w, x, z, rr(.03, .06), [180, 128, 116], [230, 196, 184]); return 1; });
    yield* stones(g, R, 5200, 620, (x, z, y, u, v) => free(u, v) && noise(u * .7, 6, v * .7) > .42, .03, .22, .8);
    yield* shards(h, R, 1200, 220, (x, z, y, u, v) => free(u, v) && ash(u, v) < .5);
    snow(w, this, 900); marker(h, U + 4.4, C - 4.0, 21);
  }
};
