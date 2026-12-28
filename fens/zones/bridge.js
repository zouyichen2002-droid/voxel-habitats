// 石桥：劈面花岗石砌的一座圆拱，一湾河水从底下穿过去，里头是暗的。
import { zone, park, bank, plant, ashlar, lamppost, tree, shrub, SHRUB, sedge, forb, FORB, blades, clearOf, XZ, UV, YAW, height, mix, lerp, clamp, rnd, rr, noise, fbm, sm, K, C, SOLID, GRAN, MORT, D, m } from '../base.js';
import { rockAt } from '../../engine/coast.js';
import { hang } from '../life/props1.js';
// 拱：中心在 b = CB，半宽 RW，起拱高 Y0，拱高 RH；桥身从 u = FU 往后 DP 米
export const CB = .6, RW = 3.5, Y0 = .10, RH = 2.35, FU = -2, DP = 4, WL = -5.0, WR = 7.0, TOP = 3.3;
// 桥洞顶上一点：a 是角度（0 右，π/2 正顶），k 往里收一点，d 往里多深。返回 [u, y, b]
export const vault = (a, d = 0, k = 1) => [FU - d, Y0 + Math.sin(a) * RH * k, CB + Math.cos(a) * RW * k];
export const LEDGE = [FU - .32, 3.30, .86], BIG = [1.75, -4.45]; // 桥洞口的小石台；水边那块方石头
const c0 = C(6), spots = [
  { id: 'brwall', name: '石墙', u: -1.7, v: -4.1, ru: .5, rv: .85, rim: 1.32, h: 1.5, el: .30, stand: [-.55, -4.9], up: 1, moss: 0 },
  { id: 'brvault', name: '桥洞顶', u: -2.0, v: .3, ru: .5, rv: .9, rim: 2.12, h: 1.55, el: .28, stand: [-.2, .9], up: 1, moss: 0, keep: 1 },
  { id: 'brledge', name: '桥洞里的石台', u: -1.9, v: 3.2, ru: .5, rv: .95, rim: .82, h: 2.0, el: .30, stand: [-.5, 2.0], up: 1, moss: 0, keep: 1 },
  { id: 'brstone', name: '水边的大石头', u: 1.9, v: -4.3, ru: .6, rv: .9, rim: .28, h: 1.7, el: .60, stand: [3.0, -3.3] }
];
const chan = b => sm(3.75, 3.35, Math.abs(b - CB));
export default zone('bridge', '石桥', 1, 6, { spots, start: [1.5, 1.2], sy: .10, lift: 1.5, bake: [-1.2, 5.2], lights: [{ p: (() => { const [x, z] = XZ(-.6, c0 - 6.2); return [x, 3.95, z]; })(), c: [5.2, 3.6, 1.7], r: 5, lamp: 1 }],
  raw: (h, x, z, u, v, b) => {
    const e = sm(-6.95, -6.2, u) * sm(2.2, -1.2, u); h = Math.max(h, lerp(h, lerp(.9, 2.45, sm(-7.0, -4.9, b)), e * sm(-2.0, -2.6, u) * (b < 0 ? 1 : 0) * sm(-7, -6.5, b))); // 桥头的土坡
    const w = chan(b) * sm(-6.55, -6.0, u), bed = -.50 - .30 * sm(1.5, 6, u) + (noise(x * 1.3, 2, z * 1.3) - .5) * .10, bar = .10 * sm(1.35, .7, Math.hypot((u - 1.5) / 1.15, (b - 1.2) / 1.5)) + bed * (1 - sm(1.55, .75, Math.hypot((u - 1.5) / 1.15, (b - 1.2) / 1.5))); return lerp(h, bar, w * sm(7.2, 5.6, u)); },
  tint: (a, x, y, z, ny, u, v, b) => { const p = Math.hypot((u - 1.5) / 1.3, (b - 1.2) / 1.7); if (p < 1.4 || (chan(b) > .3 && y < .1)) { const n = noise(x * 5, 2, z * 5), s = mix([146, 138, 122], [104, 98, 86], n); a = mix(a, y < -.05 ? mix(s, [84, 88, 62], .55) : s, chan(b) * sm(6, 3, u) * .85); } return u < -2 && chan(b) > .5 ? a.map(q => q * lerp(.62, .25, sm(-2, -5, u))) : a; },
  *build(g, h, w, c, R, S) {
    yield* park(w, S, R, { ok: (x, z, y, u, v) => chan(v - c) > .1 || (u < -1.8 && v - c > WL) ? 0 : y > .16 ? 1 : 0 }); yield* plant([-1.6, 4, c - 6.8, c + 6.8], S, 1500, 90, (x, z, y, u, v) => y > -.06 && y < .34 && Math.abs(v - c - CB) > 3.2, (x, z) => sedge(w, x, z, rr(.7, 1.1), 8, [[88, 114, 60], [134, 146, 84]])); yield;
    const mid = (WL + WR) / 2, W = WR - WL, [x0, z0] = XZ(FU, c + mid), B0 = -.75, cx = CB - mid, inA = (X, Y, t) => { const q = Math.abs(X - cx), y = Y + B0; return y < Y0 ? q < RW + t : (q / (RW + t)) ** 2 + ((y - Y0) / (RH + t)) ** 2 < 1; };
    h.in(x0, B0, z0, YAW); { for (let X = -W / 2 + .02; X < W / 2; X += .04) for (let Y = .02; Y < TOP - B0 - .16; Y += .04) if (!inA(X, Y, 0)) { const k = .82 + .16 * noise(X * 1.4, Y * 2.7, 2); h.push(X, Y, -.02, 0, 0, 1, 1, 0, 0, .030, .030, 166 * k, 150 * k, 128 * k, 0, K.HARD, 0); } } ashlar(h, W, TOP - B0 - .16, { bh: .36, bw: .74, sp: .031, hole: (X, Y) => inA(X, Y, Y + B0 < Y0 ? 0 : .42) }); yield;
    // 拱石：一圈大石头，比墙面凸出一点
    const N = 19; for (let i = 0; i < N; i++) { const T = rr(.84, 1.1), wm = rnd(), big = i % 2 ? .50 : .42, a0 = i / N * Math.PI, a1 = (i + 1) / N * Math.PI, o = rr(.03, .09), n = Math.ceil((a1 - a0) * 3.2 / .034); for (let p = 0; p < n; p++) for (let q = 0; q < big / .034; q++) { const a = lerp(a0, a1, (p + .5) / n), t = (q + .5) * .034, X = cx + Math.cos(a) * (RW + t), Y = Y0 - B0 + Math.sin(a) * (RH + t), jn = p === 0, k = T * rr(.92, 1.08) * (jn ? .62 : 1), s = noise(X * 5, Y * 5, i), C0 = mix([196, 178, 152], [162, 132, 108], wm * .5 + (s - .5) * .5); h.push(X, Y, jn ? -.01 : o + (s - .5) * .05, (s - .5) * .5, (s - .5) * .4, 1, 1, 0, 0, .022, .022, C0[0] * k, C0[1] * k, C0[2] * k, 0, K.HARD, 0); } } yield;
    // 桥洞里：越往里越暗，一条条顺着走的石头，底下泡得发黑发绿
    for (let d = .02; d < DP; d += .045) { const dk = lerp(.80, .20, sm(0, 3.2, d)); for (let e = -.75; e < Math.PI * 2.9 + .75; e += .045) { let X, Y, nx, ny; const arc = Math.PI * 2.9; if (e < 0) { X = cx + RW; Y = Y0 - B0 + e; nx = -1; ny = 0; } else if (e > arc) { X = cx - RW; Y = Y0 - B0 - (e - arc); nx = 1; ny = 0; } else { const a = e / 2.9; X = cx + Math.cos(a) * RW; Y = Y0 - B0 + Math.sin(a) * RH; nx = -Math.cos(a); ny = -Math.sin(a); } const r = Math.floor((e + 1) / .34), jx = (d + (r % 2) * .4) % .8, jn = (e + 1) % .34 < .04 || jx < .04, y = Y + B0, T = (.80 + .36 * noise(r * 3.1, Math.floor((d + (r % 2) * .4) / .8) * 5.3, 4)) * (jn ? .66 : 1) * dk * rr(.94, 1.06), wet = sm(.45, .05, y + (noise(d * 3, e, 1) - .5) * .3), lime = noise(d * 2.2 + 9, e * 1.6, 3) > .66 && y > 1.2 ? .55 : 0; let q = mix([172, 158, 136], [66, 76, 52], wet * .8); q = mix(q, [226, 222, 208], lime * (jn ? 1 : .35)); h.push(X, Y, -d, nx, ny, 0, 0, 0, 1, .036, .036, q[0] * T, q[1] * T, q[2] * T, 0, K.HARD, 0); } } yield;
    for (let X = cx - RW; X < cx + RW; X += .06) for (let Y = 0; Y < TOP; Y += .06) if (inA(X, Y, 0)) h.push(X, Y, -DP + .05, 0, 0, 1, 1, 0, 0, .050, .050, 20 + 8 * noise(X, Y, 1), 24, 24, 0, K.HARD, 0);
    // 桥面、后头那道栏墙、压顶石
    for (let X = -W / 2; X < W / 2; X += .07) for (let d = .3; d < DP; d += .07) { const s = noise(X * 3, 1, d * 3), k = rr(.92, 1.06); h.push(X, 2.72 - B0, -d, 0, 1, 0, 1, 0, 0, .046, .046, (138 + 26 * s) * k, (132 + 24 * s) * k, (122 + 20 * s) * k, 0, K.HARD, 0); } yield; h.in(0, 2.72 - B0, -DP - .02); ashlar(h, W, .44, { bh: .22, bw: .7, sp: .040 }); h.out();
    for (const zz of [-.16, -DP - .18]) { for (let i = 0; i < W / .92; i++) { const T = rr(.92, 1.08), a = -W / 2 + i * .92; h.in(a + .46, TOP - B0 - .16, zz).box(.89, .17, .50, { c: GRAN.c.map(q => q * T * 1.04), d: GRAN.d.map(q => q * T), k: K.HARD, grain: .12, f: 4 }, .040).out(); } } h.in(0, 2.72 - B0, -.30); h.out();
    h.in(-W / 2, 0, -DP / 2, -Math.PI / 2); ashlar(h, DP + .3, TOP - B0 - .16, { bh: .36, bw: .74, sp: .040 }); h.out(); h.out(); yield; // 左头的侧面
    // 一个小石墩立在桥头
    { const [x, z] = XZ(FU + .02, c + WL + .1); h.in(x, 1.2, z, YAW).box(.52, 2.42, .52, { c: GRAN.c, d: GRAN.d, k: K.HARD, grain: .16, f: 3 }, .036).in(0, 2.42, 0).box(.66, .14, .66, { c: [206, 192, 168], d: [172, 156, 134], k: K.HARD, grain: .1, f: 4 }, .036).out().out(); }
    // 走不进去的地方
    for (let b = WL; b < WR; b += .45) { if (Math.abs(b - CB) > RW + .15) for (let u = FU - .3; u > FU - DP; u -= .55) { const [x, z] = XZ(u, c + b); SOLID.push({ x, z, r: .42 }); } else { const [x, z] = XZ(FU - DP + .1, c + b); SOLID.push({ x, z, r: .45 }); } }
    // 墙脚的地衣、挂下来的爬藤
    const spotc = [[172, 176, 146], [142, 152, 126], [206, 146, 58], [196, 196, 178]]; h.in(x0, 0, z0, YAW); for (let i = 0; i < 60; i++) { const X = rr(-W / 2 + .2, W / 2 - .2), Y = rr(.4, TOP - .3); if (inA(X, Y - B0, .1) || Math.hypot(X + mid - S[0].v + c, Y - 1.3) < .55) continue; const col = spotc[rnd() * 4 | 0], r = rr(.05, .17); for (let j = 0; j < r * r * 1900; j++) { const a = j * 2.4, q = Math.sqrt(j / (r * r * 1900)) * r * (1 + .2 * Math.sin(a * 4)), k = (q > r * .75 ? 1.1 : .92) * rr(.92, 1.06); h.push(X + Math.cos(a) * q, Y + Math.sin(a) * q, .085, 0, .2, 1, 1, 0, 0, .017, .017, col[0] * k, col[1] * k, col[2] * k, 0, K.HARD, 0); } } h.out(); yield;
    for (const [b, L] of [[6.2, 1.9], [5.6, 1.3], [-4.55, .8], [5.0, .9], [6.7, 2.3]]) hang(w, FU + .12, c + b, TOP + .06, L);
    // 桥头的灌木、一棵树、一盏灯、水边的草和石头
    { const [x, z] = XZ(FU - .32, c + LEDGE[1]); h.in(x, -.6, z, YAW).box(.62, LEDGE[2] + .6, .46, { c: [186, 170, 146], d: [148, 132, 112], k: K.HARD, grain: .14, f: 4 }, .030).out(); } { const [x, z] = XZ(BIG[0], c + BIG[1]), y = height(x, z); h.in(x, y - .12, z, YAW + .2).box(1.25, .44, .78, { c: [184, 170, 148], d: [146, 134, 118], k: K.HARD, grain: .2, f: 3 }, .034).out(); SOLID.push({ x, z, r: .5 }); }
    lamppost(h, -.6, c - 6.2); for (const [u, b, k, s] of [[-2.7, -5.9, 'arrow', 1], [-4.2, -5.7, 'dogwood', 1.1], [-5.6, -5.9, 'arrow', .9], [.2, 5.9, 'button', 1], [-1.0, 5.2, 'rose', 1], [1.9, 6.2, 'dogwood', .9]]) { const [x, z] = XZ(u, c + b); shrub(w, x, z, SHRUB[k], s); } yield; tree(h, w, -.9, c + 6.1, 5.2, { leaf: [104, 138, 66], fall: [222, 142, 58], n: 6, r: .11, thick: .8 }); yield;
    for (const [u, b, r] of [[-1.5, -2.7, .36], [-.9, 4.0, .40], [2.7, -2.7, .34], [2.9, 3.6, .38], [-1.2, 3.5, .24], [4.0, -1.5, .30]]) { rockAt(h, u, c + b, r, r * .7, r * .85, .02, u * 7 + b); yield; }
    yield* plant([-1.6, 4, c - 6.8, c + 6.8], S, 900, 60, (x, z, y, u, v) => y > -.25 && y < .25 && Math.abs(v - c - CB) > 3.2, (x, z) => rnd() < .5 ? blades(w, x, z, rr(.6, .9), 8, [86, 122, 72], [118, 146, 86], [[122, 104, 206], D(5, 25), D(6, 22)]) : sedge(w, x, z, rr(.8, 1.2), 9)); yield* plant([-1.7, 3, c - 6.8, c + 6.8], S, 400, 20, (x, z, y, u, v) => y > .2 && clearOf(S, [1.5, c + 1.2], u, v, .5) && (chan(v - c) < .1), (x, z) => forb(w, x, z, rr(.6, 1), [FORB.golden, FORB.aster, FORB.jewel][rnd() * 3 | 0]));
  } });
