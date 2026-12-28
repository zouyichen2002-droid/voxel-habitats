// 泥滩：水一退就露出来的一大片平泥。开春全泡着，七月底到十月光着，上面全是脚印。
import { zone, park, forb, reed, cattail, sedge, plant, log, clearOf, XZ, YAW, height, mix, lerp, rnd, rr, noise, fbm, sm, K, C, SOLID, SHRUB, shrub, D, DEAD, IRON } from '../base.js';
import { birdfoot, hand, top } from '../life/props1.js';
const c0 = C(5), spots = [
  { id: 'mudcore', name: '插在泥里的管子', u: 1.2, v: -3.7, ru: .55, rv: .85, rim: -.02, h: 1.45, el: .62, stand: [2.4, -2.6] },
  { id: 'mudskin', name: '泥皮', u: .9, v: .1, ru: .55, rv: .85, rim: -.02, h: 1.35, el: .72, stand: [2.1, 1.0] },
  { id: 'mudprints', name: '两串脚印', u: .5, v: 3.9, ru: .6, rv: .9, rim: 0, h: 1.6, el: .62, stand: [1.7, 2.6] },
  { id: 'mudedge', name: '水退到的地方', u: 3.5, v: 1.9, ru: .55, rv: .85, rim: -.07, h: 1.35, el: .66, stand: [4.6, .9] }
];
// 龟裂：离最近的裂缝多远
const crack = (x, z) => { const s = .30, X = x / s, Z = z / s, I = Math.floor(X), J = Math.floor(Z); let a = 9, b = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const p = I + i + noise((I + i) * 7.3 + .5, 1.5, (J + j) * 5.1 + .5) * 1.3 - .15, q = J + j + noise((I + i) * 3.7 + .5, 8.5, (J + j) * 9.1 + .5) * 1.3 - .15, d = Math.hypot(X - p, Z - q); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return (b - a) * s; };
const Z = zone('mudflat', '泥滩', 1, 5, { spots, start: [2.3, -1.0], sy: -.045, lift: .8,
  raw: (h, x, z, u, v, b) => { const w = sm(6.9, 4.7, Math.abs(b)) * sm(7.0, 5.0, u) * sm(-6.2, -4.6, u), y = u < -2 ? lerp(.80, .045, sm(-5.6, -1.8, u)) : lerp(.045, -.112, (u + 2) / 7) + (noise(x * .7, 3, z * .7) - .5) * .045 + (noise(x * 2.4, 5, z * 2.4) - .5) * .016 + .055 * Math.max(sm(2.3, .9, Math.hypot(u - 1.2, b + 3.7)), sm(2.3, .9, Math.hypot(u - .9, b - .1))); return lerp(h, y, w); },
  tint: (a, x, y, z, ny, u, v, b) => {
    if (y > .17 || y < -.30) return a; const f = fbm(x * .55 + 4, 2, z * .55), n = noise(x * 2.1, 6, z * 2.1), dry = sm(-.03, .045, y + (n - .5) * .04); let c = mix([82, 70, 54], [134, 116, 88], dry);
    c = mix(c, [126, 104, 62], sm(.50, .66, f) * .55 * (1 - dry * .6)); c = mix(c, [52, 47, 44], sm(.42, .30, f) * .75); c = mix(c, [96, 106, 62], sm(.62, .74, fbm(x * .8 + 40, 7, z * .8)) * .55);
    { const p = Math.hypot((u - .86) / .75, (b - .02) / .95) + (n - .5) * .5; c = mix(c, [128, 104, 58], sm(1, .6, p) * .9); } if (dry > .25) c = mix(c, [58, 48, 38], sm(.030, .008, crack(x, z)) * sm(.25, .8, dry) * .85); return mix(c, a, sm(.10, .17, y)); },
  *build(g, h, w, c, R, S) {
    yield* park(w, S, [-7, -3.2, R[2], R[3]], { ok: (x, z, y) => y > .30 ? 1 : 0 }); yield* plant([-5, -1.6, c - 6.9, c + 6.9], S, 2600, 230, (x, z, y) => y > .06 && y < .42, (x, z) => sedge(w, x, z, rr(.7, 1.15), 9, [[88, 114, 60], [134, 146, 84]]));
    // 泥缝里冒出来的蓼：水退了才长，开粉红的小穗
    const KN = { L: .10, W: .013, stem: [150, 84, 70], leaf: [104, 134, 66], fl: [[222, 128, 150], D(8, 1), D(10, 8), .026], dome: 2.2, g: D(6, 20), t: D(10, 2), seed: [128, 78, 62] }; yield* plant([-2.6, 4.4, c - 6.4, c + 6.6], S, 1500, 120, (x, z, y, u, v) => y > -.07 && y < .16 && noise(x * .8, 4, z * .8) > .50 && clearOf(S, [2.3, c - 1], u, v, .55), (x, z) => forb(w, x, z, rr(.16, .44), KN));
    // 两边：靠芦苇荡那头几根芦苇，靠桥那头一丛香蒲
    yield* plant([-5.5, -.5, c - 6.9, c - 5.2], [], 700, 46, (x, z, y) => y < .6, (x, z) => reed(w, x, z, rr(2.2, 3.8), { dead: rnd() < .4 })); yield* plant([-3.5, -.6, c + 5.0, c + 6.8], [], 400, 13, (x, z, y) => y < .4, (x, z) => cattail(w, x, z, rr(.8, 1))); for (const [u, b, k, s] of [[-4.7, -3.4, 'button', .9], [-4.6, 2.9, 'dogwood', .9], [-5.0, .2, 'rose', 1]]) { const [x, z] = XZ(u, c + b); shrub(w, x, z, SHRUB[k], s); } yield;
    // 泥上的东西：半埋的漂木、一个自行车轮圈、砖头、空蚌壳、搁浅的水草
    log(h, w, [-1.3, c - 2.6, .02], [-.5, c + .5, .07], .13, DEAD, .5); log(h, w, [2.9, c + 5.0, .02], [4.0, c + 5.8, .02], .075, DEAD);
    { const [x, z] = XZ(-.7, c + 2.0), y = height(x, z); h.in(x, y + .10, z, YAW + .5, -.35); for (let i = 0; i < 150; i++) { const a = i / 150 * 6.283, X = Math.cos(a), Y = Math.sin(a), k = noise(a * 5, 1, 1) > .5 ? [142, 84, 54] : [92, 82, 76]; h.push(X * .32, Y * .32, 0, X * .4, Y * .4, .8, -Y, X, 0, .030, .034, ...k, 0, K.HARD, 0); } for (let i = 0; i < 9; i++) { const a = i / 9 * 3.14, X = Math.cos(a), Y = Math.sin(a); for (let j = 1; j < 12; j++) h.push(X * .026 * j, Y * .026 * j, 0, 0, 0, 1, X, Y, 0, .018, .009, 122, 104, 90, 0, K.HARD, 0); } h.out(); SOLID.push({ x, z, r: .25 }); }
    for (const [u, b, r] of [[2.6, -4.6, .4], [.2, -1.6, 1.2], [3.9, -2.4, 2.2], [1.9, 5.7, .9]]) { const [x, z] = XZ(u, c + b); h.in(x, height(x, z) - .03, z, r, .12).box(.21, .07, .10, { c: [172, 92, 70], d: [132, 70, 56], grain: .2, f: 5 }, .026).out(); }
    yield* plant([-1, 5.4, c - 6, c + 6], S, 500, 26, (x, z, y) => y < .02, (x, z, y) => { const a = rr(0, 6.28); for (let i = 0; i < 34; i++) { const f = Math.sqrt((i + .5) / 34), e = i * 2.4, X = Math.cos(e) * f * .055, Z0 = Math.sin(e) * f * .032, k = .8 + .3 * (1 - f); h.push(x + X * Math.cos(a) - Z0 * Math.sin(a), y + .012 + .012 * f, z + X * Math.sin(a) + Z0 * Math.cos(a), 0, 1, 0, 1, 0, 0, .012, .010, 214 * k, 208 * k, 204 * k, 0, K.BODY, 0); } });
    yield* plant([-.5, 5, c - 6.2, c + 6.2], S, 300, 30, (x, z, y) => y < .02, (x, z, y) => { let a = rr(0, 6.28), X = x, Z1 = z; const k = rr(.8, 1.1); for (let i = 0; i < 26; i++) { a += rr(-.4, .4); X += Math.cos(a) * .024; Z1 += Math.sin(a) * .024; w.push(X, height(X, Z1) + .010, Z1, 0, 1, 0, Math.cos(a), 0, Math.sin(a), .020, .014, 70 * k, 92 * k, 46 * k, 1, K.LEAF, 0); } }); yield;
    // 脚印：鹭的大步子、鹬的碎步子、浣熊的小手，横七竖八
    const G = (x, z) => top(x, z), walk = (u, b, a, n, step, wob, f) => { for (let i = 0; i < n; i++) { a += wob * (noise(i * .4, u, b) - .5); u += Math.cos(a) * step; b += Math.sin(a) * step; const e = i % 2 ? 1 : -1, [x, z] = XZ(u - Math.sin(a) * e * .05, c + b + Math.cos(a) * e * .05); if (u > 5.4 || u < -2.2 || Math.abs(b) > 6.4) break; if (S.some(p => Math.hypot(u - p.u, c + b - p.v) < .7)) continue; const q = XZ(Math.cos(a), Math.sin(a)); f(x, z, Math.atan2(q[0], q[1]), e); } };
    const wet = [58, 48, 38]; h.when(D(7, 5), D(10, 30)); for (const [u, b, a] of [[-1.8, -5.4, .7], [4.8, 4.6, 3.6], [-1.4, 5.6, .1]]) walk(u, b, a, 22, .34, .8, (x, z, r) => birdfoot(h, G, x, z, r, .13, wet, .6, .016)); for (let i = 0; i < 9; i++) walk(rr(-1, 4.6), rr(-5.6, 5.6), rr(0, 6.28), 34, .085, 1.6, (x, z, r) => birdfoot(h, G, x, z, r, .042, wet, 0, .009)); for (const [u, b, a] of [[-1.9, -1.0, .5], [4.6, -4.8, 2.6]]) walk(u, b, a, 24, .20, .9, (x, z, r, e) => hand(h, G, x, z, r, .062, wet, e)); h.when();
    // 蚯蚓似的小粪堆和小洞
    yield* plant([-1, 5, c - 6.2, c + 6.2], S, 900, 260, (x, z, y, u) => y < .03 && y > -.13 && noise(x * 1.1, 9, z * 1.1) > .45, (x, z, y) => { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .010 * Math.sqrt(i); h.push(x + Math.cos(a) * r, y + .012 - .001 * i, z + Math.sin(a) * r, 0, 1, 0, 1, 0, 0, .010, .010, 104, 88, 66, 0, K.BODY, 0); } h.push(x + .03, y + .005, z, 0, 1, 0, 1, 0, 0, .010, .010, 30, 24, 22, 0, K.BODY, 0); });
  } });
Z.soft = [70, 58, 44]; export default Z;
