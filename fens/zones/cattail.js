// 香蒲地：整条河只有这一大片。一人多高的直叶子站在浅水里，中间让出一小块亮水和几个草墩。
import { zone, park, plant, cattail, sedge, blades, pickerel, forb, FORB, shrub, SHRUB, log, clearOf, DEAD, XZ, height, mix, lerp, rnd, rr, noise, sm, K, C, D } from '../base.js';
const spots = [
  { id: 'caleaves', name: '切断的叶子', u: 1.0, v: -3.5, ru: .55, rv: .9, rim: .10, h: 1.5, el: .60, stand: [2.2, -2.4], moss: 0 },
  { id: 'caspikes', name: '香蒲棒子', u: -.2, v: -.6, ru: .5, rv: .9, rim: 1.10, h: 1.55, el: .30, stand: [.9, .5], up: 1 },
  { id: 'caroots', name: '水里的白根', u: 2.0, v: 1.0, ru: .55, rv: .85, rim: -.06, h: 1.4, el: .66, stand: [3.1, 2.2], moss: 0 },
  { id: 'cabirds', name: '最高的那根秆', u: -.3, v: 3.4, ru: .5, rv: .9, rim: 1.55, h: 1.7, el: .30, stand: [.8, 2.3], up: 1 }
];
const HUM = [[2.9, 3.0, .75], [3.2, -2.3, .55], [.9, .75, .55], [.8, 2.2, .5], [2.6, -5.2, .8]];
export default zone('cattail', '香蒲地', 1, 3, { spots, start: [3.0, 2.9], sy: .10, lift: 1.1,
  raw: (h, x, z, u, v, b) => { const w = sm(-3.6, -2.0, u) * sm(6.9, 5.4, Math.abs(b)), n = (noise(x * 1.3, 2, z * 1.3) - .5) * .12, y = -.17 - .13 * sm(2, 6.5, u) + n; let q = lerp(h, y, w * sm(7, 5.2, u)); for (const [a, c, r] of HUM) q = Math.max(q, lerp(q, .10, sm(r * 1.45, r * .7, Math.hypot(u - a, b - c)))); return q; },
  tint: (a, x, y, z, ny, u, v, b) => { if (y > .22) return a; const n = noise(x * 2.4, 1, z * 2.4), f = noise(x * 7, 4, z * 7); let c = mix([78, 66, 48], [104, 92, 58], n); if (f > .62) c = mix(c, [168, 146, 98], .6); return mix(c, y > .0 ? [104, 112, 62] : c, .5); },
  *build(g, h, w, c, R, S) {
    yield* park(w, S, [-7, -2.2, R[2], R[3]], { ok: (x, z, y) => y > .20 ? 1 : 0 }); yield;
    const wet = (x, z, y) => y < .22 && y > -.42, low = (u, b) => S.some(p => u > p.u - .35 && u < p.u + 2.4 && Math.abs(b - (p.v - c)) < p.rv + .55);
    // 香蒲：后头密密一堵墙，两边往前伸，中间空出来
    yield* plant([-3.4, 4.6, c - 6.9, c + 6.9], S, 9000, 520, (x, z, y, u, v) => { const b = v - c, edge = -.55 + .5 * noise(b * .7, 1, 2) + 4.2 * sm(4.6, 6.4, Math.abs(b)); return wet(x, z, y) && u < edge && !low(u, b); }, (x, z, y, u, v) => cattail(w, x, z, rr(.86, 1.12), 9), .9); yield;
    // 往前零星几丛矮的，梭鱼草，苔草，黄菖蒲旁的蓝旗鸢尾
    yield* plant([-.4, 4.8, c - 6.6, c + 6.6], S, 1400, 26, (x, z, y, u, v) => y < 0 && y > -.32 && !low(u, v - c) && clearOf(S, [3, c + 2.9], u, v, .7), (x, z) => pickerel(w, x, z, rr(.85, 1.1))); yield* plant([-2.4, 4.8, c - 6.8, c + 6.8], S, 2600, 130, (x, z, y, u, v) => y > -.05 && y < .3 && clearOf(S, [3, c + 2.9], u, v, .4), (x, z) => rnd() < .22 ? blades(w, x, z, rr(.6, .85), 8, [86, 122, 72], [118, 146, 86], [[122, 104, 206], D(5, 25), D(6, 22)]) : sedge(w, x, z, rr(.6, 1.0), 9)); yield* plant([1.4, 3.8, c - 6.4, c - 1.6], S, 500, 14, (x, z, y, u, v) => y > .02 && clearOf(S, [3, c + 2.9], u, v, .5), (x, z) => forb(w, x, z, rr(.4, .7), FORB.jewel)); yield;
    for (const [u, b, k, s] of [[-4.6, -5.2, 'button', 1], [-5.0, 4.9, 'dogwood', 1], [-4.4, .4, 'arrow', .9]]) { const [x, z] = XZ(u, c + b); shrub(w, x, z, SHRUB[k], s); } log(h, w, [1.2, c + 4.9, .10], [2.6, c + 5.6, .14], .12, DEAD, .6);
    // 漂在水上的碎叶和倒下的老叶子，浮萍
    for (let i = 0; i < 260; i++) { const u = rr(-.8, 5.6), b = rr(-6.3, 6.3), [x, z] = XZ(u, c + b); if (height(x, z) > -.09) continue; const a = rr(0, 6.28), L = rr(.12, .42), k = rr(.8, 1.1); if (S.some(p => Math.hypot(u - p.u, c + b - p.v) < .7)) continue; for (let j = 0; j < L / .03; j++) w.push(x + Math.cos(a) * j * .03, -.052, z + Math.sin(a) * j * .03, 0, 1, 0, Math.cos(a), 0, Math.sin(a), .020, .011, 176 * k, 152 * k, 100 * k, 0, K.BODY, 0); }
    for (let i = 0; i < 26; i++) { const u0 = rr(-.6, 5.2), b0 = rr(-6.2, 6.2); if (S.some(p => Math.hypot(u0 - p.u, c + b0 - p.v) < 1.1)) continue; w.when(D(5, 25), D(10, 25)); for (let j = 0; j < 46; j++) { const a = rr(0, 6.28), r = rr(0, .42) * rnd(), [x, z] = XZ(u0 + Math.cos(a) * r, c + b0 + Math.sin(a) * r * 1.5); if (height(x, z) > -.08) continue; const k = rr(.85, 1.1); w.push(x, -.050, z, 0, 1, 0, 1, 0, 0, .013, .012, 128 * k, 164 * k, 74 * k, 0, K.BODY, 0); } w.when(); }
  } });
