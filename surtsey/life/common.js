// 每块地都有的：天上飞的鸥、拍岸的白浪、下雨、早年熔岩的红光。
import { shore, hard, height, XZ, C, K, rr, rnd, hot, dry, at, oldTop, VENT, START, smoke, RED, whose } from '../base.js';
import { part, grp, show, glowing } from './tool.js'; import { gull } from './isle.js';
export function common(L) {
  const z = L.zone, u0 = z.row * 14 - 21, v0 = C(z.k) - 7, [x, y] = XZ(u0 + 7, v0 + 7), c = L.add('isle', z.spots[0]?.id, x, y, .001, { weak: 1, free: 1, wide: 300, name: '' }); c.root.position.set(0, 0, 0); c.root.rotation.set(0, 0, 0);
  // 红的熔岩：拉到全景的时候也看得见
  const H = []; for (let u = u0 + .1; u < u0 + 14; u += .2) for (let v = v0 + .1; v < v0 + 14; v += .2) { const k = hot(u, v); if (!k || shore(u, v) < -12.5 || dry(L.zone.spots, u, v)) continue; const [a, b] = XZ(u, v), g = height(a, b), d = shore(u, v); H.push([whose(u, v), a, Math.max(g, d < .6 ? oldTop(u, v) : -9) + .28, b, k]); }
  for (const k in VENT) { const [u, v] = VENT[k]; if (u > u0 && u < u0 + 14 && v > v0 && v < v0 + 14) for (let i = 0; i < 120; i++) { const A = i * 2.4, r = 2.1 * Math.sqrt(i / 120), [a, b] = XZ(u + Math.cos(A) * r, v + Math.sin(A) * r); H.push([k, a, height(a, b) + .16, b, i % 3 ? [250, 110, 36] : [255, 206, 80]]); } }
  c.hot = ['a', 'b'].map(w => { const h = H.filter(e => e[0] === w); if (!h.length) return null; const G = grp(c.root); glowing(L, G, q => { for (const [, a, g, b, k] of h) q.push(a, g, b, 0, 1, 0, .707, 0, .707, .10, .10, ...k, 0, K.BODY, 0); }, .8); return G; });
  // 烟：东口 1963 年底和 1966、1967 年，西口 1964、1965 年，之后只剩一点白汽
  c.smk = Object.keys(VENT).filter(k => { const [u, v] = VENT[k]; return u > u0 && u < u0 + 14 && v > v0 && v < v0 + 14; }).flatMap(k => (k === 'a' ? [[0, .02, 0], [...RED.a, 0]] : [[.02, RED.b[1], 0], [RED.b[1], 4 / 15, 1]]).map(([a, b, t]) => { const g = grp(c.root); g.w = [a, b]; part(L, g, q => smoke(k, q, t ? .09 : .16, t), 4096); return g; }));
  // 白浪：贴着海边的一圈，一阵一阵
  const S = []; for (let i = 0; i < 4000 && S.length < 120; i++) { const u = u0 + rnd() * 14, v = v0 + rnd() * 14, d = shore(u, v); if (d < -.15 && d > -.75) S.push([u, v, hard(u, v)]); }
  if (S.length > 10) c.surf = [0, 1, 2].map(i => { const g = grp(c.root); part(L, g, q => S.forEach(([u, v], j) => { if (j % 3 !== i) return; const [a, b] = XZ(u, v); for (let e = 0; e < 5; e++) q.push(a + rr(-.16, .16), .05, b + rr(-.16, .16), 0, 1, 0, .707, 0, .707, .036, .036, 250, 254, 255, 0, K.BODY, 0); }), 512); g.i = i; return g; });
  // 雨：一条条往下落的细线
  c.rain = grp(c.root); part(L, c.rain, q => { for (let i = 0; i < 220; i++) { const u = u0 + rnd() * 14, v = v0 + rnd() * 14, [a, b] = XZ(u, v); q.push(a, Math.max(0, height(a, b)) + 2.4, b, 0, 0, 1, 0, -1, 0, .11, .011, 214, 232, 246, 0, K.FLOW, 2.4); } }, 256); c.rain.visible = false;
  if (z.row > 0 && z.k > 2) { c.gl = [0, 1].map(i => { const b = gull(L, 1.25); b.legs.forEach(l => show(l, false)); c.root.add(b.g); b.a = i * 2.6 + z.k; return b; }); }
  L.U.isle ||= (c, E) => {
    const z = c.zone; c.hot.forEach((g, i) => g && show(g, E.dial > RED['ab'[i]][0] && E.dial < RED['ab'[i]][1] + .01)); c.smk.forEach(g => show(g, E.dial >= g.w[0] && E.dial < g.w[1])); if (c.surf) c.surf.forEach(g => { const f = (E.t * (E.mood === 'storm' ? .5 : .3) + g.i / 3) % 1; show(g, f < .62 && E.dial > at(1968)); g.position.y = .05 * Math.sin(f * 5); }); show(c.rain, E.mood === 'storm');
    if (c.gl) c.gl.forEach((b, i) => { const on = E.dial > at(1970) && E.mood !== 'night' && (i === 0 || E.dial > at(1986)); show(b.g, on); if (!on) return; const a = E.t * (.22 + .05 * i) + b.a, R = 4.2 + i, [x, y] = XZ(z.cu + Math.sin(a) * R * .8, z.c + Math.cos(a) * R); b.g.position.set(x, 4.6 + .7 * i + .3 * Math.sin(a * 2), y); const [dx, dz] = XZ(Math.cos(a) * .8, -Math.sin(a)); b.g.rotation.y = Math.atan2(dx, dz); b.fly(E.t + i, Math.sin(E.t * .7 + i) > .2 ? 1 : .12); });
  };
}
