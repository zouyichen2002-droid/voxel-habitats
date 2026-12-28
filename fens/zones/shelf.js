// 新种的岸：重新挖开的河段。椰棕卷挡着土，浅台上一排排新种的草，外头拦着铁丝网。
import { zone, park, plant, pickerel, blades, sedge, forb, FORB, shrub, SHRUB, log, clearOf, DEAD, WOOD, XZ, YAW, height, mix, lerp, rnd, rr, noise, sm, K, C, D, SOLID, tree } from '../base.js';
import { rockAt } from '../../engine/coast.js';
export const LOGA = [1.7, -5.2, .20], LOGB = [2.3, -2.9, .12], CU = -.25; // 晒太阳的木头两头；椰棕卷在哪个 u
const spots = [
  { id: 'shplant', name: '新种的两丛草', u: 1.0, v: -.1, ru: .6, rv: 1.0, rim: .06, h: 1.75, el: .62, stand: [2.1, 1.2], moss: 0 },
  { id: 'shcoirs', name: '椰棕卷', u: -.2, v: 3.7, ru: .5, rv: .85, rim: .22, h: 1.45, el: .58, stand: [.9, 4.8], moss: 0 },
  { id: 'shlogs', name: '晒太阳的木头', u: 1.9, v: -4.05, ru: .6, rv: 1.0, rim: .10, h: 1.9, el: .54, stand: [3.0, -2.8], moss: 0 },
  { id: 'shflag', name: '蓝花和水边的蛙', u: .15, v: -2.2, ru: .5, rv: .85, rim: .30, h: 1.5, el: .52, stand: [1.2, -1.1], moss: 0 }
];
const roll = b => CU + .22 * Math.sin(b * .55 + .6);
export default zone('shelf', '新种的岸', 1, 0, { spots, start: [1.7, 2.0], sy: .06, lift: 1.1,
  raw: (h, x, z, u, v, b) => { const k = sm(6.95, 5.8, Math.abs(b)) * sm(7, 5.8, u), r = roll(b), y = u < r ? .20 + .16 * (r - u) : -.15 - .05 * sm(.4, 1.4, u) - .38 * sm(2.9, 4.4, u) + (noise(x * 1.7, 2, z * 1.7) - .5) * .045; return Math.max(lerp(h, u < r ? Math.min(h, y) : y, k * sm(-4.6, -2.0, u)), lerp(-1, .06, sm(.95, .5, Math.hypot(u - 1.7, (b - 2.0) / 1.2)))); },
  tint: (a, x, y, z, ny, u, v, b) => { const n = noise(x * 3, 1, z * 3), r = roll(b); if (u > r) return mix([96, 80, 56], [136, 118, 82], n); if (u > r - 1.0) return mix(a, mix([146, 122, 86], [112, 88, 60], n), sm(r - 1.0, r - .3, u) * .8); return a; },
  *build(g, h, w, c, R, S) {
    yield* park(w, S, [-7, 0, R[2], R[3]], { ok: (x, z, y, u, v) => u > roll(v - c) - .25 ? 0 : 1 }); yield;
    // 椰棕卷：一截一截，外头捆着绳，木桩钉住。中间那处留给手记
    for (let b = -6.6; b < 6.7; b += .016) { const r = roll(b), seam = ((b + 20) % 2.1) < .05, rope = ((b + 20) % .30) < .035; if (Math.abs(b - 3.35) < .38) continue; for (let i = 0; i < 7; i++) { const a = rr(-.3, 3.4), R0 = .155 * rr(.94, 1.06), [x, z] = XZ(r + .02 + Math.cos(a) * R0, c + b + rr(-.01, .01)), k = rr(.78, 1.12), q = seam ? [70, 52, 36] : rope ? [206, 190, 150] : [152, 112, 70], [nx, nz] = XZ(Math.cos(a), 0), [tx, tz] = XZ(rr(-.3, .3), 1); h.push(x, .00 + Math.sin(a) * R0 + .03, z, nx, Math.sin(a), nz, tx, rr(-.2, .2), tz, .026, .016, q[0] * k, q[1] * k, q[2] * k, 0, K.BODY, 0); } } yield;
    for (let b = -6.2; b < 6.5; b += 1.05) { if (Math.abs(b - 3.35) < .5) continue; for (const e of [-.19, .22]) { const [x, z] = XZ(roll(b) + e, c + b + (e > 0 ? .3 : 0)); h.in(x, -.28, z, YAW, 0, .06).box(.05, .56, .05, WOOD, .028).out(); } }
    // 浅台上成排种的草：梭鱼草、香菖蒲、蓝旗鸢尾、苔草，一排一样
    const ROW = [[.50, (x, z) => blades(w, x, z, rr(.62, .85), 8, [86, 122, 72], [118, 146, 86], [[122, 104, 206], D(5, 25), D(6, 22)])], [1.08, (x, z) => pickerel(w, x, z, rr(.9, 1.1))], [1.66, (x, z) => blades(w, x, z, rr(.7, .95), 9, [104, 150, 78], [150, 184, 96])], [2.35, (x, z) => pickerel(w, x, z, rr(.85, 1.05))]];
    for (const [u, f] of ROW) { for (let b = -6.3; b < 6.4; b += .42) { const U = u + rr(-.08, .08), V = b + rr(-.08, .08); if (S.some(p => Math.abs(b - (p.v - c)) < p.rv + .10 && U > p.u - .6 && U < p.u + 1.85) || Math.hypot(U - 1.7, b - 2.0) < .85 || rnd() < .06) continue; const [x, z] = XZ(U, c + V); f(x, z); } yield; }
    // 铁丝网：木桩拉着细网，底下有一处翘了起来
    { const FU2 = 3.15, P = []; for (let b = -6.6; b <= 6.61; b += 1.2) P.push(b); for (const b of P) { const [x, z] = XZ(FU2, c + b); h.in(x, -.7, z, YAW).box(.06, 1.16, .06, WOOD, .030).out(); SOLID.push({ x, z, r: .08 }); } for (let b = -6.6; b < 6.6; b += .12) { const lift = Math.max(0, .24 - Math.abs(b - .6) * .3); for (let y = -.34 + lift; y < .38; y += .030) { const [x, z] = XZ(FU2 + .035 + lift * .4 * Math.max(0, .1 - y), c + b); h.push(x, y, z, .7, 0, .7, 0, 1, 0, .017, .0060, 118, 126, 122, 0, K.HARD, 0); } } for (let y = -.30; y < .40; y += .12) for (let b = -6.6; b < 6.6; b += .035) { if (y < -.34 + Math.max(0, .24 - Math.abs(b - .6) * .3)) continue; const [x, z] = XZ(FU2 + .035, c + b), [tx, tz] = XZ(0, 1); h.push(x, y, z, .7, 0, .7, tx, 0, tz, .020, .0060, 118, 126, 122, 0, K.HARD, 0); } } yield;
    // 半沉的木头
    log(h, w, [LOGA[0], c + LOGA[1], LOGA[2]], [LOGB[0], c + LOGB[1], LOGB[2]], .15, DEAD, .25); { const [x, z] = XZ(1.8, c - 5.0), [a, d] = XZ(1.3, c - 5.6); h.cable?.([x, .1, z], [a, .55, d], .02, .03, DEAD); }
    // 岸上：新撒的草、野花、两丛灌木、几棵刚种的小树（撑着木杆）
    yield* plant([-4.5, -.4, c - 6.7, c + 6.7], S, 1200, 120, (x, z, y, u, v) => u < roll(v - c) - .3 && clearOf(S, [1.7, c + 2], u, v, .7), (x, z) => forb(w, x, z, rr(.5, .95), [FORB.joe, FORB.golden, FORB.aster, FORB.bone, FORB.bida][rnd() * 5 | 0])); yield* plant([-1.6, 0, c - 6.7, c + 6.7], S, 900, 60, (x, z, y, u, v) => u < roll(v - c) - .2 && !(Math.abs(v - c - 4.05) < .75 && u > -1.5) && clearOf(S, [1.7, c + 2], u, v, .5), (x, z) => sedge(w, x, z, rr(.8, 1.15), 10)); yield;
    for (const [u, b, k, s] of [[-3.2, -5.4, 'button', 1], [-2.5, 5.6, 'dogwood', 1], [-5.0, -1.8, 'arrow', 1]]) { const [x, z] = XZ(u, c + b); shrub(w, x, z, SHRUB[k], s); } for (const [u, b, H, f] of [[-3.6, 2.9, 3.0, [214, 84, 42]], [-4.6, -4.4, 3.3, [226, 150, 56]]]) { tree(h, w, u, c + b, H, { r: .055, n: 6, crown: .85, fall: f, s: .044, fork: .5 }); for (const e of [-.42, .42]) { const [x, z] = XZ(u, c + b + e), y = height(x, z); h.in(x, y - .1, z, YAW).box(.05, 1.35, .05, WOOD, .030).out(); } yield; }
    for (const [u, b, r] of [[.5, -5.9, .26], [.6, 6.0, .28], [5.2, -1.4, .3], [5.4, 3.2, .26]]) { rockAt(h, u, c + b, r, r * .6, r * .8, -.05, u * 5 + b); yield; }
  } });
