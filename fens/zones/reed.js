// 芦苇荡：六七米高的一堵墙，前头割出一块空地，满地茬子。修河以前这一带都是这样。
import { zone, plant, reed, sward, forb, FORB, sedge, blades, pickerel, clearOf, XZ, YAW, height, mix, lerp, clamp, rnd, rr, noise, fbm, sm, K, C, D, WOOD } from '../base.js';
export const HOLE = [-2.75, -3.6], QA = [1.35, .75], QB = [1.35, 1.85]; // 往里走的小路尽头；两个框
const spots = [
  { id: 'rehole', name: '往里走的小路', u: -.9, v: -3.6, ru: .8, rv: .7, rim: .42, h: 2.3, el: .56, stand: [.5, -2.6] },
  { id: 'restubs', name: '割剩的茬子', u: .5, v: -1.1, ru: .5, rv: .85, rim: .50, h: 1.45, el: .55, stand: [1.7, .1] },
  { id: 'requads', name: '两个框', u: 1.35, v: 1.3, ru: .6, rv: 1.05, rim: .16, h: 1.8, el: .74, stand: [2.6, 2.6] },
  { id: 'retops', name: '芦苇顶上', u: -.9, v: 3.7, ru: .5, rv: .9, rim: 4.75, h: 3.0, el: .28, stand: [.6, 2.7], up: 1 }
];
const lane = (u, b) => Math.hypot((u + .9) / 2.35, (b + 3.6 + .25 * Math.sin(u * 1.4)) / .62) < 1;
export default zone('reed', '芦苇荡', 1, 4, { spots, start: [2.6, -1.6], sy: .10, lift: 3.2, bake: [-.8, 7.6],
  raw: (h, x, z, u, v, b) => { const n = (noise(x * 1.1, 2, z * 1.1) - .5) * .08, k = sm(-6.4, -4.5, u) * sm(6.9, 5.6, Math.abs(b)), y = lerp(.34, .10, sm(-4.5, 1.5, u)) + n * .6; return lerp(h, y, k * sm(4.4, 3.2, u)); },
  tint: (a, x, y, z, ny, u, v, b) => { if (y < -.12) return a; const s = noise(x * 9, 1, z * 3) * .5 + noise(x * 3, 5, z * 9) * .5, f = fbm(x * .7, 3, z * .7); let c = mix([126, 102, 68], [186, 160, 108], sm(.38, .62, s)); c = mix(c, [86, 70, 50], sm(.52, .36, f) * .75); if (u < -1.2) c = c.map(q => q * .72); return mix(c, a, sm(.06, -.06, y) * .6); },
  *build(g, h, w, c, R, S) {
    const wall = (u, b) => u < -1.0 + .7 * (noise(b * .6, 1, 3) - .5) + 3.4 * sm(5.0, 6.6, Math.abs(b)) && !lane(u, b) && !(Math.abs(b - 3.7) < 1.9 && u > -1.55);
    // 芦苇：高处的绿叶子，夹着去年的枯秆
    let i = 0; yield* plant([-6.9, 3.4, c - 6.95, c + 6.95], [], 9000, 900, (x, z, y, u, v) => wall(u, v - c), (x, z, y, u, v) => { const H = lerp(4.6, 6.6, rnd()) * sm(-7.6, -5.4, u) * (Math.abs(v - c) > 5.6 && u > -.5 ? .62 : 1); reed(w, x, z, Math.max(2.6, Math.abs(v - c - 3.6) < 2.6 ? Math.min(H, rr(3.6, 4.7)) : H), { dead: i++ % 3 === 0 }); }); yield;
    // 泡在水里的那条边，矮一些
    yield* plant([3.6, 5.4, c - 6.8, c + 6.8], [], 700, 46, (x, z, y, u, v) => Math.abs(v - c) > 4.2 && y > -.6, (x, z) => reed(w, x, z, rr(1.4, 2.4), { y: -.12, dead: rnd() < .3 }));
    // 茬子：一根根斜口的短秆，空心的
    let n = 0; yield* plant([-1.4, 3.7, c - 6.2, c + 6.4], S, 2600, 520, (x, z, y, u, v) => y > .0 && !wall(u, v - c), (x, z, y) => { const H = rr(.08, .30), a = rr(0, 6.28), t = rr(0, .16), k = rr(.84, 1.1); for (let q = 0; q < H; q += .024) for (const e of [-1, 1]) h.push(x + Math.cos(a) * t * q + e * .010, y + q, z + Math.sin(a) * t * q, e, .2, .6, 0, 1, 0, .014, .012, 200 * k, 176 * k, 118 * k, 0, K.BODY, 0); h.push(x + Math.cos(a) * t * H, y + H + .006, z + Math.sin(a) * t * H, 0, 1, 0, 1, 0, 0, .011, .011, 74, 58, 42, 0, K.BODY, 0); }); yield;
    // 倒了一地的秆子
    for (let j = 0; j < 210; j++) { const u = rr(-1.3, 3.4), b = rr(-6, 6.2); if (wall(u, b) || S.some(p => Math.hypot(u - p.u, c + b - p.v) < .75)) continue; const a = rr(-.5, .5) + (rnd() < .3 ? 1.5 : 0), L = rr(.4, 1.5), k = rr(.8, 1.08); for (let q = 0; q < L; q += .035) { const [x, z] = XZ(u + Math.sin(a) * q, c + b + Math.cos(a) * q), y = height(x, z); if (y < -.06) continue; const [tx, tz] = XZ(Math.sin(a), Math.cos(a)); h.push(x, y + .030, z, 0, 1, 0, tx, 0, tz, .022, .015, 206 * k, 182 * k, 126 * k, 0, K.BODY, 0); } } yield;
    // 两个绳框
    for (const [u, b] of [QA, QB]) { const s = .42; for (let e = 0; e < 4; e++) for (let q = -s; q < s; q += .03) { const [U, V] = e < 2 ? [e ? s * .8 : -s * .8, q] : [q * .8, e === 2 ? s : -s], [x, z] = XZ(u + U, c + b + V); h.push(x, height(x, z) + .045, z, 0, 1, 0, 1, 0, 0, .020, .016, 236, 230, 214, 0, K.BODY, 0); } for (const [U, V] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const [x, z] = XZ(u + U * s * .8, c + b + V * s); h.in(x, height(x, z) - .02, z).cyl(.020, .020, .16, WOOD, .018).out(); } }
    // 割过的地方冒出来的新芦苇和水边的几丛草
    yield* plant([-.6, 3.2, c - 6, c + 6], S, 500, 24, (x, z, y, u, v) => y > .02 && !wall(u, v - c) && clearOf(S, [2.6, c - 1.6], u, v, .5), (x, z) => reed(w, x, z, rr(.5, 1.0))); yield* plant([2.2, 4.6, c - 6, c + 6], S, 900, 40, (x, z, y, u, v) => y > -.10 && y < .10 && clearOf(S, [2.6, c - 1.6], u, v, .6), (x, z) => sedge(w, x, z, rr(.6, .9), 8, [[108, 122, 58], [186, 176, 92]]));
  } });
