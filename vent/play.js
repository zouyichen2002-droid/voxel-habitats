// 手能做的几种事：碰一下看它动（act）、停住等它出来（wait）、探头量（probe）、放大看（glass）、放下东西等年份走（place）、放漂子（drift）。
// 每一条手记用自己的 key 当动物的名字，所以各块地不会撞。
import * as THREE from 'three';
import { Cloud, K, rnd, rr, noise, sm } from '../engine/splat.js';
import { XZ, UV, height, clamp, lerp } from '../engine/coast.js';
import { YAW } from '../engine/props.js';
import { G, V, m, damp, meter, big, rod, lens, any, parts } from '../engine/life/kit.js';
export { Cloud, K, rnd, rr, noise, sm, XZ, UV, height, clamp, lerp, YAW, G, V, m, damp, meter, big, rod, lens, any, parts, THREE };

export const mk = f => { const c = new Cloud(1024); f(c); return c; };
/* 放一个东西：u v 在哪，y 不给就贴着地面；m 是模型（Cloud 或 Group 或一串） */
export function thing(L, key, pid, u, v, o = {}) {
  const [x, z] = XZ(u, v), c = L.add(key, pid, x, z, o.r || .12, { name: o.name || '', h: o.h ?? .03, yaw: YAW + (o.yaw || 0), t: 0, on: 0, o, u0: u, v0: v }); if (o.any) c.any = 1; if (o.y !== undefined) c.at = () => o.y; c.dy = o.dy || 0; L.sit(c, o.flat ?? 1); c.root.position.y += c.dy;
  c.b = G(); c.root.add(c.b); for (const q of [o.m].flat()) if (q) c.b.add(q instanceof Cloud ? L.mesh(q) : q); return c;
}
const show = (c, E) => { const o = c.o; c.hidden = !!(o.see && !o.see(E, c)); };
// 碰一下，它动一阵（T 秒），动完了才记。step(c, k, E)：k 从 0 到 1，过一会儿再退回去；need(E, c) 返回一句话就是现在还不行
export function act(L, key, pid, u, v, o) {
  const c = thing(L, key, pid, u, v, o); L.U[key] = (c, E) => {
    show(c, E); const o = c.o; if (c.on === 1) { c.t += E.dt / (o.T || 2); if (c.t >= 1) { c.t = 1; c.on = 2; c.w = o.stay ?? 3.5; const no = o.late?.(E, c); if (no) E.say(no, 4); else E.see(key); } } else if (c.on === 2) { if ((c.w -= E.dt) < 0) c.on = 3; } else if (c.on === 3) { c.t -= E.dt / (o.back || 1.4); if (c.t <= 0) { c.t = 0; c.on = 0; } } o.step?.(c, c.t, E);
  };
  L.POKE[key] = (c, E) => { const o = c.o; if (c.on) return; const no = o.need?.(E, c); if (no) { E.say(no, 4); return; } c.on = 1; c.t = 0; o.start?.(c, E); if (o.say) E.say(o.say, 4); E.blip(o.f || 260, .09, (o.f || 260) * (o.f2 || .6), .5); }; return c;
}
// 停在跟前等：手别乱动，灯和年份对了，它自己出来。step(c, k, E)
export function wait(L, key, pid, u, v, o) {
  const c = thing(L, key, pid, u, v, o); L.U[key] = (c, E) => {
    show(c, E); const o = c.o, here = E.me.focus?.id === c.pid, ok = here && !c.hidden && (!o.mood || o.mood.includes(E.mood)) && (!o.ok || o.ok(E, c)) && !(E.pt.on && E.pt.v > (o.calm ?? .7)); c.t = clamp(c.t + (ok ? E.dt / (o.T || 6) : -E.dt / (o.flee || 1.2))); if (c.t >= 1) E.see(key); o.step?.(c, c.t, E, ok);
  };
  L.POKE[key] = (c, E) => { c.t = Math.max(0, c.t - .7); E.blip(200, .07, 120, .4); E.say(c.o.shy || '缩回去了。手拿开，等一等。', 3); }; return c;
}
/* ---------- 放大镜 ---------- */
// 屏幕上往上 up、往镜头这边 out 的位置
export const front = (p, u, v, y, up, out) => { const s = Math.sin(p.el), c = Math.cos(p.el), U = u - s * up + c * out; return [...XZ(U, v)].flatMap((a, i) => i ? [y + c * up + s * out, a] : [a]); };
const face = (g, p) => g.rotation.set(-p.el, YAW, 0, 'YXZ');
export const dab = (c, x, y, a, sx, sy, col, z = .012) => c.push(x, y, z, 0, 0, 1, Math.cos(a), Math.sin(a), 0, sx, sy, col[0] * .62, col[1] * .62, col[2] * .62, 2, K.GLOW, 0);
// 点一下样品，放大镜升起来；看上 T 秒才记。draw(R, bug) 往镜子里画：bug(画法, x, y, {go 多活泼, a 朝哪}) 是一只会爬的
export function glass(L, key, pid, u, v, o) {
  const p = L.by[pid], c = thing(L, key, pid, u, v, o), R = (o.R || .155) * p.h, g = G(), bugs = []; g.add(lens(L.mesh, R, o.bg || [24, 40, 50])); const back = new Cloud(1024); o.draw(R, (f, x, y, q = {}) => { const k = mk(f), b = G(); b.add(L.mesh(k)); b.position.set(x * R, y * R, q.z || .014); b.rotation.z = q.a ?? rr(0, 6.28); g.add(b); bugs.push({ b, x: x * R, y: y * R, go: q.go || 0, f: rr(0, 9), a: b.rotation.z, q }); }, back); if (back.n) g.add(L.mesh(back));
  face(g, p); g.position.set(...front(p, u + (o.lu || 0), v + (o.lv || 0), c.y + (o.ly ?? 0), (o.up ?? .30) * p.h, .55 * p.h)); g.scale.setScalar(.001); g.visible = false; L.scene.add(g); c.g = g; c.extra = G();
  L.U[key] = (c, E) => {
    show(c, E); const o = c.o, here = E.me.focus?.id === c.pid && !c.hidden; if (!here) c.on = 0; c.k = lerp(c.k || 0, c.on ? 1 : 0, damp(5, E.dt)); g.visible = c.k > .02 && c.root.visible; g.scale.setScalar(Math.max(.001, c.k)); if (c.on) { c.t += E.dt; if (c.t > (o.T || 3)) { const no = o.need?.(E, c); if (no) { if (!c.said) { c.said = 1; E.say(no, 4); } } else E.see(key); } if (c.t > 14) c.on = 0; }
    if (g.visible) { for (const b of bugs) if (b.go) { const t = E.t * b.go + b.f; b.b.position.x = b.x + Math.sin(t * .7) * R * .16 * b.go; b.b.position.y = b.y + Math.sin(t * .9 + b.f) * R * .13 * b.go; b.b.rotation.z = b.a + Math.sin(t * 1.3) * .5; b.b.scale.y = 1 + .10 * Math.sin(t * 6); } o.tick?.(c, bugs, E, R); }
  };
  L.POKE[key] = (c, E) => { const no = c.o.first?.(E, c); if (no) { E.say(no, 4); return; } c.on = c.on ? 0 : 1; c.t = 0; c.said = 0; E.blip(c.on ? 520 : 380, .06, 760, .4); if (c.on && c.o.say) E.say(c.o.say, 4); for (const q of L.all) if (q !== c && q.g && q.pid === c.pid) q.on = 0; }; return c;
}
// 镜子里的小东西。都平躺在 xy 面上，头朝 +x，s 是半长
export const BUG = {
  rod: (s, C = [120, 200, 140]) => c => { for (let i = -2; i <= 2; i++) dab(c, i * s * .36, 0, 0, s * .32, s * .24, C.map((k => v => v * k)(rr(.9, 1.1)))); },
  dot: (s, C) => c => { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = s * .55 * Math.sqrt(i / 7); dab(c, Math.cos(a) * r, Math.sin(a) * r, 0, s * .5, s * .5, C.map(v => v * (1.1 - .3 * r / s))); } },
  fil: (L, C = [226, 228, 218], w = .004, b = 1) => c => { let a = 0, x = -L, y = 0; const n = Math.round(L * 2 / .011); for (let i = 0; i < n; i++) { a += rr(-.22, .22) * b; x += Math.cos(a) * .011; y += Math.sin(a) * .011; dab(c, x, y, a, .0085, w, C.map(v => v * (i % 2 ? .82 : 1.05))); } },
  cop: (s, C = [232, 176, 120]) => c => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26); dab(c, s * (.25 + Math.cos(a) * r * .55), Math.sin(a) * r * s * .36, 0, s * .20, s * .16, C.map(v => v * (1.12 - .4 * r))); } for (let i = 0; i < 5; i++) dab(c, -s * (.35 + i * .14), 0, 0, s * .11, s * (.14 - i * .016), C.map(v => v * (i % 2 ? .7 : .95))); for (const q of [-1, 1]) { for (let i = 0; i < 5; i++) { dab(c, s * (.72 - i * .10), q * s * (.18 + i * .15), 1.2 * q, s * .10, s * .032, C.map(v => v * .9)); if (i < 4) dab(c, s * (.42 - i * .22), q * s * .42, q * 1.9, s * .14, s * .03, C.map(v => v * .75)); } dab(c, -s * 1.12, q * s * .10, q * -.3, s * .18, s * .026, C); } dab(c, s * .72, 0, 0, s * .07, s * .07, [200, 40, 40], .016); },
  worm: (s, C = [226, 132, 118], w = .16) => c => { for (let i = 0; i < 15; i++) { const f = i / 14, x = s * (1 - 2 * f), y = s * .22 * Math.sin(f * 7); dab(c, x, y, 0, s * .10, s * w * (1.1 - .5 * f), C.map(v => v * (i % 2 ? .82 : 1.06))); for (const q of [-1, 1]) dab(c, x - s * .03, y + q * s * (w + .06), q * 1.3, s * .09, s * .020, [226, 214, 180]); } },
  nema: (s, C = [222, 222, 210]) => c => { for (let i = 0; i < 22; i++) { const f = i / 21 * 2 - 1; dab(c, s * f, s * .34 * Math.sin(f * 4.4), Math.cos(f * 4.4) * .9, s * .075, s * .038 * (1.2 - f * f * .8), C); } },
  snail: (s, C = [206, 180, 140]) => c => { for (let i = 0; i < 46; i++) { const f = i / 46, a = f * 16, r = s * (1 - f) * .62; dab(c, Math.cos(a) * r, Math.sin(a) * r, a + 1.57, s * .22 * (1 - f * .7), s * .20 * (1 - f * .7), C.map(v => v * (Math.sin(f * 60) > 0 ? .8 : 1.08))); } },
  limpet: (s, C = [196, 168, 128]) => c => { for (let i = 0; i < 90; i++) { const f = Math.sqrt(i / 90), a = i * 2.39996; dab(c, Math.cos(a) * f * s, Math.sin(a) * f * s * .82, a, s * .15, s * .12, C.map(v => v * ((Math.sin(f * 20) > .3 ? .78 : 1.05) * (1.15 - .35 * f)))); } },
  amph: (s, C = [236, 214, 176]) => c => { for (let i = 0; i < 16; i++) { const f = i / 15, a = -1.0 + f * 2.7, x = Math.cos(a) * s * .62, y = -Math.sin(a) * s * .5; dab(c, x, y, a + 1.57, s * .15, s * .22 * (1.1 - .5 * f), C.map(v => v * (i % 2 ? .84 : 1.05))); if (i % 2) dab(c, x * .62, y * .62 + s * .1, a, s * .20, s * .025, C.map(v => v * .8)); } for (const q of [0, .4]) dab(c, s * .55, s * (.62 + q * .3), .7 + q, s * .28, s * .022, C); dab(c, s * .40, s * .50, 0, s * .05, s * .05, [180, 40, 36], .016); },
  foram: (s, C = [226, 206, 168]) => c => { for (let i = 0; i < 9; i++) { const f = i / 9, a = f * 7.4, r = s * (.12 + .62 * f), q = s * (.12 + .24 * f); for (let j = 0; j < 12; j++) { const b = j * 2.4, e = q * Math.sqrt(j / 12); dab(c, Math.cos(a) * r + Math.cos(b) * e, Math.sin(a) * r + Math.sin(b) * e, 0, q * .42, q * .40, C.map(v => v * (1.12 - .5 * e / q))); } } },
  larva: (s, C = [214, 206, 180], oil = [246, 196, 90]) => c => { for (let i = 0; i < 40; i++) { const a = i * 2.39996, f = Math.sqrt(i / 40); dab(c, Math.cos(a) * f * s, Math.sin(a) * f * s * .82, 0, s * .22, s * .20, C.map(v => v * (1.05 - .4 * f))); } for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; dab(c, Math.cos(a) * s * 1.12, Math.sin(a) * s * .94, a, s * .12, s * .018, [226, 226, 216]); } for (const [x, y, r] of [[.2, .1, .28], [-.3, -.1, .22], [0, -.4, .18]]) dab(c, x * s, y * s, 0, r * s, r * s, oil, .018); },
  zoea: (s, C = [230, 120, 90]) => c => { for (let i = 0; i < 26; i++) { const a = i * 2.39996, f = Math.sqrt(i / 26); dab(c, Math.cos(a) * f * s * .5 + s * .2, Math.sin(a) * f * s * .42, 0, s * .16, s * .15, C.map(v => v * (1.1 - .35 * f))); } dab(c, s * .25, s * .72, 1.57, s * .34, s * .035, C); dab(c, s * .86, s * .02, 0, s * .24, s * .035, C); for (let i = 0; i < 6; i++) dab(c, -s * (.3 + i * .15), -s * .06 * i, -.4, s * .11, s * .07, C.map(v => v * (i % 2 ? .8 : 1))); for (const q of [-.16, .16]) { dab(c, s * .45, q * s, 0, s * .14, s * .14, [20, 24, 40], .017); dab(c, s * .47, q * s, 0, s * .05, s * .05, [160, 210, 255], .020); } },
  xtal: (s, C = [214, 176, 84]) => c => { const n = 4 + (rnd() * 3 | 0); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + .4; for (let j = 0; j < 4; j++) dab(c, Math.cos(a) * s * (.25 + j * .16), Math.sin(a) * s * (.25 + j * .16), a, s * .16, s * (.30 - j * .05), C.map(v => v * (.55 + .7 * ((i * 7 + 3) % n) / n))); } dab(c, 0, 0, 0, s * .2, s * .2, C.map(v => Math.min(255, v * 1.4)), .018); },
  cell: (s, C) => c => { for (let i = 0; i < 24; i++) { const a = i * 2.39996, f = Math.sqrt(i / 24); dab(c, Math.cos(a) * f * s, Math.sin(a) * f * s, 0, s * .25, s * .24, C.map(v => v * (f > .8 ? .72 : 1.05))); } }
};
/* ---------- 探头 ---------- */
// 同样的水温，喷发刚过硫化氢多得多，往后越来越淡（简化成一条直线乘上去）
export const kS = s => lerp(14, 4, sm(.08, .65, s)), read3 = (T, E, k = 1) => ({ T, S: clamp(kS(E.dial) * k * (T - 2), 0, 1500), O: clamp(107 * (1 - (T - 2) / 8) + (T > 9 ? 2 * Math.sin(E.t * 3) : 0), 0, 107) });
// field(u, v, E) 给水温；k(E) 硫化氢乘几；hot 能伸进多烫的水；goals：{ key, T 停几秒, at: [函数, …] 每一处都要停够 } 或 { key, n, idx(u, v, E) } 一格一格划过 n 格
export function probe(L, pid, o) {
  const { mesh } = L, p = L.by[pid], k = p.h * .62, dark = m([30, 32, 36], [40, 42, 46]), cream = m([226, 160, 60], [196, 132, 46]), g = G(), a = new Cloud(128), b = new Cloud(1024), card = G(), Z = .36 * k; rod(a, [[0, 0, Z], [-.026, .062, Z], [-.052, .125, Z]], .0062, [196, 92, 44]); a.in(0, 0, Z).ball(.0085, .0095, .0085, m([240, 240, 236]), .005).out();
  b.in(-.085, .120, -.004).box(.206, .108, .010, cream, .0115).out().in(-.085, .127, .002).box(.186, .094, .010, dark, .0115).out(); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832; b.push(-.002 + Math.cos(a) * .0085, .198 + Math.sin(a) * .0085, .013, 0, 0, 1, 1, 0, 0, .0042, .0036, 255, 124, 64, 2, K.GLOW, 0); }
  const st = mesh(big(a, k)), d = meter(mesh, 3, .058 * k); card.add(mesh(big(b, k))); d.m.position.set(-.098 * k, .143 * k, .013 * k + .02); card.add(d.m); card.position.z = Z; g.add(st, card); g.traverse(q => q.layers.set(2)); g.rotation.set(-p.el, YAW, 0, 'YXZ'); g.visible = false; L.scene.add(g);
  const goals = (o.goals || []).map(q => ({ ...q, w: (q.at || []).map(() => 0), s: new Set() })); let hurt = 0, near = 0;
  const c = L.probe(pid, (x, z, c, E) => {
    const [u, v] = UV(x, z), f = o.field(u, v, E), T = typeof f === 'number' ? Math.max(1.9, f) : f.T, r = typeof f === 'number' ? read3(T, E, o.k?.(E) ?? 1) : { ...read3(T, E, o.k?.(E) ?? 1), ...f }, low = (u - p.u) * Math.sin(p.el) < -.20 * p.h; hurt = Math.max(0, hurt - E.dt); if (T > (o.hot || 120) && !hurt) { hurt = 2.5; E.blip(900, .2, 500, .6); E.say('太烫，机械臂自己缩回来了。', 3); }
    g.visible = true; g.position.set(x, (E.pt.y ?? p.rim) + (hurt ? .10 * p.h * sm(0, .4, hurt) : 0), z); st.rotation.z = low ? 2.3 : 0; card.position.set(low ? -.010 * k : 0, low ? -.330 * k : 0, Z); d.set(Math.round(T));
    for (const q of goals) {
      if (q.idx) { const i = q.idx(u, v, E, r); if (i >= 0 && !q.s.has(i)) { q.s.add(i); E.blip(420 + i * 40, .04, 300, .35); if (q.s.size >= q.n) E.see(q.key); } continue; }
      q.at.forEach((t, i) => { const on = E.pt.v < 1.2 && t(u, v, E, r); if (on) { const was = q.w[i]; q.w[i] += E.dt; if (was < q.T && q.w[i] >= q.T) { E.blip(660, .06, 880, .4); if (q.at.length > 1 && q.w.some(w => w < q.T)) E.say(q.next?.[i] || '记住这个数，再去另一处量。', 3.5); } } else if (q.w[i] < q.T) q.w[i] = 0; }); if (q.w.length && q.w.every(w => w >= q.T)) E.see(q.key);
    }
    return `${T < 20 ? T.toFixed(1) : Math.round(T)} 度　硫化氢 ${r.S < 1 ? '没有' : Math.round(r.S)}　氧气 ${r.O < 2 ? '没有' : Math.round(r.O)}${r.more || ''}`;
  }); c.off = () => { g.visible = false; for (const q of goals) q.w = q.w.map(w => w < q.T ? 0 : w); }; return c;
}
// 温水的分布：几个口子，每个 [u, v, 多烫, 多宽]
export const vents = (...L) => (u, v) => { let T = 2; for (const [a, b, h, r] of L) T += h * Math.exp(-(((u - a) ** 2 + (v - b) ** 2) / (r * r))); return T; }, shake = (E, a, f = 3) => a * (Math.sin(E.t * f) * .6 + Math.sin(E.t * f * 2.3 + 1) * .4);
/* ---------- 放下东西，等年份走 ---------- */
// 碰一下放好（或做好记号），年份再往后走 d，它就变了。change(c, k, E)
export function place(L, key, pid, u, v, o) {
  const c = thing(L, key, pid, u, v, o); c.d0 = -1; c.k = 0; L.U[key] = (c, E) => { show(c, E); const o = c.o; if (c.d0 >= 0) { if (E.dial < c.d0) c.d0 = E.dial; if (E.dial >= c.d0 + o.d - .002) { c.k = Math.min(1, c.k + E.dt / (o.T || 2)); if (c.k >= 1 && E.me.focus?.id === c.pid) E.see(key); } else c.k = Math.max(0, c.k - E.dt); } o.change?.(c, c.k, E, c.d0 >= 0); };
  L.POKE[key] = (c, E) => { const o = c.o, no = o.need?.(E, c); if (no) return E.say(no, 4); if (E.dial + o.d > .995) return E.say('年份快走到头了，先往回拨一点再放。', 4); if (c.d0 < 0) { c.d0 = E.dial; c.name = o.name2 || '放好了，把年份往后拨'; E.blip(320, .08, 200, .5); E.say(o.say || '放好了。把年份往后拨，再回来看。', 5); } else if (c.k < 1) E.say('还早，再过些日子。', 3); }; return c;
}
// 放开一只漂子，跟着路走。path(s) → [u, v, 比海底高多少]
export function drift(L, key, pid, u, v, o) {
  const ball = () => mk(c => { const k = (o.size || 1); c.ball(.034 * k, .034 * k, .034 * k, m([240, 120, 40], [250, 170, 60]), .010); c.in(0, .034 * k, 0).ball(.010 * k, .010 * k, .010 * k, { c: [255, 240, 190], k: K.GLOW, a: 2 }, .007).out(); }), c = thing(L, key, pid, u, v, { m: ball(), name: '漂子　放开它', r: .10, dy: .05, ...o }); c.any = 0;
  L.U[key] = (c, E) => { show(c, E); const o = c.o; if (c.on) { c.t = Math.min(1, c.t + E.dt / (o.T || 7)); if (c.t >= 1) { if (c.on === 1) { c.on = 2; c.w = 2.5; E.see(key); } else if ((c.w -= E.dt) < 0) { c.on = 0; c.t = 0; } } } const [a, b, y] = c.on ? o.path(c.t) : [u, v, .05], [x, z] = XZ(a, b); c.x = x; c.z = z; c.root.position.set(x, height(x, z) + y + .012 * Math.sin(E.t * 2), z); c.y = height(x, z) + y; o.tick?.(c, E); };
  L.POKE[key] = (c, E) => { if (c.on) return; const no = c.o.need?.(E, c); if (no) return E.say(no, 4); c.on = 1; c.t = 0; E.blip(420, .06, 700, .4); if (c.o.say) E.say(c.o.say, 4); }; return c;
}
// 跟着一只走着的：手指留在它后面 near 以内，跟够 T 秒才记；手指伸到它前头它就停下。path(s) → [u, v]
export function follow(L, key, pid, u, v, o) {
  const c = thing(L, key, pid, u, v, o); c.s = o.s0 || 0; c.k = 0; c.kk = 1; L.U[key] = (c, E) => {
    show(c, E); const o = c.o, [a, b] = o.path(c.s), [a1, b1] = o.path(c.s + .02), [x, z] = XZ(a, b), [x1, z1] = XZ(a1, b1), l = Math.hypot(x1 - x, z1 - z) || 1, dx = (x1 - x) / l, dz = (z1 - z) / l, on = E.pt.on && E.me.focus?.id === c.pid, px = E.pt.x - x, pz = E.pt.z - z, d = Math.hypot(px, pz), f = px * dx + pz * dz, bad = on && d < (o.near || .42) && f > (o.ahead ?? .10); if (bad && !c.bad && o.block) E.say(o.block, 3); c.bad = bad;
    c.kk = lerp(c.kk, bad ? 0 : 1, damp(5, E.dt)); c.s += o.sp * E.dt * c.kk * (.02 / l); c.k = clamp(c.k + (on && !bad && d < (o.near || .42) ? E.dt / (o.T || 5) : -E.dt / 4)); if (c.k >= 1) E.see(key); c.x = x; c.z = z; c.yaw = Math.atan2(dx, dz) + (o.side ? 1.57 : 0); c.hx = dx; c.hz = dz; L.sit(c, o.flat ?? .3); o.step?.(c, c.kk, E);
  };
  L.POKE[key] = (c, E) => { c.k = Math.max(0, c.k - .5); E.blip(240, .06, 160, .4); E.say(o.touch || '别碰它，跟在后面就好。', 3); }; return c;
}
/* ---------- do.js 里反复用的几招 ---------- */
export const H = {
  // 碰一下就动的。bad：先在不对的年份或灯底下试一次，不该记
  act: (pid, key, sec = 9, q = {}) => S => { S.crouch(pid); if (q.bad) { if (q.bad.dial !== undefined) S.dial(q.bad.dial); if (q.bad.mood) S.mood(q.bad.mood); const c = S.all(key)[0]; if (c) S.poke(c); S.run(q.bad.run || sec); S.not(key, '条件不对也记下了'); S.stand(...S.z.start); if (q.bad.mood) S.mood('head'); S.crouch(pid); } if (q.dial !== undefined) S.dial(q.dial); if (q.mood) S.mood(q.mood); q.pre?.(S); S.poke(S.all(key)[q.i || 0]); S.not(key, '刚碰到就记下了'); S.until(key, sec); },
  // 停住等
  wait: (pid, key, sec = 12, q = {}) => S => { S.crouch(pid); if (q.dial !== undefined) S.dial(q.dial); if (q.mood) { S.run(sec); S.not(key, '灯不对也出来了'); S.mood(q.mood); } if (q.bad?.dial !== undefined) { S.dial(q.bad.dial); S.run(sec); S.not(key, '年份不对也出来了'); S.dial(q.dial ?? .42); } S.not(key, '还没等就记下了'); S.until(key, sec); },
  // 探头停在一处或几处
  hold: (pid, key, P, T = 4, q = {}) => S => { S.crouch(pid); P.forEach((p, i) => { const d = q.dials?.[i] ?? q.dial; if (d !== undefined) S.dial(d); if (P.length > 1 && i === P.length - 1) S.not(key, '只量了一处就记下了'); S.point(...XZ(...p)); S.hold(...XZ(...p), .6); if (P.length === 1) S.not(key, '停得不够久也记下了'); S.hold(...XZ(...p), T); S.away(); }); },
  // 手指划过去
  drag: (pid, key, a, b, T = 4, q = {}) => S => { S.crouch(pid); if (q.dial !== undefined) S.dial(q.dial); S.hold(...XZ(...a), .5); S.not(key, '没划就记下了'); S.drag(XZ(...a), XZ(...b), T); S.away(); },
  // 跟在后面；先挡在前头试一次，不该记
  follow: (pid, key, T, q = {}) => S => { S.crouch(pid); if (q.dial !== undefined) S.dial(q.dial); const c = S.one(key); for (let i = 0; i < T * 6; i++) S.hold(c.x + (c.hx || 0) * .26, c.z + (c.hz || 0) * .26, .2); S.not(key, '挡在前头也记下了'); for (let i = 0; i < T * 10; i++) S.hold(c.x - c.hx * .16, c.z - c.hz * .16, .2); S.away(); },
  place: (pid, key, d0, d1, q = {}) => S => { S.crouch(pid); S.dial(d0); q.pre?.(S); S.poke(S.all(key)[0]); S.run(4); S.not(key, '年份没走就变了'); S.slide(d0, d1, 4); S.until(key, 6); }
};
/* ---------- 走来走去的（没有手记，只是住在这儿） ---------- */
// m 是模型：{ g, walk(t, k) 或 swim 或 crawl }；R 走多远，sp 多快；手指靠近就躲。y：离地多高（鱼）
const roamU = (c, E) => {
  const o = c.o; show(c, E); if (c.hidden) return; const d = E.pt.on && E.me.focus ? Math.hypot(E.pt.x - c.x, E.pt.z - c.z) : 9; if (d < .22 && E.mood !== 'red') c.fast = 1.2; c.fast = Math.max(0, (c.fast || 0) - E.dt); c.wt = (c.wt ?? any(0, 3)) - E.dt; if (!c.go && (c.wt < 0 || c.fast > 0)) { const a = Math.random() * 6.28, r = o.R * Math.sqrt(Math.random()), p = XZ(c.u0 + Math.cos(a) * r, c.v0 + Math.sin(a) * r); if (Math.abs(height(...p) - height(c.x, c.z)) < .5) c.go = p; else c.wt = .2; }
  let k = 0; if (c.go) { const dx = c.go[0] - c.x, dz = c.go[1] - c.z, l = Math.hypot(dx, dz), v = o.sp * (c.fast > 0 ? 2.6 : 1) * E.dt, tr = Math.atan2(dx, dz) + (o.side ? 1.57 : 0), q = ((tr - c.yaw + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; c.yaw += q * damp(5, E.dt); k = 1; if (l < v + .01) { c.go = null; c.wt = any(1, 5); } else { c.x += dx / l * v; c.z += dz / l * v; } }
  c.kk = lerp(c.kk || 0, k, damp(4, E.dt)); if (o.y) { c.y = height(c.x, c.z) + o.y + .05 * Math.sin(E.t * .6 + c.f0); c.root.position.set(c.x, c.y, c.z); c.root.rotation.set(o.pitch || 0, c.yaw, 0, 'YXZ'); } else c.sitL(c, o.flat ?? .3); (o.m2.walk || o.m2.swim || o.m2.crawl)?.(E.t + c.f0, o.y ? .35 + .65 * c.kk : c.kk);
};
export function roam(L, type, pid, u, v, m2, o = {}) { const c = thing(L, type, pid, u, v, { r: .10, R: .8, sp: .06, ...o, m: m2.g, m2 }); c.f0 = rr(0, 9); c.sitL = L.sit; c.yaw = rr(0, 6.28); L.U[type] = roamU; L.POKE[type] = (c, E) => { c.fast = 1.5; c.go = null; E.blip(300, .06, 200, .4); }; return c; }
