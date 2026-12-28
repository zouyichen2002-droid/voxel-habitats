// 湖里那一排：冰盖切开了，看得见冰里头和冰底下。
import { XZ, height, zone, plant, rock, stones, chunk, C, rr, rnd, noise, fbm, sm, mix, K, B, SOLID, YAW, m, lerp, clamp, ICE, BLOOD, SOIL, MAT, P3, limb, inSpot, tent, spire, mats, bubbles, slab, lidEdge, icelayer } from '../base.js';
import { strand } from '../../engine/life/kit.js';
const drop = (h, u, s = 1) => h; // 占个位
const pits = L => (h, x, z, u, v, b) => { for (const [a, d, r0, r1, y] of L) { const q = Math.hypot(u - a, b - d); if (q < r1) h = lerp(h, y, sm(r1, r0, q)); } return h; };
// 浮在前头的几块碎冰
function* floes(h, c, L) { for (const [u, b, r] of L) { const n = Math.round(r * r * 3.14 / .0018); for (let i = 0; i < n; i++) { const q = Math.sqrt((i + .5) / n) * r, a = i * 2.4, k = 1 + .25 * Math.sin(a * 3 + u) + .12 * Math.sin(a * 5 + b), U = u + Math.cos(a) * q * k, V = b + Math.sin(a) * q * k * 1.3, [x, z] = XZ(U, c + V); h.push(x, .09, z, 0, 1, 0, 1, 0, 0, .032, .032, ...mix([244, 250, 253], [206, 230, 244], noise(x * 3, 1, z * 3)), 0, B, 0); if (q > r * .93) for (let y = -.14; y < .08; y += .04) h.push(x, y, z, Math.cos(a), 0, Math.sin(a), 0, 1, 0, .03, .03, ...mix(ICE.blue, ICE.deep, -y * 5), 0, B, 0); } yield; } }

export const halo = zone('halo', '盐水流进湖里', 2, 0, {
  spots: [{ id: 'hatong', name: '贴着湖底的红水', u: 11.3, v: .5, ru: .6, rv: .95, h: 1.49, el: .56 }, { id: 'hacol', name: '上淡下咸', u: 14.6, v: -3.4, ru: .5, rv: .9, h: 1.7, el: .24, rim: -.95 }, { id: 'hadeep', name: '最咸的一窝水', u: 17.0, v: 3.2, ru: .6, rv: .9, h: 1.45, el: .62 }],
  raw: pits([[17, 3.2, .9, 2.4, -2.15]]),
  tint: (a, x, y, z, ny, u, v, b) => { const w = .7 + .16 * (u - 7) + (noise(u * .9, 2, b) - .5) * .9, d = Math.abs(b - .4 - .5 * Math.sin(u * .6)), n = noise(x * 3, 1, z * 3); let c = mix(a, mix(BLOOD[1], BLOOD[2], n), sm(w, w * .5, d) * sm(18.5, 13, u)); const q = Math.hypot(u - 17, b - 3.2) + (n - .5) * .6; return mix(c, mix([246, 236, 214], [226, 206, 178], n), sm(1.9, 1.1, q) * .9); },
  *build(g, h, w, c, R, S) { yield* slab(h, c, { u1: 9.3 }); yield; yield* mats(h, R, S, 40, { c: [[255, 130, 50], [220, 60, 50]], y1: -.7, s: .7 }); for (let i = 0; i < 130; i++) { const a = rr(0, 6.3), r = rr(.5, 1.9), [x, z] = XZ(17 + Math.cos(a) * r, c + 3.2 + Math.sin(a) * r); if (inSpot(S, 17 + Math.cos(a) * r, c + 3.2 + Math.sin(a) * r, .8)) continue; h.in(x, height(x, z), z, rr(0, 3), rr(-.5, .5), rr(-.5, .5)).box(.05, rr(.06, .2), .05, m([252, 246, 232], [232, 216, 190]), .026).out(); } yield; yield* stones(h, R, S, 50, .05, .2, { y0: -2.4 }); yield* floes(h, c, [[19.3, -.6, .9]]); }
});

export const LID1 = b => 12.6 + .8 * Math.sin(b * .5 + 1);
export const lid = zone('lid', '切开的冰盖', 2, 1, {
  spots: [{ id: 'liface', name: '冰盖的侧面', u: lidEdge(C(1) - 1.4, LID1(-1.4)) + .30, v: -1.4, ru: .5, rv: 1.0, h: 1.75, el: .16, rim: -.42, up: 1 }, { id: 'litop', name: '冰面上的沙', u: 9.6, v: 2.3, ru: .65, rv: .95, h: 1.49, el: .72, rim: .14, up: 1 }, { id: 'lihole', name: '钻出来的洞', u: 10.3, v: -4.2, ru: .65, rv: .95, h: 1.55, el: .58, rim: .14, up: 1 }],
  raw: (h, x, z, u, v, b) => h - .25 * sm(9, 12, u),
  *build(g, h, w, c, R, S) {
    yield* slab(h, c, { u1: LID1, th: 1.05, hole: (u, b) => Math.hypot(u - 10.3, b + 4.2) < .34, rimU: [9.98, 10.62] }); yield;
    for (let i = 0; i < 3200; i++) { const a = i * 2.4, r = Math.sqrt(i / 3200), u = 9.3 + Math.cos(a) * r * 1.7, b = 3.0 + Math.sin(a) * r * 2.6; if (rnd() < r * .7) continue; const [x, z] = XZ(u, c + b); h.push(x, .125 + .03 * noise(x * 6, 1, z * 6), z, 0, 1, 0, 1, 0, 0, .016, .016, ...mix([180, 142, 104], [126, 100, 78], rnd()), 0, B, 0); } yield;
    // 帐篷、雪橇、钻杆
    const [x, z] = XZ(8.6, c - 6.0 + .6); for (let i = 0; i < 1500; i++) { const f = i / 1500, a = i * 2.4, r = .85 * (1 - f) ** .8, y = .13 + f * 1.35; h.push(x + Math.cos(a) * r, y, z + Math.sin(a) * r, Math.cos(a), .5, Math.sin(a), 0, 1, 0, .045, .045, ...(Math.floor((a % 6.283) / 1.571) % 2 ? [244, 176, 52] : [232, 146, 40]).map(q => q * rr(.94, 1.05)), 0, B, 0); } yield;
    yield* mats(h, R, S, 26, { c: [[250, 110, 110], MAT.pu], y1: -1.3, u0: 13.5 }); bubbles(h, c, 60, 13.4, 20); yield* floes(h, c, []);
  }
});

export const moat = zone('moat', '岸边的一圈开水', 2, 2, {
  spots: [{ id: 'maring', name: '冰和岸之间', u: 7.75, v: -3.0, ru: .7, rv: 1.0, h: 1.65, el: .64, rim: .02, up: 1 }, { id: 'mamat', name: '浅水底下的毯子', u: 11.2, v: 1.4, ru: .65, rv: .95, h: 1.49, el: .62 }, { id: 'maup', name: '冰面上的一片毯子', u: 9.3, v: 4.6, ru: .6, rv: .9, h: 1.4, el: .66, rim: .14, up: 1 }],
  tint: (a, x, y, z, ny, u) => y < -.45 && u < 18 ? mix(a, mix([246, 168, 92], [232, 132, 110], noise(x * 1.2, 2, z * 1.2)), .5) : a,
  *build(g, h, w, c, R, S) {
    yield* slab(h, c, { u0: 8.15, u1: 9.9, hole: (u, b) => Math.abs(b - .8 - (u - 8) * .4) < .05 }); yield; for (const [s0, s1] of [[0, .24], [.86, 0]]) { h.when(s0, s1); for (let i = 0; i < 9000; i++) { const u = rr(7, 8.6), b = rr(-6.95, 6.95), [x, z] = XZ(u, c + b); h.push(x, .0, z, 0, 1, 0, 1, 0, 0, .036, .036, ...mix([222, 240, 249], [170, 208, 232], noise(x * 2, 1, z * 2)), 0, B, 0); } h.when(); } yield;
    // 冰挤上岸的碎块
    for (let i = 0; i < 40; i++) { const b = rr(-6.7, 6.7), u = 8.2 + rr(-.1, .3); if (inSpot(S, u, c + b, 1)) continue; chunk(h, u, c + b, rr(.14, .4), { y: .06 }); } yield* mats(h, R, S, 70, { c: [[255, 140, 44], [240, 78, 50]], y1: -.6, s: 1.25 }); yield; yield* mats(h, R, S, 36, { c: [[150, 200, 70], [90, 150, 50]], y1: -.6, s: 1.1 }); yield* stones(h, R, S, 60, .05, .2, { y0: -2.4 }); bubbles(h, c, 50, 10.4, 20); yield* floes(h, c, [[16.4, -4.4, 1.2], [17.7, -2.7, .5]]);
  }
});

export const drift = zone('drift', '冰底下的绿水', 2, 3, {
  spots: [{ id: 'drcol', name: '一层一层的水', u: 13.2, v: -2.4, ru: .5, rv: 1.0, h: 1.8, el: .20, rim: -.75 }, { id: 'drnet', name: '捞上来的一瓶水', u: 9.0, v: 2.7, ru: .6, rv: .9, h: 1.4, el: .56, rim: .14, up: 1 }, { id: 'drdim', name: '暗的地方', u: 16.6, v: 3.6, ru: .55, rv: .9, h: 1.49, el: .40, rim: -1.0 }],
  *build(g, h, w, c, R, S) {
    yield* slab(h, c, { u1: 10.2, th: .85 }); yield;
    // 水里一层一层的藻：上面黄绿，往下发红褐，再往下没有
    for (let i = 0; i < 1500; i++) { const u = rr(10.6, 20.4), b = rr(-6.8, 6.8), [x, z] = XZ(u, c + b), t = rnd(), y = -.18 - t * 1.0; if (y < height(x, z) + .15 || inSpot(S, u, c + b, 1.2)) continue; const q = t < .4 ? [150, 200, 82] : t < .75 ? [206, 128, 74] : [128, 172, 116]; h.push(x, y, z, 0, 1, 0, 1, 0, 0, .017, .017, ...q, 0, B, 0); } yield;
    yield* mats(h, R, S, 46, { c: [[250, 120, 120], [170, 90, 200]], y1: -.8 }); yield* stones(h, R, S, 40, .06, .2, { y0: -2.4 }); { const [x, z] = XZ(8.6, c - 3.6); h.in(x, .12, z).cyl(.03, .03, 1.5, m([220, 224, 226]), .026).out(); h.in(x, 1.5, z, YAW).box(.7, .05, .05, m([220, 224, 226]), .026).out(); const [x2, z2] = XZ(9.0, c - 3.6); } yield* floes(h, c, []);
  }
});

export const lift = zone('lift', '浮起来的毯子', 2, 4, {
  spots: [{ id: 'lftent', name: '鼓起来的帐篷', u: 12.4, v: -3.0, ru: .65, rv: .95, h: 1.49, el: .40 }, { id: 'lffing', name: '一根根手指', u: 14.6, v: 1.4, ru: .6, rv: .9, h: 1.4, el: .34 }, { id: 'lfcut', name: '撕开的边', u: 11.6, v: 4.5, ru: .6, rv: .9, h: 1.4, el: .56 }],
  tint: (a, x, y, z, ny, u) => y < -.6 ? mix(a, mix([214, 116, 104], [176, 104, 142], noise(x * 1.2, 2, z * 1.2)), .55) : a,
  *build(g, h, w, c, R, S) {
    yield* slab(h, c, { u1: 9.6 }); yield; for (const [u, b, s, a] of [[16.0, -4.6, 1.7, .4], [18.2, 4.0, 1.9, 1.2], [13.2, -.6, 1.2, 2], [17.4, -.8, 1.6, .2], [19.2, -3.0, 1.5, 1], [16.0, 5.0, 1.4, .7], [11.2, .9, 1.0, .3], [14.6, -6.1, 1.2, 1.7], [19.5, 1.4, 1.5, 2.2], [13.6, 5.9, 1.2, .1], [17.8, -5.9, 1.2, .9], [11.0, -5.5, 1.0, 1.1], [15.6, 3.2, .9, .5], [18.9, 6.1, 1.1, 0]]) { const [x, z] = XZ(u, c + b); h.in(x, height(x, z), z, a); tent(h, .62 * s, .46 * s, .52 * s, [255, 128, 40], [232, 52, 70], { s: u, sp: .034 }); h.out(); SOLID.push({ x, z, r: .4 * s }); } yield;
    yield* mats(h, R, S, 60, { c: [[255, 138, 66], [236, 66, 88]], y1: -.7, s: 1.2 }); bubbles(h, c, 160, 10.4, 20); yield* floes(h, c, [[19.8, 5.4, .8]]);
    // 贴在冰底下的几片
    for (const b of [-4.8, -1.2, 2.2, 5.6]) { const u = lidEdge(c + b, 9.6) + .1; for (let i = 0; i < 70; i++) { const [x, z] = XZ(u + rr(-.1, .5), c + b + rr(-.4, .4)); h.push(x, -.72 + rr(-.02, .02), z, 0, 1, 0, 1, 0, 0, .03, .03, ...mix(MAT.or, MAT.pu, rnd()), 0, B, 0); } }
  }
});

export const pinn = zone('pinn', '湖底的小尖塔', 2, 5, {
  spots: [{ id: 'pntall', name: '一簇尖塔', u: 13.0, v: -2.7, ru: .6, rv: .95, h: 1.45, el: .30 }, { id: 'pncut', name: '劈开的一座', u: 15.4, v: 2.2, ru: .55, rv: .9, h: 1.35, el: .26 }, { id: 'pnsnow', name: '落沙的地方', u: 11.3, v: 4.6, ru: .6, rv: .9, h: 1.4, el: .54 }],
  tint: (a, x, y, z, ny, u) => y < -.7 ? mix(a, mix([146, 96, 160], [112, 84, 132], noise(x * 1.5, 2, z * 1.5)), .6) : a,
  *build(g, h, w, c, R, S) { const clear = (u, v) => !S.some(p => p.el < .42 && u > p.u - .5 && u < p.u + 3.2 && Math.abs(v - p.v) < 1.35); yield* slab(h, c, { u1: 9.4 }); yield; yield* mats(h, R, S, 130, { spire: 1, ok: clear, c: [[158, 74, 190], [246, 130, 200]], y1: -.75, s: 1.9 }); yield; yield* mats(h, R, S, 60, { spire: 1, ok: clear, c: [[120, 60, 170], [255, 150, 130]], y1: -1.0, s: 3 }); yield; yield* mats(h, R, S, 40, { ok: clear, c: [MAT.pu, MAT.ol], y1: -.6, s: .8 }); bubbles(h, c, 60, 10, 20); yield* floes(h, c, [[18.9, -5.6, 1.1]]); }
});

export const anox = zone('anox', '没有氧的深处', 2, 6, {
  spots: [{ id: 'axoas', name: '毯子表面那层皮', u: 12.3, v: -2.6, ru: .6, rv: .9, h: 1.4, el: .56 }, { id: 'axpurp', name: '发紫的水', u: 15.0, v: 1.6, ru: .5, rv: .95, h: 1.6, el: .24, rim: -1.2 }, { id: 'axmud', name: '最底下的黑泥', u: 18.0, v: -2.2, ru: .6, rv: .9, h: 1.45, el: .62 }],
  raw: (h, x, z, u, v, b) => h - .32 * sm(12.5, 16.5, u) * sm(-6.9, -3.5, b),
  tint: (a, x, y, z, ny, u, v, b) => mix(mix(a, mix([150, 120, 86], [112, 92, 110], noise(x * 1.2, 2, z * 1.2)), sm(-.9, -1.2, y) * .8), mix([52, 46, 58], [76, 62, 78], noise(x * 2, 3, z * 2)), sm(-1.55, -1.95, y + .6 * sm(-3, -6.5, b))),
  *build(g, h, w, c, R, S) { yield* slab(h, c, { u1: 9.3 }); yield; yield* mats(h, R, S, 60, { c: [[210, 200, 80], [150, 90, 180]], y1: -.7, y0: -1.5, s: .8 }); for (let i = 0; i < 3000; i++) { const u = rr(12.5, 20.4), b = rr(-6.8, 6.8), [x, z] = XZ(u, c + b), y = -1.12 + rr(-.10, .10); if (y < height(x, z) + .1 ) continue; const near = inSpot([S[1]], u, c + b, 7); if (inSpot([S[0], S[2]], u, c + b, 2.6) || (near && inSpot([S[1]], u, c + b, 1))) continue; const r = near ? .011 : .028; h.push(x, y, z, 0, 1, 0, 1, 0, 0, r, r, ...mix([246, 60, 180], [190, 50, 190], rnd()), 0, B, 0); } yield; yield* stones(h, R, S, 40, .06, .24, { y0: -2.4,  c: [84, 74, 84] }); yield* floes(h, c, [[17.2, 5.0, .6]]); }
});
