// 手记的骨架。每条手记是一个小舞台：摆在哪、手指要怎么做、做的过程怎么演。
// act(L, {…}) 里 mode 说手指怎么用：
//   tap 点一下，然后看它演完   taps 点好几下   hold 手指停在上面   rub 来回拨   still 手拿开等着
//   trace 沿着一条线划   follow 跟着会动的东西   count 一个个点到   circle 绕圈   slow 慢慢划过去，快了不算   blow 快快地扫，当一阵风
//   timing 看准时候点   sky 守着从一档灯换到另一档
//   carry 点一下夹起来，跟着手指走，送到地方   pull 点住了往一个方向拉   season 守着拨年份   pair 点这个，再点那个
// frame(c, E, k, D)：每帧画一次，k 从 0 走到 1。舞台的 x 朝右、y 朝上、z 朝镜头，单位米，原点在 at 那里。
// META 记着每条手记怎么做，do.js 拿它自动写测试：先做一半（不该记下），再做完。
import { XZ, UV, height, clamp, lerp } from '../../engine/coast.js';
import { Cloud, K, sm } from '../../engine/splat.js';
import { G, damp, gauge, lens as glass, lit, turn } from '../../engine/life/kit.js';
import { C } from '../base.js';
const level = () => 0, UP = .022; // 泥面上还盖着一层会变的皮，东西都垫高一点点
export const META = {};
export const seg = (k, a, b) => { const t = clamp((k - a) / (b - a)); return t * t * (3 - 2 * t); }, wave = (k, a, b, c, d) => seg(k, a, b) * (1 - seg(k, c, d));
// 手指在屏幕上离 (u, y, v) 多远。pt 落在 rim 那一层上，所以要按俯角把高低差折算进去
export const reach = (E, p, u, y, v) => { if (!E.pt.on) return 9; const [U, W] = UV(E.pt.x, E.pt.z), u1 = U + (y - (E.pt.y ?? p.rim)) / Math.tan(p.el); return Math.hypot(W - v, (u1 - u) * Math.sin(p.el)); };
// 反过来：要指着 (u, y, v)，手指该放在 rim 那一层的哪儿
export const aim = (p, u, y, v) => XZ(u - (y - p.rim) / Math.tan(p.el), v);
// 手指离舞台上的 [x, z, y] 多远
const at3 = (c, q) => [c.u + q[1], c.y + (q[2] ?? c.gy(q[0], q[1]) + .02), c.v + q[0]], off = (E, c, q) => reach(E, c.p, ...at3(c, q)), aim3 = (c, q) => aim(c.p, ...at3(c, q));
const inWin = (w, x) => !w || (x >= w[0] - 1e-6 && x <= w[1] + 1e-6), moods = m => !m ? null : Array.isArray(m) ? m : [m];
const MOOD = { head: '开着大灯', red: '换成红灯', blue: '换成蓝光', off: '关了灯' };
const ok = (o, E) => inWin(o.dial, E.dial) && (!o.mood || moods(o.mood).includes(E.mood)) && (!o.if || o.if(E));
const why = (o, E) => o.no && !inWin(o.dial, E.dial) ? o.no : !inWin(o.dial, E.dial) ? '这个年份看不到，拨一拨年份再来。' : o.mood && !moods(o.mood).includes(E.mood) ? `要${MOOD[moods(o.mood)[0]]}才行。` : o.no || '';
const STEP = {
  // P 是舞台上的几个点 [x, z, y]，按顺序一个个划过去
  trace(c, E, o, d, dt) { if (!d.me) c.i = 0; c.i ||= 0; if (d.me && d.ok && c.i < o.P.length && off(E, c, o.P[c.i]) < (o.near || .11)) { c.i++; E.blip(360 + 60 * c.i, .04); } c.k = Math.min(c.i / o.P.length, c.k + dt / (o.sec || 3)); },
  // 会动的东西：T(E, c) 给它在舞台上的位置。手指离得近，它就算在带路
  follow(c, E, o, d, dt) { if (!d.me) c.t = c.ft = 0; const q = c.tg = o.T(c.ft || 0, c); c.on = d.me && d.ok && off(E, c, q) < (o.near || .16); if (d.me) c.ft = (c.ft || 0) + dt; c.t = c.on ? c.t + dt : Math.max(0, c.t - dt * .5); c.k = clamp(c.t / o.sec); },
  count(c, E, o, d, dt) { if (!d.me) c.hit = 0; let n = 0; for (let i = 0; i < o.P.length; i++) n += (c.hit || 0) >> i & 1; c.num = n; c.k = Math.min(n / o.P.length, c.k + dt / (o.sec || 2)); },
  circle(c, E, o, d, dt) { if (!d.me) c.an = 0, c.la = null; if (d.me && d.ok && E.pt.on && d.d < c.r * 1.8 && d.d > c.r * .25) { const [U, W] = UV(E.pt.x, E.pt.z), a = Math.atan2((U - c.u) * Math.sin(c.p.el), W - c.v); if (c.la !== null && c.la !== undefined) { let q = a - c.la; q -= Math.round(q / 6.283) * 6.283; if (Math.abs(q) < 1) c.an = (c.an || 0) + q; } c.la = a; } else c.la = null; c.k = Math.min(clamp(Math.abs(c.an || 0) / 6.283 / o.turns), c.k + dt * .8); },
  slow(c, E, o, d, dt) { if (!d.me) c.f = 0; if (d.me && d.ok && E.pt.on && d.d < o.long * 1.3) { const f = (UV(E.pt.x, E.pt.z)[1] - c.v) / (2 * o.long) + .5; if (E.pt.v > (o.max || .55) && c.f > .02) { c.f = 0; c.scared = E.t; if (o.fast) E.say(o.fast, 2.5); } else if (f > (c.f || 0) && f - (c.f || 0) < .16) c.f = Math.min(1, f); } c.k = clamp((c.f || 0) / .94); },
  blow(c, E, o, d, dt) { if (!d.me) c.n = 0, c.bl = 0; const w = E.pt.on ? UV(E.pt.x, E.pt.z)[1] : null, dw = w === null || c.lw == null ? 0 : w - c.lw; c.lw = w; c.gust = Math.max(0, (c.gust || 0) - dt * 1.4); if (d.me && d.ok && d.d < c.r * 2.2 && E.pt.v > (o.fast || 1.1) && dw > 0) { c.bl = (c.bl || 0) + dw; c.gust = 1; if (c.bl > o.len) { c.bl = 0; c.n++; } } else if (dw < 0) c.bl = 0; c.k = Math.min(c.n / o.taps, c.k + dt / (o.sec || 3)); },
  timing(c, E, o, d, dt) { if (!d.me) c.n = 0; c.pt = (E.t % o.every) / o.every; c.open = c.pt > o.win[0] && c.pt < o.win[1]; c.k = Math.min(c.n / o.taps, c.k + dt / (o.sec || 1.5)); },
  sky(c, E, o, d, dt) { if (!d.me) c.saw = 0; else if (E.mood === o.from) c.saw = 1; const on = c.saw && E.mood === o.till; c.t = on ? c.t + dt : 0; c.k = clamp(c.t / o.sec); },
  tap(c, E, o, d, dt) { if (c.run && !d.me) c.run = 0, c.t = 0; if (c.run) c.t += dt; c.k = clamp(c.t / o.sec); },
  taps(c, E, o, d, dt) { const g = c.n / o.taps; c.k = Math.min(g, c.k + dt / o.sec); if (!d.me) { c.n = 0; c.k = 0; } },
  hold(c, E, o, d, dt) { c.t = d.me && d.ok && d.d < c.r && (!o.calm || E.pt.v < .25) ? c.t + dt : Math.max(0, c.t - dt * 1.5); c.k = clamp(c.t / o.sec); },
  rub(c, E, o, d, dt) { const v = Math.min(E.pt.v || 0, o.max || 2.5); if (d.me && d.ok && d.d < c.r && v > (o.fast || .06)) c.t += v * dt; else c.t = Math.max(0, c.t - dt * .03); c.k = clamp(c.t / o.len); },
  still(c, E, o, d, dt) { if (!d.me) c.pre = 0; if (o.pre && d.me && d.ok && d.d < c.r && E.pt.v > .45) { c.pre = 1; c.t = 0; } const q = d.me && d.ok && (!o.pre || c.pre) && (!E.pt.on || (d.d > (o.away || .42) && E.pt.v < .12)); c.t = q ? c.t + dt : Math.max(0, c.t - dt * 4); c.k = clamp(c.t / o.sec); },
  carry(c, E, o, d, dt) {
    if (!d.me) c.held = c.put = 0; const T = o.to, g = [T[0], c.c0 + T[1], T[2]];
    if (c.held) { if (!E.pt.on) { c.idle += dt; if (c.idle > 5) c.held = 0; } else { c.idle = 0; const [U, W] = UV(E.pt.x, E.pt.z), Y = c.y + c.h, u1 = U + (Y - (E.pt.y ?? c.p.rim)) / Math.tan(c.p.el), q = damp(11, dt); c.u = lerp(c.u, u1, q); c.v = lerp(c.v, W, q); c.y = lerp(c.y, Math.max(c.y0, g[2]) + (o.up ?? .10), q); if (Math.hypot(c.v - g[1], (c.u - g[0]) * Math.sin(c.p.el)) < (o.near || .13)) { c.put = 1; c.held = 0; c.t = 0; E.blip(420, .05, 300); } } }
    if (c.put) { const q = damp(9, dt); c.u = lerp(c.u, g[0], q); c.v = lerp(c.v, g[1], q); c.y = lerp(c.y, g[2], q); c.t += dt; c.k = .5 + .5 * clamp(c.t / o.sec); } else { if (!c.held) { const q = damp(5, dt); c.u = lerp(c.u, c.u0, q); c.v = lerp(c.v, c.v0, q); c.y = lerp(c.y, c.y0, q); } const D = Math.hypot(g[0] - c.u0, g[1] - c.v0) || 1; c.k = .5 * clamp(1 - Math.hypot(g[0] - c.u, g[1] - c.v) / D) * (c.held ? 1 : .98); }
    [c.x, c.z] = XZ(c.u, c.v); c.root.position.set(c.x, c.y, c.z);
  },
  pull(c, E, o, d, dt) {
    if (!d.me) c.held = c.put = 0; if (c.held && E.pt.on) { const [U, W] = UV(E.pt.x, E.pt.z), s = Math.sin(c.p.el), D = ((W - c.g0[1]) * o.dir[0] + (U - c.g0[0]) * s * o.dir[1]) / o.len; c.pull = clamp(D); c.idle = 0; } else if (c.held && (c.idle += dt) > 2.5) c.held = 0;
    if (c.pull >= .98 && !c.put) { c.put = 1; c.t = 0; } if (c.put) c.t += dt; else if (!c.held) c.pull = Math.max(0, c.pull - dt * .8); c.k = c.put ? .6 + .4 * clamp(c.t / o.sec) : .6 * c.pull;
  },
  strokes(c, E, o, d, dt) { if (!d.me) { c.sa = c.sb = 0; } const s = E.pt.on ? UV(E.pt.x, E.pt.z)[0] * Math.sin(c.p.el) : null, ds = s === null || c.ls === null || c.ls === undefined ? 0 : s - c.ls; c.ls = s; if (d.me && d.d < c.r * 1.25 && Math.abs(ds) < .2) { if (Math.abs(ds) > .0006) c.dir2 = ds > 0 ? -1 : 1; if (ds > 0) c.sa = (c.sa || 0) + ds; else if ((c.sa || 0) >= o.len) c.sb = (c.sb || 0) - ds; } c.k = clamp((c.sa || 0) / o.len) * .5 + clamp((c.sb || 0) / o.len) * .5; },
  pairhold(c, E, o, d, dt) { if (!d.me) c.ta = c.tb = 0; const e = c.two, d2 = d.me ? reach(E, c.p, e.u, e.y + e.h, e.v) : 9, r2 = e.r; if (d.me && d.ok && d.d < c.r) { c.at = 1; c.ta += dt; } else if (d.me && d.ok && d2 < r2) { c.at = 2; c.tb += dt; } else { if (c.ta < o.sec) c.ta = Math.max(0, c.ta - dt); if (c.tb < o.sec) c.tb = Math.max(0, c.tb - dt); if (d.d > .5 && d2 > .5) { if (c.lz) c.lz.idle = 1; } } c.ka = clamp(c.ta / o.sec); c.kb = clamp(c.tb / o.sec); c.k = (c.ka + c.kb) / 2; },
  swipe(c, E, o, d, dt) { if (!d.me) c.bins = 0; if (d.me && d.ok && E.pt.on && E.pt.v > .05) { const f = (UV(E.pt.x, E.pt.z)[1] - c.v) / (2 * o.long) + .5, i = Math.floor(f * 8); c.at = f; if (d.d < o.long * 1.1 && i >= 0 && i < 8) c.bins |= 1 << i; } let n = 0; for (let i = 0; i < 8; i++) n += (c.bins || 0) >> i & 1; c.k = Math.min(n / 8, c.k + dt * .9); },
  strokedown(c, E, o, d, dt) { if (!d.me) c.sa = 0; if (d.me && E.pt.on) { const [U, W] = UV(E.pt.x, E.pt.z), sv = ((E.pt.y ?? c.p.rim) - c.y) * Math.cos(c.p.el) - (U - c.u) * Math.sin(c.p.el), f = .5 - sv / (2 * o.long * Math.cos(c.p.el)); if (Math.abs(W - c.v) < .16 && f > -.15 && f < 1.15) { if (f < .15) c.go = 1; if (c.go && f > (c.sa || 0) && f - (c.sa || 0) < .28) c.sa = Math.min(1, (c.sa || 0) + Math.min(f - (c.sa || 0), dt * .9)); } } c.k = clamp((c.sa || 0) / .96); },
  press(c, E, o, d, dt) { const on = d.me && d.ok && E.pt.on && d.d < c.r; if (!d.me) c.go = c.t = c.tb = 0; if (on && !c.go) c.t = Math.min(o.sec, c.t + dt); else if (!on && c.t >= o.sec) c.go = 1; else if (!on && !c.go) c.t = Math.max(0, c.t - dt * 2); if (c.go) c.tb += dt; c.k = .5 * clamp(c.t / o.sec) + .5 * clamp(c.tb / (o.back || 3)); },
  pair(c, E, o, d, dt) { if (!d.me) c.fa = c.fb = 0, c.ta = c.tb = 0; if (c.fa) c.ta += dt; if (c.fb) c.tb += dt; c.ka = clamp(c.ta / o.sec); c.kb = clamp(c.tb / o.sec); c.k = (c.ka + c.kb) / 2; }
};
const POKE = {
  count(c, E, o) { let b = -1, bd = o.near || .13; o.P.forEach((q, i) => { const d = off(E, c, q); if (d < bd) { bd = d; b = i; } }); if (b >= 0 && !((c.hit || 0) >> b & 1)) { c.hit = (c.hit || 0) | 1 << b; E.blip(380 + 50 * b, .06); } },
  timing(c, E, o) { if (c.n >= o.taps) return; if (c.open) { c.n++; E.blip(620, .08, 820); } else if (o.miss) E.say(o.miss, 2); },
  tap(c, E, o) { if (!c.run) { c.run = 1; c.t = 0; } }, taps(c, E, o) { if (c.n < o.taps && c.k >= (c.n - .7) / o.taps) c.n++; },
  carry(c, E) { if (c.put) return; c.held = c.held ? 0 : 1; c.idle = 0; if (c.held) E.say('夹起来了，挪到地方就放下', 2.4); }, pull(c, E) { if (c.put) return; c.held = 1; c.idle = 0; c.g0 = UV(E.pt.x, E.pt.z); }, pair(c) { c.fa = 1; }
};
export function act(L, o) {
  if (o.pool) o.y = Math.max(-3, level(o.pool[0], .25)) + o.pool[1]; const p = L.by[o.pid], c0 = C(L.zone.k), [u, b] = o.at, v = c0 + b, [x, z] = XZ(u, v), y = o.y ?? (o.sea !== undefined ? .02 + o.sea : height(x, z) + (o.up0 || 0)); o = { sec: 4, taps: 3, rest: 9, ...o }; if (o.to && o.to[2] === undefined) o.to = [o.to[0], o.to[1], height(...XZ(o.to[0], c0 + o.to[1])) + (o.toUp || 0)];
  const c = L.add('act', o.pid, x, z, o.r ?? .12, { name: o.name || '', key: o.key, o, p, u, v, c0, h: o.h ?? .06, t: 0, k: 0, n: 0, sk: 0, pull: 0, ka: 0, kb: 0, ta: 0, tb: 0, free: 1, weak: o.weak }); c.y = c.y0 = c.yb = y; c.u0 = u; c.v0 = v; c.root.position.set(x, y, z); c.root.rotation.set(0, Math.PI / 4, 0);
  c.gy = (X, Z) => height(...XZ(c.u0 + Z, c.v0 + X)) + UP - c.y0; // 舞台上 (X, Z) 那儿的地面有多高
  META[o.key] = { ...o, c0 }; if (typeof window !== 'undefined') (window.__acts ||= {})[o.key] = c; const bag = c.bag = Object.create(c); if (o.lens) lensOf(L, c, o.lens, bag); // 模型都存在 bag 里，读得到 c 的东西，又不会盖掉它
  o.make?.(bag, c.root); if (Object.hasOwn(bag, 'extra')) { if (c.extra) c.extra.add(bag.extra); else c.extra = bag.extra; }
  if (o.at2) { const [u2, b2] = o.at2, [x2, z2] = XZ(u2, c0 + b2), y2 = o.y2 ?? height(x2, z2), e = c.two = L.add('act2', o.pid, x2, z2, o.r2 ?? o.r ?? .12, { name: o.name2 || o.name, key: o.key + '2', one: c, h: o.h2 ?? c.h, free: 1 }); e.y = y2; e.u = u2; e.v = c0 + b2; e.root.position.set(x2, y2, z2); e.root.rotation.set(0, Math.PI / 4, 0); e.bag = bag.two = Object.create(e); o.make2?.(e.bag, e.root); }
  L.U.act2 ||= (e, E) => { e.hidden = e.one.hidden; }; L.POKE.act2 ||= (e, E) => { const c = e.one; if (!ok(c.o, E)) { const w = why(c.o, E); if (w) E.say(w); return; } if (c.done) return; c.fb = 1; c.o.tap?.(c.bag, E, 2); };
  L.POKE.act ||= (c, E) => { const o = c.o; if (!ok(o, E)) { const w = why(o, E); if (w) E.say(w, 3); return; } if (c.done) return; E.blip(300 + 200 * Math.random(), .05, 260); POKE[o.mode]?.(c, E, o); o.tap?.(c.bag, E, 1); };
  L.U.act ||= (c, E) => {
    const o = c.o, dt = E.dt, D = c.D ||= {}; D.me = E.me.focus?.id === c.pid; D.ok = ok(o, E); c.hidden = o.show ? !inWin(o.show, E.dial) : false; D.d = D.me ? reach(E, c.p, c.u, c.y + c.h, c.v) : 9;
    if (o.pool) { const l = level(o.pool[0], E.dial); if (l < -8) c.hidden = true; else { const y = l + o.pool[1]; c.y0 = y; if (!c.held && !c.put) c.y = y; c.root.position.y = c.y; if (c.gl) c.gl.position.y = c.gb + c.y - c.yb; } }
    if (o.sea !== undefined) { c.y = c.y0 = E.sea + o.sea; c.root.position.y = c.y; if (c.gl) c.gl.position.y = c.gb + c.y - c.yb; if (c.two && o.sea2 !== undefined) { c.two.y = E.sea + o.sea2; c.two.root.position.y = c.two.y; } }
    if (o.mode === 'season') {
      const [a, b] = o.span, raw = clamp((E.dial - a) / (b - a)); if (!D.me) c.seen = 0; else if (raw < .06 && c.sk < .1) { c.seen = 1; c.done = 0; } c.sk += clamp(raw - c.sk, -dt * .7, dt * .7); c.k = c.sk;
      if (D.me && c.seen && c.sk > .97 && !c.done && (!o.if || o.if(E))) { c.done = 1; E.note(o.key); }
    } else if (!c.done) { if (c.hidden) { c.i = c.ft = c.hit = c.an = c.f = c.bl = c.saw = 0; c.run = c.t = c.n = c.k = c.held = c.put = c.fa = c.fb = 0; } else STEP[o.mode](c, E, o, D, dt); if (c.k >= 1) { c.done = 1; c.rest = o.rest; if (D.me && !c.hidden) E.note(o.key); } }
    else if ((c.rest -= D.me ? dt : dt * 3) < 0) { if (o.soft && c.k > 0) c.k = Math.max(0, c.k - dt * .8); else { c.i = c.ft = c.hit = c.an = c.f = c.bl = c.saw = 0; c.done = c.run = c.go = c.bins = c.sa = c.sb = c.t = c.n = c.k = c.held = c.put = c.fa = c.fb = c.ta = c.tb = c.ka = c.kb = c.pull = 0; if (o.mode === 'carry') { c.u = c.u0; c.v = c.v0; c.y = c.y0; [c.x, c.z] = XZ(c.u, c.v); c.root.position.set(c.x, c.y, c.z); } } }
    if (c.force !== undefined) { c.k = c.ka = c.kb = c.force; D.me = true; if (o.mode === 'carry') { const f = Math.min(1, c.force * 2); c.u = lerp(c.u0, o.to[0], f); c.v = lerp(c.v0, c.c0 + o.to[1], f); c.y = lerp(c.y0, o.to[2], f); [c.x, c.z] = XZ(c.u, c.v); c.root.position.set(c.x, c.y, c.z); } }
    if (c.glass) { const on = D.me && !c.hidden && c.k > .03; c.gs = clamp((c.gs || 0) + (on ? dt : -dt) * 3.5); const s = c.gs * c.gs * (3 - 2 * c.gs), w = s > .02; if (c.glass.visible !== w) c.glass.visible = w; if (w) c.glass.scale.setScalar(Math.max(.05, s)); }
    if (!c.hidden) o.frame?.(c.bag, E, c.k, D);
  };
  return bag;
}
// 放大镜：浮在东西旁边，正对镜头。make(g, c) 往里画，坐标是镜子里的右和上
function lensOf(L, c, q, bag) {
  const p = c.p, out = G(), g = c.glass = G(), D = q.D ?? .55, dx = q.dx ?? 0, dy = q.dy ?? .3, s = Math.sin(p.el), k = Math.cos(p.el), y = c.y + c.h; const [x, z] = XZ(c.u + k * D - s * dy, c.v + dx); out.position.set(x, y + s * D + k * dy, z); out.rotation.set(-p.el, Math.PI / 4, 0, 'YXZ'); g.add(glass(L.mesh, q.R, q.col || [58, 44, 26])); const e = c.lz = G(); e.position.z = .02; g.add(e); g.visible = false; c.gl = out; c.gb = out.position.y; out.add(g); L.scene.add(out); c.extra = out; q.make?.(e, bag);
}
// 做一块网格，挂到 g 上
export const part = (L, g, f, n = 512) => { const c = new Cloud(n); f(c); const m = L.mesh(c); g.add(m); return m; };
export const soft = (L, g, f, n = 512) => { const c = new Cloud(n); f(c); const m = L.soft(c); m.u.uWag.value = 0; g.add(m); return m; };
export const glowing = (L, g, f, k = .62) => { const c = new Cloud(512); f(c); const m = L.mesh(lit(c, k)); g.add(m); return m; };
export const grp = (g, x = 0, y = 0, z = 0) => { const q = G(); q.position.set(x, y, z); g.add(q); return q; };
// 沿着几个点走：P 是 [[x, y, z], …]，y 写 null 就贴着地
export function trail(c, o, P, k, up = 0) { const n = P.length - 1, f = clamp(k) * n, i = Math.min(n - 1, f | 0), t = f - i, A = P[i], B = P[i + 1], X = lerp(A[0], B[0], t), Z = lerp(A[2], B[2], t); o.position.set(X, A[1] === null ? c.gy(X, Z) + up : lerp(A[1], B[1] ?? A[1], t), Z); const dx = B[0] - A[0], dz = B[2] - A[2]; if (Math.hypot(dx, dz) > .001) { const y = Math.atan2(dx, dz); o.yw = o.yw === undefined ? y : turn(o.yw, y, .16); o.rotation.y = o.yw; } return o; }
// 放在地上：x 右 z 前，r 朝哪边（0 朝镜头，π/2 朝右）
export const sit = (c, o, x, z, r = 0, up = 0) => { const g = o.g || o; g.position.set(x, c.gy(x, z) + up, z); g.rotation.y = r; return o; };
// 整个放大：片的大小也要跟着放，不然会露缝。做完模型再调
export const big = (g, s) => { g.scale.setScalar(s); g.traverse(m => { const a = m.geometry?.attributes?.aS; if (a) { for (let i = 0; i < a.count; i++) { a.array[i * 4] *= s; a.array[i * 4 + 1] *= s; } a.needsUpdate = true; } }); };
export const show = (o, v) => { v = !!v; if (o.visible !== v) o.visible = v; };
// 一片一片地露出来：按画的先后，k 从 0 到 1
export const reveal = (m, band = .15) => { const a = m.geometry.attributes.aS, A = a.array, s0 = A.slice(), n = a.count; let last = -1; return k => { if (k === last || (Math.abs(k - last) < .006 && k > 0 && k < 1)) return; last = k; for (let i = 0; i < n; i++) { const f = clamp((k * (1 + band) - i / n) / band); A[i * 4] = s0[i * 4] * f; A[i * 4 + 1] = s0[i * 4 + 1] * f; } a.needsUpdate = true; show(m, k > .002); }; };
export const size = (o, s) => { show(o, s > .02); o.scale.setScalar(Math.max(.02, s)); };

/* 手指当探头：marks 里每个点有自己的读数，指在中间就按远近混着读。dec 一位小数（酸碱度）。
   notes：[{ key, need: ['a', 'b'], mood, dial }]，每个点停够 .8 秒才算量过 */
export function probe(L, { pid, k, dec = 0, plain = 0, marks, notes, out = .5 }) {
  const p = L.by[pid], c0 = C(L.zone.k), M = Object.entries(marks), got = {}; let T = 0, near = null, nd = 9;
  const g = gauge(L, pid, k ?? p.h * .95, (u, v, E) => {
    let a = 0, b = 0; nd = 9; for (const [id, m] of M) { const [mu, mv] = m.at, y = m.y ?? height(...XZ(mu, c0 + mv)), d = reach(E, p, mu, y, c0 + mv), w = 1 / (d * d + .003) ** 2; a += w * m.t(E); b += w; if (d < nd) { nd = d; near = id; } }
    if (nd > out) { T = 0; return 0; } T = a / b; return Math.max(.4, dec ? T * 10 : T);
  }, (t, u, v, c, E) => {
    if (!t) return ''; const hit = nd < (marks[near].r || .17); for (const n of notes) { const key = n.key, q = got[key] ||= {}, w = q.w ||= {}; for (const s of n.need) { const [id, md] = s.split('@'); if (near !== id || !hit || !inWin(n.dial, E.dial) || !(md ? md === E.mood : !n.mood || moods(n.mood).includes(E.mood))) continue; w[s] = (w[s] || 0) + E.dt; } if (n.need.every(s => w[s] > .8)) { if (!q.done) E.note(key); q.done = 1; } } return marks[near].say?.(E) || '';
  });
  const kk = k ?? p.h * .95, card = L.scene.children[L.scene.children.length - 2].children[1]; if (dec || plain) { const a = card.children[0].geometry.attributes.aS; for (let i = a.count - 7; i < a.count; i++) a.setXYZW(i, 0, 0, a.getZ(i), a.getW(i)); a.needsUpdate = true; } // 不是温度就把那个小圈藏掉
  if (dec) { const d = new Cloud(8); d.push(0, 0, 0, 0, 0, 1, 1, 0, 0, .0055 * kk, .0055 * kk, 255, 124, 64, 2, K.GLOW, 0); const m = L.mesh(d); m.position.set(-.098 * kk, .146 * kk, .015 * kk + .02); m.layers.set(2); card.add(m); }
  for (const n of notes) META[n.key] = { mode: 'read', pid, key: n.key, dial: n.dial, mood: n.mood, c0, steps: n.need.map(s => { const [id, md] = s.split('@'), m = marks[id]; return { at: m.at, y: m.y, mood: md }; }) };
  return g;
}

/* ---------- 测试：照着 META 把每条手记做一遍 ---------- */
export function play(S, key) {
  const M = META[key]; if (!M) throw '没有登记这条手记'; const { pid, mode } = M, all = S.life.all, c = all.find(q => q.key === key), p = S.life.L.by[pid];
  const good = M.dial ? (M.dial[0] + M.dial[1]) / 2 : null, bad = M.dial ? (M.dial[0] > .18 ? 0 : 1) : null, md = moods(M.mood)?.[0], tgt = () => aim(p, c.u, c.y + c.h, c.v), not = w => S.not(key, w);
  const setup = () => { if (good !== null) S.dial(good); if (md) S.mood(md); S.crouch(pid); };
  const tryIt = () => { // 完整做一遍
    if (NEW[mode]) NEW[mode](); else if (mode === 'tap') { S.point(...tgt()); S.poke(c); S.run(M.sec + 1); } else if (mode === 'taps') for (let i = 0; i < M.taps; i++) { S.point(...tgt()); S.poke(c); S.run(M.sec / M.taps + .3); }
    else if (mode === 'hold') { for (let i = 0; i < (M.sec + 1) * 30; i++) S.point(...tgt()); } else if (mode === 'rub') rub(M.len * 1.25); else if (mode === 'still') { if (M.pre) S.stir({ x: tgt()[0], z: tgt()[1] }, 1, .06); S.away(); S.run(M.sec + 1.5); }
    else if (mode === 'carry') { S.point(...tgt()); S.poke(c); drag(M.to, 2); S.run(M.sec + 1.5); } else if (mode === 'pull') { S.point(...tgt()); S.poke(c); pull(1.1); S.run(M.sec + 1.5); }
    else if (mode === 'pair') { S.point(...tgt()); S.poke(c); S.run(M.sec + .5); const e = c.two; S.point(...aim(p, e.u, e.y + e.h, e.v)); S.poke(e); S.run(M.sec + .5); }
  };
  const P3 = q => S.point(...aim3(c, q)), glide = (a, b, t) => { for (let i = 0, n = Math.ceil(t * 30); i <= n; i++) P3([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), a[2] === undefined ? undefined : lerp(a[2], b[2], i / n)]); };
  const NEW = {
    trace(h) { const P = M.P, n = h ? Math.ceil(P.length / 2) - 1 : P.length; P3(P[0]); for (let i = 1; i < n; i++) glide(P[i - 1], P[i], .6); S.run(h ? .3 : (M.sec || 3) + .5); },
    follow(h) { for (let i = 0; i < (h ? M.sec * .5 : M.sec * 1.6 + 1) * 30 && !S.got.has(key); i++) P3(M.T((c.ft || 0) + 1 / 30, c)); },
    count(h) { M.P.slice(0, h ? M.P.length - 1 : 99).forEach(q => { P3(q); S.poke(c); S.run(.2); }); S.run((M.sec || 2) + .5); },
    circle(h) { const n = Math.round((h ? .45 : 1.15) * M.turns * 40); for (let i = 0; i <= n; i++) { const a = i / 40 * 6.283; S.point(...aim(p, c.u + Math.sin(a) * c.r * .8 / Math.sin(p.el), c.y + c.h, c.v + Math.cos(a) * c.r * .8)); } S.run(1.6); },
    slow(h) { const L = M.long, y = c.h; if (h) { glide([-L, 0, y], [L, 0, y], .5); return; } glide([-L, 0, y], [L, 0, y], 2 * L / (M.max || .55) / .55); },
    blow(h) { for (let j = 0; j < (h ? 1 : M.taps + 1); j++) { glide([-c.r, 0, c.h], [c.r + M.len, 0, c.h], (c.r * 2 + M.len) / (M.fast || 1.1) / 1.7); glide([c.r, 0, c.h], [-c.r, 0, c.h], .4); } S.run((M.sec || 3) + .5); },
    timing(h) { P3([0, 0, c.h]); for (let i = 0; i < 900 && c.open; i++) S.frame(); if (h) { S.point(...tgt()); S.poke(c); return; } for (let j = 0; j < M.taps; j++) { for (let i = 0; i < 900 && !(c.open && c.pt < M.win[1] - .08); i++) S.point(...tgt()); S.poke(c); for (let i = 0; i < 900 && c.open; i++) S.frame(); } S.run((M.sec || 1.5) + .5); }
  };
  const rub = n => { let s = 0; const [x, z] = tgt(), w = M.fast ? .9 * c.r : .6 * c.r, sp = M.fast ? Math.max(1.4, M.fast * 1.6) : .9; let a = 0; while (s < n && a < 3000) { a++; const t = a / 30 * sp / w; S.point(x + Math.sin(t) * w * .7, z - Math.sin(t) * w * .7); s += S.E.pt.v / 30; } };
  const drag = ([u, b, y], t) => { const y1 = Math.max(c.y0, y) + (M.up ?? .10) + c.h, a = tgt(), e = aim(p, u, y1, c.c0 + b); S.drag(a, e, t); S.hold(...e, .8); }, pull = k => { const [x, z] = tgt(), s = Math.sin(p.el), d = XZ(M.dir[1] * M.len * k / s, M.dir[0] * M.len * k); S.drag([x, z], [x + d[0], z + d[1]], 1.5); };
  if (mode === 'season') { const [a, b] = M.span; S.dial(b); S.crouch(pid); S.run(4); not('没有守着看它变，不该记下'); S.dial(a); S.run(4); not('年份还没拨过去，不该记下'); S.slide(a, b, 4); S.run(3); return; }
  if (mode === 'read') { const go = q => { if (q.mood) S.mood(q.mood); S.hold(...aim(p, q.at[0], q.y ?? height(...XZ(q.at[0], M.c0 + q.at[1])), M.c0 + q.at[1]), 1.6); }; if (md || bad !== null) { if (bad !== null) S.dial(bad); if (md) S.mood(md === 'head' ? 'off' : 'head'); S.crouch(pid); for (const q of M.steps) if (!q.mood) go(q); if (!M.steps[0].mood) not('时候不对，不该记下'); S.away(); } setup(); go(M.steps[0]); not('只量了一处，不该记下'); for (const q of M.steps.slice(1)) go(q); return; }
  if (mode === 'sky') { if (good !== null) S.dial(good); S.mood(M.till); S.crouch(pid); S.run(M.sec + 2); not('没有守着灯换，不该记下'); S.mood(M.from); S.run(2); not('灯还没换过去，不该记下'); S.mood(M.till); S.run(M.sec + 1); return; }
  if (bad !== null) { S.dial(bad); if (md) S.mood(md); S.crouch(pid); if (!c.hidden) { try { tryIt(); } catch (e) { if (!/藏着/.test(e)) throw e; } } not('年份不对，不该记下'); S.away(); S.run(2); }
  if (md) { if (good !== null) S.dial(good); S.mood(md === 'head' ? 'off' : 'head'); if (!moods(M.mood).includes(S.E.mood)) { S.crouch(pid); if (!c.hidden) tryIt(); not('灯不对，不该记下'); S.away(); S.run(2); } }
  setup(); if (NEW[mode]) { NEW[mode](1); not('只做了一半，不该记下'); S.away(); S.leave(); S.run(2); S.crouch(pid); NEW[mode](); return; }
  if (mode === 'press') { S.hold(...tgt(), M.sec * .5); S.away(); S.run(1.5); not('按得太短，不该记下'); S.hold(...tgt(), M.sec + .6); not('还没松手，不该记下'); S.away(); S.run((M.back || 3) + 1); return; }
  if (mode === 'pairhold') { const e = c.two; S.hold(...tgt(), M.sec + .5); not('只看了一处，不该记下'); S.hold(...aim(p, e.u, e.y + e.h, e.v), M.sec + .5); return; }
  if (mode === 'swipe') { const A = aim(p, c.u, c.y + c.h, c.v - M.long * .98), B = aim(p, c.u, c.y + c.h, c.v + M.long * .98), Z = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; S.drag(A, Z, 1.5); S.run(1); not('只划了一半，不该记下'); S.drag(Z, B, 1.5); S.run(1.5); return; }
  if (mode === 'strokedown') { const A = aim(p, c.u, c.y + M.long, c.v), B = aim(p, c.u, c.y - M.long, c.v), Z = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; S.drag(B, A, 1); not('往上划的，不该记下'); S.away(); S.run(1); S.drag(A, Z, 2); not('只划了一半，不该记下'); S.drag(Z, B, 2); S.run(.5); return; }
  if (mode === 'strokes') { const [x, z] = tgt(), w = M.r * .6 / Math.sin(p.el), d = XZ(w, 0), a = [x - d[0], z - d[1]], b = [x + d[0], z + d[1]]; S.drag(b, a, 1); not('只往上划了，不该记下'); S.away(); S.drag(a, b, 1); S.away(); S.drag(a, b, 1); not('只往下划了，不该记下'); S.drag(b, a, 1); S.drag(a, b, .5); S.drag(b, a, 1); S.run(.5); return; }
  if (mode === 'tap') { S.point(...tgt()); S.poke(c); not('刚碰到，还没看完，不该记下'); S.run(M.sec + 1); } else if (mode === 'taps') { for (let i = 0; i < M.taps; i++) { S.point(...tgt()); S.poke(c); if (i === M.taps - 1) not('还没演完，不该记下'); S.run(M.sec / M.taps + .3); if (i < M.taps - 1) not('次数还不够，不该记下'); } }
  else if (mode === 'hold') { for (let i = 0; i < M.sec * 15; i++) S.point(...tgt()); not('停得不够久，不该记下'); S.away(); S.run(M.sec); for (let i = 0; i < (M.sec + 1) * 30; i++) S.point(...tgt()); }
  else if (mode === 'rub') { S.hold(...tgt(), 4); not('只停着没有拨，不该记下'); rub(M.len * .5); not('拨得不够，不该记下'); rub(M.len * 1.2); }
  else if (mode === 'still' && M.first) { S.away(); S.run(M.sec + 2); not('它还没吞过东西，不该记下'); const F = META[M.first], f = all.find(q => q.key === M.first); S.point(...aim(p, f.u, f.y + f.h, f.v)); S.poke(f); S.run(F.sec + .5); not('刚吞完，还没瘪下去，不该记下'); S.away(); S.run(M.sec + 2); }
  else if (mode === 'still') { if (M.pre) { S.away(); S.run(M.sec + 2); not('还没惊动它，不该记下'); } for (let i = 0; i < 10; i++) S.stir({ x: tgt()[0], z: tgt()[1] }, 1, .06); not('手一直在旁边晃，不该记下'); S.away(); S.run(M.sec + 2); }
  else if (mode === 'carry') { S.point(...tgt()); S.poke(c); S.hold(...tgt(), 2); not('还没送到，不该记下'); drag(M.to, 2); S.run(M.sec + 1.5); }
  else if (mode === 'pull') { S.point(...tgt()); S.poke(c); pull(.5); S.run(1.5); not('只拉了一半，不该记下'); S.away(); S.run(5); S.point(...tgt()); S.poke(c); pull(1.1); S.run(M.sec + 1.5); }
  else if (mode === 'pair') { S.point(...tgt()); S.poke(c); S.run(M.sec + .5); not('只碰了一个，不该记下'); const e = c.two; S.point(...aim(p, e.u, e.y + e.h, e.v)); S.poke(e); S.run(M.sec + .5); }
}

// 只是摆着看的东西
export function deco(L, pid, at, f, y) { const [x, z] = XZ(at[0], C(L.zone.k) + at[1]), c = L.add('deco', pid, x, z, .001, { weak: 1, name: '', free: 1 }); c.y = y ?? height(x, z); c.root.position.set(x, c.y, z); c.root.rotation.set(0, Math.PI / 4, 0); c.gy = (X, Z) => height(...XZ(at[0] + Z, C(L.zone.k) + at[1] + X)) + UP - c.y; f(c.root, c); L.U.deco ||= (c, E) => { c.tick?.(E); }; return c; }
