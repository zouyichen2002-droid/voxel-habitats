// 动物共用的部分：几种身体的画法，把它们放到石头上、水里的办法，和每一帧的更新。每块地有谁写在旁边的文件里。
import * as THREE from 'three';
import { Cloud, K, S as ST, rnd, rr, sm, noise, setSeed } from '../splat.js';
import { CFG } from '../cfg.js';
import { SPOTS, XZ, UV, height, normal, pool, lerp } from '../coast.js';

export const V = (...a) => new THREE.Vector3(...a), UP = V(0, 1, 0), G = () => new THREE.Group(), damp = (r, dt) => 1 - Math.exp(-r * dt);
export const turn = (a, b, k) => { const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * k; };
export const m = (c, d = c, o = {}) => ({ c, d, k: K.BODY, grain: .1, f: 14, ...o });
export const dist = (p, c) => p.on ? Math.hypot(p.x - c.x, p.z - c.z) : 9, any = (a, b) => a + (b - a) * Math.random();

/* ---------- 模型 ---------- */
export function anemone(R, H, body, disc, tip, rings) {
  const c = new Cloud(1024), T = K.TENT, sp = Math.max(.0058, R * .10);
  for (let y = sp / 2; y < H; y += sp) { const r = R * (.60 + .16 * Math.sin(y / H * 3.1)), n = Math.round(6.283 * r / sp); for (let i = 0; i < n; i++) { const a = (i + rnd() * .3) / n * 6.283, x = Math.cos(a), z = Math.sin(a), k = (i % 2 ? .84 : 1.06) * (.7 + .4 * y / H); c.push(x * r, y, z * r, x, .15, z, -z, 0, x, sp * .62, sp * .62, body[0] * k, body[1] * k, body[2] * k, 0, T, 0); } }
  for (let r = sp * .7; r < R * .66; r += sp) { const n = Math.max(3, Math.round(6.283 * r / sp)); for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = Math.cos(a), z = Math.sin(a), k = r < R * .17 ? .38 : (Math.round(a * 8) % 2 ? .86 : 1.05); c.push(x * r, H - .10 * R + r * .12, z * r, 0, 1, 0, 1, 0, 0, sp * .62, sp * .62, disc[0] * k, disc[1] * k, disc[2] * k, 0, T, 0); } }
  rings.forEach(([n, r0, L, up], q) => { for (let i = 0; i < n; i++) { const a = (i + q * .5 + rr(-.18, .18)) / n * 6.283, l = L * R * rr(.85, 1.12), S = Math.max(4, Math.round(l / sp / .85)), x = Math.cos(a), z = Math.sin(a), u = up + rr(-.12, .12); for (let j = 0; j < S; j++) { const s = (j + .5) / S, r = R * r0 + l * s * Math.cos(u), y = H + l * (s * Math.sin(u) - s * s * .38), w = sp * (1.02 - .42 * s), k = .66 + .5 * s, t = sm(.72, .86, s), C = [0, 1, 2].map(i => lerp(disc[i] * k, tip[i], t)); c.push(x * r, y, z * r, x * .3, .9, z * .3, x * Math.cos(u), Math.sin(u) - s * .7, z * Math.cos(u), l / S * .72, w, C[0], C[1], C[2], 0, T, s); } } });
  return c;
}
export function star(L, col, dot) {
  const c = new Cloud(2048), sp = .0066;
  for (let q = 0; q < 5; q++) { const a = q * 1.2566 + rr(-.13, .13), bend = rr(-.35, .35), l = L * rr(.9, 1.08); for (let s = sp / 2; s < l; s += sp) { const f = s / l, w = L * (.27 - .175 * f) * (f > .93 ? .7 : 1), h = w * .62, aa = a + bend * f * f, x = Math.cos(aa) * s, z = Math.sin(aa) * s, n = Math.max(3, Math.round(w * 2.9 / sp)); for (let i = 0; i < n; i++) { const b = (i + .5) / n * Math.PI, u = Math.cos(b), v = Math.sin(b), nx = -Math.sin(aa) * u, nz = Math.cos(aa) * u, d = (i === n >> 1 && Math.round(s / sp) % 2 === 0) || rnd() < .09, k = (.72 + .34 * v) * rr(.94, 1.06), C = d ? dot : col; c.push(x + nx * w, v * h + .002 + (d ? .0015 : 0), z + nz * w, nx, v, nz, Math.cos(aa), 0, Math.sin(aa), sp * .84, sp * .84, C[0] * k, C[1] * k, C[2] * k, 0, K.TENT, Math.max(.001, f)); } } }
  return c;
}
export function urchin(r) {
  const c = new Cloud(2048); c.in(0, r * .75, 0).ball(r * .84, r * .62, r * .84, m([46, 28, 54], [70, 40, 76]), .0085); c.out(); const n = 125;
  for (let i = 0; i < n; i++) { const y = 1 - 1.32 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996 + rr(-.1, .1), x = Math.cos(a) * q, z = Math.sin(a) * q, l = r * rr(1.0, 1.45), S = 7; for (let j = 0; j < S; j++) { const s = (j + .5) / S, k = .75 + .5 * s; c.push(x * (r + l * s), r * .75 + y * (r * .72 + l * s), z * (r + l * s), x, y, z, x, y, z, l / S * .75, .0052 - .0026 * s, 132 * k, 78 * k, 152 * k, 2, K.TENT, Math.max(.01, s)); } }
  return c;
}
export function snail(c, r, col, band, mt = K.BODY) { // 螺壳：一串越来越小的球绕着轴往上叠
  let y = r * .7, q = r, a = 0; const n = r < .017 ? 11 : 22; for (let i = 0; i < n; i++) { const f = i / n, d = r * .52 * (1 - f); q = r * (1 - f * .88) * .78; const C = i % 4 === 0 ? band : col; c.in(Math.cos(a) * d, y, Math.sin(a) * d).ball(q, q * .82, q, m(C, C.map(v => v * .82), { k: mt }), Math.max(.0052, r * .24)); c.out(); a += 18.7 / n; y += r * 1.6 / n * (1 - f * .3); }
}
// 把做好的模型整个放大 k 倍，每一片也跟着变大（只改 .scale 的话片还是原来那么大，会露出缝来）
export const big = (c, k) => { for (let i = 0; i < c.n; i++) for (const j of [0, 1, 2, 9, 10]) c.f[i * ST + j] *= k; return c; };
// 玻璃箱子里点着灯：里头的东西自己发亮，不管太阳照不照得到
export const lit = (c, k = .55) => { for (let i = 0; i < c.n; i++) { const o = i * ST; c.f[o + 11] *= k; c.f[o + 12] *= k; c.f[o + 13] *= k; c.f[o + 14] = 2; c.f[o + 15] = K.GLOW; } return c; };
// 竖着的一面玻璃：T 是它在哪（u、底有多高 y），v 是正中间，p 是从哪儿凑近看。on 把玻璃上的 (x 往右, y 往上, z 朝镜头) 换成世界上的位置，at 是手指正指着玻璃上的哪儿
export const pane = (T, v, p) => ({ on(x, y, z = 0) { const a = XZ(T.u, v); return [a[0] + (x + z) * .70711, T.y + y, a[1] + (z - x) * .70711]; }, at(E) { const [u, w] = UV(E.pt.x, E.pt.z); return [w - v, (E.pt.y ?? (p.dep === undefined ? p.rim : p.rim - .12)) + (T.u - u) * Math.tan(p.el) - T.y]; } });
// 小数码管：n 个数字，每个高 H。set('73') 换字，写成空的就全灭
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }, BAR = { a: [0, 1, 1], b: [.5, .75, 0], c: [.5, .25, 0], d: [0, 0, 1], e: [-.5, .25, 0], f: [-.5, .75, 0], g: [0, .5, 1] };
export function meter(mesh, n, H, col = [255, 124, 64]) {
  const c = new Cloud(256), W = H * .54, ids = []; for (let i = 0; i < n; i++) for (const k in BAR) { const [x, y, flat] = BAR[k]; for (let j = -1; j < 2; j++) { ids.push([i, k]); c.push((i - (n - 1) / 2) * H * .84 + x * W + (flat ? j * W * .26 : 0), y * H + (flat ? 0 : j * H * .13), 0, 0, 0, 1, flat ? 1 : 0, flat ? 0 : 1, 0, flat ? W * .24 : H * .13, H * .062, ...col, 2, K.GLOW); } }
  const m = mesh(c), S = m.geometry.attributes.aS, s0 = S.array.slice(); let now; const set = t => { t = String(t).padStart(n); if (t === now) return; now = t; ids.forEach(([i, k], q) => { const on = SEG[t[i]]?.includes(k); S.array[q * 4] = on ? s0[q * 4] : 0; S.array[q * 4 + 1] = on ? s0[q * 4 + 1] : 0; }); S.needsUpdate = true; }; set(''); return { m, set };
}
// 一根细线：腿、须、鳍条
export function strand(c, p, w, col, k = K.BODY, st = .0062) { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), S = Math.max(1, Math.round(l / st)); d.normalize(); for (let j = 0; j < S; j++) { const t = (j + .5) / S, q = .85 + rnd() * .3; c.push(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), 0, 1, 0, d.x, d.y, d.z, l / S * .75, w, col[0] * q, col[1] * q, col[2] * q, 0, k, 0); } } }
// 直接改网格里每一片的位置、方向、大小、颜色。浏览器里方向存成整数，测试里是小数。off() 全藏起来
export const parts = M => { const a = M.geometry.attributes; return { P: a.aPos.array, T: a.aT.array, S: a.aS.array, C: a.aC.array, s0: a.aS.array.slice(), q: a.aT.array instanceof Int8Array ? 127 : 1, off() { for (let i = 0; i < this.S.length; i += 4) this.S[i] = this.S[i + 1] = 0; }, up(...k) { for (const n of k) a[n].needsUpdate = true; } }; };
// 放大镜：一圈铜边，里头一块深色的底，正面朝 +z。看小东西的时候画在它前面
export function lens(mesh, R, col = [20, 50, 58]) {
  const g = G(), d = new Cloud(1024), o = new Cloud(512), N = Math.round(420 * (R / .158) ** 2); for (let j = 0; j < N; j++) { const r = Math.sqrt((j + .5) / N), a = j * 2.39996, k = rr(.94, 1.06) * (1.25 - .55 * r); d.push(Math.cos(a) * r * R, Math.sin(a) * r * R, 0, 0, 0, 1, 1, 0, 0, .0158, .0150, col[0] * k, col[1] * k, col[2] * k, 2, K.GLOW, 0); }
  for (const [r, s, k] of [[R + .006, .0088, 1], [R + .014, .0080, .72]]) { const n = Math.round(608 * R); for (let j = 0; j < n; j++) { const a = j / n * 6.2832; o.push(Math.cos(a) * r, Math.sin(a) * r, .004, Math.cos(a) * .4, Math.sin(a) * .4, .9, -Math.sin(a), Math.cos(a), 0, .0085, s, 198 * k, 152 * k, 84 * k, 0, K.BODY, 0); } }
  for (const [a, l] of [[2.2, .9], [2.5, .5]]) for (let j = 0; j < 7; j++) o.push(Math.cos(a + j * .035) * R * .86, Math.sin(a + j * .035) * R * .86, .006, 0, 0, 1, -Math.sin(a), Math.cos(a), 0, .006, .0026, 150 * l, 190 * l, 190 * l, 2, K.GLOW, 0); g.add(mesh(d), mesh(o)); return g;
}
// 手指当温度计：一根细杆，杆头一块小黑牌，写着指尖那一点几度。temp(u, v) 不在水里就给 0；k 按那一处镜头的大小来；read 返回旁边那行字
export function gauge(L, pid, k, temp, read, tap) {
  const { mesh } = L, dark = m([30, 32, 36], [40, 42, 46]), cream = m([214, 204, 178], [180, 168, 142]), g = G(), a = new Cloud(128), b = new Cloud(1024), p = L.by[pid], card = G(), Z = .36 * k; rod(a, [[0, 0, Z], [-.026, .062, Z], [-.052, .125, Z]], .0062, [150, 62, 46]); a.in(0, 0, Z).ball(.0085, .0095, .0085, m([224, 60, 40]), .005).out(); b.in(-.085, .120, -.004).box(.176, .108, .010, cream, .0115).out().in(-.085, .127, .002).box(.156, .094, .010, dark, .0115).out();
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832; b.push(-.026 + Math.cos(a) * .0085, .198 + Math.sin(a) * .0085, .013, 0, 0, 1, 1, 0, 0, .0042, .0036, 255, 124, 64, 2, K.GLOW, 0); }
  const st = mesh(big(a, k)), d = meter(mesh, 2, .062 * k); card.add(mesh(big(b, k))); d.m.position.set(-.098 * k, .143 * k, .013 * k + .02); card.add(d.m); card.position.z = Z; g.add(st, card); g.traverse(o => o.layers.set(2)); g.rotation.set(-p.el, Math.PI / 4, 0, 'YXZ'); g.visible = false; L.scene.add(g); // 往镜头这边挪了一截，免得被坡挡住；不投影子
  const c = L.probe(pid, (x, z, c, E) => { const [u, v] = UV(x, z), T = temp(u, v, E), low = (u - p.u) * Math.sin(p.el) < -.20 * p.h; g.visible = T > 0; g.position.set(x, E.pt.y ?? p.rim, z); st.rotation.z = low ? 2.3 : 0; card.position.set(low ? -.010 * k : 0, low ? -.330 * k : 0, Z); d.set(T > 0 ? Math.round(T) : ''); return read(T, u, v, c, E) || ''; }, tap); c.off = () => { g.visible = false; }; return c;
}
// 贴在竖面上的细线（玻璃箱里的根、架子上的绳）：面朝镜头，正着竖也画得出来
export function rod(c, p, w, col, st = .007) { for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), S = Math.max(1, Math.round(l / st)); d.normalize(); for (let j = 0; j < S; j++) { const t = (j + .5) / S, q = rr(.92, 1.08); c.push(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), 0, .3, 1, d.x, d.y, d.z, l / S * .8, w, col[0] * q, col[1] * q, col[2] * q, 0, K.BODY, 0); } } }
export function crabParts(s, col, dark, claw) {
  const body = new Cloud(1024), L = [new Cloud(512), new Cloud(512)]; body.in(0, .017 * s, 0).ball(.030 * s, .012 * s, .024 * s, 0, .0054, (x, y, z) => y > 0 && Math.sin(z * 9 + x * 2) > .15 ? m(dark) : m(col)); body.out();
  for (const q of [-1, 1]) { strand(body, [[q * .018 * s, .014 * s, .018 * s], [q * .034 * s, .017 * s, .032 * s], [q * .016 * s, .016 * s, .046 * s]], .0048 * s, claw); body.in(q * .018 * s, .017 * s, .046 * s).ball(.0088 * s, .007 * s, .011 * s, m(claw, claw.map(v => v * .8)), .0048); body.out(); body.push(q * .009 * s, .026 * s, .022 * s, 0, .4, .9, 1, 0, 0, .0030, .0036, 24, 20, 22, 0, K.BODY); for (let i = 0; i < 4; i++) { const a = .55 - i * .42, x = q * Math.cos(a), z = Math.sin(a), l = s * (i === 1 || i === 2 ? 1.1 : .92); strand(L[(i + (q > 0)) % 2], [[x * .024 * s, .015 * s, z * .018 * s], [x * .046 * l, .030 * l, z * .044 * l], [x * .070 * l, .001, z * .062 * l]], .0040 * s, i % 2 ? col : dark); } }
  return [body, ...L];
}

/* 鸟：身子朝 +z，脚底在原点。返回可以动的几段：身子、头、两只翅膀（收起来时藏着）、两条腿
   len w h 身子的长宽高；tilt 胸口抬多高；leg 腿长；tail 尾巴长；nk 脖子 [往上, 往前]；r 头；bill 嘴长；span 一只翅膀多长；chord 翅膀多宽 */
export function bird(mesh, o) {
  if (o.k) { for (const q of ['len', 'w', 'h', 'leg', 'tail', 'curve', 'r', 'bill', 'span', 'chord']) o[q] = (o[q] || 0) * o.k; o.nk = o.nk.map(v => v * o.k); }
  const { len, w, h, leg, back, belly, sp = .008 } = o, l = len / 2, B = m(back), D = m(o.back2 || back), W = m(belly), t = o.tilt || 0, ct = Math.cos(t), st = Math.sin(t), root = G(), body = G(), head = G(), b = new Cloud(4096), hd = new Cloud(1024); body.position.y = leg; root.add(body);
  b.in(0, h * .85, 0, 0, -t).ball(w, h, l, 0, sp, (x, y, z) => { const p = y + (noise(z * 4 + 9, y * 4, x * 4 + 3) - .5) * .5; return p < (o.line ?? -.15) ? W : noise(z * 10, x * 8, y * 5 + 7) > .56 ? D : B; }); for (let i = -2; i <= 2; i++) strand(b, [[i * .20 * w, h * .1, -l * .7], [i * .36 * w, h * (o.tailUp || .05), -l - o.tail]], sp * 1.25, i % 2 ? o.back2 || back : o.tailC || back, K.BODY, sp); b.out(); body.add(mesh(b));
  const [ny, nz] = o.nk, N = Math.max(3, Math.ceil(Math.hypot(ny, nz) / (sp * 1.3))); head.position.set(0, h * .85 + st * l * .82, ct * l * .82); for (let i = 0; i <= N; i++) { const f = i / N, r = lerp(Math.min(w, h) * .72, o.r * .8, sm(0, 1, f)), z = nz * f + (o.curve || 0) * Math.sin(f * 6.28), n = Math.round(6.283 * r / sp); for (let k = 0; k < n; k++) { const a = (k + rnd() * .4) / n * 6.283, C = Math.sin(a) < -.1 - (o.front || 0) ? (o.throat || belly) : back, q = rr(.9, 1.1); hd.push(Math.cos(a) * r, ny * f, z + Math.sin(a) * r * -1, Math.cos(a), .2, -Math.sin(a), 0, 1, 0, sp * .9, sp * .8, C[0] * q, C[1] * q, C[2] * q, 0, K.BODY, 0); } }
  hd.in(0, ny, nz + (o.curve ? 0 : o.r * .3)).ball(o.r, o.r * .92, o.r * 1.2, 0, sp * .8, (x, y, z) => y < -.1 && z > -.2 ? m(o.throat || belly) : m(o.cap || back)); strand(hd, [[0, 0, o.r * .9], [0, -o.bill * .06, o.r * .9 + o.bill * .7], [0, -o.bill * (o.hook || .1), o.r * .9 + o.bill]], sp * .62, o.billC, K.BODY, sp * .7); for (const q of [-1, 1]) hd.push(q * o.r * .82, o.r * .22, o.r * .42, q, .2, .3, 0, 1, 0, sp * .42, sp * .42, ...(o.eye || [16, 14, 14]), 0, K.BODY, 0); hd.out(); head.add(mesh(hd)); body.add(head);
  const wings = [-1, 1].map(q => { const c = new Cloud(2048), g = G(), S = o.span, nu = Math.round(S / sp / 1.15); for (let i = 0; i < nu; i++) { const s = (i + .5) / nu, ch = o.chord * (s < .55 ? 1 : 1 - .45 * ((s - .55) / .45) ** 2) * (1 - .14 * Math.abs((s * 15) % 1 - .5) * 2), nv = Math.round(ch / sp / 1.1); for (let j = 0; j < nv; j++) { const f = (j + .5) / nv; if (!o.lead && s > .62 && f > .45 && Math.floor(s * 26) % 2) continue; const C = o.wing ? o.wing(s, f) : f > .55 || s > .8 ? o.back2 || back : back, k = rr(.9, 1.1); c.push(q * s * S, .02 * Math.sin(s * 3.1) * S, (.25 - f) * ch + (o.lead ? o.lead(s) : -.10 * s * s) * S, 0, 1, 0, 1, 0, 0, sp * .95, sp * .95, C[0] * k, C[1] * k, C[2] * k, 0, K.BODY, 0); } } g.position.set(q * w * .75, h * .85 + h * .5 * ct + st * l * .35, ct * l * .35); g.add(mesh(c)); g.visible = false; body.add(g); return g; });
  const legs = [-1, 1].map(q => { const c = new Cloud(256), g = G(); strand(c, [[0, h * .1, 0], [0, -leg * .5, -leg * .08], [0, -leg + .002, 0]], sp * .5, o.legC, K.BODY, sp * .7); for (const a of [-.5, 0, .5]) strand(c, [[0, -leg + .003, 0], [Math.sin(a) * leg * .3 * (o.foot || 1), -leg + .003, Math.cos(a) * leg * .3 * (o.foot || 1)]], sp * .42, o.legC, K.BODY, sp * .7); g.position.set(q * w * .42, leg, 0); g.add(mesh(c)); root.add(g); return g; });
  return { root, body, head, wings, legs };
}

/* ---------- 一群动物 ---------- */
// kit：scene 放到哪；mesh(片) 做成不动的网格；soft(片) 做成会弯的网格，带 uOpen uBend uWag 三个旋钮
export function makeLife(kit, names) {
  const all = [], U = {}, POKE = {}, by = Object.fromEntries(SPOTS.map(p => [p.id, p])), q0 = new THREE.Quaternion(), inv = new THREE.Quaternion();
  const L = {
    all, U, POKE, by, mesh: kit.mesh, soft: kit.soft, scene: kit.scene,
    add(type, pid, x, z, r, o = {}) { const c = { type, pid, x, z, r, root: G(), yaw: rr(0, 6.28), lift: 0, y: 0, n: V(0, 1, 0), name: names[type], ...o }; L.sit(c); kit.scene.add(c.root); c.root.visible = false; c.zone = L.zone; all.push(c); return c; },
    // 贴着地面坐好。flat：0 完全顺着坡，1 总是水平
    sit(c, flat = 0) { c.y = c.at ? c.at(c.x, c.z) : height(c.x, c.z); if (c.at) c.n.copy(UP); else c.n = normal(c.x, c.z, .04).lerp(UP, flat).normalize(); c.root.position.set(c.x, c.y, c.z).addScaledVector(c.n, c.lift); c.root.quaternion.setFromUnitVectors(UP, c.n).multiply(q0.setFromAxisAngle(UP, c.yaw)); },
    // 摊得开的大家伙：按四周 e 米远的高低摆平，再抬高 up
    lay(c, e, up = 0) { const h = (a, b) => height(c.x + a, c.z + b); c.y = (h(e, 0) + h(-e, 0) + h(0, e) + h(0, -e) + h(0, 0) * 2) / 6; c.n.set(h(-e, 0) - h(e, 0), e * 2, h(0, -e) - h(0, e)).normalize(); c.root.position.set(c.x, c.y + up, c.z); c.root.quaternion.setFromUnitVectors(UP, c.n).multiply(q0.setFromAxisAngle(UP, c.yaw)); },
    // 贴在桩子侧面：桩子中心 x z、粗 r，在 y 那么高，朝 a 那边（0 是朝镜头）；H 是它自己多长，用手指的时候对着它的头
    side(c, x, z, r, y, a, H, up = .52) { const [dx, dz] = XZ(Math.cos(a), Math.sin(a)); c.n.set(dx * .86, up, dz * .86).normalize(); c.x = x + dx * r * .9; c.z = z + dz * r * .9; c.y = y; c.root.position.set(c.x, y, c.z); c.root.quaternion.setFromUnitVectors(UP, c.n); c.h = c.n.y * H; c.x += c.n.x * H; c.z += c.n.z * H; return c; },
    // 从 (a,b) 往外一圈圈找第一个满足条件的位置
    find(pid, a, b, ok) { const p = by[pid]; for (let i = 0; i < 1400; i++) { const r = .00182 * i, q = i * 2.39996, [x, z] = XZ(p.u + a * p.ru + Math.cos(q) * r, p.v + b * p.rv + Math.sin(q) * r), y = height(x, z); if (ok(pool(x, z) - y, normal(x, z, .04).y, y, x, z)) return [x, z]; } return XZ(p.u + a * p.ru, p.v + b * p.rv); },
    floor: (lo, hi, n = .86) => (d, ny) => d > lo && d < hi && ny > n, far: (list, r) => (x, z) => list.every(c => Math.hypot(c.x - x, c.z - z) > r + c.r),
    local: (c, x, y, z) => V(x, y, z).applyQuaternion(inv.copy(c.root.quaternion).invert()),
    okFloor(x, z, y0) { const y = height(x, z), l = pool(x, z); return l - y > .05 && normal(x, z, .04).y > .78 && Math.abs(y - y0) < .07; },
    step(c, to, v, dt, side) { const dx = to[0] - c.x, dz = to[1] - c.z, l = Math.hypot(dx, dz); if (l < v * dt + .004) { c.x = to[0]; c.z = to[1]; return true; } c.x += dx / l * v * dt; c.z += dz / l * v * dt; c.yaw = turn(c.yaw, Math.atan2(dx, dz) + (side || 0), damp(12, dt)); return false; }
  };
  /* 手指当探头用：蹲在 pid 那儿，手指指到哪里，旁边就写出那一点的读数。read(x, z, c, E) 返回要写的字，没有就不写；tap(E) 是点了一下；off() 是手指拿开了 */
  L.probe = (pid, read, tap) => L.add('probe', pid, ...XZ(by[pid].u, by[pid].v), .3, { weak: 1, name: '', read, tap, hidden: true });
  U.probe = (c, E) => { const on = E.pt.on && E.me.focus?.id === c.pid; c.hidden = !on; if (!on) c.off?.(); c.name = on ? c.read(E.pt.x, E.pt.z, c, E) || '' : ''; }; POKE.probe = (c, E) => c.tap?.(E, c);
  const { step, sit, okFloor } = L; let stir = 0;
  // 好几块地都用得上的行为
  L.flee = (c, E) => { let best = null, bd = -1; for (let i = 0; i < 40; i++) { const a = Math.random() * 6.28, r = .3 + Math.random() * .6, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; if (!okFloor(x, z, c.y)) continue; const d = Math.hypot(x - E.pt.x, z - E.pt.z) - Math.random() * .3; if (d > bd) { bd = d; best = [x, z]; } } if (!best) return; c.to = best; c.fast = 1; c.gone = 1; E.rip(c.x, c.z, .6); E.blip(300, .07, 900); };
  return {
    all, L,
    *populate(z) { setSeed(77 + z.i); L.zone = z; for (const _ of z.life(L)) yield; },
    // (cu, cv)：镜头对着的地方。看不见的不用算
    update(E, cu, cv) {
      // 夜里搅动海水会发光：蹚几步，或者用手指划几下
      if (CFG.glowNote && E.night > .8 && stir <= 40) { stir += E.wade === E.t ? 9 : E.pt.on && E.pt.v > .6 && E.lvl(E.pt.x, E.pt.z) > height(E.pt.x, E.pt.z) + .02 ? 1 : 0; if (stir > 40) E.see(CFG.glowNote); }
      for (const c of all) { const on = !!c.zone.shown && Math.abs((c.x - c.z) * .70711 - cv) < (c.wide || 11) && Math.abs((c.x + c.z) * .70711 - cu) < (c.wide || 10); if (on) { c.sub = E.lvl(c.x, c.z) - c.y; U[c.type](c, E); } const vis = on && !c.hidden; if (c.root.visible !== vis) c.root.visible = vis; if (c.extra && c.extra.visible !== on) c.extra.visible = on; }
    },
    poke: (c, E) => POKE[c.type]?.(c, E)
  };
}
