// 若虫的苔藓坡：水下的一面绿坡，蜻蜓在这里过好几年。
import { zone, bank, plant, wort, plume, motes, XZ, height, mix, lerp, rnd, rr, noise, fbm, sm, K, C, m, limb, DEAD } from '../base.js';
const c = C(4);
const spots = [
  { id: 'nyma', name: '趴着的若虫', u: 11.9, v: -2.7, ru: .5, rv: .8, rim: -1.02, h: 1.0, el: .60, stand: [13.3, -2.4], fine: 2 },
  { id: 'nymb', name: '苔藓和褐泥', u: 14.2, v: 1.0, ru: .6, rv: 1.0, rim: -1.25, h: 1.35, el: .68, stand: [15.8, 1.3], fine: 2 },
  { id: 'nymc', name: '苔藓丛', u: 11.6, v: 4.0, ru: .5, rv: .9, rim: -.92, h: 1.15, el: .60, stand: [13.0, 4.3], fine: 2 }
];
export const bare = (x, z, u, v) => sm(.50, .58, fbm(x * .55 + 12, 3, z * .55) + .30 * sm(1.0, .3, Math.hypot(u - 14.2, (v - c - 1.75) * 1.2)) - .30 * sm(1.0, .4, Math.hypot(u - 14.2, (v - c - .25) * 1.2)));
export default zone('nymph', '若虫的苔藓坡', 2, 4, { spots, start: [16.4, -.6], raw: (h, x, z, u, v, b) => lerp(h, lerp(-1.0, -1.7, sm(11, 18, u)) + (fbm(x * .8, 3, z * .8) - .5) * .28, sm(9.4, 11, u)),
  tint: (a, x, y, z, ny, u, v) => y < -.3 ? mix(mix([96, 116, 52], [122, 138, 60], noise(x * 2, 1, z * 2)), a, bare(x, z, u, v)) : a,
  *build(g, h, w, c, R, S) {
    yield* bank(w, 4, S);
    yield* plant([8.4, 20.4, c - 6.9, c + 6.9], [], 60000, 5600, (x, z, y, u, v) => y < -.1 && rnd() > bare(x, z, u, v) * .97, (x, z, y, u) => { const s = S.some(p => Math.hypot(u - p.u, (x - z) * .70711 - p.v) < .9); plume(w, x, z, s ? rr(.05, .12) : rr(.08, .24), noise(x * .9, 7, z * .9) > .52 ? [122, 152, 62] : noise(x * .9, 7, z * .9) > .40 ? [106, 134, 62] : [158, 142, 68]); }); yield;
    limb(h, [[...XZ(12.6, c - 5.6)].flatMap((q, i) => i ? [-1.15, q] : [q]), [...XZ(13.4, c - 4.6)].flatMap((q, i) => i ? [-1.05, q] : [q]), [...XZ(14.8, c - 4.2)].flatMap((q, i) => i ? [-1.35, q] : [q])], .08, .05, { c: [84, 64, 46], d: [56, 44, 34], grain: .2, f: 5 }, .028);
    yield* plant([9, 20, c - 6.7, c + 6.7], S, 2600, 120, (x, z, y) => y < -.6 && noise(x * .7, 2, z * .7) > .46, (x, z, y) => wort(w, x, y + rr(.2, .8), z, rr(.4, .9), rr(0, 6.28), rr(.8, 1.05))); motes(w, 4);
  } });
