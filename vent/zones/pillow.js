// 枕状熔岩：熔岩流到头，一个个鼓成圆滚滚的石枕，前沿像凝住的一排脚趾。幼虫从这片水里漂过去。
import { base, basalt, rough, mid, sm, noise, fbm, mix, stones, shards, dust, snow, scatter, serpulid, polyp, XZ, height, normal, K, rnd, rr, spotter, marker, brittle, lerp, solid, crinoid } from '../base.js';
export const [U, C] = mid(2, 3);
// 每个枕头：位置、半长、半宽、高、朝向。越靠后堆得越高
export const P = []; { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, q = (a, b) => a + (b - a) * r(); r(); r(); for (let i = 0; i < 120 && P.length < 58; i++) { const a = q(-6.6, 2.5), b = q(-6.8, 6.8), L = q(.62, 1.15), w = L * q(.58, .82), y = q(.36, .62); if (P.some(p => Math.hypot((p[0] - a) / (p[2] + L), (p[1] - b) / (p[3] + w)) < .55)) continue; P.push([a, b, L, w, y * (1 + .5 * Math.max(0, -a - 1) / 5), q(-.45, .45), q(0, 90)]); } }
const FLAT = [[2.75, -2.7, .7], [3.0, .5, .9], [3.2, 3.6, .8]], calm = (u, v) => FLAT.reduce((k, [a, b, r]) => k * sm(r * .5, r * 1.1, Math.hypot(u - U - a, v - C - b)), 1);
export const top = (u, v, o) => { let m = 0, e = 9; for (const p of P) { const du = u - U - p[0], dv = v - C - p[1]; if (Math.abs(du) > 1.4 || Math.abs(dv) > 1.4) continue; const c = Math.cos(p[5]), s = Math.sin(p[5]), a = (du * c + dv * s) / p[2], b = (dv * c - du * s) / p[3], q = a * a + b * b + .10 * Math.sin(Math.atan2(b, a) * 3 + p[6]); if (q >= 1) continue; const y = p[4] * Math.pow(1 - q, .42); if (y > m) { m = y; if (o) { o.a = a; o.b = b; o.q = q; o.s = p[6]; } } } return m; };
const raw = (x, z, u, v) => { const back = sm(U + 1.6, U - 5, u); return base(x, z, u, v) + .85 * back + top(u, v) * lerp(.25, 1, calm(u, v)) + .10 * (noise(u * 1.1, 4, v * 1.1) - .5); };
const S = spotter(raw, U, C), O = {};
export default {
  id: 'pillow', name: '枕状熔岩', start: [U + 4.1, C - 1.2], lift: .2, raw, grain: rough, fine: .033,
  tint(x, y, z, ny, l, u, v) { const t = top(u, v, O); let c = basalt(x, y, z, ny, .30); if (t < .04) return mix(c, [128, 122, 108], .55); const a = Math.atan2(O.b, O.a), k = Math.abs(((a * 1.6 + O.s + .5 * noise(O.q * 4, 3, O.s)) % 1 + 1) % 1 - .5), r = O.q; c = mix(c, [30, 31, 36], sm(.10, .02, k) * sm(.06, .3, r) * sm(1, .8, r) * .85); if (Math.sin(r * 26 + O.s) > .75) c = mix(c, [120, 130, 142], .22); return mix(c, [22, 22, 26], sm(.82, 1, r) * .7); },
  spots: [
    S('otoe', '最前面的一排石枕', 2.75, -2.7, { h: 1.9, el: .60, st: [4.1, -4.7] }),
    S('oboard', '放在空地上的板子', 3.0, .5, { h: 1.5, el: .62, st: [4.2, 2.4] }),
    S('ojar', '架子上的瓶子', 3.2, 3.6, { h: 1.35, el: .54, st: [4.2, 5.4], dy: .15 })
  ],
  lights: [{ p: [0, 0, 0], c: [3.3, 3.0, 2.6], r: 6.2, on: (n, t, E) => E.mood === 'head' ? .85 : E.mood === 'red' ? .13 : 0 }],
  *build(g, h, w) {
    { const [x, z] = XZ(U + 1.4, C + .2); this.lights[0].p = [x, height(x, z) + 3.3, z]; }
    // 枕头缝里的碎玻璃和灰
    yield* shards(h, [U - 6, U + 6.6, C - 6.6, C + 6.6], 9000, 1500, (x, z, y, u, v) => top(u, v) < .16 && calm(u, v) > .5);
    yield* stones(g, [U - 6, U + 6.6, C - 6.6, C + 6.6], 7000, 700, (x, z, y, u, v) => top(u, v) < .10 && calm(u, v) > .6 && noise(u * .8, 6, v * .8) > .38, .03, .16, .45);
    // 前沿外头的老石头
    yield* stones(g, [U + 3, U + 6.8, C - 6.6, C + 6.6], 1800, 90, (x, z, y, u, v) => calm(u, v) > .7, .10, .30, .8);
    yield* scatter([U - 6, U + 6.4, C - 6.5, C + 6.5], 4200, 170, (x, z, y, u, v) => { if (calm(u, v) < .6) return 0; const q = rnd(), t = rr(.06, .85); h.when(t); if (q < .42) serpulid(h, x, z, 1.2); else if (q < .8) brittle(h, x, z, rr(.10, .22)); else { w.when(t); q < .93 ? polyp(h, w, x, z, rr(.035, .08), [182, 122, 108], [230, 190, 176]) : crinoid(h, w, x, z, .02, rr(.15, .24), [214, 160, 104]); w.when(); } return 1; }); h.when();
    snow(w, this, 460); yield* dust(h, this, 7400, (x, z, y, u, v) => calm(u, v) > .3 && top(u, v) < .06, .08); marker(h, U + 4.2, C - .8, 8);
  }
};
