// 倒立水母小时候：水螅体（细柄加杯子、一圈触手）、芽、杯口的盘、碟状幼体。全是一格一格摆的，根在原点，朝上长。
//   const p = polyp(L, g, { H: .4, n: 16, v: 0 })   H 高，n 触手最多几根，v 0 乳白 1 金褐 2 两样都有（用 p.brown(k) 慢慢变）
//   p.tent(k, n) 触手多长（0 没有，1 全长）、露几根；  p.disc(k) 杯口的盘长多大；  p.neck(k) 盘下的脖子勒多细；  p.sway(t) 轻轻摆
//   ephyra(L, g, R)  碟状幼体，.pulse(k)；  leafq(q, 长, 宽, sp, 颜色, 叶脉色) 一片平放的小叶子
import { K, noise, lerp, clamp, mix, sm, rr } from '../base.js';
import { grp, part, show, size } from './tool.js';
import { meter } from '../../engine/life/kit.js';
const B = K.BODY, T = Math.PI * 2;
export const WHITE = [226, 214, 206], WHITE2 = [188, 166, 172], GOLD = [238, 180, 78], GOLD2 = [190, 124, 42];
// 在一个盒子里一格一格地问颜色，只留露在外面的格子
export function vox(q, sp, [x0, x1, y0, y1, z0, z1], f, w = .56) {
  const M = new Map(), I = v => Math.round(v / sp); for (let i = I(x0); i <= I(x1); i++) for (let j = I(y0); j <= I(y1); j++) for (let k = I(z0); k <= I(z1); k++) { const c = f(i * sp, j * sp, k * sp); if (c) M.set(i + ',' + j + ',' + k, [i, j, k, c]); }
  for (const [i, j, k, c] of M.values()) if (![[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].every(([a, b, d]) => M.has((i + a) + ',' + (j + b) + ',' + (k + d)))) q.push(i * sp, j * sp + sp * .5, k * sp, 0, 1, 0, 1, 0, 0, sp * w, sp * w, ...c, 0, B, 0);
}
const rad = (t, H) => H * (t < .06 ? .115 : t < .42 ? .062 : lerp(.062, .235, sm(.42, .88, t)));
export function body(q, H, sp, v = 0) {
  const R = H * .26, c = v ? GOLD : WHITE, d = v ? GOLD2 : WHITE2; vox(q, sp, [-R, R, 0, H, -R, R], (x, y, z) => { const t = y / H, r = Math.hypot(x, z), W = Math.max(rad(t, H), sp * .8); if (r > W) return null; if (t > .84 && r < W - sp * 1.25 && !(r < H * .06 && t < .97)) return null; if (r < H * .06 && t > .84) return v ? [255, 232, 160] : [240, 150, 140]; if (t > .82 && r < W - sp * 1.1) return v ? [168, 100, 36] : [166, 130, 142]; if (t < .40) return v ? [250, 226, 176] : (t < .07 ? WHITE2 : WHITE); return noise(x * 26 + 3, y * 24, z * 26) > (v ? .55 : .62) ? d : c; });
}
// 第 i 根触手，沿着杯口往外弯
const ten = (q, H, sp, a, v, l = .46) => { const n = Math.round(H * l / sp), c = v ? [246, 206, 118] : [240, 234, 226]; for (let i = 0; i <= n; i++) { const f = i / n, r = H * (.20 + l * .92 * f), y = H * (.90 + .30 * Math.sin(f * 2.5)); q.push(Math.cos(a) * r, y, Math.sin(a) * r, 0, 1, 0, 1, 0, 0, sp * (.58 - .10 * f), sp * (.58 - .10 * f), ...(f > .86 ? (v ? [255, 246, 214] : [248, 176, 166]) : c), 0, B, 0); } };
const order = [0, 4, 8, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15]; export const ang = i => order[i] / 16 * T + .39;
// 不会动的一只，画进地上的云里
export const stillp = (q, x, y, z, H, v = 0, n = 8, sp = .026) => { q.in(x, y, z, rr(0, 6)); body(q, H, sp, v); for (let i = 0; i < n; i++) ten(q, H, sp, ang(i), v, rr(.38, .5)); q.out(); };
export function polyp(L, g, { H = .4, n = 16, v = 0, sp = Math.max(.011, Math.min(.024, H * .052)) } = {}) {
  const p = grp(g); p.H = H; p.w = grp(p); if (v !== 1) part(L, p.w, q => body(q, H, sp, 0), 2048); p.g = grp(p); if (v) part(L, p.g, q => body(q, H, sp, 1), 2048);
  const set = (h, w) => Array.from({ length: n }, (_, i) => { const o = grp(h); part(L, o, q => ten(q, H, sp, ang(i), w), 64); o.a = ang(i); return o; }); p.tw = v !== 1 ? set(p.w, 0) : []; p.tg = v ? set(p.g, 1) : [];
  p.k = 1; p.m = n; p.tent = (k, m = n) => { p.k = k; p.m = m; for (const l of [p.tw, p.tg]) l.forEach((o, i) => { const s = clamp(k * (i < Math.floor(m) ? 1 : i < m ? m % 1 : 0)); show(o, s > .06); const r = H * .20 * (1 - s); o.scale.set(Math.max(.05, s), 1, Math.max(.05, s)); o.position.set(Math.cos(o.a) * r, 0, Math.sin(o.a) * r); }); };
  p.sway = t => { for (const l of [p.tw, p.tg]) l.forEach((o, i) => { o.rotation.y = .10 * Math.sin(t * 1.3 + i * 1.7); }); p.rotation.z = .035 * Math.sin(t * .8 + H * 40); };
  p.brown = k => { show(p.w, k < .5); show(p.g, k >= .5); }; p.brown(v === 1 ? 1 : 0);
  p.d = grp(p, 0, H * 1.0, 0); if (v) { p.e = ephyra(L, p.d, H * .52); p.nk = grp(p.d, 0, -H * .10, 0); part(L, p.nk, q => vox(q, sp, [-H * .12, H * .12, 0, H * .10, -H * .12, H * .12], (x, y, z) => Math.hypot(x, z) < H * .12 ? [255, 226, 160] : null), 256); }
  p.disc = k => size(p.d, k); p.disc(0); p.neck = k => { if (p.nk) { p.nk.scale.x = p.nk.scale.z = Math.max(.1, k); } }; return p;
}
// 碟状幼体：一圈花瓣，尖上开口，中间一个短短的方嘴
export function ephyra(L, g, R = .16, sp = Math.max(.011, R * .10)) {
  const e = grp(g), one = (h, s) => part(L, h, q => { const n = Math.ceil(R / sp); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = i * sp, z = j * sp, r = Math.hypot(x, z) / R, a = Math.atan2(z, x), c = Math.abs(Math.cos(a * 4)); if (r > .56 + .46 * sm(.50, .72, c)) continue; if (r > .84 && c > .985) continue; const col = r < .20 ? [255, 250, 226] : r > .60 ? (r > .86 ? [255, 246, 216] : GOLD) : noise(x * 40, 2, z * 40) > .52 ? GOLD2 : [250, 208, 116]; q.push(x * (1 - .30 * s * Math.max(0, r - .5)), -s * Math.max(0, r - .42) * R * .95, z * (1 - .30 * s * Math.max(0, r - .5)), 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, ...col, 0, B, 0); } for (let y = 1; y < 4; y++) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) q.push(i * sp, -y * sp, j * sp, 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, 255, 240, 206, 0, B, 0); }, 1024);
  e.a = grp(e); one(e.a, .12); e.b = grp(e); one(e.b, .62); e.c = grp(e); one(e.c, 1); e.pulse = k => { show(e.a, k < .33); show(e.b, k >= .33 && k < .66); show(e.c, k >= .66); }; e.pulse(0); e.beat = t => { const f = t % 1; e.pulse(f < .15 ? f / .15 : f < .5 ? 1 - (f - .15) / .35 : 0); }; return e;
}
// 一片平放的叶子，长的一头朝 x
export function leafq(q, len, W, sp, c, rib, o = {}) { const n = Math.round(len / sp / 2), h = Math.round(W / sp / 2) + 1; for (let i = -n; i <= n; i++) for (let j = -h; j <= h; j++) { const x = i * sp, z = j * sp, t = (i + n) / (2 * n), w = W / 2 * Math.pow(Math.sin(3.1416 * clamp(t * .95 + .035)), .62); if (Math.abs(z) > w + sp * .2) continue; if (o.hole && noise(x * 9 + 2, 5, z * 9) > .72) continue; const r = Math.abs(j) < 1, v = Math.abs(((x * 7 - Math.abs(z) * 6 + 20) % 1) - .5) < .10, k = .90 + .2 * noise(x * 14, 3, z * 14), e = Math.abs(z) > w - sp ? .80 : 1, u = r ? rib : v ? mix(c, rib, .5) : c; for (const s of [0, 1]) q.push(x, (s ? -sp * .9 : 0) + (r ? sp * .3 : 0) + (o.curl || 0) * (z / (W / 2)) ** 2, z, 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, ...u.map(a => a * k * e * (s ? .82 : 1)), 0, B, 0); } for (let i = 0; i < 5; i++) q.push(-len / 2 - i * sp, 0, 0, 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, ...rib, 0, B, 0); }
// 立着的小牌子，上头一个数
export function card(L, g, n, x, y, z, H = .12, lean = 0, bg = [38, 44, 52]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => { for (let i = -W / 2; i <= W / 2; i += .012) for (let j = -H * .82; j <= H * .82; j += .012) { const e = Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014; q.push(i, j, 0, 0, 0, 1, 1, 0, 0, .0105, .0105, ...(e ? [226, 206, 160] : bg), 0, B, 0); } }, 2048); const d = meter(L.mesh, n, H, [255, 210, 96]); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
