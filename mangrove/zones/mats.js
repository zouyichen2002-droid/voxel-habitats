// 菌席塘边：塘边铺着一层会分层的彩色皮，裂口露出粉和黑。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, C as P0, blackTree, dwarf, litter, pencils, scatter, fuzz, burrow, limb, bark, clamp, flatSpot, sprout, redTree } from '../base.js';
const C = -28;
const spots = [
  { id: 'ycut', name: '翘起来的席角', u: -12.8, v: C - 2.4, ru: .5, rv: .7, rim: .60, h: 1.05, el: .62, stand: [-11.9, C - 1.5] },
  { id: 'ytop', name: '平平的席面', u: -14.8, v: C + 1.6, ru: .5, rv: .7, rim: .62, h: 1.00, el: .66, stand: [-13.9, C + 2.5] },
  { id: 'ycore', name: '取样孔', u: -11.4, v: C + 1.9, ru: .5, rv: .6, rim: .58, h: 1.00, el: .50, stand: [-10.4, C + 2.8] },
  { id: 'yfloat', name: '塘底的一块席子', u: -9.6, v: C - 1.4, ru: .7, rv: 1.0, rim: .44, h: 1.40, el: .64, stand: [-8.15, C - .7], dep: .10 },
  { id: 'yglue', name: '巴掌大的一块', u: -9.9, v: C + 4.7, ru: .5, rv: .7, rim: .46, h: 1.00, el: .66, stand: [-8.9, C + 5.6] }
];
export const cell = (x, z) => { const X = x * .95 + .5 * noise(x * .7, 3, z * .7), Z = z * .95 + .5 * noise(x * .7 + 9, 3, z * .7); let a = 9, b = 9, id = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const I = Math.floor(X) + i, J = Math.floor(Z) + j, px = I + .15 + .7 * ((Math.sin(I * 127.1 + J * 311.7) * 43758.5) % 1 + 1) % 1, pz = J + .15 + .7 * ((Math.sin(I * 269.5 + J * 183.3) * 43758.5) % 1 + 1) % 1, d = Math.hypot(X - px, Z - pz); if (d < a) { b = a; a = d; id = (I * 7 + J * 13) & 7; } else if (d < b) b = d; } return [b - a, id]; };
const raw = (x, z, u, v) => { let h = lay(x, z, u, v, .4); h = lerp(h, .24, sm(1.15, .55, Math.hypot((u + 9.7) / 1.05, (v - C + 1.9) / 2.3))); for (const [i, y] of [[0, .57], [1, .60], [2, .55], [4, .44]]) h = flatSpot(h, u, v, spots[i], y, 1.6, .9); const [e] = cell(x, z); return h + (u < -10.6 || y0(u, v) ? .018 * sm(.02, .10, e) - .022 * sm(.05, .0, e) : 0); };
const y0 = (u, v) => v > C + 2.6;
const MAT = [[58, 76, 48], [84, 92, 46], [118, 110, 52], [136, 84, 44], [70, 60, 44], [96, 104, 58], [152, 122, 62], [48, 66, 56]];
const tint = (x, y, z, ny, lv, u, v) => { const [e, id] = cell(x, z), m = MAT[id]; let c = mix(m, MAT[(id + 3) & 7], sm(.52, .72, fbm(x * 1.6, 4, z * 1.6)) * .7); c = mix(c, [c[0] * 1.3, c[1] * 1.28, c[2] * 1.2], sm(.10, .22, e) * .5); if (e < .055) c = e < .022 ? [30, 26, 28] : mix([196, 104, 122], c, sm(.022, .055, e)); return u < -17.5 ? mix(c, soil(x, y, z, P0.mud, { film: .5 }), sm(-17, -18.6, u)) : c; };
const free = (u, v, r = .5) => !spots.some(p => Math.hypot(u - p.u, v - p.v) < r);
function* build(g, h, w) {
  for (const [u, b, o] of [[-19.4, -4.8, { H: 4.6 }], [-19.0, 1.2, { H: 5.0 }], [-19.6, 5.6, { H: 4.6 }]]) { blackTree(h, w, u, C + b, o); pencils(h, u, C + b, 15, 3.0, .12, { ok: (x, z, u, v) => u > -20.8 && u < -7 && v > C - 6.8 && v < C + 6.8, H: [.10, .20] }); yield; }
  for (const [u, b, H] of [[-16.2, -5.6, 1.4], [-16.6, -1.4, 1.2], [-15.8, 5.2, 1.4], [-8.4, 6.2, 1.3], [-12.6, -5.8, 1.2]]) { dwarf(h, w, u, C + b, H); yield; }
  // 席子的边：一圈圈卷起来，露出底下的粉
  yield* scatter([-17.6, -7.2, C - 6.9, C + 6.9], 42000, 9000, (x, z, y, u, v) => { const [e, id] = cell(x, z); if (e < .05 || e > .10 || !free(u, v, .4)) return 0; const c = MAT[id], k = rr(.95, 1.35); h.push(x, y + .012, z, rr(-.5, .5), .8, rr(-.5, .5), rr(-1, 1), .3, rr(-1, 1), .013, .010, c[0] * k, c[1] * k, c[2] * k, 0, K.HARD, 0); return 1; });
  // 席面上一粒粒的小泡、泡皮
  yield* scatter([-17.4, -7.4, C - 6.8, C + 6.8], 16000, 5200, (x, z, y, u, v) => { const [e, id] = cell(x, z); if (e < .12 || noise(x * 2.4, 6, z * 2.4) < .50) return 0; const c = MAT[(id + 1) & 7], k = rr(1.0, 1.5), r = rr(.006, .012); h.push(x, y + .006, z, rr(-.3, .3), .9, rr(-.3, .3), 1, 0, 0, r, r * .9, c[0] * k, c[1] * k, c[2] * k, 0, K.HARD, 0); return 1; });
  yield* fuzz(w, [-18, -7.1, C - 7, C + 7], 26000, 9000, (x, z, y, u, v) => { const [e, id] = cell(x, z); return e > .08 && (id === 0 || id === 5 || id === 2) && free(u, v, .35); }, { c0: [58, 74, 44], c1: [122, 126, 64], L: [.008, .022], r: .04 });
  yield* litter(h, [-21, -7, C - 7, C + 7], 9000, 3000, (x, z, y, u, v) => free(u, v, .5) && (u < -16.5 || rnd() < .22), .9);
  yield* scatter([-20.6, -15, C - 6.6, C + 6.6], 400, 90, (x, z, y, u, v) => { burrow(h, x, z, rr(.012, .022), { col: [124, 108, 84] }); return 1; });
}
export default { id: 'mats', name: '菌席塘边', start: [-12.6, C + .4], spots, lights: [], raw, tint, grain: softGrain, lift: .9, build };
