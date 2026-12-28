// 潮沟底：看着是一片光泥，其实底下全是洞。沙丘、漏斗、管口，中间最深。
import { K, rnd, rr, noise, fbm, sm, XZ, height, mix, lerp, lay, soil, softGrain, scatter, fuzz, motes, litter, brush, halimeda, SP, lumpy, pipes, flatSpot, burrow, root } from '../base.js';
import { fanBlade } from './avra.js';
import { pit } from '../life/tools.js';
const C = 28;
const spots = [
  { id: 'smound', name: '会喷沙的小山', u: 15.4, v: C - 1.4, ru: .6, rv: .8, rim: -1.72, h: 1.45, el: .56, stand: [16.6, C - .2] },
  { id: 'sburrow', name: '指头粗的洞', u: 13.0, v: C + 2.6, ru: .4, rv: .6, rim: -1.74, h: .95, el: .66, stand: [13.9, C + 3.5] },
  { id: 'sburied', name: '从泥里伸出来的管子', u: 17.0, v: C + 3.8, ru: .5, rv: .7, rim: -1.66, h: 1.05, el: .60, stand: [17.9, C + 4.7] },
  { id: 'sstar', name: '大海星', u: 11.4, v: C - 1.6, ru: .5, rv: .8, rim: -1.62, h: 1.35, el: .68, stand: [12.5, C - .5] },
  { id: 'smeio', name: '一小撮沙', u: 17.6, v: C - .9, ru: .4, rv: .5, rim: -1.62, h: .85, el: .60, stand: [18.4, C - .1] }
];
// 沙丘和漏斗：[u, 偏, 半径, 高]，高是负的就是漏斗
// 前头几座大的是虾挖了很久的老沙堆，从远处就看得见
export const HILLS = [[15.2, -1.75, .42, .24], [15.55, -.95, .24, -.20], [13.5, -3.9, .92, .52], [14.6, -4.9, .60, .30], [12.5, -5.2, .50, .24], [17.7, -3.6, .78, .42], [18.6, -4.9, .52, .26], [12.6, .3, .62, .33], [15.6, 1.2, .50, .27], [18.7, 1.4, .82, .44], [17.9, 5.8, .60, .32], [12.0, 5.4, .70, .38], [14.0, -3.0, .22, -.17], [18.3, -2.6, .24, -.19], [18.0, .55, .20, -.16], [13.1, 5.9, .22, -.17]];
{ let s = 7; const q = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 400 && HILLS.length < 58; i++) { const u = 10.6 + q() * 8.8, b = -6.4 + q() * 12.8, h = q() < .72, r = h ? .24 + q() * .30 : .16 + q() * .12; if (HILLS.some(a => Math.hypot(a[0] - u, a[1] - b) < a[2] + r + .10) || spots.some(p => Math.hypot(p.u - u, p.v - C - b) < .75 + r)) continue; HILLS.push([u, b, r, h ? r * (.42 + q() * .22) : -r * .8]); } }
const raw = (x, z, u, v) => { let h = lay(x, z, u, v, .6); for (const p of spots) h = flatSpot(h, u, v, p, p.rim - .04, 1.6, .9); const b = v - C; for (const [a, c, r, H] of HILLS) { const du = u - a, dv = b - c; if (Math.abs(du) > r || Math.abs(dv) > r) continue; const d = Math.hypot(du, dv) / r; if (d < 1) h += H > 0 ? H * (Math.pow(1 - d, 1.25) - .05 * sm(.16, .0, d)) : H * (1 - d) * (1 - .3 * d); } return h; };
const tint = (x, y, z, ny, lv, u, v) => { const b = v - C; let c = soil(x, y, z, [[150, 142, 118], [112, 106, 88]], { film: .34, fc: [104, 108, 70] }); for (const [a, e, r, H] of HILLS) { const d = Math.hypot(u - a, b - e) / r; if (d < 1.15) c = H > 0 ? mix(c, [216, 206, 176], sm(1.12, .45, d) * .92) : mix(c, [66, 60, 50], sm(1, .1, d) * .9); } return mix(c, [92, 72, 52], drift(u, v) * .55); };
// 潮水把落叶扫成的几道带子
export const drift = (u, v) => { const b = v - C, a = Math.abs(u - 14.3 - .55 * Math.sin(b * .8 + .6) - .10 * b), e = Math.abs(u - 18.0 - .4 * Math.sin(b * .9 + 2)); return Math.max(sm(.62, .10, a), .8 * sm(.40, .08, e) * sm(-.5, 1.2, b)) * sm(.30, .52, noise(u * 1.3, 3, v * 1.3) + .18); };
// 泥里的几丛草、几丛绒扇藻，一截沉木：[u, 偏, 半径]
const TUFT = [[13.4, 1.4, .55], [16.3, -4.9, .60], [17.2, 1.9, .45], [12.2, -3.2, .45], [15.2, 5.5, .55], [18.9, -1.1, .42], [11.6, 2.0, .5]], FANS = [[14.6, 2.6, .42], [16.2, -2.9, .40], [12.3, 4.1, .38], [18.6, 3.3, .44], [13.2, -1.4, .34], [16.9, 5.9, .36]];
export const LOG = [[13.6, 4.9], [14.7, 3.9], [15.6, 3.2]];
const onLog = (u, v, r = .28) => { const b = v - C; for (let i = 0; i < 2; i++) { const [a, c] = LOG[i], [d, e] = LOG[i + 1], t = Math.min(1, Math.max(0, ((u - a) * (d - a) + (b - c) * (e - c)) / ((d - a) ** 2 + (e - c) ** 2))); if (Math.hypot(u - a - (d - a) * t, b - c - (e - c) * t) < r) return true; } return false; };
const open = (u, v, r = .5) => !spots.some(p => Math.hypot(p.u - u, p.v - v) < r) && !HILLS.some(q => Math.hypot(q[0] - u, q[1] - v + C) < q[2]);
// 一丛泰来草：几条带子
export const turtle = (w, x, z, y, n, H, k0 = 1, old = .3) => { for (let b = 0; b < n; b++) { const a = rr(0, 6.28), X = x + rr(-.05, .05), Z = z + rr(-.05, .05), L = H * rr(.6, 1.15), lean = rr(.1, .4), S = Math.max(3, Math.round(L / .055)), k = k0 * rr(.82, 1.12), o = rnd() < old; for (let i = 0; i < S; i++) { const f = (i + .5) / S, c = mix([66, 100, 44], o ? [150, 138, 88] : [118, 156, 68], f); w.push(X + Math.cos(a) * lean * L * f * f, y + L * f * (1 - .12 * f), Z + Math.sin(a) * lean * L * f * f, -Math.sin(a) * .8, .25, Math.cos(a) * .8, Math.cos(a) * lean * f * 1.6, 1, Math.sin(a) * lean * f * 1.6, L / S * .60, .0085, c[0] * k, c[1] * k, c[2] * k, 1, K.GRASS, L * f); } } };
function* build(g, h, w) {
  // 草到这儿越来越稀，下了坡就没了
  yield* scatter([7.1, 12.2, C - 6.8, C + 6.8], 16000, 3300, (x, z, y, u, v) => { if (rnd() > sm(11.8, 7.6, u + .8 * (noise(v * .7, 4, 2) - .5)) || !open(u, v, .7)) return 0; turtle(w, x, z, y, 4, .26 * sm(12.6, 8.5, u) + .06, 1, .4); return 1; });
  yield* fuzz(w, [10, 20, C - 7, C + 7], 15000, 5200, (x, z, y, u, v) => open(u, v, .5) && fbm(x * .9 + 70, 2, z * .9) > .46, { c0: [92, 94, 58], c1: [138, 136, 88], L: [.012, .035] });
  yield* scatter([10.4, 19.6, C - 6.8, C + 6.8], 2200, 420, (x, z, y, u, v) => { if (!open(u, v, .45)) return 0; burrow(h, x, z, rr(.010, .022), { balls: 6, chim: rnd() < .3 ? 2 : 0, col: [156, 148, 124] }); return 1; });
  // 落叶带：一层压一层
  yield* litter(h, [10.6, 19.6, C - 6.9, C + 6.9], 60000, 9500, (x, z, y, u, v) => { const d = drift(u, v); return d > .1 && rnd() < d && !spots.some(p => Math.hypot(p.u - u, p.v - v) < .55); }, 1.25);
  // 几丛海草、几丛绒扇藻
  for (const [a, b, r] of TUFT) { for (let i = 0; i < 330 * r; i++) { const q = Math.sqrt(rnd()) * r, t = rr(0, 6.28), u = a + Math.cos(t) * q, v = C + b + Math.sin(t) * q; if (!open(u, v, .62)) continue; const [x, z] = XZ(u, v); turtle(w, x, z, height(x, z), 4, .42 - .20 * q / r, 1.12, .3); } yield; }
  for (const [a, b, r] of FANS) { for (let i = 0; i < 90 * r; i++) { const q = Math.sqrt(rnd()) * r, t = rr(0, 6.28), u = a + Math.cos(t) * q, v = C + b + Math.sin(t) * q; if (!open(u, v, .6)) continue; const [x, z] = XZ(u, v); fanBlade(w, x, z, height(x, z), rr(.13, .22), rr(0, 6.28), rr(.9, 1.2), rnd()); } yield; }
  // 一截沉木，背上长满海绵
  { const P = LOG.map(([u, b], i) => { const [x, z] = XZ(u, C + b); return [x, height(x, z) + [.10, .13, .07][i], z]; }); root(h, P, .125, .085, (y, a, f) => mix([112, 86, 64], [62, 48, 40], noise(a * 2.2, f * 22, 3)), .026); const at = f => { const i = f < .5 ? 0 : 1, t = f * 2 - i; return [0, 1, 2].map(k => lerp(P[i][k], P[i + 1][k], t)); };
    for (const [f, c, R, k] of [[.06, 'orange', .11, 0], [.17, 'purple', .10, 1], [.29, 'yellow', .13, 0], [.40, 'cream', .08, 0], [.50, 'fire', .14, 0], [.61, 'green', .11, 1], [.71, 'blue', .10, 0], [.82, 'pink', .10, 0], [.93, 'orange', .09, 1]]) { const [x, y, z] = at(f), s = rr(-.05, .05); k ? pipes(h, x + s, y + .08, z + s, 9, R * .9, .17, SP[c]) : lumpy(h, x + s, y + .09, z + s, R * 1.15, R * .8, R, SP[c], { osc: 7, sp: .015, up: 1 }); } for (const [f, l] of [[.22, .45], [.66, .34]]) { const [x, y, z] = at(f); root(h, [[x, y, z], [x - l * .4, y + l * .55, z + .1], [x - l * .7, y + l, z + .05]], .040, .016, () => [92, 72, 56], .024); } } yield;
  // 沙丘坡上一圈圈新喷出来的粗沙
  for (const [a, e, r, H] of HILLS) { if (H < 0) continue; const n = r * 1100 | 0; for (let i = 0; i < n; i++) { const q = rr(.12, 1.1) * r, t = rr(0, 6.28), [x, z] = XZ(a + Math.sin(t) * q, C + e + Math.cos(t) * q), k = rr(.85, 1.15); h.push(x, height(x, z) + .005, z, Math.sin(t) * .4, .85, Math.cos(t) * .4, 1, 0, 0, .0075, .0070, 200 * k, 190 * k, 160 * k, 0, K.HARD, 0); } } yield;
  // 每座沙丘顶上一个圆口
  for (const [a, e, r, H] of HILLS) { if (H < 0) continue; const [x, z] = XZ(a, C + e), y = height(x, z); h.in(x, y, z); pit(h, .020 + r * .042, [214, 204, 174], 0, 0, (p, q) => Math.max(0, height(x + p, z + q) - y)); h.out(); } yield;
  // 半埋着的海绵：泥面上只露几根管口
  yield* scatter([11, 19.4, C - 6.6, C + 6.6], 700, 46, (x, z, y, u, v) => { if (!open(u, v, .8) || onLog(u, v)) return 0; const c = [SP.orange, SP.cream, SP.yellow, SP.green, SP.purple][rnd() * 5 | 0]; rnd() < .6 ? pipes(h, x, y - .02, z, 5 + rnd() * 6 | 0, rr(.06, .14), rr(.09, .17), c) : lumpy(h, x, y, z, rr(.08, .17), rr(.05, .10), rr(.08, .15), c, { osc: 5, sp: .016, up: 1 }); return 1; });
  yield* scatter([9, 19.4, C - 6.7, C + 6.7], 700, 74, (x, z, y, u, v) => { if (!open(u, v, .6)) return 0; rnd() < .5 ? brush(w, x, z, rr(.06, .12)) : halimeda(w, x, z, 7, rr(.07, .13)); return 1; });
  yield* litter(h, [7, 20, C - 7, C + 7], 5000, 1700, (x, z, y, u, v) => open(u, v, .5) && fbm(x * .8 + 25, 2, z * .8) > .50, 1.1);
  motes(w, this, 900, -1.75, -.2);
}
export default { id: 'bottom', name: '潮沟底', start: [16.6, C + 1.6], spots, lights: [], raw, tint, grain: softGrain, soft: [138, 130, 108], build };
