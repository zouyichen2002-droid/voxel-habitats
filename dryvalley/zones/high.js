// 高处那一排：冰川里头、冰面、冰崖、残雪、干土、砂岩、石英。
import { XZ, height, zone, plant, rock, stones, chunk, C, rr, rnd, noise, fbm, sm, mix, K, B, SOLID, YAW, m, lerp, clamp, edge, icec, ICE, BLOOD, SOIL, MAT, ICEH, P3, limb, inSpot } from '../base.js';
import { strand } from '../../engine/life/kit.js';
const pit = (u, v, u0, u1, b0, b1, s = .12) => sm(u0 - s, u0 + s, u) * sm(u1 + s, u1 - s, u) * sm(b0 - s, b0 + s, v) * sm(b1 + s, b1 - s, v);
const box = (h, u, v, y, W, H, D, c, d, r = 0, sp = .04) => { const [x, z] = XZ(u, v); h.in(x, y, z, YAW + r).box(W, H, D, m(c, d), sp).out(); };

/* ---------- 冰川底下的盐水：切开冰川，看见里头的裂缝 ---------- */
const wob = v => (noise(v * .9, 3, 7) - .5) * .5;
export const WALL = v => -15.1 + wob(v), crack = y => -1.5 + .55 * Math.sin(y * 3.1) + .25 * Math.sin(y * 7.3);
export const brine = (() => {
  const PO = [-12.9, 1.6];
  return zone('brine', '冰川底下的盐水', 0, 0, {
    spots: [{ id: 'brwall', name: '冰墙里的红裂缝', u: -14.55, v: -1.3, ru: .5, rv: .9, h: 1.7, el: .16, rim: 1.25 }, { id: 'brpool', name: '一池子红盐水', u: PO[0] + .1, v: PO[1], ru: .7, rv: .9, h: 1.45, el: .72, rim: .46 }, { id: 'brcamp', name: '取样的地方', u: -10.6, v: -2.7, ru: .6, rv: .85, h: 1.4, el: .56 }],
    raw: (h, x, z, u, v, b) => { let y = lerp(h, .52 + (noise(x * 2, 1, z * 2) - .5) * .08, sm(-.10, .10, u - WALL(b)) * sm(-7.9, -8.5, u) * sm(4.9, 4.6, Math.abs(b + wob(u) * .7))); const d = Math.hypot((u - PO[0]) / 1.25, (b - PO[1]) / 1.7) + (noise(x * 1.5, 7, z * 1.5) - .5) * .25; return d < 1.3 ? lerp(Math.min(y, .16), y, sm(.75, 1.2, d)) : y; },
    fill: (u, v, b) => Math.hypot((u - PO[0]) / 1.25, (b - PO[1]) / 1.7) < 1.4 ? .43 : -9, dye: () => [.62, .10, .06, .55],
    tint: (a, x, y, z, ny, u, v, b) => {
      if (u < WALL(b) + .35 && y > .6 && y < 2.55 && Math.abs(b) < 5) { const e = Math.abs(b - crack(y)) - (.10 + .16 * sm(1.1, .55, y)), s = sm(.10, -.02, e), low = sm(1.0, .62, y + (noise(b * 1.2, 1, 2) - .5) * .5); return mix(mix(a, BLOOD[0], low * .85), noise(b * 9, y * 9, 1) > .5 ? BLOOD[1] : BLOOD[0], s); }
      if (y < .75 && u > -15) { const d = Math.hypot((u - PO[0]) / 1.25, (b - PO[1]) / 1.7), n = noise(x * 1.4, 2, z * 1.4); return mix(mix([206, 190, 172], [176, 150, 130], n), mix(BLOOD[1], BLOOD[2], n), sm(1.9, 1.0, d + (n - .5) * .4)); } return a; },
    *build(g, h, w, c, R, S) {
      for (let i = 0; i < 26; i++) { const b = rr(-4.4, 4.4), u = rr(-14.4, -8.8); if (inSpot(S, u, c + b, 1.3) || Math.hypot(u - PO[0], b - PO[1]) < 2) continue; i % 3 ? chunk(h, u, c + b, rr(.12, .42)) : rock(h, u, c + b, rr(.06, .16)); } yield;
      // 墙头垂下来的冰柱
      for (let i = 0; i < 46; i++) { const b = -4.5 + i * .2 + rr(-.06, .06), L = rr(.12, .42), [x, z] = XZ(WALL(b) + .10, c + b), y = ICEH(c + b) - .18; if (Math.abs(b + 1.3) < .9) continue; strand(h, [[x, y, z], [x, y - L, z]], .035, ICE.top, B, .03); strand(h, [[x, y - L, z], [x, y - L - .14, z]], .018, ICE.blue, B, .03); } yield;
      // 钻机的架子、绞盘、一箱瓶子
      const [x, z] = XZ(-10.2, c - 4.0), y = height(x, z); for (const a of [.4, 2.5, 4.6]) limb(h, [[x + Math.cos(a) * .6, y, z + Math.sin(a) * .6], [x, y + 1.7, z]], .035, .03, m([232, 176, 60], [206, 146, 46]), .03); h.in(x, y + .0, z).cyl(.06, .05, 1.5, m([196, 202, 208], [160, 168, 176]), .026).out(); h.in(x, y + 1.45, z).box(.22, .16, .22, m([70, 82, 96]), .04).out(); SOLID.push({ x, z, r: .5 });
      box(h, -9.6, c - 1.2, height(...XZ(-9.6, c - 1.2)), .62, .3, .4, [66, 120, 156], [54, 98, 132]); yield;
    }
  });
})();

/* ---------- 冰面小水洞 ---------- */
export const HOLES = [[-15.6, -3.4, .62, .42, 0], [-17.4, 2.6, .95, .50, 0], [-14.2, -4.75, .42, .34, 1], [-18.9, -1.4, .40, .40, 0], [-13.3, 5.2, .55, .36, 1], [-19.4, 5.1, .50, .4, 0], [-18.6, -5.4, .6, .4, 1], [-13.9, -1.1, .32, .3, 0], [-16.0, .4, .28, .3, 1], [-15.1, 4.9, .3, .3, 0]];
export const TOPY = 2.42;
export const cryo = (() => {
  const base = (u, v, b) => TOPY + .25 * sm(0, -6, b) - .05, CUT = -11.6, lev = {};
  return zone('cryo', '冰面小水洞', 0, 1, {
    spots: [{ id: 'crtop', name: '两个相通的水洞', u: -15.15, v: -3.75, ru: .75, rv: .95, h: 1.55, el: .74, rim: 2.42 }, { id: 'crcut', name: '切开的水洞', u: CUT + .15, v: 1.6, ru: .5, rv: .85, h: 1.35, el: .20, rim: 1.95 }, { id: 'crbig', name: '大水洞', u: -17.2, v: 2.6, ru: .75, rv: .9, h: 1.45, el: .72, rim: 2.42 }],
    raw: (h, x, z, u, v, b) => { if (edge(v) - u < .5) return h; let y = lerp(h, 2.44 + (h - 2.44) * .35, sm(6.8, 5, Math.abs(b)) * sm(-10.4, -11, u)); if (Math.abs(b - 1.6) < 2.1 && u > CUT) y = lerp(y, 1.32, sm(2.1, 1.9, Math.abs(b - 1.6))); for (const [a, d, r, dp] of HOLES) { const q = Math.hypot(u - a, b - d) + (noise(x * 3, 2, z * 3) - .5) * .10; if (q < r + .06) y = Math.min(y, 2.42 - dp * sm(r + .05, r - .06, q)); } if (Math.abs(b + 4.2) < .09 && u > -15.6 && u < -14.1) y = Math.min(y, 2.18); return y; },
    fill: (u, v, b) => { for (const [a, d, r] of HOLES) if (Math.hypot(u - a, b - d) < r + .12) return 2.34; return Math.abs(b + 4.2) < .14 && u > -15.6 && u < -14.1 ? 2.34 : -9; },
    tint: (a, x, y, z, ny, u, v, b) => { for (const [e, d, r, dp] of HOLES) if (Math.hypot(u - e, b - d) < r && y < 2.42 - dp * .55) return mix([84, 70, 56], [138, 112, 78], noise(x * 5, 2, z * 5)); return a; },
    *build(g, h, w, c, R, S) {
      // 有些洞盖着冰盖：夏天化开一半，头尾都盖严
      for (const [a, b, r, , lid] of HOLES) for (const [s0, s1, k] of lid ? [[0, 0, .98]] : [[0, .22, 1], [.88, 0, 1]]) { h.when(s0, s1); for (let i = 0, n = Math.round(r * r * 3.14 / .0016); i < n; i++) { const q = Math.sqrt((i + .5) / n) * r * 1.04, t = i * 2.39996, U = a + Math.cos(t) * q, V = b + Math.sin(t) * q, [x, z] = XZ(U, c + V); if (inSpot(S, a, c + b, 1) && lid) continue; h.push(x, 2.40, z, 0, 1, 0, 1, 0, 0, .028, .028, ...mix([226, 242, 250], [178, 214, 236], noise(x * 5, 1, z * 5)), 0, B, 0); } h.when(); } yield;
      for (let i = 0; i < 70; i++) { const u = rr(-20.6, -12), b = rr(-6.6, 6.6); if (inSpot(S, u, c + b, 1.1) || HOLES.some(q => Math.hypot(u - q[0], b - q[1]) < q[2] + .25)) continue; rock(h, u, c + b, rr(.03, .09), { sink: .1 }); } yield;
      yield* stones(h, R, S, 70, .05, .22); for (let i = 0; i < 16; i++) { const b = rr(-6.5, 6.5), u = edge(c + b) + rr(.3, 1.3); chunk(h, u, c + b, rr(.15, .5)); } yield;
    }
  });
})();

/* ---------- 冰崖：太阳转过来才化 ---------- */
export const cliff = (() => {
  const E = b => edge(C(2) + b), PO = [-9.3, 1.3];
  return zone('cliff', '冰崖脚下', 0, 2, {
    spots: [{ id: 'clface', name: '冰崖的侧面', u: E(-3.4) + .42, v: -3.4, ru: .5, rv: .9, h: 1.6, el: .20, rim: 1.35 }, { id: 'clfall', name: '细细的融水', u: E(1.5) + .75, v: 1.5, ru: .6, rv: .85, h: 1.5, el: .38 }, { id: 'clblk', name: '掉下来的冰块', u: -8.75, v: -.95, ru: .55, rv: .8, h: 1.25, el: .58 }],
    raw: (h, x, z, u, v, b) => { const d = Math.abs(b - 1.5 - .35 * Math.sin(u * 1.4)) + (noise(x * 2, 3, z * 2) - .5) * .2; if (u > E(b) + .2 && d < .9) h -= .13 * sm(.9, .3, d); return h; },
    tint: (a, x, y, z, ny, u, v, b) => { if (u < E(b) + .3) { const s = Math.abs(b - 1.5) < .34 && y < 2 ? .5 : 0; return mix(a, [116, 176, 206], s); } const d = Math.abs(b - 1.5 - .35 * Math.sin(u * 1.4)); return mix(a, SOIL.wet, sm(1.0, .5, d) * .9); },
    *build(g, h, w, c, R, S) {
      // 融水：挂在崖上的一条，和地上的一条。夏天才有
      h.when(.22, .87); for (const [b0, W0] of [[1.5, .16], [-5.4, .10], [4.6, .12]]) { const e = E(b0), [x0, z0] = XZ(e + .22, c + b0), y0 = height(x0, z0), top = ICEH(c + b0) - .5; for (let y = y0; y < top; y += .035) for (let q = -W0; q <= W0; q += .035) { const [x, z] = XZ(e + .16 + (y - y0 < .3 ? .06 : 0), c + b0 + q + .03 * Math.sin(y * 5)); h.push(x, y, z, .7, .1, .7, 0, 1, 0, .022, .022, ...(noise(q * 40, y * 7, 1) > .5 ? [226, 246, 254] : [140, 206, 236]), 0, B, 0); } }
      for (let u = E(1.5) + .2; u < -7; u += .034) for (let q = -.24; q <= .24; q += .034) { const b = 1.5 + .35 * Math.sin(u * 1.4) + q, [x, z] = XZ(u, c + b); h.push(x, height(x, z) + .02, z, 0, 1, 0, 1, 0, 0, .022, .022, ...(noise(x * 9, 1, z * 9) > .6 ? [216, 242, 250] : [126, 190, 214]), 0, B, 0); } h.when(); yield;
      for (let i = 0; i < 64; i++) { const b = -6.8 + i * .215, L = rr(.10, .50), [x, z] = XZ(E(b) + .06, c + b), y = ICEH(c + b) - .55; if (Math.abs(b + 3.4) < .95 || Math.abs(b - 1.5) < .3) continue; strand(h, [[x, y, z], [x, y - L, z]], .034, ICE.top, B, .03); strand(h, [[x, y - L, z], [x, y - L - .12, z]], .018, ICE.blue, B, .03); } yield;
      for (let i = 0; i < 44; i++) { const b = rr(-6.7, 6.7), u = E(b) + rr(.4, 3.6) ** 1.0; if (u > -7.2 || inSpot(S, u, c + b, 1.1) || Math.abs(b - 1.5) < .7) continue; chunk(h, u, c + b, rr(.10, .75) * (u > E(b) + 2 ? .5 : 1)); } yield; yield* stones(h, R, S, 90, .04, .2);
      { const T = [-17.2, 3.6]; const [x, z] = XZ(T[0], c + T[1]), y = height(x, z); h.in(x, y, z).cyl(.03, .03, 1.7, m([216, 220, 224]), .026).out(); for (const [a, col] of [[0, [214, 70, 56]], [1.57, [230, 230, 226]]]) h.in(x, y + 1.7, z, a).box(.5, .03, .05, m(col), .03).out(); h.in(x, y + .8, z).box(.24, .3, .14, m([240, 240, 236], [200, 206, 210]), .035).out(); }
    }
  });
})();

/* ---------- 残雪底下 ---------- */
export const DRIFT = [[-13.2, -3.4, 1.7, 2.3, .42], [-17.2, 2.4, 1.6, 2.6, .5], [-10.4, 3.9, 1.1, 1.7, .3], [-19.2, -4.4, 1.1, 1.9, .34], [-9.0, -.6, .8, 1.1, .2]];
export const snow = (() => {
  const at = (u, b) => { let y = 0; for (const [a, d, r, q, H] of DRIFT) { const e = Math.hypot((u - a) / r, (b - d) / q) + (noise(u * 1.3, 4, b * 1.3) - .5) * .3; y = Math.max(y, H * sm(1, .25, e)); } return y; }, CU = -12.7;
  return zone('snow', '残雪底下', 0, 3, {
    spots: [{ id: 'sncut', name: '切开的雪堆', u: CU + .25, v: -3.4, ru: .5, rv: .9, h: 1.3, el: .34 }, { id: 'snlee', name: '大石头背风的一面', u: -10.4, v: 3.2, ru: .6, rv: .9, h: 1.5, el: .62 }, { id: 'sncru', name: '雪边上的黑皮', u: -14.9, v: 2.3, ru: .55, rv: .85, h: 1.35, el: .72 }],
    raw: (h, x, z, u, v, b) => { const s = at(u, b), k = u > CU && Math.abs(b + 3.4) < 2.2 && u < CU + 2 ? sm(CU + .06, CU - .02, u) : 1; return h + s * k - (k < 1 && u < CU + 1.2 ? .12 * sm(1.2, .2, u - CU) : 0); },
    tint: (a, x, y, z, ny, u, v, b) => { const s = at(u, b), cut = u > CU - .06 && Math.abs(b + 3.4) < 2.2 && u < CU + 1.3; if (cut) { if (ny < .75) return y > height(...XZ(CU + .3, v)) + .10 ? mix([246, 250, 253], [212, 232, 246], noise(b * 3, y * 20, 1)) : [112, 84, 62]; return mix([128, 98, 72], a, sm(.3, 1.2, u - CU)); } const n = noise(x * 6, 1, z * 6); let c = mix(a, SOIL.wet, sm(.0, .03, s) * .9); c = mix(c, mix([248, 251, 254], [220, 236, 248], n * .6), sm(.02, .06, s)); const cr = Math.hypot((u + 14.9) / 1.1, (b - 2.2) / 2.2) + (noise(x * 4, 3, z * 4) - .5) * .5; return s < .03 && cr < .8 ? mix(c, n > .5 ? [58, 54, 46] : [84, 88, 54], .85) : c; },
    *build(g, h, w, c, R, S) { rock(h, -9.7, c + 5.0, .75, { cut: 1, c: [150, 112, 88] }); rock(h, -16.6, c + 5.2, .9, { cut: 1, c: [118, 98, 88] }); rock(h, -12.0, c - 6.1, .55, { cut: 1 }); rock(h, -18.6, c - 1.4, .6, { cut: 1 }); yield; yield* stones(h, R, S, 170, .04, .22, { ok: (u, v) => at(u, v - c) < .05 }); yield; }
  });
})();

/* ---------- 干土：多边形地 ---------- */
const cell = (u, v, s = 2.9) => { const a = u / s, b = v / s, i = Math.floor(a), j = Math.floor(b); let d1 = 9, d2 = 9, id = 0; for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) { const x = i + p + .5 + (noise((i + p) * 7.1, 3, (j + q) * 5.3) - .5) * 1.3, y = j + q + .5 + (noise((i + p) * 3.7, 9, (j + q) * 8.9) - .5) * 1.3, d = Math.hypot(a - x, b - y); if (d < d1) { d2 = d1; d1 = d; id = noise((i + p) * 9, 1, (j + q) * 9); } else if (d < d2) d2 = d; } return [(d2 - d1) * s, id]; };
export const soil = (() => {
  const PU = -11.6;
  return zone('soil', '干土', 0, 4, {
    spots: [{ id: 'socoil', name: '一撮干土', u: -14.6, v: -3.2, ru: .55, rv: .85, h: 1.3, el: .74 }, { id: 'sopit', name: '土坑的侧面', u: PU + .28, v: 1.4, ru: .5, rv: .9, h: 1.35, el: .28, rim: .72 }, { id: 'sosalt', name: '结了白盐的地', u: -16.9, v: 3.4, ru: .6, rv: .9, h: 1.4, el: .72 }],
    raw: (h, x, z, u, v, b) => { const [d] = cell(u, v); let y = h - .16 * sm(.42, .06, d) + .05 * sm(.4, .9, d); const p = sm(PU - .04, PU + .06, u) * sm(PU + 2.0, PU + 1.0, u) * sm(1.35, 1.2, Math.abs(b - 1.4)); return lerp(y, h - .74, p); },
    tint: (a, x, y, z, ny, u, v, b) => { const [d, id] = cell(u, v), top = height(...XZ(PU - .3, v)); if (Math.abs(b - 1.4) < 1.5 && u > PU - .1 && u < PU + 2.1 && y < top - .08) { const f = top - y; if (ny > .7) return [150, 158, 160]; return f < .13 ? [222, 196, 152] : f < .40 ? mix([186, 148, 106], [160, 124, 90], noise(b * 6, y * 8, 1)) : noise(b * 5, y * 16, 2) > .55 ? [214, 232, 240] : [146, 142, 136]; } let c = mix(a, id > .5 ? SOIL.c : SOIL.b, .35); c = mix(c, [150, 118, 88], sm(.32, .05, d) * .8); const s = Math.hypot((u + 16.9) / 1.6, (b - 3.4) / 2) + (noise(x * 3, 1, z * 3) - .5) * .5; return mix(c, [246, 242, 232], sm(1, .5, s) * (noise(x * 7, 5, z * 7) > .52 ? .85 : .15)); },
    *build(g, h, w, c, R, S) { yield* stones(h, R, S, 240, .035, .15, { gap: .9 }); yield; for (const [u, b, r] of [[-19.2, -4.6, .5], [-18.6, 5.8, .42], [-8.8, -5.2, .36], [-9.2, 5.3, .5]]) rock(h, u, c + b, r, { cut: 1 }); for (let i = 0; i < 5; i++) { const [x, z] = XZ(-13.0 + i * .02, c - 6 + i * 2.6); if (Math.abs(-6 + i * 2.6 - 1.4) < 1.6) continue; h.in(x, height(x, z), z).cyl(.018, .018, .5, m([240, 130, 60]), .026).out(); } }
  });
})();

/* ---------- 砂岩：绿线住在石头里 ---------- */
export const sand = (() => {
  const U = -12.6, band = d => d < .10 ? [196, 150, 98] : d < .21 ? [58, 50, 46] : d < .34 ? [240, 234, 218] : d < .47 ? [96, 168, 84] : d < .55 ? [70, 142, 128] : null;
  const top = (u, b) => { const s = noise(b * .5 + 3, 2, u * .3); return 1.02 + 1.35 * sm(-12.0, -14.2, u) * 1 + (s > .55 ? .22 : 0) + .35 * sm(-16, -19, u); };
  return zone('sand', '石头里的绿线', 0, 5, {
    spots: [{ id: 'sacut', name: '劈开的砂岩', u: U + .30, v: -1.3, ru: .5, rv: .95, h: 1.5, el: .18, rim: 1.75 }, { id: 'saflk', name: '掉皮的地方', u: -10.2, v: 3.5, ru: .6, rv: .85, h: 1.35, el: .60 }, { id: 'sasun', name: '晒着的石头顶', u: -14.9, v: 3.6, ru: .6, rv: .9, h: 1.4, el: .72 }],
    raw: (h, x, z, u, v, b) => { const e = U + (noise(b * .8, 1, 1) - .5) * .9 * sm(1.4, 2.4, Math.abs(b + 1.3)), a = 6.1 + (noise(u * .7, 5, 2) - .5) * 1.2; if (u > e + .02 || Math.abs(b) > a) return h; const st = [2.55, 2.55, 2.3, 2.75][Math.floor((b + 7) / 3.4 + noise(1, 2, u) * .1) & 3], j = Math.min(1, Math.abs(((b + 1.3 + 40) / 2.9 + .5) % 1 - .5) * 2.9 / .06); return Math.max(h, st - .10 * (1 - j) + (fbm(x * .7, 2, z * .7) - .5) * .14 - .6 * sm(-17.5, -19.8, u) * 0); },
    tint: (a, x, y, z, ny, u, v, b) => { if (y < 1.45 && ny > .7) { const f = Math.hypot(u + 10.2, b - 3.5); return mix(a, [226, 190, 140], sm(3.2, 1.5, f) * .5); } if (Math.abs(b) > 6.9 || u > U + 1.1) return a; const st = [2.55, 2.55, 2.3, 2.75][Math.floor((b + 7) / 3.4 + noise(1, 2, u) * .1) & 3] + (fbm(x * .7, 2, z * .7) - .5) * .14; if (ny > .6) { const n = noise(x * 1.7, 4, z * 1.7); return mix(mix([228, 180, 122], [206, 150, 98], n), [246, 226, 186], sm(.62, .8, noise(x * 1.1 + 5, 2, z * 1.1)) * .8); } const d = st - y + (noise(b * 2.2, 6, u) - .5) * .10, q = Math.abs(b + 1.3) < 1.7 ? band(d) : d < .10 ? [196, 146, 98] : null; if (q) return q.map(k => k * (.94 + .12 * noise(b * 14, y * 14, 3))); const l = noise(b * .4, y * 5, 1); return mix([236, 208, 160], [214, 172, 120], sm(.35, .65, l)); },
    *build(g, h, w, c, R, S) {
      for (const [u, b, W, H, D, r] of [[-10.6, -4.6, 1.5, .8, 1.1, .3], [-9.2, 1.0, 1.0, .5, .8, -.4], [-9.4, 5.9, 1.2, .7, .9, .7], [-8.6, -2.6, .6, .35, .5, 1]]) { const [x, z] = XZ(u, c + b); h.in(x, height(x, z) - .06, z, YAW + r).box(W, H, D, m([232, 200, 150], [206, 160, 110], { f: 2 }), .045).out(); SOLID.push({ x, z, r: W * .5 }); } yield;
      for (let i = 0; i < 60; i++) { const u = rr(-12, -8), b = rr(-6, 6.4); if (inSpot(S, u, c + b, 1.05)) continue; const [x, z] = XZ(u, c + b); if (height(x, z) > 1.5) continue; h.in(x, height(x, z), z, rr(0, 6), rr(-.2, .2)).box(rr(.08, .3), .05, rr(.08, .22), m([230, 190, 136], [250, 230, 192], { f: 3 }), .034).out(); } yield; yield* stones(h, R, S, 70, .04, .14, { ok: (u, v, y) => y < 1.5 });
    }
  });
})();

/* ---------- 石英底下 ---------- */
export const quartz = zone('quartz', '石英底下', 0, 6, {
  spots: [{ id: 'quflip', name: '白石英', u: -14.4, v: -2.9, ru: .55, rv: .85, h: 1.3, el: .72 }, { id: 'quvent', name: '风磨出来的石头', u: -11.0, v: 2.5, ru: .6, rv: .9, h: 1.45, el: .50 }, { id: 'qupave', name: '一地碎石', u: -16.8, v: 3.3, ru: .55, rv: .85, h: 1.35, el: .74 }],
  tint: (a, x, y, z, ny, u, v, b) => { const n = noise(x * 6, 2, z * 6), k = noise(x * 13, 5, z * 13); return mix(a, k > .66 ? [238, 234, 226] : n > .55 ? [146, 116, 96] : [196, 158, 120], .55); },
  *build(g, h, w, c, R, S) {
    const Q = { c: [246, 244, 240], cut: 1, rough: .3 }; yield* plant(R, S, 1200, 240, () => 1, (x, z, y, u, v) => rock(h, u, v, rr(.035, .12), rnd() < .42 ? Q : {}), .85); yield;
    for (const [u, b, r, q] of [[-18.9, -4.4, .85], [-12.4, -5.6, .6], [-9.6, 5.2, .75], [-19.0, .8, .55], [-9.0, -1.2, .5], [-13.6, 5.9, .5, 1]]) { rock(h, u, c + b, r, q ? Q : { cut: 1, c: [[138, 100, 82], [112, 92, 86], [164, 126, 98]][Math.abs(b * 3 | 0) % 3] }); yield; }
  }
});
