// 淡水盖子底下：溪水漂在湖水上头，水里横着一层会抖的界线。细泥的缓坡，沉木，溪里带来的柳叶。
import { ground, silt, pit, skin, tufaCol, lumps, motes, algal, table, col, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K, SOLID } from '../base.js';
import { scatter, pebbles } from '../../engine/growth.js';
import { limb } from '../../engine/land.js';

const C = col(0);
export const FACE = { u: 13.0, b: -1.6, y: -.58 }, FALL = { u: 9.8, b: 3.2 }, LOG = { u: 16.2, b: 2.6 }, VIALS = { u: 13.8, b: 5.0 }, FISH = { u: 9.6, b: -3.8, y: -.42 }, BAG = { u: 17.0, b: -3.4 };
const spots = [
  { id: 'interface', name: '两层水的界线', u: FACE.u, v: C + FACE.b, ru: .9, rv: 1.2, rim: FACE.y, h: 1.9, el: .48, stand: [FACE.u - 1.0, C + FACE.b + 1.6], up: 1 },
  { id: 'troutline', name: '溪鱼走到头的地方', u: FISH.u, v: C + FISH.b, ru: .7, rv: 1.4, rim: FISH.y, h: 1.9, el: .56, stand: [FISH.u + .9, C + FISH.b + 1.6] },
  { id: 'siltfall', name: '溪口外面', u: FALL.u, v: C + FALL.b, ru: .8, rv: 1.0, rim: -.55, h: 1.9, el: .50, stand: [FALL.u + .7, C + FALL.b - 1.5] },
  { id: 'logend', name: '一块沉木', u: LOG.u, v: C + LOG.b, ru: .6, rv: .9, rim: -1.32, h: 1.5, el: .66, stand: [LOG.u - .9, C + LOG.b - 1.0], fine: 2 },
  { id: 'vials', name: '三只小瓶', u: VIALS.u, v: C + VIALS.b, ru: .5, rv: .7, rim: -.72, h: 1.2, el: .58, stand: [VIALS.u - .7, C + VIALS.b - 1.2] },
  { id: 'waterbag', name: '一只水袋', u: BAG.u, v: C + BAG.b, ru: .7, rv: .9, rim: -1.0, h: 2.2, el: .40, stand: [BAG.u - .9, C + BAG.b + 1.4], up: 1 }
];
// 溪口冲出来的沙舌接着往下伸，前头是软泥
const fan = (x, z, u, v) => sm(.32, 1.0, Math.sin((Math.atan2(v - C + .6, u - 3.2) + (noise(x * .5, 3, z * .5) - .5) * .5) * 7) * .5 + .5) * sm(15.5, 8, u);
const raw = (x, z, u, v) => ground(x, z, u, .7) + pit(u, v, 2, 0, .18) * sm(11, 17, u) + .13 * fan(x, z, u, v) * sm(7, 8.5, u) + (noise(x * 1.1, 7, z * 1.1) - .5) * .06;
const tint = (x, y, z, ny, lv, u, v) => { let c = mix(skin(x, y, z, ny), silt(x, y, z, ny), sm(-.4, -.8, y)); const f = fan(x, z, u, v), r = Math.sin((u + fbm(x * .8, 2, z * .8) * 1.8) * 15); c = mix(c, r > .3 ? [172, 160, 126] : [140, 130, 102], f * .75); return mix(c, [94, 88, 70], sm(.5, .7, fbm(x * .7 + 50, 4, z * .7)) * (1 - f) * .5); };
function* build(g, h, w) {
  const pt = (u, b, dy) => { const [x, z] = XZ(u, C + b); return [x, height(x, z) + dy, z]; };
  limb(h, [pt(LOG.u - .5, LOG.b - 1.3, .10), pt(LOG.u - .1, LOG.b - .2, .13), pt(LOG.u + .35, LOG.b + 1.2, .08)], .13, .08, { c: [112, 96, 74], d: [70, 62, 50], grain: .26, f: 7 }, .024); yield; limb(h, [pt(LOG.u - .1, LOG.b - .1, .16), pt(LOG.u - .5, LOG.b + .3, .42), pt(LOG.u - .8, LOG.b + .5, .52)], .045, .018, { c: [112, 96, 74], d: [70, 62, 50], grain: .26, f: 7 }, .022);
  limb(h, [pt(11.4, -5.4, .06), pt(12.2, -4.6, .12), pt(13.2, -4.2, .07)], .055, .03, { c: [122, 104, 80], d: [78, 68, 54], grain: .22, f: 7 }, .022); limb(h, [pt(18.6, -.6, .06), pt(18.9, .6, .14), pt(18.6, 1.8, .06)], .07, .035, { c: [106, 92, 72], d: [68, 60, 50], grain: .22, f: 7 }, .024); yield;
  // 溪里带来的柳叶，一窝一窝沉在沙舌之间
  yield* scatter([7.3, 20.6, C - 6.8, C + 6.8], 14000, 3400, (x, z, y, u, v) => { const q = noise(x * .8 + 22, 4, z * .8); if (rnd() > sm(.48, .66, q) * sm(20, 12, u)) return 0; const a = rr(0, 6.28), k = rr(.7, 1.12), D = [[158, 132, 62], [120, 96, 54], [146, 148, 74], [98, 78, 50]][rnd() * 4 | 0], L = rr(.022, .044), t = rr(-.3, .3); for (const s of [-.5, .5]) h.push(x + Math.cos(a) * s * L, y + .008 + rr(0, .015), z + Math.sin(a) * s * L, t, 1, -t, Math.cos(a), t * s, Math.sin(a), L * .62, L * .22, D[0] * k, D[1] * k, D[2] * k, 0, K.HARD, 0); return 1; });
  table(h, VIALS.u, C + VIALS.b, 1.05, .5, .34, [122, 110, 88]);
  yield* scatter([7.3, 20.7, C - 6.8, C + 6.8], 5200, 1500, (x, z, y, u, v) => { if (fan(x, z, u, v) > .4 || noise(x * .9 + 30, 2, z * .9) < .48) return 0; for (let i = 0; i < 9; i++) { const a = rr(0, 6.28), e = Math.sqrt(rnd()) * .11, k = rr(.85, 1.1); w.push(x + Math.cos(a) * e, y + rr(.004, .026), z + Math.sin(a) * e, 0, 1, 0, 1, 0, 0, rr(.020, .036), rr(.016, .030), 124 * k, 120 * k, 94 * k, 1, K.LEAF, .08); } return 1; });
  yield* pebbles(h, [7.2, 13, C - 6.7, C + 6.7], 3600, 700, (x, z, y, u, v) => fan(x, z, u, v) > .3); yield* lumps(g, [7.3, 20.6, C - 6.7, C + 6.7], 2000, 120, (x, z) => noise(x * .8, 9, z * .8) > .58, .03, .09); yield* algal(w, [10, 20.6, C - 6.7, C + 6.7], 6000, 1300, (x, z, y, u, v) => fan(x, z, u, v) < .3 && fbm(x * .5 + 80, 4, z * .5) > .5 ? 1.1 : 0); motes(w, { u0: 7, u1: 21, v0: C - 7, v1: C + 7 }, 620, [190, 206, 180]);
}
export default { id: 'lens', name: '淡水盖子底下', start: [11.6, C + .6], raw, tint, spots, lights: [], build, stone: (x, y, z, ny) => tufaCol(x, y, z, 0, ny), fine: .030 };
