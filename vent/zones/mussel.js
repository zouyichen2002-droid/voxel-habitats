// 贻贝床：黄褐色的大贻贝一只压一只，铺满半面坡。水几乎不抖。头两年这里只有光石头。
import { base, basalt, stain, matted, rough, mid, lobes, sm, noise, fbm, mix, grove, stones, shards, dust, snow, shimmer, fuzz, carpet, mussels, solid, XZ, height, put, K, rnd, rr, M, tevnia, spotter, marker, serpulid, scatter } from '../base.js';
export const [U, C] = mid(1, 5);
const FREE = [[1.7, -2.3, .55], [2.2, .6, .5], [2.6, 3.4, .6], [.2, 3.0, .5]], clear = (u, v) => FREE.every(([a, b, r]) => Math.hypot(u - U - a, v - C - b) > r);
// 床：左边一大片，右边一条舌头伸下来
export const bed = (u, v) => sm(1.05, .55, Math.hypot((u - U + 1.0) / 3.4, (v - C + .9) / 4.6) + (noise(u * .8, 3, v * .8) - .5) * .7) * sm(6.7, 5.6, Math.abs(v - C));
const raw = (x, z, u, v) => base(x, z, u, v) + lobes(u, v, 1.5, .24, 21) + .75 * sm(4.4, .8, Math.hypot(u - U + 1.3, (v - C + .6) * .7)) + .10 * bed(u, v) * noise(x * 3, 2, z * 3);
const S = spotter(raw, U, C);
export default {
  id: 'mussel', name: '贻贝床', start: [U + 4.0, C + .2], lift: .3, raw, grain: rough, fine: .033,
  tint(x, y, z, ny, l, u, v) { const e = bed(u, v); return matted(stain(basalt(x, y, z, ny, .4), x, y, z, e * .7), x, y, z, e * .25); },
  spots: [
    S('mone', '张着口的一只', 1.7, -2.3, { h: 1.1, el: .62, st: [3.2, -4.0] }),
    S('medge', '床边', 2.2, .6, { h: 1.25, el: .64, st: [3.8, 2.2] }),
    S('mcage', '笼子和铁丝罩', 2.6, 3.4, { h: 1.35, el: .64, st: [4.2, 5.2] }),
    S('mgap', '管虫和贻贝中间的缝', .2, 3.0, { h: 1.2, el: .60, st: [2.2, 1.4] })
  ],
  lights: [{ p: [0, 0, 0], c: [3.2, 2.7, 2.1], r: 5.0, on: (n, t, E) => E.mood === 'head' ? .8 : E.mood === 'red' ? .12 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + .9, C - .6); this.lights[0].p = [x, 3.1, z]; }
    const R = [U - 5, U + 4, C - 6.4, C + 6.4];
    yield* mussels(h, R, 26000, 1050, (u, v) => clear(u, v) ? bed(u, v) * sm(.25, .5, noise(u * 1.1 + 9, 4, v * 1.1) + bed(u, v) * .22) : 0, { t: .14, dt: .40, L0: .11, L1: .22, sp: .021 });
    yield* mussels(h, R, 9000, 260, (u, v) => clear(u, v) ? sm(.02, .2, bed(u, v)) * sm(.75, .3, bed(u, v)) : 0, { t: .55, dt: .4, L0: .07, L1: .15 });
    // 后面高处的巨型管虫：贻贝慢慢漫到脚下
    const hill = (u, v) => clear(u, v) ? sm(1.0, .3, Math.hypot((u - U + 2.4) / 1.5, (v - C - 2.6) / 2.5) + (noise(u, 3, v) - .5) * .4) : 0;
    yield* grove(h, w, R, 210, hill, { H1: 1.5, end: .86 }); yield* tevnia(h, w, R, 200, (u, v) => Math.max(hill(u, v), bed(u, v) * .4 * sm(.5, .62, noise(u * 1.2, 9, v * 1.2))), { end: .28 });
    for (let i = 0; i < 26; i++) { const u = U + rr(-3.6, 2), v = C + rr(-4.6, 4); if (bed(u, v) < .2 && hill(u, v) < .1) continue; h.when(0, rr(.25, .5)); carpet(h, u, v, rr(.2, .5)); yield; } h.when();
    yield* fuzz(w, R, 9000, 380, (x, z, y, u, v) => bed(u, v) > .1 && noise(x * 2.4 + 8, 3, z * 2.4) > .56);
    yield* stones(g, [U - 6.6, U + 6.6, C - 6.6, C + 6.6], 4200, 420, (x, z, y, u, v) => bed(u, v) < .15 && clear(u, v) && noise(u * .8, 6, v * .8) > .42, .03, .20, .35);
    yield* shards(h, [U - 6.6, U + 6.6, C - 6.6, C + 6.6], 1100, 260, (x, z, y, u, v) => bed(u, v) < .1 && noise(u * .8, 6, v * .8) < .5);
    yield* scatter([U + 2.8, U + 6.4, C - 6, C + 6], 900, 70, (x, z, y, u, v) => { if (noise(u, 4, v) < .5) return 0; h.when(rr(.2, .5)); serpulid(h, x, z, 1.3); return 1; }); h.when();
    for (const [a, b] of [[-2.2, 2.2], [-1.6, 3.4], [-1.0, -1.6], [.2, .2], [.6, 2.9]]) { const [x, z] = XZ(U + a, C + b); shimmer(h, x, height(x, z), z, 5, .9, .10); }
    solid(U - 2.4, C + 2.6, 1.1); snow(w, this, 320); yield* dust(h, this, 4600, (x, z, y, u, v) => bed(u, v) < .1, .25); marker(h, U + 4.2, C - 2.4, 5);
  }
};
