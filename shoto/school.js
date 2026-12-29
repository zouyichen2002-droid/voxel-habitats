// 圆校舍：楼板、外墙、隔墙、两道旋梯、圆筒、天窗、烟囱。照设计图和实景照片搭，一块地只画自己边界里的那些。
import { K, rnd, noise, fbm, sm } from '../engine/splat.js';
import { lerp, mix } from '../engine/coast.js';
import { DEG, OU, OV, RO, RH, RC, RP, F1, F2, F3, FR, FL, TH, W7, P0, WALLS, pol, at, outR, hallR, slab, ringW } from './plan.js';
const Q = .70710678, S = .05, snap = x => (Math.floor(x / S + 1e-6) + .5) * S, inR = (u, v, R) => u > R[0] && u < R[1] && v > R[2] && v < R[3];
export const WHITE = [226, 228, 224], BUFF = [208, 196, 158], EARTH = [172, 154, 118], OLIVE = [190, 198, 164], CONC = [170, 166, 150], CUT = [204, 199, 190], STEEL = [146, 78, 60], GREEN = [76, 112, 92], SLATE = [120, 122, 116], SLAT = [150, 98, 60], TILE = [226, 214, 184], SHUT = [196, 180, 124];
// 放一格：中心在 (u, y, v)，面朝 (a, b, c)。kind 是材质，楼板用 K.HARD，跟地面一个亮度
export const put = (h, u, y, v, a, b, c, col, k = 1, s = .024, kind = K.BODY) => { const nx = (a + c) * Q, nz = (a - c) * Q, up = Math.abs(b) > .7; h.push((u + v) * Q, y, (u - v) * Q, nx, b, nz, up ? Q : -nz, 0, up ? Q : nx, s, s, col[0] * k, col[1] * k, col[2] * k, 0, kind, 0); };
const J = () => .96 + rnd() * .08;

/* ---------- 颜色 ---------- */
// 屋里的漆：下半截一楼浅绿、楼上奶黄（教室里是土黄），上半截白；掉漆的地方露出水泥。F 是这层楼面，room 是不是教室
export const paint = (s, y, F, q = 0, room = 0) => { const n = fbm(s * .9 + q, y * .9, F + q), f = noise(s * 5 + q, y * 5, F), d = y - F; let c = d < .12 ? [118, 140, 122] : d < 1.2 ? (F === F1 ? OLIVE : room ? EARTH : BUFF) : d < 1.27 ? [220, 206, 160] : WHITE; c = mix(c, [178, 174, 162], sm(.60, .66, n) * .9); c = mix(c, mix(c, [120, 112, 92], .6), sm(.55, .75, f) * .35); if (F === F1) { c = mix(c, [84, 90, 66], sm(.24, -.35, y + (f - .5) * .1) * .8); if (Math.abs(y - .16 + (n - .5) * .06) < .04) c = [112, 92, 64]; } return c; };
// 教室侧墙：一面靠着绿格子柜，一面是绿边的灰木板；柜子和木板上头是竖棱条板
const deco = (kind, s, y, F, L, q) => { const d = y - F, c = paint(s, y, F, q, 1); if (!kind) return c; const x = s / L; if (kind === 'board' && x > .16 && x < .84 && d > .9 && d < 2.12) { const e = Math.min(s - .16 * L, .84 * L - s, d - .9, 2.12 - d); return e < .06 ? GREEN : mix(SLATE, [146, 144, 134], sm(.4, .7, noise(s * .8, y * 6, q))); } if (kind && d > (kind === 'shelf' ? 1.5 : 2.12) && d < 3.0 && x > .06 && x < .94) return noise(s * 1.7 + q, y * .6, 3) > .66 ? [188, 172, 142] : Math.floor(s / .05) % 2 ? SLAT : SLAT.map(v => v * .72); return c; };
// 地面：一楼是淤泥；二楼一层灰土和碎玻璃，窗边长苔；三楼的苔铺成毯子；楼顶外圈是草，里头一圈浅水，中间是黑防水布和苔
export const floorC = (k, u, v) => { const [r, a] = pol(u, v), e = outR(a) - r, n = noise(u * 1.6, 3, v * 1.6), f = fbm(u * .7 + 4, k, v * .7), t = noise(u * 7, 5, v * 7); if (k === 1) return mix(mix([116, 100, 72], [84, 78, 56], sm(.35, .65, f)), [140, 124, 90], sm(.66, .8, n) * .6);
  if (k === 4) { const w = ringW(u, v); let c = e < 2.6 ? mix([150, 142, 92], [108, 120, 66], sm(.42, .64, f)) : mix([84, 82, 80], [70, 70, 70], sm(.4, .6, n)); if (e > 5) { c = mix(c, [112, 126, 70], sm(.50, .62, f) * .85); if (Math.abs((r % 1.5) - .75) < .03) c = c.map(q => q * .8); } return mix(c, a > WALLS[6] ? mix([122, 104, 70], [96, 88, 62], n) : mix([92, 88, 72], [80, 78, 62], n), w); }
  let c = mix([154, 144, 128], [120, 108, 94], sm(.38, .62, f)); if (t > .79) c = [198, 196, 188]; const m = k === 3 ? sm(6.0, 3.0, e + (f - .5) * 5) : sm(3.0, .9, e + (f - .5) * 3.4) * .8; return r > RH ? mix(c, mix([134, 150, 72], [96, 122, 58], sm(.4, .6, n)), m) : c; };
const ceilC = (u, v) => mix([176, 164, 142], [122, 108, 86], sm(.4, .65, fbm(u * .8, 7, v * .8)));

/* ---------- 楼板 ---------- */
function* plates(h, R) {
  const u0 = Math.max(R[0], OU - RO - .2), u1 = Math.min(R[1], OU + RO + .2), v0 = Math.max(R[2], OV - RO - .2), v1 = Math.min(R[3], OV + RO + .2);
  for (const [k, y] of [[2, F2], [3, F3], [4, FR]]) for (let u = snap(u0 + .01); u < u1; u += S) { yield; for (let v = snap(v0 + .01); v < v1; v += S) {
    const [r, a] = pol(u, v); if (!slab(k, r, a)) continue; put(h, u, y + .025, v, 0, 1, 0, floorC(k, u, v), J(), .024, K.HARD); put(h, u, y - TH + .075, v, 0, -1, 0, ceilC(u, v), .86);
    for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!slab(k, ...pol(u + p * S, v + q * S))) for (let j = y - TH + .125; j < y + .01; j += S) put(h, u, j, v, p, 0, q, CUT, J());
  } }
}
/* ---------- 直墙 ---------- */
// 从 A 到 B（[u, v]），厚 t，从 y0 到 top(s)。col(s, y, side) 给颜色，side 1 是走过去时右手外侧那面，-1 是另一面，0 在墙里头；返回空就是洞。mid(s, y) 为真才填墙心
function* wall(h, R, A, B, t, y0, top, col, mid = () => true) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), du = (B[0] - A[0]) / L, dv = (B[1] - A[1]) / L, nu = dv, nv = -du, N = Math.max(2, Math.round(t / .05)), D = Math.ceil(L / .044); if (Math.max(A[0], B[0]) < R[0] - .4 || Math.min(A[0], B[0]) > R[1] + .4 || Math.max(A[1], B[1]) < R[2] - .4 || Math.min(A[1], B[1]) > R[3] + .4) return;
  for (let i = 0; i < D; i++) { if (i % 6 === 0) yield; const s = (i + .5) / D * L, Y = top(s); for (let j = 0; j < N; j++) { const q = ((j + .5) / N - .5) * t, u = A[0] + du * s + nu * q, v = A[1] + dv * s + nv * q, side = j === N - 1 ? 1 : j === 0 ? -1 : 0; if (!inR(u, v, R)) continue;
    for (let y = y0 + .025; y < Y; y += S) { const last = y + S >= Y; if (!side && !last && !mid(s, y)) continue; const c = col(s, y, side); if (!c) continue; if (last) put(h, u, y, v, 0, 1, 0, CUT, J()); else put(h, u, y, v, nu * (side || 1), 0, nv * (side || 1), c, J()); } } }
}
// 钢窗：外框、中间一道横档、三道竖档，玻璃多半碎了。s0 到 s1，y0 到 y1，画在墙的正中。ok(u, v) 不成立的地方不画
const frame = (h, R, A, B, s0, s1, y0, y1, n = 4, glass = .3, ok = () => true) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), du = (B[0] - A[0]) / L, dv = (B[1] - A[1]) / L, nu = dv, nv = -du, ym = (y0 + y1) / 2 + .05, W = (s1 - s0) / n, P = (s, y, c) => { const u = A[0] + du * s, v = A[1] + dv * s; if (inR(u, v, R) && ok(u, v)) put(h, u, y, v, nu, 0, nv, c, J()); }, C = () => { const t = rnd(); return t < .16 ? [206, 160, 148] : t < .24 ? [112, 134, 150] : t < .5 ? [122, 64, 50] : STEEL; };
  for (let s = s0; s <= s1 + .01; s += .045) for (const y of [y0 + .025, ym, y1 - .025]) P(s, y, C()); for (let i = 0; i <= n; i++) for (let y = y0 + .05; y < y1; y += S) P(lerp(s0 + .02, s1 - .02, i / n), y, C());
  for (let i = 0; i < n; i++) for (const [a, b] of [[y0, ym], [ym, y1]]) { if (rnd() > glass) continue; const full = rnd() < .25, e0 = rnd() * 9; for (let s = s0 + i * W + .05; s < s0 + (i + 1) * W; s += .045) for (let y = a + .06; y < b - .03; y += S) { const e = Math.min(s - s0 - i * W, s0 + (i + 1) * W - s, y - a, b - y); if (full || e < .04 + .22 * noise(s * 4 + e0, y * 4, 1) ** 2) P(s, y, [196, 218, 220]); } } };

/* ---------- 外墙：十四块，每块三层窗。朝西的一块接过连廊，是三扇叠着的卷帘门 ---------- */
const PL = .50, SILL = .85, HEAD = 2.95, quadAt = (u, v) => { const a = pol(u, v)[1]; return a > 0 && a < 90 ? 1 : a <= 0 && a > -90 ? 2 : 3; };
function* facade(h, R) {
  for (let i = 0; i < 14; i++) {
    const a0 = P0 + W7 / 2 * (i - 10), a1 = a0 + W7 / 2, am = (a0 + a1) / 2, A = at(RO, a0), B = at(RO, a1), L = Math.hypot(B[0] - A[0], B[1] - A[1]), du = (B[0] - A[0]) / L, dv = (B[1] - A[1]) / L, kind = i === 10 ? 'shut' : i === 11 ? 'small' : 'win', w0 = kind === 'win' ? PL : kind === 'shut' ? 1.43 : 1.75, w1 = L - w0;
    const full = FR + .35, qs = s => quadAt(A[0] + du * s, A[1] + dv * s), storey = y => y < F2 ? F1 : y < F3 ? F2 : F3, inWin = (s, y) => { if (s < w0 || s > w1 || y > FR - .3) return false; const d = y - storey(y); return kind === 'shut' ? d > .02 && d < HEAD - .3 : d > SILL + (kind === 'small' ? .7 : 0) && d < HEAD; };
    const pier = s => s < PL || s > L - PL, top = s => { const q = qs(s); return q === 3 ? full : q === 2 ? (pier(s) ? F2 + 1.5 : F2 + SILL) : pier(s) ? 1.05 : F1 + SILL; };
    const out = (s, y) => { const st = noise(s * 3 + i * 7, y * .22, 2), g = fbm(s * .8 + i * 5, y * .5, 4), F = storey(y), d = y - F, tile = kind !== 'shut' && s > w0 && s < w1 && ((d < SILL && F > F1) || (F < F3 && d > 3.4)); let c;
      if (tile) { const row = Math.floor(y / .1), id = Math.floor(s / .2 + (row % 2) * .5), t = noise(id * 3.7 + i, row * 2.9, 5); c = t > .60 || g > .60 ? [238, 232, 214] : t < .30 ? [150, 128, 88] : TILE; if (Math.abs((y / .1) % 1) < .02) c = c.map(v => v * .9); } else { c = mix(CONC, [142, 139, 128], sm(.4, .66, g)); if (Math.abs(((y + 40) % 1.1) - .55) < .026) c = c.map(v => v * .78); }
      c = mix(c, [82, 78, 66], sm(.60, .74, st) * (tile ? .35 : .75)); if (y > FR - .5) c = mix(c, [96, 98, 74], sm(.42, .6, g) * .7); if (y < .35) c = mix(c, [104, 108, 78], sm(.35, .05, y + (g - .5) * .3) * .7); if (y < -.02) c = mix(c, [74, 78, 58], .7); return c; };
    yield* wall(h, R, A, B, .20, F1, top, (s, y, side) => { if (inWin(s, y)) return null; return side > 0 ? out(s, y) : side < 0 ? (y > FR - .05 ? CONC : paint(s + i * 3, y, storey(y), i, 1)) : CONC; }, (s, y) => inWin(s + .07, y) || inWin(s - .07, y) || inWin(s, y + .07) || inWin(s, y - .07) || y > FR - .1);
    // 柱子往外凸出两格
    const nu = Math.cos(am / DEG), nv = Math.sin(am / DEG); for (let s = .02; s < L; s += .044) { if (!pier(s)) continue; const Y = top(s), cut = qs(s) < 3; for (const q of [.125, .175]) { const u = A[0] + du * s + nu * q, v = A[1] + dv * s + nv * q; if (!inR(u, v, R)) continue; for (let y = F1 + .025; y < Y; y += S) { const last = y + S >= Y; put(h, u, y, v, last ? 0 : nu, last ? 1 : 0, last ? 0 : nv, last && cut ? CUT : out(s, y), J()); } } } yield;
    for (const F of [F1, F2, F3]) { const ok = (u, v) => { const q = quadAt(u, v); return q === 3 || (q === 2 && (F === F1 || (F === F2 && i === 4))) || (q === 1 && F === F1 && i === 7); }; if (kind === 'win') frame(h, R, A, B, w0, w1, F + SILL, F + HEAD, 4, .34, ok); else if (kind === 'small') frame(h, R, A, B, w0, w1, F + SILL + .7, F + HEAD, 2, .3, ok);
      else for (let s = w0; s < w1; s += .044) for (let y = F + .05 + (F === F2 ? .55 : 0); y < F + HEAD - .3; y += S) { const u = A[0] + du * s, v = A[1] + dv * s; if (!inR(u, v, R) || !ok(u, v)) continue; const t = noise(s * 5, y * 1.2, F), c = t > .60 ? [150, 96, 64] : SHUT; put(h, u, y, v, nu, 0, nv, c, Math.floor(y / .05) % 2 ? 1 : .82); } } yield;
  }
}

/* ---------- 隔墙和大厅的墙 ---------- */
function* rooms(h, R) {
  const [B3, B2, X2, X1, X0, , BR] = WALLS; // 三楼中间、三楼和二楼交界、二楼中间、二楼和一楼交界、一楼中间、（西边那道就在切口上）、楼顶交界
  // [角度, 楼面, 靠大厅那头多高, 靠外墙那头多高, 朝角度小那面画什么, 朝角度大那面画什么, 往哪边让开一点]
  const P = [[BR, F1, 9, 9, 'board', null, -.45], [BR, F2, 9, 9, 'shelf', null, -.45], [BR, F3, 9, 9, 'board', null, -.45], [B2, F2, 9, 9, null, 'shelf', .45], [B2, F3, 2.9, 9, 'shelf', 'board', 0], [X1, F1, 9, 9, null, 'shelf', .45], [X1, F2, 2.8, .9, null, null, 0], [X2, F2, 2.8, .9, null, 'board', 0], [X0, F1, 3.2, 1.35, null, 'board', 0], [P0, F1, 3.2, 1.35, 'shelf', null, 0], [B3, F3, 9, 9, 'board', null, 0], [179.6, F3, 9, 9, null, null, 0]];
  for (const [a, F, p, q, d1, d2, off] of P) { const b = a + off, A = at(hallR(a) - .1, b), B = at(outR(a) - .1, b), L = Math.hypot(B[0] - A[0], B[1] - A[1]), Y = F + FL - TH + .05; yield* wall(h, R, A, B, .10, F, s => Math.min(Y, F + lerp(p, q, s / L)), (s, y, side) => deco(side > 0 ? d1 : d2, s, y, F, L, a), () => false);
    // 立体的绿格子柜
    for (const [k, sd] of [[d1, 1], [d2, -1]]) if (k === 'shelf') { const du = Math.cos(b / DEG), dv = Math.sin(b / DEG), nu = dv * sd, nv = -du * sd, s0 = L * .16, s1 = L * .62; for (let s = s0; s < s1; s += .044) { yield; for (let y = F + .08; y < F + 1.46; y += S) { const x = (s - s0) / (s1 - s0) * 5, cell = Math.abs(x - Math.round(x)) * (s1 - s0) / 5 < .035, sh = Math.abs(((y - F - .08) / .275) - Math.round((y - F - .08) / .275)) * .275 < .03; for (const o of [.08, .13, .18, .23, .28]) { if (!cell && !sh && o > .1) continue; const u = A[0] + du * s + nu * o, v = A[1] + dv * s + nv * o; if (inR(u, v, R)) put(h, u, y, v, nu, 0, nv, cell || sh ? (F === F1 && y < .15 ? [84, 106, 78] : GREEN) : [50, 76, 62], J()); } } } } }
  // 大厅的七面墙：两头是门，中间一块小黑板（黑板面早没了，剩灰木板）
  for (let j = 0; j < 7; j++) for (const F of [F1, F2, F3]) { const a0 = P0 + W7 * (j - 5), A = at(RH - .1, a0), B = at(RH - .1, a0 + W7), L = Math.hypot(B[0] - A[0], B[1] - A[1]), ang = s => pol(lerp(A[0], B[0], s / L), lerp(A[1], B[1], s / L))[1], top = s => { const a = ang(s), Y = F + FL - TH + .05; if (F === F1) return a > 0 && a < 90 ? .45 : Y; if (F === F2) return a >= 0 && a < 90 ? -9 : a > -90 && a < 0 ? F2 + 2.2 : Y; return a > -90 && a < 90 ? -9 : a <= -90 ? F3 + .9 : Y; };
    yield* wall(h, R, A, B, .10, F, top, (s, y, side) => { const d = y - F, x = Math.min(s, L - s); if (x > .42 && x < 1.32 && d < 2.5) return x < .49 || x > 1.25 || (d > 2.0 && d < 2.07) || d > 2.43 ? GREEN : F === F1 && Math.abs(ang(s)) > 100 ? [34, 40, 40] : null; if (side > 0 && x > 1.55 && d > .8 && d < 1.95) return x < 1.61 || d < .86 || d > 1.89 ? GREEN : mix(SLATE, [150, 140, 116], sm(.45, .7, noise(s * 2, y * 2, j))); return paint(s + j * 5, y, F, j); }, () => false); }
}

/* ---------- 楼梯井：两道旋梯从大厅对着的两头起步，每层转半圈，23 级 ---------- */
const A0 = 90;
export const flight = (a, k) => { const t = (((A0 - a) % 180) + 180) % 180 / 180; return [t, F1 + FL * k + FL * Math.min(1, (Math.floor(t * 23) + 1) / 23), F1 + FL * k + FL * t]; };
export const HOLES = []; for (const [r, n, o] of [[1.36, 14, 0], [1.76, 20, .1], [2.14, 26, .05]]) for (let i = 0; i < n; i++) HOLES.push([r, (i / n + o) * 360 - 180, (i * 7 + n) % 11 === 0]);
function* core(h, R) {
  const u0 = Math.max(R[0], OU - RC - .3), u1 = Math.min(R[1], OU + RC + .3), v0 = Math.max(R[2], OV - RC - .3), v1 = Math.min(R[3], OV + RC + .3);
  for (let u = snap(u0 + .01); u < u1; u += S) { yield; for (let v = snap(v0 + .01); v < v1; v += S) { const [r, a] = pol(u, v), cu = (u - OU) / (r || 1), cv = (v - OV) / (r || 1); if (r > RC + .02) continue;
    // 白圆筒，里头是倒垃圾的井，每层一扇绿铁皮翻门
    if (r > RP - .1 && r < RP) for (let y = F1 + .025; y < FR - .2; y += S) { let q = 9; for (const k of [0, 1]) { const f = flight(a, k); if (y > f[2] - .4) q = y - f[2]; } let c = q > -.4 && q < .25 ? [150, 146, 138] : q < 1.2 ? BUFF : WHITE; const n = fbm(a * .05, y * .8, 6); c = mix(c, [186, 180, 164], sm(.6, .7, n) * .7); if (y > F3 + 1.6) c = mix(c, [142, 156, 96], sm(.60, .72, noise(a * .09, y * .3, 2)) * .6); if (y < .2) c = mix(c, [96, 100, 74], .75); for (const [b, e] of [[30, 1.35], [-34, 4.75], [48, 7.7]]) if (Math.abs(a - b) < 20 && Math.abs(y - e) < .40) c = Math.abs(a - b) > 15 || Math.abs(y - e) > .31 ? GREEN : [36, 38, 36]; if (Math.abs(y - (FR - 1.05)) < .03 || Math.abs(y - (FR - 1.3)) < .03) if (((a + 360) % 22.5) < 4) c = [44, 44, 44]; put(h, u, y, v, cu, 0, cv, c, J()); }
    // 踏步
    if (r >= RP && r < RC) for (const k of [0, 1]) { const f = flight(a, k), rim = r > RC - .12, lo = f[2] - .24, hi = rim ? f[2] + .22 : f[1]; for (let y = Math.max(F1, Math.floor(lo / S) * S) + .025; y < hi; y += S) { const last = y + S >= hi, n = noise(u * 6, k, v * 6); put(h, u, y, v, rim ? cu : 0, rim ? 0 : last ? 1 : -1, rim ? cv : 0, rim ? (y < .15 ? [112, 116, 88] : last ? [160, 156, 146] : WHITE) : last ? mix([172, 168, 158], [122, 110, 94], sm(.4, .62, n)) : y > f[1] - .13 ? [150, 144, 134] : [206, 200, 188], J()); } }
    // 顶上的圆盖：上面是褪色的红褐，底下是白天花板；约六十个圆孔里嵌着玻璃砖，有几块发橙
    if (r > RP - .1 && r < 2.5) { let g = 0; for (const [q, b, o] of HOLES) { const [x, y] = at(q, b); if (Math.hypot(u - x, v - y) < .105) g = o ? 2 : 1; } const c = g === 2 ? [244, 168, 80] : g ? [226, 236, 238] : mix([158, 108, 90], [128, 96, 78], sm(.45, .7, fbm(u * 1.4, 9, v * 1.4))); put(h, u, FR + .125, v, 0, 1, 0, g ? c : mix(c, [116, 124, 80], sm(.58, .72, noise(u * 1.8, 3, v * 1.8)) * .6), g ? 1.05 : J()); put(h, u, FR - .175, v, 0, -1, 0, g ? c : WHITE, 1); if (!g) { put(h, u, FR - .075, v, 0, 1, 0, WHITE); if (r > 2.42) for (const y of [-.125, -.025, .025, .075]) put(h, u, FR + y, v, cu, 0, cv, y > 0 ? [150, 104, 88] : WHITE, J()); } }
  } }
  // 大厅的七根内柱，站在隔墙的头上
  for (let j = 0; j < 7; j++) { const a = WALLS[j], [U, V] = at(RH - .16, a), ca = Math.cos(a / DEG), sa = Math.sin(a / DEG), q = a > 0 && a < 90 ? 1.0 : a > -90 && a < 0 ? F2 + 1.1 : a < -90 ? F3 + 1.0 : FR; if (!inR(U, V, [R[0] - .4, R[1] + .4, R[2] - .4, R[3] + .4])) continue; for (let y = F1 + .025; y < q; y += S) { if (Math.round(y / S) % 20 === 0) yield; const F = y < F2 ? F1 : y < F3 ? F2 : F3; for (let i = -5; i < 6; i++) for (let k = -5; k < 6; k++) { const e = Math.max(Math.abs(i), Math.abs(k)), last = y + S >= q; if (e < 5 && !last) continue; const p1 = i * .046, p2 = k * .046, u = U + ca * p1 - sa * p2, v = V + sa * p1 + ca * p2; if (!inR(u, v, R)) continue; const n = Math.abs(i) >= Math.abs(k) ? [ca * Math.sign(i), sa * Math.sign(i)] : [-sa * Math.sign(k), ca * Math.sign(k)]; put(h, u, y, v, last ? 0 : n[0], last ? 1 : 0, last ? 0 : n[1], last ? CUT : paint(i + k, y, F, j), J()); } } }
  // 铁栏杆：一根根竖铁条，从地面一直到顶。前面切开的那一瓣不画；起步和到顶的地方留个口
  for (let a = -178; a < 180; a += 7.5) { if (a > -4 && a < 94) continue; const [u, v] = at(RC - .06, a); if (!inR(u, v, R)) continue; yield; const lim = a >= 90 ? FR - TH : a <= -90 ? F3 + .95 : F3 - .1; for (const k of [0, 1]) { const f = flight(a, k); if (f[0] < .07 || f[0] > .93) continue; for (let y = f[2] + .22; y < Math.min(lim, k ? 99 : flight(a, 1)[2] - .24); y += S) put(h, u, y, v, (u - OU) / RC, 0, (v - OV) / RC, [84, 58, 48], J()); } }
}

/* ---------- 楼顶的方烟囱 ---------- */
export const CHIM = [10.9, 152];
function* top(h, R) {
  const [U, V] = at(...CHIM), a = CHIM[1], ca = Math.cos(a / DEG), sa = Math.sin(a / DEG); if (!inR(U, V, [R[0] - .5, R[1] + .5, R[2] - .5, R[3] + .5])) return; for (let y = FR - .025; y < FR + 1.75; y += S) { if (Math.round(y / S) % 8 === 0) yield; for (let i = -9; i < 10; i++) for (let k = -9; k < 10; k++) { const e = Math.max(Math.abs(i), Math.abs(k)); if (e < 9 && y < FR + 1.65) continue; if (e < 6) continue; const cap = y > FR + 1.55, z = cap ? .052 : .046, u = U + ca * i * z - sa * k * z, v = V + sa * i * z + ca * k * z, up = y + S >= FR + 1.75, n = Math.abs(i) >= Math.abs(k) ? [ca * Math.sign(i), sa * Math.sign(i)] : [-sa * Math.sign(k), ca * Math.sign(k)]; if (inR(u, v, R)) put(h, u, y, v, up ? 0 : n[0], up ? 1 : 0, up ? 0 : n[1], mix(cap ? [128, 126, 118] : CONC, [70, 66, 60], sm(.4, .7, noise(i * .3 + a, y * 2, k * .3)) * .8), J()); } }
}
export function* school(h, R) { if (R[0] > OU + RO + .3 || R[2] > OV + RO + .3 || R[3] < OV - RO - .3) return; yield* plates(h, R); yield* facade(h, R); yield* rooms(h, R); yield* core(h, R); yield* top(h, R); }
