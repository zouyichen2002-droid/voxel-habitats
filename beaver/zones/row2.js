// 塘底那一排，最靠近切口：泥沙扇、水草、睡莲、河狸屋、黑泥、坝的剖面、坝下急流
import { zone, dress, log, mix, sm, rr, rnd, noise, fbm, XZ, height, lerp, clamp, K, C, limb, m, scatter, plant, yr, stick, stream, channel, damRow, damV, damFace, DAM, blade, pebble, tussock, lilypad, lotus, LILY, POND, foxy, ribbon, wort, STICKS, PEEL, SOLID, tide } from '../base.js';
import { boulder } from './row0.js';
const at = (c, u, b, y = 0) => { const [x, z] = XZ(u, c + b); return [x, height(x, z) + y, z]; }, chan = (u, v) => Math.abs(u - channel(v));
export const delta = zone('delta', '泥沙扇', 2, 0, {
  start: [12, 4],
  spots: [{ id: 'desand', name: '一片细沙', u: 10.2, v: 5.0, ru: .6, rv: 1.0, h: 1.5, el: .62, lifted: .05 }, { id: 'deleaf', name: '落叶底下', u: 13.6, v: 4.8, ru: .6, rv: .9, h: 1.3, el: .62, lifted: .04 }, { id: 'deboat', name: '静水里的泥面', u: 16.8, v: 5.2, ru: .55, rv: .9, h: 1.2, el: .58, lifted: .06 }],
  tint: (a, x, y, z, ny, u, v, b) => { const d = Math.max(0, chan(u, v) - .8) - sm(1, 6, b) * 2.4 + (noise(x * 2, 1, z * 2) - .5); return y < .10 ? mix(a, [222, 200, 148], sm(1.2, .2, d) * .9) : a; },
  *build(g, h, w, c, R, S) { yield* dress(g, h, w, c, R, S, 0, 2, { shrubs: 7, snags: 1 }); }
});
export const weed = zone('weed', '水草丛', 2, 1, {
  spots: [{ id: 'wehyd', name: '一丛金鱼藻', u: 10.2, v: -3.0, ru: .55, rv: .9, h: 1.25, el: .5, lifted: .2, clear: 1 }, { id: 'wenym', name: '草根边的泥', u: 20.0, v: 2.8, ru: .5, rv: 1.0, h: 1.4, el: .18, rim: -.45, clear: 1 }, { id: 'wenewt', name: '嫩水草', u: 15.6, v: 3.4, ru: .5, rv: .85, h: 1.2, el: .52, lifted: .15, clear: 1 }, { id: 'wedyt', name: '一根断草', u: 15.4, v: -2.6, ru: .55, rv: .9, h: 1.4, el: .5, lifted: .22, clear: 1 }],
  *build(g, h, w, c, R, S) {
    yield* plant(R, S, 5200, 460, (x, z, y, u, v) => y < -.28 && chan(u, v) > .7 && noise(u * .5 + 4, 3, v * .5) > .36, (x, z, y) => { const q = rnd(), L = Math.min(-y - .05, rr(.35, .8)); w.when(.24, .667); if (q < .5) foxy(w, x, y, z, L, rnd() < .6 ? [92, 150, 66] : [124, 162, 72]); else if (q < .8) wort(w, x, lerp(y, 0, rr(.3, .8)), z, rr(.4, .9), rr(0, 6.28), 1.1); else ribbon(w, x, y, z, L, [128, 172, 78]); w.when(); }, 1.0);
    yield* dress(g, h, w, c, R, S, 1, 2, {});
  }
});
export const lily = zone('lily', '睡莲塘', 2, 2, {
  spots: [{ id: 'lisurf', name: '一片睡莲', u: 10.4, v: -2.8, ru: .7, rv: 1.2, h: 1.6, el: .62, sf: 1, clear: 1 }, { id: 'liunder', name: '叶子底下', u: 20.0, v: 2.8, ru: .5, rv: 1.1, h: 1.9, el: .18, rim: -.44, clear: 1 }, { id: 'ligone', name: '一根叶柄', u: 17.2, v: -2.6, ru: .55, rv: .9, h: 1.7, el: .5, lifted: .3, clear: 1 }],
  *build(g, h, w, c, R, S) { yield* dress(g, h, w, c, R, S, 2, 2, { pads: 620 }); }
});
/* 河狸屋：一座棍子和泥堆的大包，朝镜头的那半边切掉，露出屋里 */
export const LOD = { u: 20.2, b: 0, R: 3.7, top: 1.55, floor: .12, low: .10, high: .32 };
// 剖面上 (b, y) 是什么：0 墙，1 屋里，2 地道
export const inRoom = (b, y) => { const dome = y > LOD.floor && Math.pow(Math.abs(b) / 1.5, 2) + Math.pow((y - LOD.floor) / .92, 2) < 1; if (dome && !(b > .15 && y < LOD.high)) return 1; for (const s of [-1, 1]) { const f = clamp((Math.abs(b) - .7) / 2.6), yy = lerp(-.05, -.92, f), n = s < 0 ? 0 : .12; if (b * s > .45 + n && b * s < 3.5 && Math.abs(y - yy + .12) < .27) return 2; } return 0; };
const domeY = (b, u) => { const q = Math.hypot(b, (LOD.u - u) * 1.05) / LOD.R; return q > 1 ? -9 : lerp(-1.35, LOD.top, Math.pow(1 - Math.pow(q, 1.75), .72)); };
export const lodge = zone('lodge', '河狸屋', 2, 3, {
  spots: [{ id: 'losect', name: '切开的河狸屋', u: 20.5, v: 0, ru: .6, rv: 2.6, h: 4.4, el: .20, rim: -.10, clear: 1 }, { id: 'loroom', name: '屋里', u: 20.5, v: -.1, ru: .4, rv: 1.4, h: 1.9, el: .20, rim: .50, clear: 1 }, { id: 'locache', name: '水里的树枝堆', u: 20.0, v: 5.2, ru: .7, rv: 1.1, h: 2.4, el: .20, rim: -.55, clear: 1 }, { id: 'lotop', name: '屋顶', u: 18.6, v: -1.2, ru: .7, rv: 1.4, h: 2.2, el: .44, rim: 1.35, clear: 1 }],
  *build(g, h, w, c, R, S) {
    const G = .045, P = (u, b, y) => { const [x, z] = XZ(u, c + b); return [x, y, z]; }; let q = 0; const T0 = .18;
    h.when(T0, 0);
    // 切面
    for (let b = -LOD.R; b < LOD.R; b += G) { if (++q % 8 === 0) yield; const t = domeY(b, LOD.u); for (let y = -1.45; y < t; y += G) { const k = inRoom(b, y); if (k) continue; const [x, , z] = P(LOD.u, b, y), n = noise(b * 3.2, y * 5.5, 3), end = noise(b * 9, y * 9, 7), l = Math.sin((y + b * .22 * Math.sign(b)) * 21 + n * 5); let C0 = l > .25 ? [156, 126, 88] : [112, 88, 60]; if (end > .66) C0 = [226, 194, 136]; const near2 = inRoom(b + .08, y) || inRoom(b - .08, y) || inRoom(b, y + .08) || inRoom(b, y - .08); if (near2) C0 = [92, 70, 50]; if (t - y < .10) C0 = [128, 106, 74]; const e = rr(.88, 1.1); h.push(x, y, z, .5, .3, .5, .707, 0, -.707, G * .62, G * .62, C0[0] * e, C0[1] * e, C0[2] * e, 0, K.HARD, 0); } }
    // 屋里：后墙、台子、地道的底
    for (let b = -3.6; b < 3.6; b += G) { if (++q % 8 === 0) yield; for (let y = -1.35; y < 1.15; y += G) { const k = inRoom(b, y); if (!k) continue; const D = k === 1 ? 1.1 * Math.sqrt(Math.max(.05, 1 - (b / 1.55) ** 2)) : .5, e = rr(.86, 1.12) * (noise(b * 4, y * 6, 2) > .55 ? 1.2 : .92), [x, , z] = P(LOD.u - D, b, y); h.push(x, y, z, .5, .3, .5, .707, 0, -.707, G * .62, G * .62, (k === 1 ? 134 : 96) * e, (k === 1 ? 104 : 74) * e, (k === 1 ? 72 : 50) * e, 0, K.HARD, 0); if (!inRoom(b, y - G) || !inRoom(b, y + G)) for (let d = 0; d < D; d += G) { const [X, , Z] = P(LOD.u - d, b, y + (inRoom(b, y - G) ? G : -G)), up = !inRoom(b, y - G), j = rr(.86, 1.12), s = k === 1 && up && b > .15 ? [226, 200, 146] : up ? [140, 112, 76] : [104, 80, 56]; h.push(X, y + (up ? -G * .5 : G * .5), Z, 0, up ? 1 : -1, 0, .707, 0, .707, G * .62, G * .62, s[0] * j, s[1] * j, s[2] * j, 0, K.HARD, 0); } } }
    h.when(T0, .72); for (const [a, e] of [[-1.35, -.45], [.57, 1.5]]) for (let b = a; b < e; b += G) for (let d = 0; d < .5; d += G) { if (inRoom(b, -.02) !== 2) continue; const [x, , z] = P(LOD.u - d, b, 0), k = rr(.94, 1.06); h.push(x, -.01, z, 0, 1, 0, .707, 0, .707, G * .62, G * .62, 96 * k, 172 * k, 182 * k, 0, K.HARD, 0); }
    h.when(T0, 0);
    // 外头：糊的泥，再盖一层棍子，屋顶尖上不糊泥
    for (let u = LOD.u - LOD.R; u < LOD.u; u += G) { if (++q % 6 === 0) yield; for (let b = -LOD.R; b < LOD.R; b += G) { const t = domeY(b, u); if (t < -1.45) continue; const [x, , z] = P(u, b, t), e = rr(.86, 1.12) * (.8 + .4 * noise(u * 2, 1, b * 2)); h.push(x, t, z, 0, 1, 0, .707, 0, .707, G * .62, G * .9, 126 * e, 102 * e, 72 * e, 0, K.HARD, 0); } }
    for (let i = 0; i < 640; i++) { if (i % 16 === 0) yield; const A = rr(1.57, 4.71), f = Math.sqrt(rnd()) * .97, u = LOD.u + Math.cos(A) * f * LOD.R * .95 - .05, b = Math.sin(A) * f * LOD.R, L = rr(.4, 1.1), a2 = A + rr(-.7, .7) + (rnd() < .4 ? 1.57 : 0), u2 = u - Math.cos(a2) * L * .5, b2 = b - Math.sin(a2) * L * .5; if (u2 > LOD.u - .02 || u > LOD.u - .02) continue; const y1 = domeY(b, u), y2 = domeY(b2, u2); if (y1 < -1.3 || y2 < -1.3) continue; stick(h, [P(u, b, y1 + .06), P(u2, b2, y2 + .10)], rr(.022, .045)); }
    h.when(); w.when(.72, 0); for (let i = 0; i < 90; i++) { const u = LOD.u - rr(.1, 3), b = rr(-2.8, 2.8), t = domeY(b, u); if (t < 0) continue; const [x, , z] = P(u, b, t); for (let j = 0; j < 7; j++) blade(w, x + rr(-.05, .05), t, z + rr(-.05, .05), rr(.25, .6), .007, rr(0, 6.28), rr(.2, .7), [104, 146, 62], [186, 190, 104], 1); } w.when();
    yield* dress(g, h, w, c, R, S, 3, 2, { keep: (u, b) => u > 15 && Math.abs(b) < 4.6, pads: 150, snags: 3 });
  }
});
export const muck = zone('muck', '黑泥', 2, 4, {
  spots: [{ id: 'muhole', name: '冒泡的泥', u: 10.6, v: -3.0, ru: .6, rv: .9, h: 1.35, el: .54, lifted: .1, clear: 1 }, { id: 'muchao', name: '泥面上头的水', u: 20.0, v: 2.4, ru: .5, rv: 1.0, h: 1.7, el: .18, rim: -.56, clear: 1 }, { id: 'mulayer', name: '从水面到塘底', u: 20.0, v: -1.8, ru: .5, rv: 1.1, h: 2.1, el: .18, rim: -.60, clear: 1 }, { id: 'mugrass', name: '一小片泥', u: 14.8, v: -4.8, ru: .5, rv: .8, h: 1.6, el: .5, lifted: .2, clear: 1 }],
  tint: (a, x, y, z, ny, u, v, b) => mix(a, [62, 52, 46], .55 * sm(.35, .55, fbm(x * .3, 2, z * .3))),
  *build(g, h, w, c, R, S) { yield* dress(g, h, w, c, R, S, 4, 2, { snags: 9 }); }
});
export const CUT = 20.22; // 坝在这儿切开
export const core = zone('core', '坝的剖面', 2, 5, {
  spots: [{ id: 'cosect', name: '切开的坝', u: 20.0, v: 1.3, ru: .5, rv: 1.9, h: 3.0, el: .20, rim: -.60, clear: 1 }, { id: 'costick', name: '泡在水里的棍子', u: 13.0, v: -1.6, ru: .6, rv: 1.1, h: 1.6, el: .48, rim: -.62, clear: 1 }, { id: 'cotube', name: '坝根的水底', u: 9.6, v: -2.2, ru: .55, rv: .9, h: 1.3, el: .5, lifted: .2, clear: 1 }],
  *build(g, h, w, c, R, S) {
    yield* damRow(h, w, 7, CUT); const G = .045, u = CUT, dv = damV(u), [x0, z0] = XZ(u, dv), b0 = height(x0, z0); let q = 0;
    // 剖面：上游一层泥，中间棍子头和烂叶一层层，下游是斜撑的粗枝
    for (let y = Math.floor((b0 - .06) / G) * G; y < DAM.top; y += G) { if (++q % 6 === 0) yield; const [f, k] = damFace(u, y), t = clamp(.10 + .15 * clamp((y - b0) / (DAM.top - b0)), .10, .25); h.when(t, 0); for (let d = -f; d < k; d += G) { const [x, z] = XZ(u, dv + d), e = (d + f) / (f + k), l = Math.sin(y * 24 + d * 3.5 + noise(d * 3, y * 4, 1) * 5), end = noise(d * 7, y * 8, 5), j = rr(.9, 1.1); let c0 = e < .26 ? [118, 92, 62] : l > .1 ? [150, 120, 82] : [104, 82, 56]; if (e < .26 && l > .75) c0 = [98, 78, 56]; if (e > .22 && end > .62) c0 = e > .7 ? [206, 176, 126] : [226, 192, 134]; if (e > .26 && l < -.8) c0 = [82, 74, 46]; h.push(x, y, z, .5, .3, .5, .707, 0, -.707, G * .62, G * .62, c0[0] * j, c0[1] * j, c0[2] * j, 0, K.HARD, 0); } } h.when();
    yield* dress(g, h, w, c, R, S, 5, 2, { pads: 70, keep: (u, b) => b > -3.4 });
  }
});
export const riffle = zone('riffle', '坝下急流', 2, 6, {
  start: [12, 2],
  spots: [{ id: 'ristone', name: '急水里的石头', u: 9.6, v: 2.6, ru: .6, rv: 1.0, h: 1.4, el: .6, lifted: .1 }, { id: 'ritrout', name: '大石头背后', u: 11.8, v: 5.0, ru: .6, rv: .9, h: 1.7, el: .6, lifted: .05 }, { id: 'ritray', name: '溪边的三个盘子', u: 14.6, v: -1.6, ru: .6, rv: 1.2, h: 1.7, el: .6, lifted: .06 }],
  *build(g, h, w, c, R, S) {
    for (let i = 0; i < 34; i++) { const v = c + rr(0, 6.8), u = channel(v) + (i % 2 ? 1 : -1) * rr(.7, 1.9); if (u < 7 || S.some(p => Math.hypot(p.u - u, p.v - v) < .85)) continue; const [x, z] = XZ(u, v); boulder(h, x, height(x, z), z, rr(.10, .30), i % 3 ? 1 : 0, i % 4 ? [158, 152, 140] : [186, 162, 130]); }
    yield* plant(R, S, 700, 90, (x, z, y, u, v) => chan(u, v) > 1.5 && y < -.8, (x, z, y, u, v) => tussock(h, w, u, v, .14, rr(.8, 1.2)), 1.2);
    yield* dress(g, h, w, c, R, S, 6, 2, { shrubs: 14 });
  }
});
