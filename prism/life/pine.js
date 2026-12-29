// 松树和热地两块地共用的小模型：死松树、小松树、热地的草、数字牌。底在 y = 0，朝镜头是 +z。
import { K, rr, noise, lerp, clamp, bx, ob } from '../base.js';
import { meter } from '../../engine/life/kit.js';
import { grp, part, line, reveal, show, kids } from './kin.js';
const B = K.BODY;
export const WHITE = [248, 244, 234], GREY = [166, 154, 142], GREY2 = [128, 118, 108], HOT = [116, 186, 190];
export const P1 = (q, x, y, z, r, c, n = [0, 1, 0]) => q.push(x, y, z, ...n, n[1] ? 1 : 0, n[1] ? 0 : 1, 0, r, r, ...c, 0, B, 0);
// 死松树的枝：[高低 0 到 1, 朝哪边, 多长]
export const ARMS = n => Array.from({ length: n }, (_, i) => { const f = lerp(.34, .96, i / (n - 1)); return [f, i % 2 ? 1 : -1, (.36 - .24 * f) * (i % 3 ? 1 : .7), ((i * .37) % 1 - .5) * .5]; });
export const armPts = (H, [f, s, l, z]) => { const y = H * f, L = l * H; return [[0, y, 0], [s * L * .55, y + L * .10, z * L * .5], [s * L, y + L * .02, z * L]]; };
export function snag(L, g, H = 1, o = {}) {
  const a = grp(g), r = o.r || .034, S = o.sock ?? .28, A = ARMS(o.n || 9); part(L, a, q => { for (let y = 0; y < H; y += .016) { const f = y / H, w = r * (1.25 - .85 * f); ob(q, 0, y, 0, w, .012, w, (Math.floor(y / .016 + 3 * noise(y * 9, 2, 1)) % 7) ? GREY : GREY2, .014); } for (const e of A) line(q, armPts(H, e), r * .30, GREY2, .012); }, 4096);
  a.sock = reveal(part(L, a, q => { for (let y = 0; y < S; y += .014) for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283, w = r * 1.55; if (y > S * (.80 + .2 * Math.sin(i * 2.7))) continue; P1(q, Math.cos(t) * w, y + .006, Math.sin(t) * w, .0125, WHITE, [Math.cos(t), 0, Math.sin(t)]); } }, 1024), .08); a.sock(o.white ?? 1); a.H = H; return a;
}
// 活的小松树：杆、绿针叶、变红的针叶
export function tree(L, g, H = .7, o = {}) {
  const a = grp(g), r = o.r || .024, n = Math.max(4, Math.round(H * 13)); part(L, a, q => { for (let y = 0; y < H * .97; y += .016) { const w = r * (1.2 - .8 * y / H); ob(q, 0, y, 0, w, .012, w, GREY, .014); } }, 2048);
  const leaf = (d, c) => reveal(part(L, a, q => { for (let i = n; i >= 0; i--) { const f = lerp(o.low ?? .26, 1, i / n), R = H * .27 * (1.10 - f) + .014; for (let j = 0; j < 9 + R * 170; j++) { const t = j * 2.4 + i, k = Math.sqrt(((j * .618) % 1)) * R, s = .84 + .32 * ((j * .37 + i * .21) % 1); P1(q, Math.cos(t) * k, H * f - k * .30 + d + H * .035 * Math.sin(j * 5.3), Math.sin(t) * k, .015, c.map(v => v * s)); } } }, 4096), .12);
  a.green = leaf(0, [66, 128, 66]); a.red = leaf(.002, [190, 92, 48]); a.red(0); a.H = H; return a;
}
export function card(L, g, n, x, y, z, H = .10, lean = 0, bg = [44, 50, 56], fg = [255, 210, 96]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => { for (let i = -W / 2; i <= W / 2; i += .012) for (let j = -H * .82; j <= H * .82; j += .012) { const e = Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014; P1(q, i, j, 0, .0105, e ? [232, 214, 172] : bg, [0, 0, 1]); } }, 2048); const d = meter(L.mesh, n, H, fg); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
// 热地的草：短而宽的尖叶贴地一圈，中间几根细秆，顶上一团小穗。wilt(k) 蔫下去、变枯
export function dich(L, g, s = .3, o = {}) {
  const a = grp(g), one = (c, dr = 0) => { const p = grp(a); part(L, p, q => { const N = o.n || 11; for (let i = 0; i < N; i++) { const t = i * 2.4 + .4, l = s * (.55 + .4 * ((i * .37) % 1)), up = (.35 + .75 * ((i * .618) % 1)) * (dr ? .55 : 1), W = s * .075; for (let j = 0; j < l / .011; j++) { const f = j / (l / .011), w = W * Math.sin(Math.min(1, f * 2.2 + .25) * 1.57) * (1 - f * f * .9), d = l * f; for (let e = -1; e <= 1; e++) { if (w < .010 && e) continue; const u = e * w * .75, X = Math.cos(t) * d * .8 - Math.sin(t) * u, Z = Math.sin(t) * d * .8 + Math.cos(t) * u; P1(q, X, .014 + Math.max(o.hang ? -9 : 0, d * up - d * f * (dr ? .95 : .42)), Z, .0105, (e ? c[0] : c[1]).map(v => v * (.84 + .28 * f))); } } }
    if (o.head !== 0) for (let i = 0; i < 3; i++) { const t = i * 2.1 + .8, h = s * (1.15 + .2 * i), x = Math.cos(t) * s * .16, z = Math.sin(t) * s * .16; if (dr) { line(q, [[0, 0, 0], [x * .6 + s * .1, h * .4, z * .6], [x + s * .6, h * .22, z]], .0095, c[0], .012); for (let j = 0; j < 6; j++) ob(q, x + s * (.55 + .05 * j), h * (.22 - .035 * j), z + .012 * (j % 2), .012, .012, .012, c[2], .011); continue; } line(q, [[0, 0, 0], [x * .6, h * .6, z * .6], [x, h, z]], .0085, c[0], .012); for (let j = 0; j < 9; j++) { const e = j * 2.4; ob(q, x + Math.cos(e) * s * .13 * (1 - j / 12), h + (j - 3) * s * .034, z + Math.sin(e) * s * .13 * (1 - j / 12), .012, .012, .012, c[2], .011); } } }, 4096); return p; };
  a.g = one([[104, 156, 66], [150, 192, 96], [206, 178, 110]]); a.b = one([[156, 112, 62], [188, 146, 84], [150, 104, 66]], 1); a.wilt = k => { show(a.g, k < .5); show(a.b, k >= .5); for (const p of [a.g, a.b]) { p.scale.y = 1 - (k < .5 ? .8 * k : 0); } }; a.wilt(0); return a;
}
export const dots = (L, g, n, r, c) => kids(L, g, n, (q, i) => ob(q, 0, 0, 0, r, r, r, typeof c === 'function' ? c(i) : c, Math.max(.0095, r * .8)), 48);
// 平平的一块颜色，格子大小 .02。f(x, z) 给颜色，空就不画；按 ord 从小到大露出来
export const sheet = (L, g, w, d, f, ord = x => x, y = 0, sp = .02) => { const P = []; for (let x = -w / 2; x <= w / 2; x += sp) for (let z = -d / 2; z <= d / 2; z += sp) { const c = f(x, z); if (c) P.push([ord(x, z), x, z, c]); } P.sort((a, b) => a[0] - b[0]); return reveal(part(L, g, q => { for (const [, x, z, c] of P) P1(q, x, (typeof y === 'function' ? y(x, z) : y), z, sp * .56, c); }, 8192), .06); };
// 冬天席子上盖了一层偏绿的，比地面高一点；放在席子上的东西跟着垫高，不然脚会被埋住
export const perch = (c, E) => { c.root.position.y = c.y + (E.dial < .33 || E.dial > .75 ? .05 : 0); };
