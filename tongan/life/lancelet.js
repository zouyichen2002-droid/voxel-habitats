// 文昌鱼：两头尖、半透明的小东西，身上一道道 V 字形的肌肉。lancelet(L, s, o)：s 身长（米，画里的）。
//   o.kind：'b' 白氏文昌鱼，头前圆钝、尾鳍窄；'j' 日本文昌鱼，头前带尖、尾鳍宽。n 切成几节，fat 身子加高几倍（给人看清楚用）
//   g.side(p, t0)：贴着剖面，p(t) 给 [x, y]，头在 t0，身子往 t 小的那头拖，t 按米算；g.flat(p, t0)：侧躺在地上，p(t) 给 [x, z]，g.y0 垫多高；z0 剖面往外挪多少
import { K, rr } from '../base.js';
import { G } from '../../engine/life/kit.js';
import { grp, part } from './tool.js';
import { line } from './kin.js';
const B = K.BODY;
export function lancelet(L, s = .36, o = {}) {
  const g = G(), N = o.n || 12, j = o.kind === 'j', st = s * .020, H = .070 * (o.fat || 1), J = o.fat || 1; g.y0 = 0; g.z0 = 0;
  const hh = f => H * Math.pow(Math.sin(3.1416 * Math.min(1, .06 + f * .90)), .62) * (f > .72 ? 1 - .45 * (f - .72) / .28 : 1);
  g.q = Array.from({ length: N }, (_, i) => { const a = grp(g); a.rotation.order = 'YXZ'; part(L, a, q => { const l = s / N, n = Math.max(2, Math.round(l * 1.25 / st)); for (let e = 0; e < n; e++) { const z = l * .62 - (e + .5) * l * 1.25 / n, f = Math.min(1, Math.max(0, (i + .5) / N - z / s)), h = hh(f) * s; for (let y = -h; y <= h + 1e-6; y += st) { const v = y / h, w = s * .030 * Math.sqrt(Math.max(.05, 1 - v * v)), V = Math.floor((f * 30 + Math.abs(v - .1) * 2.6)) % 2, C = v < -.45 && f > .28 && f < .68 ? (Math.floor(f * 42) % 2 ? [255, 236, 170] : [238, 196, 126]) : Math.abs(v - .15) < .13 && f < .94 ? [206, 128, 112] : v > .82 ? [255, 246, 238] : V ? [250, 214, 202] : [232, 176, 162], k = rr(.98, 1.03); for (const e of [-1, 1]) q.push(e * w, y, z, e, 0, 0, 0, 1, 0, st * .62, st * .62, ...C.map(c => Math.min(255, c * k)), 0, B, 0); } }
      if (i === 0) { for (let u = 0; u < 5; u++) line(q, [[0, -s * .035, l * .05 - u * s * .006], [0, -s * (.075 + .006 * u), l * .10 - u * s * .018]], s * .008, [214, 96, 84], st); q.push(0, s * .012, l * .42, 1, 0, 0, 0, 1, 0, st, st, 40, 26, 36, 0, B, 0); if (j) for (let z = 0; z < .085 * J; z += st / s * .8) for (let y = -.034 * J * (1 - z / .085 / J); y <= .034 * J * (1 - z / .085 / J); y += st / s) q.push(0, y * s, l * .5 + z * s, 1, 0, 0, 0, 1, 0, st * .6, st * .6, 255, 240, 226, 0, B, 0); else for (let a0 = -1.57; a0 < 1.6; a0 += .28) for (const r of [.5, 1]) q.push(0, Math.sin(a0) * s * .042 * J * r, l * .46 + Math.cos(a0) * s * .030 * r, 1, 0, 0, 0, 1, 0, st * .7, st * .7, 255, 240, 226, 0, B, 0); }
      if (i === N - 1) { const W = (j ? .098 : .042) * J, D = .17; for (let z = 0; z < D; z += st / s * .85) { const w = W * Math.pow(Math.sin(3.14 * Math.min(1, .12 + z / D * .88)), .8); for (let y = -w; y <= w + 1e-6; y += st / s) q.push(0, y * s, -l * .1 - z * s + l * .3, 1, 0, 0, 0, 1, 0, st * .62, st * .62, ...(Math.abs(y) < .014 ? [232, 176, 162] : [255, 238, 224]), 0, B, 0); } } }, 1024); return a; });
  const put = (p, t0, f) => { for (let i = 0; i < N; i++) { const t = t0 - (i + .5) / N * s, a = p(t + s / N * .6), b = p(t - s / N * .6), c = p(t); f(g.q[i], c, a[0] - b[0], a[1] - b[1]); } };
  g.side = (p, t0) => put(p, t0, (a, c, dx, dy) => { a.position.set(c[0], c[1], g.z0); a.rotation.set(-Math.atan2(dy, dx), 1.5708, 0); });
  g.flat = (p, t0) => put(p, t0, (a, c, dx, dz) => { a.position.set(c[0], g.y0, c[1]); a.rotation.set(0, Math.atan2(dx, dz), 1.5708); });
  // 直着放，只露前半截也行：cut(k) 只留前头 k 成
  g.cut = k => g.q.forEach((a, i) => { const v = (i + .5) / N < k; if (a.visible !== v) a.visible = v; });
  g.s = s; return g;
}
// 一串点连成的路，t 按米走
export const road = P => { const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const at = t => { let i = 1; while (i < P.length - 1 && D[i] < t) i++; const f = (t - D[i - 1]) / (D[i] - D[i - 1]); return [0, 1].map(e => P[i - 1][e] + (P[i][e] - P[i - 1][e]) * f); }, f = t => { const h = .05, a = at(t - h), b = at(t), c = at(t + h); return [0, 1].map(e => (a[e] + 2 * b[e] + c[e]) / 4); }; f.len = D[D.length - 1]; return f; };
