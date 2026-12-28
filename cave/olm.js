// 洞螈。片是照着伸直的身子摆的，每一片记着自己长在身子的哪一截；每一帧按中线重新摆一遍，
// 所以身子能弯成 S 形，波能从头走到尾，肚皮贴着地面起伏，四只脚各自踩在脚底下那块石头上。
import { Cloud, K, noise, rnd, sm } from '../engine/splat.js';
import { V, damp } from '../engine/life/kit.js';
import { loft } from '../engine/life/swim.js';
import { height, clamp } from '../engine/coast.js';
const dk = (c, k) => c.map(v => v * k), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), TAU = 6.28319;
export function olm(L, col = [220, 160, 146], o = {}) {
  const c = new Cloud(8192), sp = o.sp || Math.max(.0050, L * .0092), R = L * (o.r || .034), y0 = R * 1.02, T0 = .70, at = [], w = [], leg = [];
  const mark = (t, k = 0, l = 0) => { while (at.length < c.n) { at.push(t < 0 ? clamp(.5 - c.f[(at.length) * 20 + 2] / L) : t); w.push(k); leg.push(l); } };
  // 身子：吻是方的、扁的，像压扁的铲子，腮后面最宽，脖子收一下；尾巴两侧扁
  const wide = t => t < .125 ? R * (.66 + .16 * sm(0, .016, t) + .44 * sm(.03, .092, t) - .30 * sm(.096, .125, t)) : t < T0 ? R * (.96 + .08 * sm(.13, .3, t) - .06 * sm(.5, T0, t)) : R * (.98 - .84 * sm(T0, .96, t)) * (1 - .5 * sm(.97, 1, t));
  const tall = t => t < .125 ? R * (.20 + .16 * sm(0, .02, t) + .42 * sm(.02, .11, t)) : t < T0 ? R * (.78 + .20 * sm(.12, .24, t)) : R * (.98 - .52 * sm(T0, 1, t)) * (1 - .6 * sm(.975, 1, t));
  const edge = t => R * .62 * sm(T0 - .02, .80, t) * Math.sqrt(Math.max(0, 1 - sm(.93, 1.004, t))), mid = t => t < .125 ? R * (.52 + .46 * sm(.01, .125, t)) : y0 + edge(t) * .72;
  const gut = o.dark ? [120, 104, 98] : [150, 96, 92], pale = mix(col, [236, 206, 194], .5);
  loft(c, L * .5, L, t => [wide(t), tall(t), mid(t)], (t, v, x) => {
    if (o.nick && Math.abs(t - .925) < .016 && v > .1) return null;
    let q = mix(col, pale, sm(.1, -.8, v)); if (o.dark) q = dk(q, .74 + .42 * noise(t * 34, v * 3, x * 2 + 5));
    q = mix(q, gut, (o.dark ? .3 : .62) * sm(.16, .24, t) * sm(.64, .54, t) * sm(.75, .25, Math.abs(v - .30)) * sm(.30, .56, noise(t * 13, v * 1.4, x + 9))); // 肚子里隐约看得见的一点深色
    if (t > .2 && t < T0) q = dk(q, 1 - .13 * sm(.30, .08, Math.abs((t * 46) % 1 - .5)) * sm(1, .3, Math.abs(v - .1))); // 体侧一道道的肋沟
    if (t < .02 && v < .05 && v > -.4) q = dk(q, .82); return q;
  }, sp, { fat: 1.02 }); mark(-1);
  // 吻端是一块方的平面，补上
  for (let i = -4; i <= 4; i++) for (let j = -1; j <= 1; j++) c.push(i / 4.6 * wide(0), mid(0) + j * tall(0) * .55, L * .5 + sp * .1, i * .12, .25 + j * .2, 1, 1, 0, 0, sp * 1.0, sp * .8, ...dk(col, j ? 1 : .86), 0, K.TENT, 0); mark(0);
  // 尾鳍：上下两道薄边，尾梢圆
  const n = Math.round(L * .31 / (sp * .8)); for (const s of [1, -1]) for (let i = 0; i < n; i++) { const t = T0 - .01 + (i + .5) / n * .312, e = edge(Math.min(t, 1)), h = tall(Math.min(1, t)), m = Math.max(1, Math.ceil(e / (sp * .75))); if (o.nick && s > 0 && Math.abs(t - .925) < .018) continue; for (let j = 0; j < m; j++) { const y = mid(Math.min(1, t)) + s * (h * .9 + (j + .5) / m * e), q = mix(col, [240, 204, 192], .35 + .5 * j / m); if (y < .001) continue; for (const d of [-1, 1]) c.push(d * R * .05, y, L * (.5 - t), d, .35 * s, 0, 0, .3 * s, -1, sp * .95, sp * .7, ...dk(q, .93 + .1 * rnd()), 0, K.TENT, 0); } } mark(-1);
  if (o.nick) { for (let j = 0; j < 7; j++) for (const s of [-1, 1]) c.push(0, mid(.925) + R * (.05 + j * .09), L * (.5 - .925 + s * .016 * (.3 + j / 8)), 1, .3, 0, 0, 1, 0, sp * .7, sp * .6, 176, 92, 84, 0, K.TENT, 0); mark(.925); }
  // 外鳃：颈后左右各三束，一根弯的梗，两边是细丝
  const G0 = o.gill || [204, 44, 42], G1 = mix(G0, [240, 120, 108], .45), gl = L * (o.dark ? .050 : .066);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const up = .50 + .34 * i, back = .50 + .22 * i, l = gl * (1 - .10 * Math.abs(i - 1)), P = t => [s * (R * .74 + l * (.92 - .16 * i) * t), mid(.12) + R * (.12 + .26 * i) + l * (up * t - .42 * t * t), L * (.385 - .006 * i) - l * back * t * (.5 + .5 * t)], fw = Math.max(.0022, L * .0042);
    for (let j = 0; j <= 9; j++) { const t = j / 9, p = P(t), q = P(t + .1); c.push(...p, 0, .8, .4, q[0] - p[0], q[1] - p[1], q[2] - p[2], l * .10, fw * (1.25 - .5 * t), ...mix(G0, G1, t * .5), 0, K.TENT, .1 + .7 * t); if (j < 2) continue; const len = l * .34 * Math.sin(.5 + 2.3 * t); for (const e of [-1, 1]) for (let m = 1; m <= 3; m++) { const f = m / 3; c.push(p[0] + s * len * f * .45 - e * s * len * f * .30, p[1] + len * f * (e > 0 ? .55 : -.10), p[2] - e * len * f * .85, 0, .8, .45, s * .45 - e * s * .3, .2, -e * .85, len * .20, fw * .8, ...dk(mix(G0, G1, f), .92 + .16 * rnd()), 0, K.TENT, .15 + .75 * t); } } } mark(.118);
  // 腿：细，前三趾后两趾。w 从肩到脚是 0 到 1，脚踩到哪由下面的 swim 定
  let id = 0; const F = []; for (const [t0, toes, l] of [[.205, 3, .076], [.655, 2, .066]]) for (const s of [-1, 1]) { id++; const z0 = L * (.5 - t0), f = t0 < .4 ? 1 : -1, A = [s * R * .80, y0 * .80, z0], B = [s * (R + L * l * .52), y0 * .98, z0 - f * L * .014], D = [s * (R + L * l * .92), .004, z0 + f * L * .012]; F.push([D[0], D[2], t0]);
    const put = (P, Q, r0, r1, k0, k1, n = 9, C = col) => { for (let j = 0; j < n; j++) { const t = (j + .5) / n; for (const [nx, ny, nz, dx, dy] of [[0, 1, 0, 0, .45], [s, .3, 0, .45, 0], [-s * .3, .3, 1, -.2, 0]]) { const r = r0 + (r1 - r0) * t; c.push(P[0] + (Q[0] - P[0]) * t + s * dx * r, P[1] + (Q[1] - P[1]) * t + dy * r, P[2] + (Q[2] - P[2]) * t, nx, ny, nz, Q[0] - P[0], Q[1] - P[1], Q[2] - P[2], Math.hypot(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]) / n * .95, r, ...dk(C, .92), 0, K.TENT, 0); mark(t0, k0 + (k1 - k0) * t, id); } } };
    put(A, B, L * .0115, L * .0085, 0, .45); put(B, D, L * .0085, L * .0065, .45, 1); for (let i = 0; i < toes; i++) { const q = (i - (toes - 1) / 2) * .62; put(D, [D[0] + s * L * .021 * Math.cos(q), .003, D[2] + f * L * .006 + L * .021 * Math.sin(q)], L * .0050, L * .0032, 1, 1, 4, pale); } }
  if (o.eye) { for (const s of [-1, 1]) { c.push(s * wide(.045) * .72, mid(.045) + tall(.045) * .92, L * .455, s * .45, .85, .2, 1, 0, 0, L * .021, L * .021, 20, 15, 18, 0, K.TENT, 0); c.push(s * wide(.045) * 1.06, mid(.045) + tall(.045) * .3, L * .455, s, .2, .1, 0, 0, 1, L * .020, L * .018, 20, 15, 18, 0, K.TENT, 0); } mark(.045); }
  c.rig = { L, R, at: Float32Array.from(at), w: Float32Array.from(w), leg: Uint8Array.from(leg), F, S: L * (o.bend ?? .10), hand: rnd() < .5 ? -1 : 1, ph0: rnd() * .9 - .2 }; return c;
}
/* 每一帧：a 是摆多大（米），w 是摆多快。没人动它的时候也有一点点。脚只在挪地方的时候迈 */
const N = 48, X = new Float32Array(N + 2), Y = new Float32Array(N + 2), Q = new Float32Array(N + 2), Zc = new Float32Array(N + 2), H = new Float32Array(9), FX = new Float32Array(5), FY = new Float32Array(5), FZ = new Float32Array(5), p = V();
export function swim(c, mesh, g, E) {
  const { L, at, w, leg, F, S, hand, ph0 } = g, geo = mesh.geometry.attributes, A = geo.aPos, B = geo.aN, D = geo.aT; g.p0 ||= A.array.slice(); g.n0 ||= B.array.slice(); g.t0 ||= D.array.slice(); c.a ??= .012; c.w ??= .8;
  g.ph = (g.ph || 0) + E.dt * c.w; g.a = damp1(g.a ?? 0, Math.min(c.a, L * .085), E.dt); const mv = Math.hypot(c.x - (g.x ?? c.x), c.z - (g.z ?? c.z)) / Math.max(E.dt, .001); g.x = c.x; g.z = c.z; g.go = damp1(g.go || 0, mv > .01 && mv < 1 ? 1 : 0, E.dt); g.step = (g.step || 0) + E.dt * 5.2 * g.go;
  const xc = t => hand * S * sm(.02, .42, t) * Math.sin(TAU * 1.12 * t + ph0) * (1 - .35 * g.go) + (.10 + .90 * sm(.05, .8, t)) * g.a * Math.sin(TAU * 1.35 * t - g.ph);
  for (let i = 0; i <= N; i++) { X[i] = xc(i / N); Zc[i] = L * (.5 - i / N) * .97; } for (let i = 0; i <= N; i++) { const a = Math.max(0, i - 1), b = Math.min(N, i + 1); Q[i] = Math.atan2(X[a] - X[b], Zc[a] - Zc[b]); }
  // 地面在这一点比它趴的那个平面高多少
  const flat = 1 - Math.max(sm(.006, .05, Math.abs(c.g.position.y)), sm(.1, .5, Math.abs(c.g.rotation.z))), ground = (x, z) => { p.set(x, 0, z).applyQuaternion(c.root.quaternion).add(c.root.position); return clamp((c.at ? c.at(p.x, p.z) : height(p.x, p.z)) - p.y, -.10, .10) * flat; };
  for (let i = 0; i < 9; i++) { const k = i * 6; H[i] = ground(X[k], Zc[k]); } for (let i = 0; i <= N; i++) { const q = i / 6, k = Math.min(7, q | 0), f = q - k, e = f * f * (3 - 2 * f), s = (H[Math.max(0, k - 1)] + H[k] * 2 + H[k + 1]) / 4, s2 = (H[k] + H[k + 1] * 2 + H[Math.min(8, k + 2)]) / 4; Y[i] = s + (s2 - s) * e; }
  for (let i = 0; i < 4; i++) { const [fx, fz, t] = F[i], k = Math.round(t * N), cs = Math.cos(Q[k]), sn = Math.sin(Q[k]), dz = fz - L * (.5 - t), a = g.step + (i === 0 || i === 3 ? 0 : 3.14), sw = g.go * L * .028 * Math.cos(a); FX[i + 1] = 0; FZ[i + 1] = sw; const x = X[k] + fx * cs + (dz + sw) * sn, z = Zc[k] - fx * sn + (dz + sw) * cs; FY[i + 1] = ground(x, z) + g.go * L * .014 * Math.max(0, -Math.sin(a)); }
  const P = A.array, n = B.array, tt = D.array, P0 = g.p0, n0 = g.n0, t0 = g.t0; let lk = -1, cs = 1, sn = 0;
  for (let i = 0; i < at.length; i++) { const o = i * 3, q = i * 4, u = at[i] * N, k = Math.min(N - 1, u | 0), f = u - k, j = leg[i], kw = w[i]; if (u !== lk) { const th = Q[k] + (Q[k + 1] - Q[k]) * f; cs = Math.cos(th); sn = Math.sin(th); lk = u; }
    const x = P0[o], z = P0[o + 2] - L * (.5 - at[i]) + (j ? FZ[j] * kw : 0), y = Y[k] + (Y[k + 1] - Y[k]) * f; P[o] = X[k] + (X[k + 1] - X[k]) * f + x * cs + z * sn; P[o + 1] = P0[o + 1] + (j ? y + (FY[j] - y) * kw : y); P[o + 2] = Zc[k] + (Zc[k + 1] - Zc[k]) * f - x * sn + z * cs;
    n[q] = n0[q] * cs + n0[q + 2] * sn; n[q + 2] = -n0[q] * sn + n0[q + 2] * cs; tt[q] = t0[q] * cs + t0[q + 2] * sn; tt[q + 2] = -t0[q] * sn + t0[q + 2] * cs; }
  A.needsUpdate = B.needsUpdate = D.needsUpdate = true; mesh.u.uWag.value = L * .011;
}
const damp1 = (a, b, dt) => a + (b - a) * Math.min(1, dt * 4);
