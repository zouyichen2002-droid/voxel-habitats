// 枯木场：站着死的树、倒下的树，和木头里的住户。夜里有一截会发光。
import { zone, mossy, plant, clearOf, shrub, SHRUB, spruce, snag, log, sedge, vine, SNOWB, frond, XZ, height, mix, lerp, rnd, rr, noise, sm, K, C, DEAD, m, limb } from '../base.js';
const c = C(3), BLACK = { c: [74, 56, 42], d: [52, 40, 32], grain: .2, f: 4 };
const spots = [
  { id: 'glow', name: '会亮的倒木', u: -11.2, v: -3.6, ru: .55, rv: 1.0, rim: .82, h: 1.35, el: .58, stand: [-9.9, -3.0], moss: 0 },
  { id: 'nurse', name: '长满苔的倒木', u: -10.2, v: 2.8, ru: .5, rv: 1.4, rim: .86, h: 1.6, el: .62, stand: [-8.9, 2.9], moss: 0 },
  { id: 'turn', name: '一块松木头', u: -8.9, v: -.9, ru: .45, rv: .65, rim: .60, h: 1.05, el: .78, stand: [-7.9, -.3], fine: 2 },
  { id: 'dead', name: '枯树干', u: -13.4, v: .6, ru: .5, rv: .7, rim: 1.25, h: 1.4, el: .48, stand: [-12.2, .9], up: 1, moss: 0 }
];
export const NURSE = [[-10.3, c + 1.3, .12], [-10.1, c + 4.4, .10]], GLOWLOG = [[-11.5, c - 5.0, .10], [-11.1, c - 2.2, .13]];
export default zone('snag', '枯木场', 0, 3, { spots, start: [-9.0, .9], sy: .56, flat: [[-8.9, -.9, .5, 1.0, .58], [-10.2, 2.8, 1.0, 2.0, .58], [-11.3, -3.6, 1.0, 2.0, .60]],
  raw: (h, x, z, u, v, b) => { for (const [a, e, r] of [[-15.4, -2.4, 1.5], [-13.0, 4.8, 1.2], [-16.8, 2.8, 1.3]]) h = lerp(h, .02, sm(1.2, .5, Math.hypot(u - a, b - e) / r + (noise(x * 1.7, 2, z * 1.7) - .5) * .4)); return h; },
  *build(g, h, w, c, R, S) {
    const st = [-9, c + .9]; yield* mossy(w, S, R, .060); for (const [u, b, H, r, o] of [[-13.7, .6, 4.4, .13, { n: 12 }], [-16.4, -3.6, 5.0, .12, { n: 14, lean: [.3, -.4] }], [-17.6, 1.4, 4.0, .10, { lean: [-.2, .5] }], [-15.0, 5.2, 3.2, .10, { lean: [.4, .7] }], [-18.8, 4.6, 4.8, .12, {}], [-12.6, -5.9, 2.2, .11, { n: 4 }]]) { snag(h, u, c + b, H, r, o); yield; }
    log(h, w, ...NURSE, .17, BLACK, 1.5); yield; log(h, w, ...GLOWLOG, .15, { c: [128, 108, 84], d: [88, 70, 54], grain: .2, f: 4 }, .25); yield; log(h, w, [-14.6, c - .8, .06], [-16.6, c + .6, .3], .11, DEAD, .3); log(h, w, [-12.4, c + 6.2, .04], [-14.2, c + 3.6, .08], .12, DEAD, .6); yield;
    for (const [u, b, H] of [[-19.6, -.8, 4.0], [-19.2, -5.6, 4.6], [-14.4, 2.6, 1.4], [-18.0, 6.2, 3.4], [-13.2, -2.0, .8]]) { spruce(h, w, u, c + b, H); yield; }
    yield* plant(R, S, 3000, 34, (x, z, y, u, v) => clearOf(S, st, u, v, .8) && y > .3, (x, z) => shrub(w, x, z, rnd() < .5 ? SHRUB.leather : SHRUB.ledum, rr(.7, 1))); yield* plant(R, S, 2200, 70, (x, z, y, u, v) => u < -8, (x, z) => vine(w, x, z, rr(.4, .9), SNOWB)); yield* plant(R, S, 1800, 90, (x, z, y, u, v) => clearOf(S, st, u, v, .4), (x, z) => sedge(w, x, z, .9));
    yield* plant(R, S, 1500, 16, (x, z, y, u, v) => clearOf(S, st, u, v, .8) && u < -11 && y > .4, (x, z, y) => { const a0 = rr(0, 6); w.when(.10); for (let i = 0; i < 6; i++) frond(w, x, y - .02, z, rr(.4, .6), a0 + i * 1.05, .62, [112, 142, 66], rr(.85, 1.1)); w.when(); });
  } });
