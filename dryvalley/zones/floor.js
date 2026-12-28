// 谷底那一排：血瀑布、融水坑、黑毯子、小溪、旧河道、海豹、苔藓。
import { XZ, height, zone, plant, rock, stones, chunk, C, rr, rnd, noise, fbm, sm, mix, K, B, SOLID, YAW, m, lerp, clamp, edge, icec, ICE, BLOOD, SOIL, MAT, ICEH, P3, limb, inSpot, stream, old, wob, tent } from '../base.js';
import { strand } from '../../engine/life/kit.js';
import { loft } from '../../engine/life/swim.js';
// 贴着地铺一片毯子（两格高），ok(u, v) 说哪儿有
export function* felt(h, R, ok, col, o = {}) { const sp = o.sp || .040; let n = 0; for (let u = R[0]; u < R[1]; u += sp) { if (++n % 40 === 0) yield; for (let v = R[2]; v < R[3]; v += sp) { const k = ok(u, v); if (!k) continue; const [x, z] = XZ(u, v), y = height(x, z), q = noise(x * 6, 2, z * 6); h.push(x, y + (o.up ?? .02) + (q > .66 ? .03 : 0), z, 0, 1, 0, 1, 0, 0, sp * .62, sp * .62, ...col(q, u, v, k), 0, B, 0); } } }

/* ---------- 血瀑布 ---------- */
export const blood = (() => {
  const E = v => edge(v), c = C(0);
  const fan = (u, b) => { const f = (u + 3.0) / 6.2, w = .75 + 3.0 * clamp(f) ** .8 + (noise(u * 1.1, 4, b * 1.1) - .5) * .9; return [f, Math.abs(b - .3 - .25 * Math.sin(u)) / w]; };
  return zone('blood', '血瀑布', 1, 0, {
    start: [2.5, .5], odd: 0,
    spots: [{ id: 'blfall', name: '血红的冰壁', u: -2.25, v: .3, ru: .6, rv: 1.0, h: 1.8, el: .24, rim: 1.55 }, { id: 'blfan', name: '红冰坡', u: .6, v: -1.3, ru: .65, rv: .95, h: 1.5, el: .56 }, { id: 'blcam', name: '冰川边的架子', u: 1.5, v: 4.2, ru: .6, rv: .9, h: 1.5, el: .50 }],
    raw: (h, x, z, u, v, b) => { const [f, q] = fan(u, b); if (f < 0 || f > 1.25) return h; const H = (1.30 * (1 - clamp(f)) ** 1.6 + .10 * sm(1.2, .6, f)) * sm(1.05, .55, q) + .05 * sm(.5, .8, noise(u * 3, 1, b * 3)) * sm(1, .7, q); return h + H; },
    tint: (a, x, y, z, ny, u, v, b) => {
      const n = noise(x * 3, y * 4, z * 3), l = noise(b * 3.4, y * .7, 5); const bl = (e = 0) => mix(mix(BLOOD[0], BLOOD[1], sm(.3, .6, n)), BLOOD[2], sm(.62, .85, l) + e);
      if (u < E(v) + .3) { const w = .55 + .95 * sm(2.6, .7, y) + (noise(y * 3, 2, 8) - .5) * .5, d = Math.abs(b - .3 - .2 * Math.sin(y * 2.6)); if (u > E(v) - 1.5 && y > 2.3 && ny > .6) { return mix(a, bl(), sm(.45, .1, d) * sm(-1.4, -.2, u - E(v)) * .9); } return u > E(v) - .6 ? mix(a, bl(), sm(w, w * .72, d + (l - .5) * .4)) : a; }
      const [f, q] = fan(u, b); if (f > 1.6) return a; const k = sm(1.25, .8, q) * sm(1.5, 1.0, f); return mix(a, bl(sm(.5, 1.2, q) * .5), k); },
    *build(g, h, w, c, R, S) {
      for (let i = 0; i < 40; i++) { const b = .3 + rr(-1.15, 1.15), e = E(c + b), L = rr(.2, .8), [x, z] = XZ(e + .14, c + b), y = rr(1.6, ICEH(c + b) - .35), q = BLOOD[Math.floor(rnd() * 3)]; strand(h, [[x, y, z], [x, y - L, z]], .05, q, B, .035); strand(h, [[x, y - L, z], [x, y - L - .15, z]], .024, q, B, .03); } yield;
      for (let i = 0; i < 40; i++) { const b = -6.8 + i * .34, L = rr(.12, .5), [x, z] = XZ(E(c + b) + .06, c + b); if (Math.abs(b - .3) < 1.6) continue; const y = ICEH(c + b) - .55; strand(h, [[x, y, z], [x, y - L, z]], .036, ICE.top, B, .03); strand(h, [[x, y - L, z], [x, y - L - .14, z]], .018, ICE.blue, B, .03); } yield;
      for (let i = 0; i < 26; i++) { const b = rr(-6.6, 6.6), u = E(c + b) + rr(.5, 2.4); if (Math.abs(b - .3) < 2.4 || inSpot(S, u, c + b, 1.2)) continue; chunk(h, u, c + b, rr(.15, .7)); } yield; yield* stones(h, R, S, 90, .05, .22, { ok: (u, v) => fan(u, v - c)[1] > 1.3 });
      { const [x, z] = XZ(1.3, c + 4.9), y = height(x, z); for (const a of [.4, 2.5, 4.6]) limb(h, [[x + Math.cos(a) * .32, y, z + Math.sin(a) * .32], [x, y + .95, z]], .026, .022, m([70, 72, 78]), .026); h.in(x, y + .95, z, YAW + 3.5).box(.24, .18, .2, m([236, 238, 236], [206, 210, 212]), .03).out().in(x, y + 1.02, z, YAW + 3.5).in(0, 0, .14).box(.09, .09, .1, m([50, 54, 62]), .026).out().out(); }
    }
  });
})();

/* ---------- 融水坑：小溪的头 ---------- */
export const head = (() => {
  return zone('head', '冰川脚下的水坑', 1, 1, {
    spots: [{ id: 'hepond', name: '水坑边', u: -.65, v: 1.35, ru: .6, rv: .85, h: 1.35, el: .72, rim: .06 }, { id: 'hestone', name: '岸边一块石头', u: 1.9, v: -3.5, ru: .6, rv: .85, h: 1.35, el: .64 }, { id: 'hefoot', name: '冰川和土之间', u: -4.3, v: -3.0, ru: .55, rv: .9, h: 1.4, el: .56 }],
    tint: (a, x, y, z, ny, u, v, b) => { const d = Math.hypot((u + 1.3) / 1.15, (v + 28.2) / 1.5); return y < -.05 && d < 2 ? mix([132, 112, 88], [96, 92, 74], noise(x * 3, 2, z * 3)) : mix(a, SOIL.wet, sm(3.0, 1.7, d) * .6); },
    *build(g, h, w, c, R, S) {
      // 水坑的冰：十一月整片封着，十二月只剩一圈
      const ice = (s0, s1, k0) => { h.when(s0, s1); for (let i = 0; i < 9000; i++) { const u = -1.3 + rr(-2, 2), b = -.2 + rr(-2.6, 2.6), d = Math.hypot((u + 1.3) / 1.15, (b + .2) / 1.5) + (noise(u * 2, 3, b * 2) - .5) * .3; if (d < k0 || d > 1.75) continue; const [x, z] = XZ(u, c + b); if (height(x, z) > .06) continue; h.push(x, -.07 + (s0 || s1 < .2 ? 0 : .10), z, 0, 1, 0, 1, 0, 0, .032, .032, ...mix([232, 245, 251], [184, 216, 236], noise(x * 4, 1, z * 4)), 0, B, 0); } h.when(); }; ice(0, .25, 0); yield; ice(.86, 0, .2); yield;
      yield* stones(h, R, S, 130, .05, .26); for (const [u, b, r] of [[2.3, -4.3, .4], [-4.2, 4.6, .5], [3.0, 3.6, .3], [-2.9, -4.9, .35]]) rock(h, u, c + b, r, { cut: 1 }); yield;
      for (let i = 0; i < 26; i++) { const b = rr(-6.8, 3), u = edge(c + b) + rr(.4, 2.0); if (inSpot(S, u, c + b, 1.2) || u > -3) continue; chunk(h, u, c + b, rr(.12, .5)); }
    }
  });
})();

/* ---------- 黑毯子、小溪：一套画法 ---------- */
const nn = (u, v) => (noise(u * 2.2, 5, v * 2.2) - .5) * .30, wd = (u, v) => stream(u, v)[0] + wob(u, v) * .5 + nn(u, v);
const streambed = (a, x, y, z, u, v) => { const d = wd(u, v), n = noise(x * 5, 2, z * 5), p = noise(x * 1.1, 6, z * 1.1); let c = mix(a, SOIL.wet, sm(1.7, 1.0, d)); c = mix(c, mix([44, 44, 46], [66, 62, 52], n), sm(1.28, 1.12, d) * sm(.72, .86, d) * (p > .36 ? .95 : .2)); c = mix(c, mix([232, 128, 50], [206, 92, 48], n), sm(.82, .70, d) * (p > .30 ? 1 : .35)); return mix(c, [104, 166, 78], sm(.30, .18, d) * (p < .56 ? .9 : .25)); };
const creek = (id, name, k, spots, o = {}) => zone(id, name, 1, k, { spots, tint: (a, x, y, z, ny, u, v, b) => (o.tint ? o.tint(streambed(a, x, y, z, u, v), x, y, z, u, v, b) : streambed(a, x, y, z, u, v)),
  *build(g, h, w, c, R, S) {
    // 溪底铺平的石头，缝里长毯子
    yield* felt(h, R, (u, v) => { const d = wd(u, v), p = noise(u * .8, 6, v * .8); return d > .80 && d < 1.22 && p > .34 && rnd() < .9 ? 1 : d < .66 && noise(u * 1.4, 2, v * 1.4) > .5 ? 2 : 0; }, (q, u, v, e) => e === 1 ? mix([40, 42, 46], [78, 74, 58], q) : wd(u, v) < .28 ? mix([92, 168, 76], [142, 190, 88], q) : mix([236, 138, 58], [204, 88, 50], q));
    yield* plant(R, S, 1600, 130, (x, z, y, u, v) => stream(u, v)[0] < .8, (x, z, y, u, v) => rock(h, u, v, rr(.05, .15), { sink: .05, sq: [1.2, .45, 1.1], c: [[150, 128, 108], [120, 108, 100], [176, 152, 124]][Math.floor(rnd() * 3)] }), .75); yield; yield* stones(h, R, S, 130, .05, .24, { ok: (u, v) => stream(u, v)[0] > 1.3 });
    // 头尾的冰
    for (const [s0, s1] of [[0, .22], [.89, 0]]) { h.when(s0, s1); for (let i = 0; i < 7000; i++) { const u = rr(-6.8, 6.8), b = rr(-6.9, 6.9); if (stream(u, c + b)[0] > .55 || noise(u * 1.1, 8, b * 1.1) < .42) continue; const [x, z] = XZ(u, c + b), y = height(x, z); if (inSpot(S, u, c + b, 1)) continue; h.push(x, y + .03, z, 0, 1, 0, 1, 0, 0, .034, .034, ...mix([234, 246, 252], [190, 220, 238], noise(x * 4, 1, z * 4)), 0, B, 0); } h.when(); } yield; if (o.more) yield* o.more(h, c, R, S);
  } });
const su = b0 => { const v = b0; let best = 9, U = 0; for (let u = -6; u < 6; u += .05) { const d = stream(u, v)[0]; if (d < best) best = d, U = u; } return U; };
export const SU2 = b => su(C(2) + b), SU3 = b => su(C(3) + b);
export const black = creek('black', '溪边的黑毯子', 2, [{ id: 'bkwet', name: '溪边一条黑', u: SU2(-3.4) + 1.0, v: -3.4, ru: .6, rv: .9, h: 1.35, el: .72 }, { id: 'bkband', name: '从水里到干地', u: SU2(.6) + .55, v: .6, ru: .85, rv: .95, h: 1.7, el: .74 }, { id: 'bkdry', name: '被风吹走的黑片', u: 3.7, v: 4.4, ru: .55, rv: .85, h: 1.35, el: .70 }]);
const streamz = creek('stream', '橙毯子和绿毯子', 3, [{ id: 'stmat', name: '溪底的橙毯子', u: SU3(-4.2), v: -4.2, ru: .6, rv: .9, h: 1.35, el: .72, rim: .02 }, { id: 'stgr', name: '石头上的绿丝', u: SU3(-.6), v: -.6, ru: .6, rv: .9, h: 1.35, el: .60, rim: .02 }, { id: 'stgate', name: '量水的石坎', u: 3.6, v: 2.9, ru: .65, rv: .95, h: 1.55, el: .56, rim: .1 }], {
  *more(h, c) { for (const q of [-1, 1]) { const [x, z] = XZ(3.0, c + 2.8 + q * 1.35), y = -.05; h.in(x, y, z, YAW).box(1.7, .55, .16, m([176, 180, 184], [146, 150, 156]), .04).out(); } const [x, z] = XZ(3.3, c + 1.75); h.in(x, -.05, z, YAW).box(.10, 1.05, .05, m([244, 240, 224]), .026).out(); for (let i = 0; i < 9; i++) { const [X, Z] = XZ(3.35, c + 1.75 + (i % 2 ? .015 : 0)); h.push(X, .08 + i * .11, Z, .7, 0, .7, .7, 0, -.7, .03, .014, 206, 60, 44, 0, B, 0); } { const [X, Z] = XZ(1.6, c + 4.6), Y = height(X, Z); h.in(X, Y, Z).cyl(.035, .035, 1.4, m([210, 214, 216]), .026).out().in(X, Y + 1.15, Z, YAW).box(.42, .3, .2, m([238, 238, 232], [206, 208, 206]), .036).out().in(X, Y + 1.5, Z, YAW, -.6).box(.5, .04, .34, m([40, 58, 96], [54, 76, 120]), .034).out(); } yield; } });
export { streamz as stream };

/* ---------- 干了二十年的旧河道 ---------- */
export const oldbed = (() => {
  const od = (u, v) => old(u, v)[0] + wob(u, v) * .5 + nn(u, v);
  return zone('oldbed', '干了的旧河道', 1, 4, {
    spots: [{ id: 'olmat', name: '灰掉的老毯子', u: -1.0, v: -1.2, ru: .6, rv: .9, h: 1.35, el: .72 }, { id: 'olgate', name: '拦水的沙袋', u: -4.0, v: -5.4, ru: .6, rv: .9, h: 1.5, el: .60 }, { id: 'olbear', name: '毯子裂开的边', u: .9, v: 2.7, ru: .55, rv: .85, h: 1.3, el: .70 }],
    tint: (a, x, y, z, ny, u, v, b) => { const d = od(u, v), n = noise(x * 5, 2, z * 5), p = noise(x * 1.1, 6, z * 1.1); let c = mix(a, [190, 168, 140], sm(1.5, .9, d) * .8); return mix(c, mix([146, 134, 122], [112, 104, 100], n), sm(1.0, .8, d) * (p > .34 ? .95 : .25)); },
    *build(g, h, w, c, R, S) {
      yield* felt(h, R, (u, v) => od(u, v) < .92 && noise(u * .9, 6, v * .9) > .40 ? 1 : 0, q => q > .52 ? [156, 142, 128] : q > .40 ? [122, 112, 106] : [178, 160, 140]);
      yield* plant(R, S, 1600, 110, (x, z, y, u, v) => old(u, v)[0] < .8, (x, z, y, u, v) => rock(h, u, v, rr(.05, .16), { sink: .05, sq: [1.2, .45, 1.1] }), 1.5); yield; yield* stones(h, R, S, 150, .05, .26, { ok: (u, v) => old(u, v)[0] > 1.2 }); for (const [u, b, r] of [[-5.6, 4.2, .7], [4.4, -4.4, .5], [3.6, 5.6, .42]]) rock(h, u, c + b, r, { cut: 1 });
    }
  });
})();

/* ---------- 风干的海豹 ---------- */
export const SEAL = [.1, .1];
export const seal = zone('seal', '风干的海豹', 1, 5, {
  spots: [{ id: 'sebody', name: '海豹的身子', u: SEAL[0] + .35, v: -.35, ru: .65, rv: 1.0, h: 1.55, el: .50, rim: .55 }, { id: 'sehead', name: '海豹的头', u: SEAL[0] + .55, v: 1.75, ru: .55, rv: .8, h: 1.25, el: .46, rim: .5 }, { id: 'seund', name: '挪开以后的地', u: 3.2, v: -3.6, ru: .7, rv: 1.0, h: 1.6, el: .72 }],
  tint: (a, x, y, z, ny, u, v, b) => { const d = Math.hypot((u - .15) / .8, b / 1.9), e = Math.hypot((u - 3.2) / .75, (b + 3.6) / 1.35) + (noise(x * 3, 3, z * 3) - .5) * .4; let c = mix(a, [150, 118, 92], sm(1.4, .8, d) * .7); return mix(c, mix([92, 84, 58], [112, 108, 66], noise(x * 6, 1, z * 6)), sm(1.1, .7, e) * .9); },
  *build(g, h, w, c, R, S) {
    const [x, z] = XZ(SEAL[0], c + SEAL[1]), y = height(x, z), HI = [150, 118, 82], LO = [98, 76, 60], PA = [204, 178, 136]; h.in(x, y + .02, z, YAW + 1.571);
    const W = t => t < .10 ? .10 + 1.0 * t : t < .20 ? .20 - .3 * (t - .10) : t < .42 ? .17 + .85 * (t - .20) : .357 - .50 * (t - .42), Hh = t => (t < .20 ? .12 + .3 * t : t < .42 ? .16 + .5 * (t - .2) : .27 - .38 * (t - .42));
    loft(h, 1.35, 2.7, t => [Math.max(.05, W(t)), Math.max(.04, Hh(t)), Math.max(.05, Hh(t)) * .92 + (t < .16 ? .04 : 0)], (t, v, X) => { const n = noise(X * 3, t * 18, v * 3), f = Math.abs(Math.sin(t * 46)) > .82 && t > .24 && t < .74 && v > -.4 ? .72 : 1; return (n > .62 ? PA : n < .36 ? LO : HI).map(q => q * f * (v > .4 ? 1.12 : .92)); }, .030, { k: B, fat: .9 });
    for (const q of [-1, 1]) { strand(h, [[q * .25, .10, .62], [q * .52, .05, .44], [q * .66, .03, .20]], .07, LO, B, .04); strand(h, [[q * .05, .08, -1.32], [q * .16, .06, -1.62]], .07, LO, B, .035); strand(h, [[q * .05, .06, -1.40], [q * .10, .05, -1.72]], .045, HI, B, .035); } // 肋骨露出来
    for (let i = 0; i < 6; i++) strand(h, [[.10, .30, .30 - i * .11], [.24, .27, .29 - i * .11], [.33, .15, .28 - i * .11]], .020, [238, 226, 200], B, .026); h.out(); for (let q = -1; q <= 1; q += 1) SOLID.push({ x: XZ(SEAL[0], c + q)[0], z: XZ(SEAL[0], c + q)[1], r: .4 }); yield;
    yield* stones(h, R, S, 260, .035, .17, { ok: (u, v) => Math.hypot(u - .1, (v - c) * .5) > .8 }); for (const [u, b, r] of [[-4.6, -4.4, .8], [-5.4, 3.0, .6], [4.6, 4.8, .55], [-2.6, 5.4, .4]]) { rock(h, u, c + b, r, { cut: 1 }); yield; }
  }
});

/* ---------- 苔藓坡 ---------- */
export const TR = u => .5 + 1.1 * Math.sin(u * .55 + .6);
export const moss = (() => {
  const dd = (u, b) => Math.abs(b - TR(u)) + (noise(u * 1.7, 3, b * 1.7) - .5) * .5;
  return zone('moss', '湿坡上的苔藓', 1, 6, {
    spots: [{ id: 'mocush', name: '一垫苔藓', u: -2.4, v: TR(-2.4) + .75, ru: .6, rv: .85, h: 1.3, el: .72 }, { id: 'mowet', name: '从湿到干', u: 1.2, v: TR(1.2) - .75, ru: .65, rv: .95, h: 1.5, el: .74 }, { id: 'mofilm', name: '苔藓尖上的水', u: 3.6, v: TR(3.6) + .7, ru: .55, rv: .85, h: 1.3, el: .62 }],
    raw: (h, x, z, u, v, b) => { const d = dd(u, b); h += (.05 * sm(.35, .55, d) * sm(1.7, 1.2, d) * (noise(x * 3, 5, z * 3) > .42 ? 1 : .2)); return h - .08 * sm(.30, .12, d); },
    tint: (a, x, y, z, ny, u, v, b) => { const d = dd(u, b), n = noise(x * 7, 2, z * 7), p = noise(x * 3, 5, z * 3), wh = sm(.44, .5, noise(x * .9 + 4, 1, z * .9)); let c = mix(a, SOIL.wet, sm(2.4, 1.0, d) * .85); c = mix(c, mix([126, 172, 62], [92, 142, 56], n), sm(.36, .48, d) * sm(1.35, 1.1, d) * (p > .40 ? 1 : .2)); c = mix(c, mix([188, 176, 78], [150, 134, 62], n), sm(1.0, 1.25, d) * sm(1.9, 1.6, d) * (p > .46 ? .95 : .15)); return mix(c, [96, 90, 82], sm(.34, .2, d)); },
    *build(g, h, w, c, R, S) {
      const G = (q, d) => d < 1.05 ? mix([120, 176, 60], [168, 206, 84], q) : mix([198, 178, 82], [156, 136, 64], q); yield* felt(h, R, (u, v) => { const d = dd(u, v - c); return d > .42 && d < 1.6 && noise(XZ(u, v)[0] * 3, 5, XZ(u, v)[1] * 3) > .46 ? 1 : 0; }, (q, u, v) => G(q, dd(u, v - c)));
      h.when(.20, .88); for (let u = -6.6; u < 5.6; u += .034) for (let q = -.13; q <= .13; q += .034) { const [x, z] = XZ(u, c + TR(u) + q); h.push(x, height(x, z) + .024, z, 0, 1, 0, 1, 0, 0, .022, .022, ...(noise(x * 8, 1, z * 8) > .62 ? [220, 242, 250] : [120, 180, 204]), 0, B, 0); } h.when(); yield;
      // 坡顶的雪，喂着这条水
      for (let i = 0; i < 2600; i++) { const a = i * 2.4, r = Math.sqrt(i / 2600), u = -6.0 + Math.cos(a) * r * .9, b = TR(-6) + Math.sin(a) * r * 2.0, [x, z] = XZ(u, c + b); h.push(x, height(x, z) + .22 * (1 - r * r), z, 0, 1, 0, 1, 0, 0, .04, .04, ...mix([250, 252, 254], [222, 238, 248], rnd()), 0, B, 0); } yield;
      yield* stones(h, R, S, 190, .05, .26, { ok: (u, v) => dd(u, v - c) > .5 }); for (const [u, b, r] of [[-3.6, -5.0, .8], [4.2, -5.2, .55], [-1.6, 5.4, .65], [4.6, 5.2, .5]]) { rock(h, u, c + b, r, { cut: 1 }); yield; }
    }
  });
})();
