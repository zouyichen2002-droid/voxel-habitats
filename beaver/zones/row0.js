// 岸上那一排，从上游到下游：蕨坡、桤木丛、啃倒的树、水道和气味堆、枯树、坝肩、坝下的林子
import { zone, dress, log, mix, sm, rr, rnd, noise, fbm, XZ, height, lerp, clamp, K, C, limb, m, scatter, plant, frond, shrub, SHRUB, SOLID, yr, forb, FORB, cut, stick, stream, channel, shore, damRow, DEAD, blade, snag, drowned, head, GREEN, pebble, PEEL, tussock, WL } from '../base.js';
const BARK = { c: [142, 122, 98], d: [104, 88, 70], grain: .2, f: 5 }, at = (c, u, b, y = 0) => { const [x, z] = XZ(u, c + b); return [x, height(x, z) + y, z]; };
const alder = (w, x, z, s = 1) => shrub(yr(w), x, z, { H: 2.1, n: 13, L: .040, W: .026, leaf: [84, 132, 62], tip: [120, 164, 78], fall: [120, 120, 60], bark: [122, 104, 88], lie: .42, gap: .055, bare: .9 }, s);
export const fern = zone('fern', '蕨坡', 0, 0, {
  spots: [{ id: 'felog', name: '长满苔的倒木', u: -12.6, v: -2.2, ru: .6, rv: 1.05, h: 1.75, el: .55, lifted: .15 }, { id: 'feleaf', name: '一丛蕨', u: -9.8, v: 3.2, ru: .55, rv: .8, h: 1.25, el: .5, lifted: .12 }],
  *build(g, h, w, c, R, S) {
    log(h, w, [-13.0, c - 4.8, .16], [-13.1, c + 1.0, .12], .22, BARK, .5); log(h, w, [-17.4, c + 1.2, .1], [-15.6, c + 5.6, .1], .17, BARK, .6);
    for (const [u, b, r] of [[-15.4, -5.2, .5], [-10.6, .2, .3], [-17.8, -2.4, .7], [-9.0, 5.4, .34]]) { const [x, y, z] = at(c, u, b); boulder(h, x, y, z, r, 1); }
    for (let i = 0; i < 13; i++) { const [x, y, z] = at(c, -10.1 + .5 * Math.sin(i * 2.1), 3.4 + (i % 5 - 2) * .42); if (i % 5 !== 2) for (let j = 0; j < 7; j++) frond(w, x, y - .01, z, rr(.4, .6), j * .9 + i, rr(.8, 1.1), [104, 160, 72], rr(.85, 1.12)); }
    yield* dress(g, h, w, c, R, S, 0, 0, { trees: 13 });
  }
});
// 一块长苔的大石头
export function boulder(h, x, y, z, r, moss = 0, q = [150, 146, 138]) { const n = Math.round(r * r * 2600 + 60), A = x * 3 + z; for (let i = 0; i < n; i++) { const b = 1 - 1.35 * (i + .5) / n, s = Math.sqrt(1 - b * b), a = i * 2.4, X = Math.cos(a) * s, Z = Math.sin(a) * s, w = .84 + .32 * noise(X * 1.6 + A, b * 1.6, Z * 1.6), k = rr(.9, 1.08) * (.84 + .2 * b), t = moss && b > .15 && noise(X * 2.4 + A, 5, Z * 2.4) < .42 + b * .3 ? [112, 148, 62] : q; h.push(x + X * r * w * 1.2, y + r * (.10 + b * .62) * w, z + Z * r * w, X, b, Z, 1, 0, 0, .034, .034, t[0] * k, t[1] * k, t[2] * k, 0, K.HARD, 0); } SOLID.push({ x, z, r: r * .9 }); }
export const alderz = zone('alder', '桤木丛', 0, 1, {
  spots: [{ id: 'alroot', name: '桤木脚下', u: -9.6, v: -3.0, ru: .55, rv: .85, h: 1.35, el: .5, lifted: .1 }, { id: 'alwool', name: '挂白毛的枝', u: -9.4, v: 2.4, ru: .55, rv: .9, h: 1.15, el: .3, lifted: .62 }, { id: 'altop', name: '草茎和枝头', u: -11.8, v: .2, ru: .5, rv: .9, h: 1.5, el: .36, lifted: .45 }],
  *build(g, h, w, c, R, S) {
    for (const [u, b, s] of [[-10.5, -4.4, 1], [-10.6, -2.4, .9], [-11.0, 3.8, 1.05], [-10.8, 1.2, .9], [-8.2, -5.6, .9], [-8.0, 5.2, 1], [-12.8, 5.0, 1], [-13.0, -1.6, 1.05], [-13.4, 1.8, .95], [-7.9, -.4, .7], [-14.6, -4.8, 1], [-15.4, 2.6, .9]]) { const [x, , z] = at(c, u, b); alder(w, x, z, s); }
    yield* dress(g, h, w, c, R, S, 1, 0, { trees: 8, shrubs: 8 });
  }
});
export const stumps = zone('stumps', '啃倒的树', 0, 2, {
  spots: [{ id: 'stcut', name: '新啃的树桩', u: -11.4, v: -3.0, ru: .6, rv: 1.0, h: 1.7, el: .42, lifted: .28 }, { id: 'stbark', name: '倒下的树枝', u: -8.8, v: 2.6, ru: .6, rv: 1.0, h: 1.5, el: .58, lifted: .05 }, { id: 'strange', name: '一排小树桩', u: -13.4, v: 2.4, ru: .5, rv: 1.3, h: 2.0, el: .5, lifted: .15 }],
  tint: (a, x, y, z, ny, u, v, b) => { const p = Math.abs(b - 1.2 - .5 * Math.sin(u * .5)); return mix(a, [168, 134, 88], sm(.9, .4, p + (noise(x * 3, 1, z * 3) - .5) * .4) * .75); },
  *build(g, h, w, c, R, S) {
    let n = 0; yield* scatter([-19, -7.4, c - 6.6, c + 6.6], 300, 26, (x, z, y, u, v) => { if (shore(v) - u < 1.2 || S.some(p => Math.hypot(p.u - u, p.v - v) < 1.2)) return 0; n++; cut(h, u, v, rr(.04, .12), rr(.22, .42)); return 1; });
    // 放倒的两棵白杨，树梢朝水
    for (const [u, b, a, q, r] of [[-15.6, -5.4, -9.4, -5.0, .11], [-16.2, 5.6, -10.4, 4.9, .10]]) { log(h, w, [u, c + b, .10], [a, c + q, .16], r, { c: [214, 212, 184], d: [168, 170, 142], grain: .16, f: 6 }); for (let i = 0; i < 9; i++) { const f = .55 + i * .05, P = at(c, lerp(u, a, f), lerp(b, q, f), .2), A = i * 2.4; limb(h, [P, [P[0] + Math.cos(A) * .4, P[1] + .25, P[2] + Math.sin(A) * .4], [P[0] + Math.cos(A) * .8, P[1] + .35, P[2] + Math.sin(A) * .8]], .022, .012, PEEL, .03); } }
    yield* dress(g, h, w, c, R, S, 2, 0, { trees: 7, shrubs: 6 });
  }
});
export const bank = zone('bank', '河狸水道', 0, 3, {
  spots: [{ id: 'bamound', name: '气味堆', u: -9.4, v: -3.2, ru: .55, rv: .95, h: 1.35, el: .5, lifted: .06 }, { id: 'bacanal', name: '挖出来的水道', u: -8.6, v: 2.6, ru: .6, rv: 1.0, h: 1.7, el: .7, rim: 0 }, { id: 'basand', name: '晒热的沙坡', u: -13.2, v: -.4, ru: .55, rv: 1.0, h: 1.5, el: .56 }],
  // 水道：从塘里伸进岸里六七米，横着拐一小截
  raw: (h, x, z, u, v, b) => { const d = u > -8.9 ? Math.abs(b - 2.8 - .3 * Math.sin(u * 1.2)) : Math.hypot(u + 8.9 + .0 * b, Math.max(0, Math.abs(b - 2.8) - 1.6)); let q = lerp(h, -.34, sm(.62, .34, d)); return q; },
  tint: (a, x, y, z, ny, u, v, b) => { const d = Math.hypot((u + 13.4) / 2.3, (b + .4) / 3.0) + (noise(x * 2, 1, z * 2) - .5) * .4; let c = mix(a, [226, 204, 152], sm(1, .7, d)); if (y < .02) c = mix(c, [132, 106, 72], .8); return c; },
  *build(g, h, w, c, R, S) { yield* dress(g, h, w, c, R, S, 3, 0, { trees: 8, shrubs: 7 }); }
});
export const HOL = { duck: [-12.2, -3.2], soft: [-10.6, 2.0], hard: [-10.9, 3.6], creep: [-14.6, .4], fall: [-8.8, -.6] };
export const hollow = zone('hollow', '枯树上的洞', 0, 4, {
  spots: [{ id: 'hohole', name: '树洞', u: -12.0, v: -3.2, ru: .6, rv: 1.0, h: 2.2, el: .24, lifted: 1.05 }, { id: 'hosoft', name: '一软一硬两棵枯树', u: -10.4, v: 2.8, ru: .6, rv: 1.1, h: 2.1, el: .26, lifted: .95 }, { id: 'hobark', name: '翘起来的树皮', u: -14.4, v: .4, ru: .5, rv: .7, h: 1.6, el: .24, lifted: 1.2 }, { id: 'hofoot', name: '苍鹭巢底下', u: -8.6, v: -5.0, ru: .55, rv: .8, h: 1.6, el: .5, lifted: .1 }, { id: 'hofall', name: '一棵枯树', u: -8.6, v: -.6, ru: .5, rv: .9, h: 2.4, el: .22, lifted: .95 }],
  *build(g, h, w, c, R, S) {
    const T = (k, H, r, col) => { const [u, b] = HOL[k], [x, y, z] = at(c, u, b, -.1); limb(h, [[x, y, z], [x + .02, y + H * .5, z], [x, y + H, z]], r, r * .72, col, .034); SOLID.push({ x, z, r: r + .05 }); for (let i = 0; i < 9; i++) { const f = rr(.62, .97), A = rr(0, 6.28), L = rr(.3, .8); limb(h, [[x, y + H * f, z], [x + Math.cos(A) * L, y + H * f + .1, z + Math.sin(A) * L]], r * .24, r * .1, col, .03); } };
    T('duck', 7.5, .30, DEAD); T('soft', 3.0, .17, { c: [176, 142, 104], d: [132, 104, 76], grain: .24, f: 4 }); T('hard', 8.0, .20, { c: [190, 184, 170], d: [146, 140, 130], grain: .12, f: 3 }); T('creep', 7.2, .24, { c: [142, 124, 106], d: [104, 90, 78], grain: .2, f: 5 }); yield;
    // 苍鹭的巢，在最高的那几棵上
    for (const [u, b, H] of [[-9.6, -5.6, 9.2], [-16.4, -5.2, 8.6]]) { drowned(h, w, u, c + b, H, { live: 0, r: .20, lean: [0, 0], b: 0 }); const [x, y, z] = at(c, u, b, H * .93); for (let i = 0; i < 150; i++) { const A = i * 2.4, q = .28 + .32 * ((i * 7) % 10) / 10, L = rr(.12, .3), X = x + Math.cos(A) * q, Z = z + Math.sin(A) * q; h.push(X, y + (i % 6) * .05, Z, 0, .6, 0, -Math.sin(A), rr(-.3, .3), Math.cos(A), L, .035, 148 * rr(.8, 1.15), 120, 88, 0, K.BODY, 0); } }
    yield* dress(g, h, w, c, R, S, 4, 0, { trees: 4, shrubs: 8, snags: 6 });
    yield* scatter([-20, -8, c - 6.6, c + 6.6], 160, 6, (x, z, y, u, v) => { if (S.some(p => Math.abs(v - p.v) < p.rv + .6 && u > p.u - 1 && u < p.u + 4)) return 0; drowned(h, w, u, v, rr(4.5, 7.5), { live: 0, b: 0 }); return 1; });
  }
});
export const SEEP = [-10.2, 1.6];
export const shoulder = zone('shoulder', '坝肩', 0, 5, {
  spots: [{ id: 'shjew', name: '橙花凤仙', u: -8.8, v: -2.6, ru: .55, rv: .9, h: 1.25, el: .42, lifted: .34 }, { id: 'shseep', name: '冒铁锈的渗水坑', u: -9.7, v: 3.0, ru: .6, rv: .95, h: 1.4, el: .66 }, { id: 'shpeep', name: '落叶和草根', u: -13.2, v: .4, ru: .55, rv: .95, h: 1.4, el: .52, lifted: .05 }],
  raw: (h, x, z, u, v, b) => { const d = Math.hypot((u + 9.7) / .85, (b - 3.0) / 1.25); return h - .22 * sm(1, .35, d); },
  tint: (a, x, y, z, ny, u, v, b) => { const d = Math.hypot((u + 9.7) / 1.2, (b - 3.0) / 1.6) + (noise(x * 4, 1, z * 4) - .5) * .3; return mix(a, [186, 124, 78], sm(1.05, .7, d) * .75); },
  *build(g, h, w, c, R, S) {
    yield* damRow(h, w, -9.4, -7); const dv = Math.max; const J = FORB.jewel;
    yield* plant(R, S, 500, 46, (x, z, y, u, v) => Math.abs(v - c - 1.4) < 4.6 && u > -12 && y > .1, (x, z) => forb(yr(w), x, z, rr(.5, .9), { ...J, fl: [[242, 138, 40], 0, 1, .030] }), 1.25);
    yield* dress(g, h, w, c, R, S, 5, 0, { trees: 8, shrubs: 7 });
  }
});
export const wood = zone('wood', '坝下的林子', 0, 6, {
  spots: [{ id: 'wopool', name: '林子里的小水洼', u: -13.0, v: -3.0, ru: .7, rv: 1.2, h: 1.9, el: .74 }, { id: 'woflow', name: '林边的花', u: -8.8, v: 1.8, ru: .6, rv: 1.15, h: 1.65, el: .36, lifted: .55 }, { id: 'wocrick', name: '一片大叶子', u: -11.4, v: 5.0, ru: .45, rv: .7, h: 1.0, el: .4, lifted: .45 }],
  raw: (h, x, z, u, v, b) => { const d = Math.hypot((u + 13.4) / 1.5, (b + 3.8) / 2.0); return h - .34 * sm(1, .4, d); },
  tint: (a, x, y, z, ny, u, v, b) => mix(a, [112, 84, 56], sm(1.1, .8, Math.hypot((u + 13.4) / 1.5, (b + 3.8) / 2.0))),
  *build(g, h, w, c, R, S) {
    yield* plant(R, S, 700, 56, (x, z, y, u, v) => u > -11 && Math.abs(v - c) < 6 && y > .1 && shore(v) - u < 6, (x, z) => { const t = rnd(), o = t < .4 ? { ...FORB.golden, fl: [[242, 200, 60], 0, 1, .06] } : t < .75 ? { ...FORB.joe, fl: [[206, 136, 176], 0, 1, .08] } : { ...FORB.bone, fl: [[246, 244, 232], 0, 1, .07] }; forb(yr(w), x, z, rr(.6, 1.05), o); }, 1.2);
    yield* dress(g, h, w, c, R, S, 6, 0, { trees: 13, shrubs: 7 });
  }
});
