// 海草床：最外面，水清沙白，泰来草长到膝盖。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, scatter, fuzz, motes, brush, halimeda, SP, lumpy, flatSpot, clamp } from '../base.js';
import { turtle } from './bottom.js';
const C = 42;
const spots = [
  { id: 'gblade', name: '一片老草叶', u: 13.6, v: C + 1.8, ru: .4, rv: .5, rim: -.98, h: .80, el: .24, stand: [14.7, C + 2.7] },
  { id: 'ghali', name: '仙掌藻', u: 11.4, v: C - 1.9, ru: .4, rv: .6, rim: -1.14, h: .85, el: .56, stand: [12.3, C - 1.0] },
  { id: 'gurch', name: '戴草帽的海胆', u: 15.6, v: C - 2.4, ru: .5, rv: .7, rim: -1.24, h: 1.00, el: .60, stand: [16.6, C - 1.4] },
  { id: 'gflower', name: '贴着地的一朵花', u: 17.0, v: C + 1.4, ru: .5, rv: .7, rim: -1.17, h: .98, el: .44, stand: [18.0, C + 2.4] },
  { id: 'gsand', name: '白沙里一指深', u: 10.0, v: C + 2.2, ru: .4, rv: .5, rim: -.92, h: .95, el: .34, stand: [11.2, C + 3.1] },
  { id: 'gtop', name: '抬头看水面', u: 15.6, v: C - 5.0, ru: .5, rv: .8, rim: -.52, h: 1.35, el: .10, stand: [17.4, C - 3.9] }
];
const raw = (x, z, u, v) => { let h = lay(x, z, u, v, .8); h = flatSpot(h, u, v, spots[0], -1.32, 2.0, 1.1); h = flatSpot(h, u, v, spots[1], -1.18, 1.6, .9); h = flatSpot(h, u, v, spots[2], -1.27, 1.6, .9); h = flatSpot(h, u, v, spots[3], -1.34, 1.6, .9); return flatSpot(h, u, v, spots[4], -1.16, 1.8, 1.0); };
export const bare = (x, z) => fbm(x * .42 + 20, 6, z * .42);
const tint = (x, y, z) => { const c = soil(x, y, z, [[214, 204, 176], [182, 172, 142]], { film: .16, fc: [150, 150, 104] }); return mix(c, [138, 138, 104], sm(.50, .42, bare(x, z)) * .7); };
const clear = (u, v) => [[13.6, 1.35, .55], [11.4, -2.15, .5], [15.6, -2.65, .62], [17, 1.15, .42], [10, 1.95, .62]].every(([a, b, r]) => Math.hypot(u - a, v - C - b) > r) && !spots.some(p => Math.hypot(u - p.stand[0], v - p.stand[1]) < .3) && !([13.6, 17, 10].some((a, i) => u > a && u < a + .9 && Math.abs(v - C - [1.4, 1.2, 2.0][i]) < .42));
function* build(g, h, w) {
  yield* scatter([7.1, 19.9, C - 6.9, C + 6.9], 60000, 9400, (x, z, y, u, v) => { const b = bare(x, z); if (b > .52 || !clear(u, v) || rnd() > sm(.54, .40, b) + .15) return 0; turtle(w, x, z, y, 4, rr(.24, .42), 1, .28); return 1; });
  yield* scatter([7.3, 19.8, C - 6.8, C + 6.8], 9000, 620, (x, z, y, u, v) => { if (!clear(u, v) || noise(x * .5 + 3, 8, z * .5) < .42) return 0; rnd() < .28 ? brush(w, x, z, rr(.08, .15)) : halimeda(w, x, z, 9, rr(.09, .18), rnd() < .3); return 1; });
  // 沙面上的白碎片：仙掌藻散下来的一节节
  yield* scatter([7, 20, C - 7, C + 7], 30000, 9000, (x, z, y) => { const k = rr(.86, 1.08); h.push(x, y + .004, z, rr(-.3, .3), .9, rr(-.3, .3), 1, 0, rr(-1, 1), rr(.007, .012), rr(.006, .010), 236 * k, 230 * k, 208 * k, 0, K.HARD, 0); return 1; });
  // 小玫瑰珊瑚、海胆、一点海绵
  yield* scatter([8, 19.4, C - 6.6, C + 6.6], 700, 30, (x, z, y, u, v) => { if (!clear(u, v) || bare(x, z) < .44) return 0; coralAt(h, x, y + .015, z, rr(.05, .09)); return 1; });
  yield* scatter([8, 19.4, C - 6.6, C + 6.6], 700, 26, (x, z, y, u, v) => { if (!clear(u, v)) return 0; lumpy(h, x, y + .04, z, rr(.05, .11), rr(.04, .09), rr(.05, .10), [SP.orange, SP.red, SP.purple, SP.green][rnd() * 4 | 0], { osc: 5, up: 1, sp: .016 }); return 1; });
  yield* scatter([8, 19.4, C - 6.6, C + 6.6], 400, 14, (x, z, y, u, v) => { if (!clear(u, v)) return 0; urchinAt(h, x, y + .05, z, .055); return 1; });
  motes(w, this, 420, -1.2, -.1);
}
// 玫瑰珊瑚：一只扣着的小碗，脊弯弯绕绕
export function coralAt(q, x, y, z, R, k = K.HARD, col = [150, 120, 66], val = [104, 132, 62]) { const n = Math.round(R * R * 34000); for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n), a = i * 2.39996, X = Math.cos(a) * r, Z = Math.sin(a) * r * .72, m = Math.sin(X * 9 + 2.4 * Math.sin(Z * 7 + 1)) , rid = m > .1, h = Math.sqrt(1 - r * r * .94) * .52 + (rid ? .09 : 0), e = rr(.9, 1.1) * (.74 + .3 * h), c = rid ? col : val; q.push(x + X * R, y + h * R, z + Z * R, X * .8, 1 - r * .4, Z * .8, 1, 0, 0, .0092, .0088, c[0] * e, c[1] * e, c[2] * e, 0, k, 0); } }
export function urchinAt(q, x, y, z, R, k = K.HARD) { for (let i = 0; i < 90; i++) { const b = 1 - 1.7 * (i + .5) / 90, r = Math.sqrt(1 - b * b), a = i * 2.39996, X = Math.cos(a) * r, Z = Math.sin(a) * r; q.push(x + X * R * .8, y + b * R * .6, z + Z * R * .8, X, b, Z, -Z, 0, X, R * .16, R * .15, 176, 188, 150, 0, k, 0); for (const f of [1.05, 1.32]) q.push(x + X * R * f, y + b * R * .8 * f, z + Z * R * f, Z, .1, -X, X, b, Z, R * .17, .0032, 226, 232, 206, 0, k, 0); } }
export default { id: 'grass', name: '海草床', start: [14.2, C - .4], spots, lights: [], raw, tint, grain: softGrain, soft: [206, 198, 172], build };
