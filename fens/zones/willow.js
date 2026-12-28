// 柳树根：一棵老垂柳歪在水边，枝条一直垂到水面，底下是一湾树荫里的浅水。
import { zone, park, plant, willow, sedge, blades, forb, FORB, shrub, SHRUB, log, clearOf, limb, DEAD, XZ, UV, height, mix, lerp, rnd, rr, noise, sm, K, C, D } from '../base.js';
import { rockAt } from '../../engine/coast.js';
export const TU = -2.3, TB = -1.5; // 树在哪
const c0 = C(1), spots = [
  { id: 'wiroots', name: '水里的树根', u: .95, v: -2.6, ru: .55, rv: .9, rim: -.02, h: 1.5, el: .64, stand: [2.1, -3.7], moss: 0 },
  { id: 'witrunk', name: '老树干', u: -1.75, v: -1.5, ru: .5, rv: .8, rim: 1.35, h: 1.5, el: .32, stand: [-.5, -.4], up: 1 },
  { id: 'wimud', name: '搁着断枝的泥', u: 1.25, v: .95, ru: .55, rv: .9, rim: .10, h: 1.6, el: .58, stand: [2.4, 2.0], moss: 0 },
  { id: 'wibird', name: '树荫里的木头', u: 1.2, v: 4.1, ru: .55, rv: .95, rim: .16, h: 2.0, el: .50, stand: [2.4, 3.0], moss: 0 }
];
const bay = b => .75 + .35 * Math.sin(b * .9 + 1) + .25 * Math.sin(b * 2.1);
export default zone('willow', '柳树根', 1, 1, { spots, start: [3.0, .6], sy: .10, lift: 1.9, bake: [-1.2, 6.6],
  raw: (h, x, z, u, v, b) => { const k = sm(6.95, 5.6, Math.abs(b)) * sm(7.0, 5.6, u), s = bay(b), y = u < s ? Math.min(h, .02 + .20 * (s - u)) : -.02 - .30 * sm(0, 1.6, u - s) - .16 * sm(3, 6, u) + (noise(x * 1.4, 2, z * 1.4) - .5) * .07; let q = lerp(h, y, k * sm(-3.6, -1.4, u)); q = Math.max(q, lerp(q, .10, sm(1.2, .55, Math.hypot((u - 3.0) / 1.0, (b - .6) / 1.35)))); q = Math.max(q, lerp(q, .03, sm(1.05, .5, Math.hypot(u - 1.3, (b - 1.35) / 1.1)))); return q; },
  tint: (a, x, y, z, ny, u, v, b) => { const n = noise(x * 3, 1, z * 3), sh = sm(4.2, 1.5, Math.hypot(u - TU - .8, b - TB)); let c = y < .16 ? mix([84, 70, 50], [122, 104, 72], n) : a; if (y < .4) c = mix(a, c, sm(.34, .1, y)); return mix(c, mix([92, 78, 56], c, .5), sh * .6); },
  *build(g, h, w, c, R, S) {
    yield* park(w, S, [-7, .6, R[2], R[3]], { ok: (x, z, y, u, v) => y < .16 ? 0 : Math.hypot(u - TU, v - c - TB) < 1.0 ? 0 : sm(.6, 2.6, Math.hypot(u - TU, v - c - TB)) * .8 + .2, cols: undefined }); yield;
    // 垂柳。挡住镜头的那几把枝条不画
    const open = (x, y, z) => { const [u, v] = UV(x, z), b = v - c; for (const p of S) if (p.up && u > p.u - .3 && Math.abs(v - p.v) < p.rv + .40 && Math.abs(y - p.rim - (u - p.u) * Math.tan(p.el)) < 1.0) return 0; if (y < 2.7) for (const p of S) if (u > p.u - .55 && u < p.u + 2.6 && Math.abs(v - p.v) < p.rv + .30) return 0; return !(u > 1.2 && y < 3.4 && Math.abs(b - .6) < 2.0); }, W = { push: (x, y, z, ...r) => { if (open(x, y, z)) w.push(x, y, z, ...r); }, when: (...a) => w.when(...a) };
    willow(h, W, TU, c + TB, 6.6, { r: .46, lean: [1.3, .5], n: 11, strands: 34 }); yield; const BK = { c: [132, 116, 92], d: [88, 76, 60], grain: .2, f: 5 };
    // 爬到水边的粗根
    for (const [a, L, r] of [[-.75, 3.3, .17], [-.25, 3.2, .20], [.30, 3.0, .15], [.95, 2.6, .13], [-1.5, 2.2, .14], [2.4, 1.6, .14]]) { const P = []; for (let i = 0; i < 5; i++) { const f = i / 4, u = TU + Math.cos(a) * (.3 + L * f), b = TB + Math.sin(a) * (.3 + L * f) + .18 * Math.sin(f * 5 + a * 3), [x, z] = XZ(u, c + b); P.push([x, Math.max(height(x, z), -.22) + lerp(.22, -.02, f) + .05 * Math.sin(f * 6), z]); } limb(h, P, r, r * .4, BK, .034); } yield;
    // 水边一排红根须，露出一点头
    for (let i = 0; i < 620; i++) { const b = rr(-4.9, .1), s = bay(b), u = s + rr(-.05, .5), [x, z] = XZ(u, c + b); if (Math.hypot(u - .95, b + 2.6) < .5 || Math.abs(b - .95) < .9) continue; const y = height(x, z), k = rr(.75, 1.1), [tx, tz] = XZ(1, rr(-.4, .4)); w.push(x, Math.max(y + .02, -.14 + rr(0, .05)), z, 0, 1, 0, tx, -.2, tz, .034, .008, 122 * k, 60 * k, 48 * k, 0, K.BODY, 0); }
    // 落在水里的一根木头
    log(h, w, [.9, c + 3.0, .16], [1.7, c + 5.3, .24], .13, DEAD, .5); log(h, w, [3.6, c - 5.4, .06], [2.7, c - 3.9, .10], .09, DEAD);
    for (const [u, b, k, s] of [[-4.6, 3.4, 'arrow', 1], [-1.6, 5.9, 'button', .9], [-5.2, -5.2, 'dogwood', 1], [-1.2, -5.9, 'arrow', .9], [.1, 2.9, 'rose', .7]]) { const [x, z] = XZ(u, c + b); shrub(w, x, z, SHRUB[k], s); } for (let i = 0; i < 7; i++) { rockAt(h, rr(2.2, 4.6), c + rr(-5.5, 5.8), rr(.14, .28), rr(.10, .18), rr(.14, .26), -.04, i * 1.9); yield; }
    yield* plant([-.8, 5.0, c - 6.8, c + 6.8], S, 2600, 130, (x, z, y, u, v) => y > -.05 && y < .30 && clearOf(S, [3, c + .6], u, v, .45), (x, z) => rnd() < .22 ? blades(w, x, z, rr(.6, .85), 8, [86, 122, 72], [118, 146, 86], [[122, 104, 206], D(5, 25), D(6, 22)]) : sedge(w, x, z, rr(.6, 1.0), 9)); yield* plant([-2, 2, c - 6.8, c + 6.8], S, 500, 26, (x, z, y, u, v) => y > .08 && Math.hypot(u - TU, v - c - TB) > 1.4 && clearOf(S, [3, c + .6], u, v, .6), (x, z) => forb(w, x, z, rr(.4, .8), rnd() < .6 ? FORB.jewel : FORB.aster));
    // 水面上漂着的柳叶
    for (let i = 0; i < 230; i++) { const u = rr(1.0, 5.6), b = rr(-6, 6), [x, z] = XZ(u, c + b); if (height(x, z) > -.10) continue; const a = rr(0, 6.28), k = rr(.8, 1.1), q = rnd() < .6 ? [168, 176, 84] : [206, 180, 84]; for (let j = 0; j < 4; j++) w.push(x + Math.cos(a) * j * .022, -.050, z + Math.sin(a) * j * .022, 0, 1, 0, Math.cos(a), 0, Math.sin(a), .016, .010, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); }
  } });
