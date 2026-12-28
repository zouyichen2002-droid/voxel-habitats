// 沉木：泡了很多年的木头，外黑里黄。靠岸有一根还浮着，上面趴着蜘蛛。
import { zone, bank, plant, carpet, moss, shrub, SHRUB, wort, plume, motes, log, sedge, XZ, height, mix, lerp, rnd, rr, noise, sm, K, C, m, limb, head } from '../base.js';
const c = C(5); export const WET = { c: [70, 54, 40], d: [46, 36, 28], grain: .2, f: 5 }, FLOAT = [[9.7, -3.9], [9.2, -1.4]];
const spots = [
  { id: 'surf', name: '岸边的水面', u: 9.5, v: -2.5, ru: .7, rv: 1.1, rim: -.05, h: 1.7, el: .72, stand: [7.4, -3.5], moss: 0 },
  { id: 'logd', name: '沉木', u: 13.0, v: -1.4, ru: .5, rv: 1.0, rim: -1.12, h: 1.35, el: .60, stand: [14.5, -1.2], fine: 2 },
  { id: 'logn', name: '沉木底下', u: 15.6, v: 2.6, ru: .5, rv: .9, rim: -1.28, h: 1.25, el: .60, stand: [17.0, 2.8], fine: 2 },
  { id: 'stump', name: '水底的树桩', u: 12.1, v: 4.3, ru: .6, rv: .9, rim: -1.05, h: 1.6, el: .58, stand: [13.7, 4.6], fine: 2 }
];
export const STUMP = [11.9, 4.3];
export default zone('logs', '沉木', 2, 5, { spots, start: [16.0, -.6], raw: (h, x, z, u, v, b) => lerp(h, lerp(-1.28, -1.62, sm(12, 18, u)) + (noise(x * 1.2, 2, z * 1.2) - .5) * .16, sm(10.4, 11.8, u)),
  *build(g, h, w, c, R, S) {
    yield* bank(w, 5, S); yield* plant([7, 8.8, c - 6.9, c + 6.9], S, 1200, 34, (x, z, y, u, v) => y > .1 && Math.hypot(u - 7.4, v - c + 3.5) > .6 && Math.abs(v - c + 2.5) > 1.0, (x, z) => shrub(w, x, z, SHRUB.leather, rr(.6, .95))); yield* plant([7, 8.8, c - 6.9, c + 6.9], S, 700, 40, (x, z, y) => y > .1, (x, z) => sedge(w, x, z, .8, 8));
    log(h, w, [12.8, c - 2.9, .10], [13.0, c + .4, .13], .16, WET); yield; log(h, w, [15.3, c + 1.2, .12], [15.7, c + 4.4, .09], .15, WET); yield; log(h, w, [17.4, c - 4.6, .10], [14.6, c - 5.4, .12], .13, WET); log(h, w, [18.4, c + 1.0, .12], [18.8, c + 5.4, .10], .17, WET); log(h, w, [11.2, c + 1.8, .16], [13.9, c + 1.2, .08], .09, WET); yield;
    for (const [a, b] of [[12.9, -2.2], [13.0, -.6], [15.5, 3.4], [15.4, 2.0], [18.6, 3.0]]) { const [x, z] = XZ(a, c + b), y = height(x, z) + .22, q = rr(0, 6.28); limb(h, [[x, y, z], [x + Math.cos(q) * .22, y + .22, z + Math.sin(q) * .22], [x + Math.cos(q) * .30, y + .46, z + Math.sin(q) * .34]], .030, .012, WET, .022); }
    { const [x, z] = XZ(STUMP[0], c + STUMP[1]), y = height(x, z); limb(h, [[x, y - .1, z], [x + .02, y + .35, z], [x + .04, y + .72, z + .03]], .24, .17, WET, .028); for (let i = 0; i < 70; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / 70) * .17; h.push(x + .04 + Math.cos(a) * q, y + .72 + noise(i, 1, 1) * .08, z + .03 + Math.sin(a) * q, rr(-.4, .4), 1, rr(-.4, .4), 1, 0, 0, .026, .026, 122, 92, 60, 0, K.BODY, 0); } for (let i = 0; i < 7; i++) { const a = i * .9 + .2, L = rr(.5, .9); limb(h, [[x + Math.cos(a) * .12, y + .20, z + Math.sin(a) * .12], [x + Math.cos(a) * L * .5, y + .06, z + Math.sin(a) * L * .5], [x + Math.cos(a) * L, y - .03, z + Math.sin(a) * L]], .070, .022, WET, .026); } } yield;
    // 沉到底的落叶、碎木
    yield* plant([10, 20.4, c - 6.8, c + 6.8], [], 3600, 1500, (x, z, y) => y < -.8, (x, z, y) => { const a = rr(0, 6.28), k = rr(.7, 1.1), q = rnd() < .5 ? [122, 86, 50] : [84, 62, 42]; h.push(x, y + .010, z, rr(-.25, .25), 1, rr(-.25, .25), Math.cos(a), 0, Math.sin(a), rr(.020, .040), rr(.010, .024), q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); }); yield* plant([9, 20, c - 6.7, c + 6.7], S, 2600, 130, (x, z, y) => y < -.6 && noise(x * .7, 2, z * .7) > .46, (x, z, y) => wort(w, x, y + rr(.2, .8), z, rr(.4, .9), rr(0, 6.28), rr(.8, 1.05))); yield* plant([8.4, 19, c - 6.8, c + 6.8], S, 16000, 1700, (x, z, y) => y < -.1 && noise(x * .8, 5, z * .8) > .47, (x, z) => plume(w, x, z, rr(.08, .24), [126, 138, 62])); motes(w, 5);
  } });
