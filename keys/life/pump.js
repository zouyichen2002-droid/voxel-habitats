// 抽泥水、晒太阳、睡觉这三块水母地共用的东西：慢拍子、往上走的水、数字牌、玻璃盆、一地同色的水母。
import { C, K, XZ, height, inR, inSpot, blocks, crowd, tone, still, ob, bx, rr, rnd, lerp, clamp, sm, JEL } from '../base.js';
import { deco, seg, reveal } from './tool.js';
import { grp, part, kids, line, show } from './kin.js';
import { meter } from '../../engine/life/kit.js';
import { cass, RATE } from './cass.js';
export { C, K, cass, RATE, deco, seg };
const B = K.BODY;
// 另外两种颜色：5 是深水里又暗又褐的那种，6 是在树荫里住久了的
JEL[5] = { bell: [88, 76, 54], ray: [162, 146, 108], arm: [92, 82, 50], fr: [54, 52, 32], pad: [112, 142, 66] }; JEL[6] = { bell: [122, 78, 46], ray: [206, 178, 136], arm: [128, 76, 40], fr: [66, 36, 18], pad: [186, 138, 82] };
// 缩一下总是那么快，慢下来的是两下中间停的那段。返回现在缩了多少
export const beat = (j, E, rate, amp = 1) => { if (rate <= .5) { j.kk = (j.kk || 0) * .92; j.pulse(j.kk); return j.kk; } j.ph += E.dt * rate / 60; if (j.ph >= 1) { j.ph %= 1; j.n++; } const f = j.ph * 60 / rate / 1.03, k = f < .16 ? f / .16 : f < .60 ? 1 - (f - .16) / .44 : 0, s = k * k * (3 - 2 * k) * amp; j.kk = s; j.pulse(s); return s; };
// 一地水母，八成是一个颜色，靠近边上换成公共的颜色。P0 是已经占了的地方 [[u, 离中线, R]]
export function* strew(h, S, R, k, v, P0 = [], dens = 1, gap = .56) {
  const c = C(k), P = P0.map(([u, b, r]) => [u, c + b, r * 1.15]); let q = 0;
  for (let b = R[2] + gap / 2; b < R[3]; b += gap) { if (++q % 3 === 0) yield; for (let u = R[0] + gap / 2; u < R[1]; u += gap) {
    const U = u + rr(-.45, .45) * gap, V = b + rr(-.45, .45) * gap, e = Math.min(U - R[0], R[1] - U, V - R[2], R[3] - V); if (V < -48.2 || U > 19.9 || rnd() > crowd(U, V) * dens) continue; const [x, z] = XZ(U, V); if (height(x, z) > -.62) continue;
    const r = rnd() < .24 ? rr(.34, .44) : rnd() < .66 ? rr(.22, .31) : rr(.13, .18); if (inSpot(S, U, V, 1.05 + r) || blocks(S, U, V, .24) || P.some(([a, d, w]) => Math.hypot(a - U, d - V) < (r + w) * .98)) continue;
    P.push([U, V, r]); still(h, x, z, r, rnd() * 2.2 > e || rnd() < .16 ? tone(U, V) : v); } }
}
// 会动的一片。wisp 是头顶上往上走的碎屑
export const herd = (L, pid, list, o = {}) => { for (const [u, b, R, v] of list) deco(L, pid, [u, b], (g, d) => {
  const j = cass(L, g, { R, v, sp: Math.max(.026, R * .13) }); j.root.rotation.y = rr(0, 6); const f = R < .2 ? 1 : R < .32 ? .8 : .6, w = .85 + .3 * (Math.abs(u * 7.3 + b * 3.1) % 1), V = C(L.zone.k) + b, W = o.wisp && R > .24 && !inSpot(L.zone.spots, u, V, 1.9) && !blocks(L.zone.spots, u, V, 1.2) ? wisp(L, g, R, o.wisp) : null; d.tick = E => { const r = (o.rate || RATE)(E) * f * w; beat(j, E, r); W?.go(E, r / 40); }; }); };
// 一股往上走的水：几团碎屑轮着往上，越高散得越开
export function wisp(L, g, R, c = [[122, 88, 58], [92, 66, 46], [164, 134, 84]], H = .8, n = 5) { const a = kids(L, g, n, (q, i) => { for (let j = 0; j < 7; j++) { const e = j * 2.4 + i, r = R * .55 * Math.sqrt((j + .5) / 7); ob(q, Math.cos(e) * r, .05 * (j % 4) - .06, Math.sin(e) * r, .012, .011, .012, c[(i + j) % c.length], .013); } }, 64); a.t = rnd(); a.go = (E, k = 1) => { a.t += E.dt * .16 * k; for (const o of a) { const f = (a.t + o.i / n) % 1; o.position.set(.03 * Math.sin(f * 5 + o.i), R * .5 + H * f, .02 * Math.cos(f * 4)); o.scale.setScalar(Math.max(.05, Math.min(1, f * 8) * (.7 + .9 * f) * (f > .82 ? (1 - f) / .18 : 1))); o.rotation.y = f * 2 + o.i; } }; return a; }
// 一颗颜色从泥面上爬进伞边、穿过口腕、往上走的路。f 从 0 到 1，a 是从哪边来
export const flow = (f, a, R, H, r0 = R * 1.9) => { if (f < .40) { const q = f / .40; const r = lerp(r0, R * 1.02, q); return [Math.cos(a) * r, .025 + .02 * q, Math.sin(a) * r]; } if (f < .55) { const q = (f - .40) / .15, r = lerp(R * 1.02, R * .42, q); return [Math.cos(a) * r, lerp(.045, R * .66, q), Math.sin(a) * r]; } const q = (f - .55) / .45, u = Math.sin(a * 91.7) * 437.5, w = u - Math.floor(u), t = Math.min(1, q * 4), r = R * lerp(.42, .10 + .50 * w + .25 * q, t), e = a + q * (1.2 + 5 * (w - .5)); return [Math.cos(e) * r, lerp(R * .66, H, q), Math.sin(e) * r]; };
// 泥里的水：从 (x, -d) 被吸到伞肚子底下，从伞边冒出来，再往上
export const seep = (f, a, R, H, x, d, z) => { if (f < .42) { const q = f / .42, s = q * q * (3 - 2 * q); return [lerp(x, x * .15, s), lerp(-d, -.015, s), z]; } if (f < .56) { const q = (f - .42) / .14; return [lerp(x * .15, Math.cos(a) * R * 1.06, q), .02, lerp(z, Math.abs(Math.sin(a)) * R * .8 , q)]; } const q = (f - .56) / .44, u = Math.sin(a * 91.7) * 437.5, w = u - Math.floor(u), r = R * lerp(1.06, .12 + .5 * w, Math.min(1, q * 2.4)); return [Math.cos(a + q) * r, lerp(.03, H, q), Math.abs(Math.sin(a + q)) * r]; };
// 一条实心的颜色，正面朝镜头，底在 y = 0
export const fill = (q, w, h, z, c, sp = .0125) => { const n = Math.max(1, Math.round(w / sp)), m = Math.max(1, Math.round(h / sp)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) for (const d of [0, .012]) q.push((i + .5 - n / 2) * sp, (j + .5) * sp, z + d, 0, 0, 1, 1, 0, 0, sp * .98, sp * .98, ...c, 0, B, 0); };
export const beads = (L, g, n, r, col) => kids(L, g, n, (q, i) => ob(q, 0, 0, 0, r, r, r, Array.isArray(col[0]) ? col[i % col.length] : col, Math.max(.010, r * .8)), 32);
// 写数的小牌
export function card(L, g, n, x, y, z, H = .12, lean = 0, bg = [38, 44, 52], fg = [255, 210, 96]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => { for (let i = -W / 2; i <= W / 2; i += .012) for (let j = -H * .82; j <= H * .82; j += .012) { const e = Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014; q.push(i, j, 0, 0, 0, 1, 1, 0, 0, .0105, .0105, ...(e ? [226, 206, 160] : bg), 0, B, 0); } }, 2048); const d = meter(L.mesh, n, H, fg); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
// 圆盆：一圈高起来的白边，盆底淡色
export const basin = (L, g, R, H = .10, c = [240, 242, 236], d = [206, 224, 224]) => { const o = grp(g); part(L, o, q => { const sp = .02, n = Math.ceil(R / sp) + 1; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const r = Math.hypot(i, j) * sp; if (r > R + .012) continue; if (r > R - .022) for (let y = sp / 2; y < H; y += sp) q.push(i * sp, y, j * sp, 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, ...(y > H - sp ? c : c.map(v => v * .86)), 0, B, 0); else q.push(i * sp, .012, j * sp, 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, ...d, 0, B, 0); } }, 8192); return o; };
// 温度计：一根白板，中间一条红的。set(0 到 1)。H 多高
export const thermo = (L, g, x, y, z, H = .7, c = [226, 66, 48]) => { const o = grp(g, x, y, z); part(L, o, q => { bx(q, 0, -.05, -.03, .13, H + .10, .02, [246, 242, 230], .016); }, 4096); part(L, o, q => { for (let i = 0; i <= 6; i++) for (let j = 0; j < (i % 3 ? 2 : 3); j++) q.push(.054 - j * .011, .05 + (H - .08) * i / 6, .004, 0, 0, 1, 1, 0, 0, .0062, .0062, 70, 66, 70, 0, B, 0); }, 64); part(L, o, q => ob(q, -.018, .0, .016, .042, .042, .026, c, .013), 128); const b = grp(o, -.018, .02, .006); const up = reveal(part(L, b, q => fill(q, .05, H - .04, .006, c), 1024), .04); o.set = f => up(clamp(f)); return o; };
// 一只小瓶
export const vial = (L, g, c, x = 0, z = 0, y = 0) => { const o = grp(g, x, y, z); part(L, o, q => { q.in(0, 0, 0).cyl(.055, .055, .13, { c, d: c.map(v => v * .85), k: B, grain: .04, f: 9 }, .014).out(); q.in(0, .13, 0).cyl(.028, .028, .05, { c: [236, 240, 238], d: [210, 220, 220], k: B, grain: .02, f: 9 }, .013).out(); ob(q, 0, .20, 0, .034, .026, .034, [70, 60, 66], .014); }, 1024); return o; };
