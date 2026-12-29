// 石条蚝田：一排排竖着的花岗石条，从低滩排到半腰。石脚埋在泥里，下半截挂满蚝，顶上光着。
import { zone, pads, C, XZ, YAW, height, K, m, ob, bx, rr, rnd, noise, lerp, clamp, mix, COL, sm, blocks, plant } from '../base.js';
import { act, deco, trail } from '../life/tool.js';
import { oysterm, fishm, shrimpm, tank, dotsm, kids, grp, part, glowing, line, put, puffm, show, size, seg, wave, vis, dk } from '../life/kin.js';
const LOW = [0, .42], HIGH = [.66, 1];
const GR = [[226, 192, 166], [206, 172, 152], [234, 206, 178]], SH = [[214, 212, 200], [138, 140, 138], [240, 236, 222], [104, 104, 112], [176, 178, 162]];
export const Z = zone('oyster', '石条蚝田', 1, 5, { start: [5, 0], raw: pads(5, [[4.7, -4.9, .8, 1.5], [5.1, -1.6, .8, 1.5], [4.7, 1.7, .8, 1.5], [5.1, 5.0, .8, 1.5]]), spots: [
  { id: 'oysterup', name: '一根石条', u: 4.7, v: -4.9, h: 1.5, el: .28, lift: .38 }, { id: 'oysterfeed', name: '水里的石条', u: 5.1, v: -1.6, h: 1.5, el: .28, lift: .36 },
  { id: 'oystertable', name: '平放的石板', u: 4.7, v: 1.7, h: 1.4, el: .36, lift: .28 }, { id: 'oysterfoot', name: '埋住的石脚', u: 5.1, v: 5.0, h: 1.4, el: .34, lift: .26 }],
  tint: (a, x, y, z, ny, u, v, b) => { const r = Math.abs(((b + 60) / 1.12) % 1 - .5) * 1.12; return u > -4.6 && u < 7 ? mix(a, [84, 78, 80], .42 * sm(.34, .12, r) * sm(-4.6, -3.6, u) + .25 * sm(.6, .75, noise(u * .8, 3, v * .8))) : a; },
  *build(g, h, w, c, R, S) {
    let n = 0; for (let i = 0; i < 12; i++) for (let u = -3.7 + .3 * (i % 2); u < 6.8; u += .56) { const b = -6.72 + (i + .5) * 1.12, U = u + rr(-.06, .06), V = c + b + rr(-.05, .05); if (blocks(S, U, V, .72) || blocks(S, U + .15, V, .72)) continue; if (rnd() < .05) continue; if (++n % 5 === 0) yield; pillar(h, U, V, rr(.74, .94) - .10 * sm(-1, -3.6, u), sm(-4.4, -1.5, u)); }
    yield* plant(R, S, 1500, 150, (x, z, y, u) => u > -4 && u < 6.9, (x, z, y) => { const k = SH[rnd() * 5 | 0], s = rr(.03, .055); ob(h, x, y + .012, z, s, .022, s * .7, k, .03, rr(0, 3)); }, .06);
  } });
// 场地里的一根：泥脚、蚝壳、光顶
function pillar(h, u, v, H, k) {
  const [x, z] = XZ(u, v), y = height(x, z), W = rr(.15, .19), D = rr(.13, .16), g = GR[rnd() * 3 | 0]; h.in(x, y - .12, z, YAW + rr(-.18, .18), rr(-.07, .07), rr(-.07, .07)); h.box(W, H + .12, D, m(g, dk(g, .86)), .036);
  for (let i = 0, n = Math.round(15 + 9 * k); i < n; i++) { const f = .10 + .50 * ((i * .618) % 1) * (.6 + .4 * k), s = rr(.045, .066) * (f > .5 ? .75 : 1), q = i % 4, o = rr(-.4, .4), c = SH[(i + (rnd() * 2 | 0)) % 5]; h.in(q < 2 ? o * W : (q === 2 ? 1 : -1) * W * .54, .12 + f * H, q < 2 ? (q ? -1 : 1) * D * .54 : o * D, 0, rr(-.4, .4), rr(-.6, .6)).ball(s, s * 1.15, s * .8, 0, .036, (X, Y) => m(Y < -.45 ? dk(c, .62) : c)).out(); }
  h.out(); ob(h, x, y - .01, z, W * .9, .045, W * .9, [104, 96, 92], .036);
}
/* ---------- 凑近看的 ---------- */
const slabp = (q, x, y, z, W, H, D, sp = .017) => q.in(x, y, z).box(W, H, D, m([230, 198, 172], [198, 164, 146], { grain: .12, f: 16 }), sp).out();
const plate = (q, x, y, z, s, a, i, t = .25) => { const k = SH[i % 5]; q.in(x, y, z, 0, -t, a).ball(s * .46, s * .66, s * .20, 0, .016, (X, Y) => m(Math.hypot(X, Y) > .90 ? [112, 108, 112] : Math.sin(Math.hypot(X, Y + 1) * 11) > .1 ? k : dk(k, .78))).out(); };
// 石条正面和两边挂一片壳：y0 到 y1，n 片
const crust = (q, W, D, y0, y1, n, s, x0 = 0, z0 = 0) => { for (let i = 0; i < n; i++) { const f = (i + .5) / n, e = i % 5, X = ((i * .618) % 1 - .5) * W * 1.02, S = s * (.8 + .4 * ((i * .37) % 1)); if (e === 4) plate(q, x0 + (i % 2 ? 1 : -1) * W * .53, lerp(y0, y1, f), z0 + .3 * D * ((i % 3) - 1), S, .5 * (i % 2 ? -1 : 1), i); else plate(q, x0 + X, lerp(y0, y1, f), z0 + D * .52, S, .9 * ((i * .7549) % 1 - .5), i); } };
const cone = (q, x, y, z, r) => { ob(q, x, y, z, r, r, r * .7, [240, 238, 232], .012); ob(q, x, y, z + r * .6, r * .55, r * .55, r * .8, [214, 210, 206], .011); ob(q, x, y, z + r * 1.4, r * .18, r * .18, .004, [84, 78, 82], .011); };
export function* life(L) {
  const c5 = C(5), gh = (u, b) => height(...XZ(u, c5 + b));
  act(L, { key: 'oyster_up', pid: 'oysterup', mode: 'trace', near: .12, sec: 4, dial: LOW, no: '石条还泡着，等潮退到石脚再摸。', at: [4.72, -5.28], h: .4, r: .3, name: '一根石条', P: [[0, .16, .05], [0, .16, .24], [0, .16, .44], [0, .16, .64], [0, .16, .86]],
    make(c, g) {
      const y = c.gy(0, 0), W = .30, D = .22; c.y1 = y; part(L, g, q => { slabp(q, 0, y - .06, 0, W, .98, D); for (let i = 0; i < 46; i++) { const a = i * 2.4; ob(q, Math.cos(a) * .19, y + .012 + .02 * (i % 3), .02 + Math.sin(a) * .15, .05, .035 + .03 * ((i * .37) % 1), .045, [112, 102, 98], .017); } }, 8192);
      c.b = [[.12, .32, 15, .135], [.32, .54, 17, .135], [.56, .72, 6, .085]].map(([a, b, n, s]) => { const o = grp(g); part(L, o, q => crust(q, W, D, y + a, y + b, n, s), 8192); return o; });
      part(L, g, q => { for (const [x, Y] of [[-.08, .80], [.06, .85], [.10, .77]]) plate(q, x, y + Y, D * .52, .045, .3, 1); }, 256);
      c.ring = [.05, .22, .44, .64, .86].map(Y => { const o = grp(g, 0, y + Y, 0); part(L, o, q => { for (let i = 0; i < 26; i++) { const f = i / 25 - .5; q.push(f * .54, 0, .23, 0, 0, 1, 1, 0, 0, .014, .012, 255, 214, 96, 0, K.BODY, 0); } }, 64); return o; });
      c.d = dotsm(L, g, 9, .014, [206, 240, 252]); c.p = puffm(L, g, 16, .10, [104, 94, 90]);
    }, frame(c, E, k) {
      const n = c.i || 0; vis(c.ring, (o, i) => i === n - 1 && k < 1); c.p.go(n === 1 ? .2 + .6 * ((E.t * .6) % 1) : 0);
      c.b.forEach((o, i) => { const on = n === i + 2 && k < 1; o.position.x = on ? .006 * Math.sin(E.t * 26) : 0; }); for (const o of c.d) { const t = (E.t * 1.3 + o.f) % 1, on = n > 1 && n < 5 && k < 1, a = (o.e - .5) * 2.2; show(o, on); o.position.set(a * .10 + a * .22 * t, c.y1 + [0, 0, .24, .44, .64][n] + .12 * t - .32 * t * t, .16 + .16 * t); }
    } }); yield;
  const ty = gh(4.72, -4.28);
  act(L, { key: 'oyster_spat', pid: 'oysterup', mode: 'carry', sec: 7, dial: LOW, no: '水还没退，石条立不稳。', at: [5.25, -4.42], to: [4.70, -4.36, ty], up: .10, near: .15, h: .10, r: .26, name: '一根光石条',
    make(c, g) {
      c.s = grp(g); part(L, c.s, q => slabp(q, 0, -.05, 0, .24, .80, .17), 4096);
      c.a = kids(L, c.s, 34, (q, i) => { if (i % 2) cone(q, 0, 0, 0, .024); else ob(q, 0, 0, 0, .026, .022, .010, [236, 196, 140], .012); }, 64); c.a.forEach((o, i) => o.position.set(-.10 + .20 * ((i * .618) % 1), .12 + .52 * ((i * .7549 + .1) % 1), .092));
      c.w = grp(g); part(L, c.w, q => { for (let i = 0; i < 44; i++) for (let j = 0; j < 3; j++) { const a = i / 44 * 6.283, r = .20 + .030 * j; q.push(Math.cos(a) * r * 1.1, 0, Math.sin(a) * r, 0, 1, 0, 1, 0, 0, .017, .014, ...(j ? [120, 206, 220] : [230, 250, 252]), 0, K.BODY, 0); } }, 256);
    }, frame(c, E, k) { const t = c.put ? (k - .5) * 2 : 0, up = c.put ? seg(t, 0, .16) : 0; c.s.rotation.z = lerp(1.45, .03, up); c.s.position.set(lerp(.32, 0, up), lerp(.10, 0, up), 0); vis(c.a, (o, i) => c.put && t > .28 + .62 * i / 34); show(c.w, c.put && t > .18 && t < .97); c.w.position.y = .34 - .30 * Math.cos((t - .18) * 6.283 * 4); } });
  yield;
  /* ---------- 水里 ---------- */
  act(L, { key: 'oyster_gape', pid: 'oysterfeed', mode: 'season', span: [.42, .82], at: [5.05, -2.02], h: .4, r: .34, name: '一根挂满蚝的石条',
    make(c, g) {
      const y = c.y1 = c.gy(0, 0), W = .34, D = .22; part(L, g, q => { slabp(q, 0, y - .06, 0, W, .90, D); crust(q, W, D, y + .08, y + .62, 26, .11); for (let i = 0; i < 20; i++) { const a = i * 2.4; ob(q, Math.cos(a) * .20, y + .01, .02 + Math.sin(a) * .16, .05, .035, .045, [112, 102, 98], .017); } }, 8192);
      c.o = [[-.11, .10], [.10, .14], [-.03, .24], [-.15, .34], [.13, .33], [.01, .43], [-.11, .54], [.12, .52]].map(([x, Y], i) => { const o = oysterm(L, .20 - .006 * i); g.add(o); o.position.set(x, y + Y, D * .5 + .055); o.rotation.set(.35, .25 * (i % 3 - 1), .35 * ((i * .618) % 1 - .5)); o.Y = y + Y; o.q = 0; return o; });
      c.d = dotsm(L, g, 22, .011, i => i % 3 ? [156, 196, 96] : [226, 206, 120]); c.f = fishm(L, .34, [120, 134, 140], [232, 236, 232], [150, 166, 172]); g.add(c.f);
    }, frame(c, E) {
      const s = E.sea - c.y, T = E.t % 9, fx = -1.3 + 2.6 * T / 3, fish = T < 3 && s > .55; show(c.f, fish); c.f.position.set(fx, c.y1 + .50, .42); c.f.rotation.y = 1.57; c.f.swim(E.t * 12);
      for (const o of c.o) { const w = clamp((s - o.Y - .10) / .06) * (fish && T > .7 && T < 2.7 ? .05 : 1); o.q += (w - o.q) * Math.min(1, E.dt * (w < o.q ? 12 : 2.2)); o.open(o.q * 1.25); }
      for (const d of c.d) { const o = c.o[d.i % 8], t = (E.t * .22 + d.f) % 1, a = d.i * 2.4; show(d, o.q > .6 && t < .95); d.position.set(o.position.x + Math.cos(a) * .22 * (1 - t), o.position.y + .13 + .12 * Math.sin(a) * (1 - t), o.position.z + .03 + .16 * (1 - t)); }
    } }); yield;
  act(L, { key: 'oyster_night', pid: 'oysterfeed', mode: 'swipe', long: .46, mood: 'night', dial: HIGH, no: '石条还没泡进水里，等潮涨上来。', at: [5.25, -1.12], h: .34, r: .46, name: '两根石条中间的缝',
    make(c, g) {
      const y = c.y1 = c.gy(0, 0); part(L, g, q => { for (const [x, W, z] of [[-.40, .22, -.06], [.40, .24, -.06], [0, .20, -.44]]) { slabp(q, x, y - .06, z, W, .84, .18); crust(q, W, .18, y + .06, y + .56, 18, .115, x, z); } }, 16384);
      c.f = [[-.17, .26, .06, 1.2], [.17, .15, .02, -1.3], [.06, .44, -.24, 1.4]].map(([x, Y, z, r]) => { const o = fishm(L, .24, [156, 134, 96], [228, 208, 160], [92, 78, 66], .11); g.add(o); put(o, x, y + Y, z, r); o.y0 = y + Y; return o; });
      c.s = [[-.28, .10, .16, .7], [.26, .36, .14, -.6], [.02, .10, .10, .2]].map(([x, Y, z, r]) => { const o = grp(g, x, y + Y, z); o.rotation.y = r; o.add(shrimpm(L, .22, [214, 196, 176], [176, 142, 122])); o.e = grp(o); glowing(L, o.e, q => { for (const e of [-1, 1]) ob(q, e * .016, .056, .070, .013, .013, .013, [255, 150, 70], .011); }, 1.2); return o; });
      c.l = grp(g); part(L, c.l, q => { for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; q.push(Math.cos(a) * .15, Math.sin(a) * .22, 0, 0, 0, 1, 1, 0, 0, .012, .012, 255, 226, 130, 0, K.BODY, 0); } }, 64); c.m = kids(L, g, 16, q => ob(q, 0, 0, 0, .010, .010, .010, [255, 240, 180], .010), 16);
    }, frame(c, E, k, D) {
      const on = D.me && D.ok && c.bins > 0 && k < 1, X = clamp(((c.at ?? 0) - .5) * .92, -.46, .46); show(c.l, on); c.l.position.set(X, c.y1 + .30, .24); for (const o of c.m) { show(o, on); o.position.set(X + .13 * Math.sin(o.i * 2.4 + E.t), c.y1 + .12 + .38 * o.e, .24 - .2 * o.f); }
      const lit = x => k >= 1 || (c.bins || 0) >> clamp(Math.floor((x / .92 + .5) * 8), 0, 7) & 1; c.f.forEach((o, i) => { show(o, D.ok); o.swim(E.t * (lit(o.position.x) ? 9 : 2) + i); o.position.y = o.y0 + .008 * Math.sin(E.t * 2 + i); }); c.s.forEach((o, i) => { show(o, D.ok); show(o.e, !!lit(o.position.x)); o.children[0].go?.(E.t + i); });
    } }); yield;
  /* ---------- 石板上 ---------- */
  deco(L, 'oystertable', [4.62, 1.7], (g, d) => part(L, g, q => { slabp(q, 0, d.gy(0, 0) - .02, 0, 2.0, .13, .62, .02); for (const [x, z] of [[-.82, .34], [.74, .36], [.1, .38]]) plate(q, x, .03, z, .09, 1.2, 2, 1.1); }, 16384));
  const T1 = gh(4.62, 1.7) + .115, vessel = (L, g) => put(tank(L, g, .32, .36, .22), 0, .02, 0);
  act(L, { key: 'oyster_cups', pid: 'oystertable', mode: 'pairhold', sec: 4.5, at: [4.66, .92], y: T1, h: .20, r: .19, name: '没有蚝的一杯', at2: [4.66, 1.40], y2: T1, h2: .20, r2: .19, name2: '有三只蚝的一杯',
    make(c, g) { vessel(L, g); part(L, g, q => bx(q, 0, .03, 0, .28, .29, .18, [146, 140, 92], .017), 2048); c.d = dotsm(L, g, 16, .013, [206, 206, 118]); },
    make2(c, g) { vessel(L, g); c.w = [[146, 140, 92], [150, 172, 132], [152, 210, 206]].map(k => { const o = grp(g); part(L, o, q => bx(q, 0, .03, -.04, .28, .29, .08, k, .017), 1024); return o; }); c.o = [-.09, 0, .09].map((x, i) => { const o = oysterm(L, .18); g.add(o); put(o, x, .04, .03 + .02 * (i % 2), .25 * (i - 1)); return o; }); c.d = dotsm(L, g, 18, .013, [206, 206, 118]); c.p = kids(L, g, 9, q => ob(q, 0, 0, 0, .026, .012, .012, [112, 92, 70], .012), 16); c.p.forEach((o, i) => { o.position.set(-.12 + .24 * ((i * .618) % 1), .042, .078 + .01 * (i % 3)); o.rotation.y = i * 1.1; }); },
    frame(c, E) { for (const o of c.d) o.position.set(-.12 + .24 * ((o.f + E.t * .02) % 1), .06 + .23 * o.e + .01 * Math.sin(E.t * 2 + o.i), .098); const e = c.two, k = c.kb; vis(e.w, (o, i) => i === (k < .34 ? 0 : k < .72 ? 1 : 2)); for (const o of e.o) o.open(.2 + .9 * seg(k, 0, .2)); for (const o of e.d) { const t = clamp(k * 1.7 - o.e * .6); show(o, t < .96); o.position.set(lerp(-.12 + .24 * o.f, -.09 + .09 * (o.i % 3), t), lerp(.08 + .22 * o.e, .19, t), .098 - .04 * t); } vis(e.p, o => k > .35 + o.i * .07); } }); yield;
  // 一只摊开的蚝：下壳、肉、会掀的上壳。w 肉有多满
  const open = (L, g, s, w, th = -1.57) => { const O = grp(g), o = grp(O); O.rotation.x = .42; o.position.y = s * .16; o.rotation.y = th; o.root = O; part(L, o, q => { q.in(0, s * .06, 0, 1.57).ball(s * .40, s * .10, s * .62, 0, .015, (x, y, z) => m(y > .2 ? [244, 240, 232] : Math.sin(Math.hypot(x, z + 1) * 14) > .2 ? [186, 180, 166] : [142, 134, 128])).out(); }, 2048); o.m = grp(o); part(L, o.m, q => { ob(q, 0, s * .17, 0, s * .44 * w, s * .09 * w * w, s * .27 * w, [246, 208, 150], .014); for (let i = 0; i < 9; i++) ob(q, -s * .28 * w + i * s * .075 * w, s * .165, s * .235 * w, s * .042, s * .035, s * .030, i % 2 ? [84, 72, 74] : [150, 118, 100], .013); }, 1024); o.lid = grp(o, -s * .58, s * .10, 0); part(L, o.lid, q => q.in(s * .58, s * .05, 0, 1.57).ball(s * .40, s * .085, s * .60, 0, .015, (x, y, z) => { if (y < -.25) return m(Math.hypot(x - .1, z - .25) < .26 ? [122, 74, 142] : [242, 238, 232]); return m(Math.sin(Math.hypot(x, z + 1) * 14) > .2 ? [208, 202, 186] : [156, 148, 140]); }).out(), 2048); o.lift = k => { o.lid.rotation.z = 1.62 * k; show(o.m, k > .12); }; o.lift(0); return o; };
  act(L, { key: 'oyster_hang', pid: 'oystertable', mode: 'pair', sec: 3.4, at: [4.72, 1.98], y: T1, h: .05, r: .17, name: '石条上掰下来的一只', at2: [4.72, 2.46], y2: T1, h2: .05, r2: .17, name2: '绳子上取下来的一只',
    make(c, g) { part(L, g, q => { slabp(q, -.01, 0, -.21, .15, .22, .09, .016); crust(q, .15, .09, .03, .17, 6, .08, -.01, -.21); }, 2048); c.o = open(L, g, .25, .76); c.o.root.position.set(0, .01, .07); }, make2(c, g) { part(L, g, q => { line(q, [[.02, .52, -.20], [.0, .28, -.21], [.03, .02, -.19]], .013, [226, 176, 84], .014); for (let i = 0; i < 9; i++) plate(q, (i % 2 ? .05 : -.05), .06 + i * .045, -.18 + .03 * (i % 3 - 1), .11, i % 2 ? -1 : 1, i); line(q, [[-.16, .53, -.20], [.18, .53, -.20]], .017, [206, 178, 104], .015); line(q, [[-.15, 0, -.20], [-.15, .55, -.20]], .017, [206, 178, 104], .015); }, 4096); c.o = open(L, g, .25, 1.16); c.o.root.position.set(0, .01, .07); },
    frame(c) { c.o.lift(seg(c.ka, .15, .75)); c.two.o.lift(seg(c.kb, .15, .75)); } }); yield;
  /* ---------- 石脚 ---------- */
  act(L, { key: 'oyster_buried', pid: 'oysterfoot', mode: 'pull', dir: [0, -1], len: .34, sec: 3.5, dial: LOW, no: '石脚还在水里，等潮退了再来。', at: [5.05, 4.58], h: .30, r: .26, name: '半截石条',
    make(c, g) {
      const y = c.y1 = c.gy(0, 0); c.s = grp(g); part(L, c.s, q => { slabp(q, 0, -.40, 0, .28, .84, .20); crust(q, .28, .20, .10, .26, 9, .10); for (let i = 0; i < 22; i++) { const X = ((i * .618) % 1 - .5) * .30, Y = -.24 + .24 * ((i * .7549) % 1), k = i % 3 ? [92, 88, 92] : [204, 198, 190]; q.in(X, Y, .105, 0, -.2, 1.1 * ((i * .37) % 1 - .5)).ball(.050, .068, .017, 0, .015, (a, b) => m(Math.hypot(a, b) < .55 ? (i % 2 ? [52, 46, 54] : [226, 220, 216]) : k)).out(); } }, 8192);
      part(L, g, q => { for (let i = 0; i < 70; i++) { const a = i * 2.4, r = .17 + .16 * Math.sqrt((i % 23) / 23), z = Math.sin(a) * r * .85; ob(q, Math.cos(a) * r, y + (z > .08 ? .0 : .02), z, .055, z > .08 ? .022 : .045, .05, i % 4 ? [112, 102, 98] : [92, 84, 86], .017); } }, 4096);
      c.b = kids(L, g, 14, q => ob(q, 0, 0, 0, .030, .022, .026, [84, 76, 80], .015), 32); c.p = puffm(L, g, 18, .14, [92, 84, 84]);
    }, frame(c, E, k) { const p = c.put ? 1 : clamp(c.pull || 0), t = c.put ? (k - .6) / .4 : 0; c.s.position.y = c.y1 + .06 + .27 * p + (c.held ? .004 * Math.sin(E.t * 30) : 0); c.s.rotation.z = .03 * Math.sin(p * 9); c.b.forEach((o, i) => { const q = clamp((c.put ? 1 + t * 1.2 : p) * 1.5 - i * .10), f = q * q; show(o, q > .02 && q < 1); o.position.set(((i * .618) % 1 - .5) * .32, c.y1 + .26 * (1 - f) + .02, .13 + .08 * f); }); c.p.go(p > .1 && !c.put ? p * .9 : t > 0 && t < .4 ? .9 : 0); } }); yield;
  const FY = gh(5.0, 5.36) + .13; deco(L, 'oysterfoot', [5.0, 5.42], (g, d) => part(L, g, q => { slabp(q, 0, d.gy(0, 0) - .02, 0, .98, .14, .60, .019); for (let i = 0; i < 7; i++) plate(q, -.42 + i * .035, .13, -.20 + .02 * (i % 3), .09, i, i, 1.3); }, 8192));
  const awl = act(L, { key: 'oyster_awl', pid: 'oysterfoot', mode: 'carry', sec: 5, at: [5.08, 5.76], y: FY, to: [4.80, 5.17, FY + .15], up: .10, near: .11, h: .04, r: .16, name: '一把小锥子',
    make(c, g) { c.a = grp(g); part(L, c.a, q => { q.in(.17, .03, 0, 0, 0, 1.57).ball(.030, .075, .030, m([196, 112, 62], [162, 88, 52]), .014).out(); line(q, [[.10, .03, 0], [.02, .025, 0]], .013, [176, 184, 192], .012); line(q, [[.02, .025, 0], [-.05, .02, 0]], .008, [226, 232, 238], .011); }, 512); },
    frame(c, E, k) { const t = c.put ? (k - .5) * 2 : 0, o = c.shell; c.a.rotation.y = lerp(.4, 2.18, c.put ? 1 : c.held ? 1 : 0); const f = c.put ? .07 * seg(t, .05, .30) - .26 * seg(t, .46, .60) : 0; c.a.position.set(.57 * f, 0, .82 * f); c.a.rotation.z = c.put ? .85 + .30 * Math.sin(seg(t, .28, .50) * 12.57) : 0; if (o) o.lift(seg(t, .50, .82)); } });
  deco(L, 'oysterfoot', [5.02, 5.36], g => { awl.shell = open(L, g, .36, .88, -.96); }, FY);
}
export const notes = [
  ['oyster_up', '沿着石条往上摸', '潮退下去以后，手指从石脚一段一段摸到石顶。', '脚上是一圈软泥，往上是一层压一层的蚝壳，碰到了会滋出水来。再往上只剩几颗小的，石顶光着。', '太低的地方给泥埋住，太高的地方露在外面太久，蚝吃不到东西，所以挤在中间一截。同安湾的养殖到二〇一八年已经清退完，这一片是从前的样子。石条多长多粗没查到，这里只求看得清。'],
  ['oyster_spat', '一块光石头等客', '夹起躺着的那根光石条，送到排里的空位放下，看潮水在它身上来回两周。', '石面上多出一层小点，一半是平平的小片，一半是尖尖的小锥。画里放大了。', '平的是刚落下来的蚝苗，尖的是藤壶苗，它们在抢同一块面。台湾台西数过，两周里一片壳上平均附了二百五十六只蚝苗、一百八十七只藤壶苗。'],
  ['oyster_gape', '等水没过去', '先把潮退到石脚，再慢慢往上拨到水进了林子，看着水一截一截没过石条。', '水到哪儿，哪儿的壳就裂开一条缝，水里的小点往缝里流。有鱼游过去，壳一下全合上，过一会儿又张开。', '蚝要有水才能吃东西。同安湾的琼头试过，放在中潮区的蚝，一天约有六小时露在外面，什么也吃不到。'],
  ['oyster_night', '夜里照石缝', '夜里潮水涨上来以后，让灯从左边的石条慢慢照到右边。', '小鱼贴在蚝壳中间，小虾的眼睛一对一对亮起来。', '石头和壳堆出许多缝，光光的泥滩上没有这样的地方。同安湾的蚝石上到底住着谁，没查到记录，这里的鱼虾是照附近能见到的种类推想的。'],
  ['oyster_cups', '两杯浑水', '手指先在没有蚝的那杯上停一会儿，再在有三只蚝的那杯上停一会儿。', '没有蚝的一直是浑的。有蚝的那杯一点点清下来，杯底多出一条条细泥。', '蚝把水里的藻滤下来吃，把不要的泥裹成条吐掉。深圳大鹏湾的蚝，水温二十五度上下时滤得最多，算下来每克干肉一小时约七升水。'],
  ['oyster_hang', '石条上的和绳子上的', '先点开石条上掰下来的那只，再点开绳子上取下来的那只，比一比里头的肉。', '绳子上那只肉鼓鼓的，快撑满了壳。石条上那只瘦一圈。画里把差别放大了。', '在同安湾琼头放了差不多三个月，一直泡在水里的蚝，软体比中潮区的重约四分之一。吊着养的平均产量是条石的两倍以上。'],
  ['oyster_buried', '把埋住的石条提一提', '潮退以后，点住半截石条往上提，别拔出来，看它从泥里露出来的那一段。', '泥一块块往下掉，露出一圈空壳，有的只剩黑黑的里子。', '泥淤高了，埋在底下的蚝喘不了气，也吃不到东西。金门的石蚵田近年淤泥变多，石脚给埋住，附上来的蚝苗变少。石块石条养蚝，在金门有几百年了。'],
  ['oyster_awl', '用小锥子开一只', '夹起小锥子，送到壳尾尖尖那头的缝上，看它往里撬。', '锥尖送进去，拧两下，上壳翻开，露出一团白肉，壳里有一块紫斑。', '同安潘涂的养蚝人就这样开蚝，一把小锥子，从尾部的缝伸进去撬。紫斑是闭壳的那块肉连着壳的地方，它一松，壳就合不上了。']];
