// 水母毯和水道两块地合用的小东西：数字牌、白框、排位子、按地方挑颜色、挨着摆的一片会动的水母。
import { K, Cloud, noise, bell, arms, bx, ob, rr, C } from '../base.js';
import { meter } from '../../engine/life/kit.js';
import { S as ST } from '../../engine/splat.js';
import { grp, part, deco, show } from './tool.js';
import { cass, RATE } from './cass.js';
const B = K.BODY;
// 一块写数的小牌，.set(数)。lean 往后仰多少，俯看的时候要躺平一点
export function card(L, g, n, x, y, z, H = .12, lean = .8, bg = [38, 44, 52]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => { for (let i = -W / 2; i <= W / 2; i += .012) for (let j = -H * .82; j <= H * .82; j += .012) { const e = Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014; q.push(i, j, 0, 0, 0, 1, 1, 0, 0, .0105, .0105, ...(e ? [250, 238, 206] : bg), 0, B, 0); } }, 2048); const d = meter(L.mesh, n, H, [255, 210, 96]); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
// 数数用的白框，边长 s，四个角是橙的
export const square = (L, g, s, y = .10, w = .028) => part(L, g, q => { for (const e of [-1, 1]) { bx(q, 0, y, e * s / 2, s, w, w, [252, 250, 242], w * .5); bx(q, e * s / 2, y, 0, w, w, s, [252, 250, 242], w * .5); for (const f of [-1, 1]) bx(q, e * s / 2, y + .004, f * s / 2, w * 2.2, w * 1.4, w * 2.2, [240, 126, 52], w * .5); } }, 2048);
// 固定的随机数，每次打开都摆在一样的地方
export const dice = s => () => (s = s * 16807 % 2147483647) / 2147483647;
// 往 inside(x, z) 的地方塞圆，rs 从大到小；挤不下就算了。返回 [[x, z, r], …]
export function pack(rs, box, seed, gap = .96, inside = () => 1, P = []) { const d = dice(seed), A = P.slice(); for (const r of rs) for (let t = 0; t < 400; t++) { const x = box[0] + d() * (box[1] - box[0]), z = box[2] + d() * (box[3] - box[2]); if (!inside(x, z, r) || A.some(q => Math.hypot(q[0] - x, q[1] - z) < (q[2] + r) * gap)) continue; A.push([x, z, r]); break; } return A.slice(P.length); }
// 这一处的水母大多是什么颜色，跟 base.js 的 tone 对得上，只是没有那几只杂色的
export const hue = (u, v) => { const n = noise(u * .13 + 3, 8, v * .13); return n < .42 ? 4 : n < .52 ? 0 : n < .58 ? 1 : n < .64 ? 3 : 2; };
export const slowBy = R => R < .13 ? 1.15 : R < .2 ? 1 : R < .32 ? .8 : .6;
// 会动的一只，摆好就自己缩。sp 方块大小
export const jelly = (L, pid, [u, b, R, v], sp, up = 0) => deco(L, pid, [u, b], (g, d) => { const j = d.j = cass(L, g, { R, v, ...(sp ? { sp } : {}) }), k = slowBy(R) * (.85 + .3 * (Math.abs(u * 7.3 + b * 3.1) % 1)); j.root.rotation.y = u * 9 + b * 5; j.root.position.y = up; d.tick = E => { j.beat(E, RATE(E) * k); d.more?.(E); }; });
// 口腕张得比伞还宽的一只，凑近量的时候用。左右两半口腕分开做，s 从 0 到 1 就往两边拨开，露出中间的口盘
export function wide(L, g, { R, v, sp, k = 1.62, eggs = 0, dim = 1 }) {
  const root = grp(g), b = grp(root), a = grp(root), dark = c => dim < 1 ? [c[0] * dim * 1.08, c[1] * dim, c[2] * dim] : c, col = (q, i) => dark([q.f[i * ST + 11], q.f[i * ST + 12], q.f[i * ST + 13]]); part(L, b, q => { bell(q, R, v, sp); for (let i = 0; i < q.n; i++) { const c = col(q, i); for (let e = 0; e < 3; e++) q.f[i * ST + 11 + e] = c[e]; } }, 4096);
  const t = new Cloud(8192), M = new Map(); arms(t, R * k, v, sp); for (let i = 0; i < t.n; i++) { const o = i * ST, x = Math.round(t.f[o] / sp), y = Math.round(t.f[o + 1] * .62 / sp), z = Math.round(t.f[o + 2] / sp); M.set(x + ',' + y + ',' + z, [x, y, z, col(t, i)]); }
  const h = [-1, 1].map(e => { const o = grp(a); o.e = e; part(L, o, q => { for (const [x, y, z, c] of M.values()) if (x < 0 ? e < 0 : e > 0) q.push(x * sp, y * sp, z * sp, 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, ...c, 0, B, 0); }, 8192); return o; });
  const d = grp(root), j = { root, b, a, d, R, ph: Math.random(), s: 0 }; part(L, d, q => { for (let x = -R * .56; x <= R * .56; x += sp) for (let z = -R * .56; z <= R * .56; z += sp) { const f = Math.hypot(x, z) / (R * .55), t = Math.atan2(z, x); if (f > 1) continue; q.push(x, 0, z, 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, ...dark(f > .84 ? [255, 240, 206] : Math.cos(t * 4) > .75 && f > .3 ? [176, 128, 84] : [226, 188, 138]), 0, B, 0); } for (let i = 0; i < eggs; i++) { const f = Math.sqrt((i + .5) / eggs), t = i * 2.4; ob(q, Math.cos(t) * f * R * .34, sp + R * .22 * (1 - f * f), Math.sin(t) * f * R * .34, sp * 1.1, sp, sp * 1.1, i % 4 ? [255, 252, 238] : [250, 220, 170], sp * .8); } }, 2048);
  j.pulse = q => { const s = j.s; b.scale.set(1 - .18 * q, 1 + .9 * q, 1 - .18 * q); a.scale.set(1 - .10 * q, 1, 1 - .10 * q); a.position.y = R * (.04 + .16 * q) + .012; for (const o of h) { o.position.x = o.e * R * .56 * s; o.rotation.z = -o.e * .30 * s; } show(d, s > .05); d.position.y = R * .30; }; j.pulse(0);
  j.beat = (E, rate) => { j.ph += E.dt * rate / 60; if (j.ph > 1) j.ph -= 1; const f = j.ph, q = f < .16 ? f / .16 : f < .55 ? 1 - (f - .16) / .39 : 0; j.pulse(q * q * (3 - 2 * q)); return q; }; return j;
}
export { RATE, cass, C };
