// 手指能做的几种事：按一下、停住不动、拿放大镜看、抹、拖过去、翻开石头、量、顺着摸、等水位。
// 每一种都同时写好了「怎么做出来」（L.how），测试就照着它真的做一遍，做之前先试一次条件不够的。
import { G, V, lens as glass, big, gauge, lit, parts, any, damp, turn } from '../engine/life/kit.js';
import { Cloud, K, rnd, rr, sm, noise } from '../engine/splat.js';
import { XZ, UV, height, normal, clamp, lerp, boulder } from '../engine/coast.js';
import { CFG } from '../engine/cfg.js';
import { swim } from './olm.js';

export const MOODS = ['head', 'red', 'uv', 'off'];
export const ok = (w, E) => !w || ((!w.dial || (E.dial >= w.dial[0] && E.dial <= w.dial[1])) && (!w.mood || w.mood.includes(E.mood)) && (!w.if || w.if(E)));
const right = (S, w) => { if (w?.dial) S.dial(w.set ?? (w.dial[0] <= 0 ? w.dial[1] * .5 : w.dial[1] >= 1 ? w.dial[0] + (1 - w.dial[0]) * .5 : (w.dial[0] + w.dial[1]) / 2)); if (w?.mood) S.mood(w.mood[0]); }, wrong = (S, w) => { if (w?.dial) S.dial(w.dial[0] > 0 ? 0 : 1); if (w?.mood) S.mood(MOODS.find(m => !w.mood.includes(m))); };

export function tools(L) {
  const { mesh, soft, by } = L, how = (L.how ||= {}), T = { how };
  L.U.thing = (c, E) => { L.sea = E.sea; for (const f of c.fs) f(c, E); }; L.sea ??= -.04; L.POKE.thing = (c, E) => { for (const f of c.taps) f(c, E); };
  const here = (E, pid) => E.me.focus?.id === pid;
  // 世界里的一点，从镜头看过去，落在手指那一层水平面的哪里
  T.plane = (p, x, y, z, Y = p.rim) => { const [u, v] = UV(x, z); return XZ(u - (y - Y) / Math.tan(p.el), v); };
  T.seat = (c, E) => T.plane(by[c.pid], c.x, c.y + (c.h || .02), c.z, E?.pt.y ?? by[c.pid].rim);
  T.near = (E, c, R = .15) => { if (!E.pt.on || !here(E, c.pid)) return false; const [x, z] = T.seat(c, E); return Math.hypot(E.pt.x - x, E.pt.z - z) < R; };
  // 手指点着的那条视线，碰到的地面
  T.under = E => { const p = E.me.focus, [u, v] = UV(E.pt.x, E.pt.z), t = Math.tan(p.el), Y = E.pt.y ?? p.rim; for (let s = 1.6; s > -1.2; s -= .012) { const [x, z] = XZ(u + s, v), y = height(x, z); if (y >= Y + s * t) return [x, y, z]; } const [x, z] = XZ(u, v); return [x, height(x, z), z]; };
  T.at = (pid, a, b) => { const p = by[pid]; return XZ(p.u + a * p.ru, p.v + b * p.rv); };
  // 摆一样东西。m 不会弯的片（一个或几个），s 会弯的片；y 是写死的高度，不写就贴地
  T.put = (pid, a, b, o = {}) => {
    const kk = o.k ?? 1.35; if (kk !== 1) for (const q of [].concat(o.m || [], o.s || [])) if (!q.bigged) { q.bigged = 1; big(q, kk); } const [x, z] = o.xz || T.at(pid, a, b), c = L.add('thing', pid, x, z, Math.max(.06, (o.r || .09) * (o.m || o.s ? kk : 1)), { fs: [], taps: [], name: o.name || '', yaw: o.yaw ?? rr(0, 6.28), lift: o.lift || 0, h: o.h ?? .03, id: o.id, j: 0, side: b > 0 ? -1 : 1 });
    if (o.y !== undefined) c.at = typeof o.y === 'function' ? o.y : () => o.y; L.sit(c, o.flat || 0); c.g = G(); c.root.add(c.g); c.ms = [].concat(o.m || []).map(k => mesh(k)); c.ss = [].concat(o.s || []).map(k => soft(k)); for (const q of [...c.ms, ...c.ss]) c.g.add(q); if (o.hidden) c.hidden = true; if (o.far) c.far = 1; if (o.float !== undefined) { const f = c => { c.y = Math.max(height(c.x, c.z), L.sea) + o.float; c.root.position.set(c.x, c.y, c.z); c.root.rotation.set(0, c.yaw, 0); }; f(c); c.fs.push(c => { if (!c.held) f(c); }); } if (o.tick) c.fs.push(o.tick); if (o.tap) c.taps.push(o.tap); c.x0 = c.x; c.z0 = c.z; c.yaw0 = c.yaw; const rig = [].concat(o.s || []).find(k => k.rig)?.rig; if (rig) c.fs.push((c, E) => swim(c, c.ss[0], rig, E)); return c; // 洞螈的身子一帧帧重新摆
  };
  T.tick = (c, f) => { c.fs.push(f); return c; }; T.tap = (c, f) => { c.taps.push(f); return c; };
  const trial = (key, pid, w, act, t, not = '条件不够也记下了') => { how[key] = S => { S.crouch(pid); if (w && !w.free) { wrong(S, w); act(S); S.run(Math.min(4, t + 1)); S.not(key, not); S.away(); S.run(4.5); } right(S, w); act(S); S.not(key, '刚动手就记下了'); S.until(key, t + 6); }; };
  const hint = (o, E) => { if (o.say) E.say(typeof o.say === 'function' ? o.say(E) : o.say); };

  // 碰一下，看它动。t 秒走完；back 秒以后收回去
  T.press = (c, o) => {
    const t = o.t || 1.8; let on = 0, rest = 0, st = 0; c.taps.push((c, E) => { if (!ok(o.when, E)) return hint(o, E); if (on && !o.again) return; on = 1; rest = 0; st = 1; E.blip(o.f || 260, .08, (o.f || 260) * 1.4, .5); o.start?.(c, E); });
    c.fs.push((c, E) => { if (on) { c.j = Math.min(1, c.j + E.dt / t); if (c.j === 1) { if (st) { st = 0; if (o.key) E.note(o.key); o.done?.(c, E); } if ((rest += E.dt) > (o.back ?? 3)) on = 0; } } else if (!o.stay) c.j = Math.max(0, c.j - E.dt / t); o.move?.(c.j, c, E, on); });
    if (o.key) trial(o.key, c.pid, o.when, S => S.poke(c), t); return c;
  };
  // 手指停在它跟前不动
  T.hold = (c, o) => {
    const t = o.t || 2.4, R = o.R || .17; let done = 0; c.k = 0; c.on3 = []; c.need = [t, o.when]; c.fs.push((c, E) => { const on = T.near(E, c, R) && E.pt.v < (o.v || .5) && ok(o.when, E); if (on) { c.k = Math.min(1, c.k + E.dt / t); if (c.k === 1 && !done) { done = 1; if (o.key) E.note(o.key); o.done?.(c, E); c.seen = 1; for (const f of c.on3) f(c, E); } } else { if (T.near(E, c, R) && o.say && !ok(o.when, E) && !c.told) { c.told = 1; hint(o, E); } c.k = Math.max(0, c.k - E.dt * (o.fade || .6)); if (c.k === 0) done = 0; if (!E.pt.on) c.told = 0; } o.move?.(c.k, c, E, on); });
    if (o.key) trial(o.key, c.pid, o.when, S => { const [x, z] = T.seat(c, S.E); S.hold(x, z, .6); }, t); if (o.key) { const f = how[o.key]; how[o.key] = S => { const u = S.until; S.until = (k, s) => { for (let i = 0; i < s * 30 && !S.got.has(k); i++) { const [x, z] = T.seat(c, S.E); S.point(x, z); } }; try { f(S); } finally { S.until = u; } }; } return c;
  };
  // 放大镜：手指停在它上面，旁边就举起一块镜子，里头是放大了的样子
  T.lens = (c, o) => {
    const p = by[c.pid], R = (o.R || .185) * Math.min(1.25, p.h), out = G(), inn = G(), l = glass(mesh, R, o.bg || [26, 34, 38]), mg = G(), side = o.side || c.side; for (const k of [].concat(o.m)) mg.add(mesh(o.raw ? k : lit(k, o.lit || .62))); mg.rotation.x = o.top === 0 ? 0 : Math.PI / 2; mg.position.z = .05; if (o.pose) o.pose(mg); inn.add(l, mg); const du = (UV(c.x, c.z)[0] - p.u) / (p.ru || .5); inn.position.set(side * (R + .09), R * (o.up ?? clamp(.45 + 1.1 * du, -.75, 1.5)), .60); inn.visible = false; out.add(inn); out.rotation.set(-p.el, Math.PI / 4, 0, 'YXZ'); out.traverse(q => q.layers.set(2)); L.scene.add(out); out.visible = false; c.extra = out; c.lens = mg; const q0 = mg.rotation.clone();
    T.hold(c, { t: 2.2, R: .15, ...o, move(k, c, E, on) { inn.visible = k > .04 && here(E, c.pid); if (inn.visible) { out.position.set(c.x, c.y + (c.h || 0), c.z); const s = sm(0, .3, k); inn.scale.setScalar(.3 + .7 * s); o.tick?.(mg, E, k, q0, c); } o.move?.(k, c, E, on); } }); return c;
  };
  // 抹：手指在一片地方来回走，够长才算。留下一道痕迹，过一会儿淡掉
  T.rub = (pid, o) => {
    const N = o.n || 90, k = new Cloud(N), c0 = o.col || [180, 170, 150]; for (let i = 0; i < N; i++) k.push(0, -9, 0, 0, 1, 0, 1, 0, 0, o.w || .035, (o.w || .035) * .9, c0[0] * rr(.9, 1.05), c0[1] * rr(.9, 1.05), c0[2] * rr(.9, 1.05), o.a || 0, K.HARD, 0); const c = T.put(pid, o.a0 ?? 0, o.b0 ?? 0, { r: .02, hidden: false, id: o.id }), M = mesh(k), q = parts(M); M.frustumCulled = false; const top = G(); top.add(M); L.scene.add(top); top.visible = false; c.extra = top; q.off(); let i = 0, lx = 9e9, lz = 0, len = 0, told = 0; const age = new Float32Array(N);
    c.fs.push((c, E) => { let dirty = 0; for (let j = 0; j < N; j++) if (age[j] > 0 && (age[j] -= E.dt) <= 0) { q.S[j * 4] = q.S[j * 4 + 1] = 0; dirty = 1; } if (E.pt.on && here(E, pid)) { const [x, y, z] = T.under(E); if (o.on && !o.on(x, y, z)) lx = 9e9; else if (!ok(o.when, E)) { if (!told) { told = 1; hint(o, E); } } else { const d = Math.hypot(x - lx, z - lz); if (d > .022) { if (d < .4) len += d; lx = x; lz = z; const n = normal(x, z, .03), e = (o.lift || .012); q.P[i * 3] = x + n.x * e; q.P[i * 3 + 1] = y + n.y * e; q.P[i * 3 + 2] = z + n.z * e; M.geometry.attributes.aN?.setXYZ?.(i, n.x, n.y, n.z); q.S[i * 4] = q.s0[i * 4]; q.S[i * 4 + 1] = q.s0[i * 4 + 1]; age[i] = o.age || 14; i = (i + 1) % N; dirty = 1; o.move?.(len, E, x, y, z); if (len > (o.len || .5)) { len = -1; E.note(o.key); o.done?.(E); } } } } else { lx = 9e9; told = 0; len = Math.max(0, len - E.dt * .1); } if (dirty) { q.up('aPos', 'aS'); if (M.geometry.attributes.aN) M.geometry.attributes.aN.needsUpdate = true; } });
    how[o.key] = S => { const p = by[pid]; S.crouch(pid); const A = o.from || [0, -.8], B = o.to || [0, .8], W = q => { const [x, z] = T.at(pid, ...q); return T.plane(p, x, height(x, z), z); }; if (o.when) { wrong(S, o.when); S.drag(W(A), W(B), 1); S.away(); S.not(o.key, '条件不够也记下了'); } right(S, o.when); S.drag(W(A), W([A[0] + (B[0] - A[0]) * .1, A[1] + (B[1] - A[1]) * .1]), .3); S.not(o.key, '只碰了一点就记下了'); for (let i = 0; i < 6 && !S.got.has(o.key); i++) S.drag(W(i % 2 ? B : A), W(i % 2 ? A : B), 1); S.away(); }; return c;
  };
  // 拿起来，拖到一个地方放下。goal 是 [x,z] 或者一样东西
  T.carry = (c, o) => {
    const spot = () => o.goal.root ? T.seat(o.goal) : T.plane(by[c.pid], o.goal[0], height(...o.goal) + .02, o.goal[1]); c.held = 0; c.placed = 0; const n0 = c.name;
    c.taps.push((c, E) => { if (c.placed && !o.again) return; if (!ok(o.pick, E)) return hint(o, E); c.held = c.held ? 0 : 1; c.placed = 0; E.blip(320, .06, 420, .5); });
    c.fs.push((c, E) => { if (!here(E, c.pid)) { if (c.held || (c.placed && !o.keep)) { c.held = c.placed = 0; c.x = c.x0; c.z = c.z0; L.sit(c); c.root.position.y = c.y; o.reset?.(c, E); } return; } if (!c.held) return; if (!E.pt.on) return; const Y = E.pt.y ?? by[c.pid].rim; c.x = E.pt.x; c.z = E.pt.z; c.y = Math.max(height(c.x, c.z), Y) + (o.up ?? .03); c.root.position.set(c.x, c.y, c.z); const [x, z] = spot(); if (Math.hypot(c.x - x, c.z - z) < (o.R || .13)) { c.held = 0; c.placed = 1; if (o.goal.root) { c.x = o.goal.x; c.z = o.goal.z; } else [c.x, c.z] = o.goal; L.sit(c); if (o.y !== undefined) { c.y = o.y; c.root.position.y = c.y; } E.blip(220, .08, 160, .6); o.drop?.(c, E); } });
    c.bring = S => { S.poke(c); if (!c.held) throw '拿不起来'; const [x, z] = spot(); S.drag([c.x, c.z], [x, z], 1.6); if (!c.placed) throw '放不到地方'; S.away(); }; return c;
  };
  // 翻石头：绕着后边掀开，底下的东西露出来。再碰一下盖回去
  T.flip = (pid, a, b, o) => {
    const k = new Cloud(4096), [rx, ry, rz] = o.size || [.20, .11, .17], col = o.col || [138, 128, 114]; boulder(k, 0, ry * .55, 0, rx, ry, rz, .015, o.sd || rr(0, 90), (x, y, z) => { const t = noise(x * 2 + 5, y * 2, z * 2); return y < -.25 ? [col[0] * .55, col[1] * .52, col[2] * .5] : col.map(v => v * (.82 + .36 * t)); }); const c = T.put(pid, a, b, { k: 1, m: o.m || k, r: o.r || .15, yaw: o.yaw ?? 0, h: ry * .8, name: o.name || '翻开看看' }); c.lift0 = 0; c.beasts = o.under || []; c.open = 0; let t = 0, seen = 0;
    const back = o.edge || rz * .95; c.taps.push((c, E) => { if (!ok(o.when, E)) return hint(o, E); c.open = c.open ? 0 : 1; c.name = c.open ? '照原样扣回去' : o.name || '翻开看看'; E.blip(120, .12, 90, .8); if (!c.open && seen && o.shut) { E.note(o.shut); } if (c.open) t = seen = 0; });
    c.fs.push((c, E) => { if (c.open && !here(E, pid)) { c.open = 0; c.name = o.name || '翻开看看'; } c.j = lerp(c.j, c.open, damp(4, E.dt)); c.g.rotation.x = -1.35 * c.j; c.g.position.set(0, 0, -back + back * Math.cos(1.35 * c.j) - back * .25 * c.j); c.g.position.y = back * Math.sin(1.35 * c.j); for (const q of c.beasts) { q.hidden = c.j < .16; } if (c.open) { t += E.dt; if (t > (o.t || 2.2) && !seen) { seen = 1; if (o.key) E.note(o.key); if (o.shut) E.say('看完照原样扣回去'); } } }); if (o.under) for (const q of o.under) q.hidden = true;
    if (o.key) trial(o.key, pid, o.when, S => { if (!c.open) S.poke(c); }, o.t || 2.2); if (o.shut) how[o.shut] = S => { S.crouch(pid); S.poke(c); S.run(1); S.poke(c); S.run(1); S.not(o.shut, '没看完就扣回去也算'); S.poke(c); S.run((o.t || 2.2) + 1); S.not(o.shut, '还没扣回去'); S.poke(c); S.run(.5); }; return c;
  };
  // 手指当表用。val(x,z,E) 给数，txt(数) 给字；at 是要量到的几个地方 [[key, (x,z)=>是不是这儿, 秒]…]，全量过才记
  T.gauge = (pid, k, val, txt) => { const c = gauge(L, pid, k, (u, v, E) => { const [x, z] = XZ(u, v); return val(x, z, E, u, v); }, (t, u, v, c, E) => { for (const f of c.on2) f(E, u, v, t); return txt(t, E); }); c.on2 = []; return c; };
  T.text = (pid, f) => { const c = L.probe(pid, (x, z, c, E) => { const [u, v] = UV(x, z); for (const g of c.on2) g(E, u, v, 0); return f(E, u, v); }); c.on2 = []; return c; };
  // 几个地方都停过（跨 spot 也行）。spots: [[表, 往外几倍, 往右几倍, 半径]]
  T.visit = (key, list, o = {}) => {
    const got = list.map(() => 0); list.forEach(([c, a, b, R = .3], i) => c.on2.push((E, u, v) => { const p = by[c.pid]; if (!ok(o.when, E) || (o.order && i && got[i - 1] < 1)) return; if (Math.hypot(u - p.u - a * p.ru, v - p.v - b * p.rv) < R) { got[i] = Math.min(1, got[i] + E.dt / (o.t || 1)); if (got.every(g => g === 1)) { got.fill(0); E.note(key); } } }));
    how[key] = S => { const go = i => { const [c, a, b] = list[i], p = by[c.pid]; if (S.E.me.focus?.id !== c.pid) S.crouch(c.pid); S.hold(...T.at(c.pid, a, b), (o.t || 1) + .4); S.away(); }; if (o.when) { wrong(S, o.when); list.forEach((_, i) => go(i)); S.not(key, '条件不够也记下了'); } right(S, o.when); for (let i = 0; i < list.length; i++) { S.not(key, '没量全就记下了'); go(i); } };
  };
  // 顺着摸过去：几个点依次经过。pts 是 [a,b]（按 spot 的大小）
  T.trace = (key, pid, pts, o = {}) => {
    let i = 0, told = 0; const P = pts.map(q => T.at(pid, ...q)), c = T.put(pid, ...pts[0], { r: .01, id: key }); c.fs.push((c, E) => { if (!E.pt.on || !here(E, pid)) { i = 0; told = 0; return; } if (!ok(o.when, E)) { if (!told) { told = 1; hint(o, E); } return; } const [x, z] = P[i], [X, Z] = T.plane(by[pid], x, height(x, z), z, E.pt.y); if (Math.hypot(E.pt.x - X, E.pt.z - Z) < (o.R || .13)) { i++; o.step?.(i, E); if (i === P.length) { i = 0; E.note(key); } } });
    how[key] = S => { S.crouch(pid); const W = q => { const [x, z] = P[q]; return T.plane(by[pid], x, height(x, z), z); }; if (o.when) { wrong(S, o.when); S.drag(W(0), W(P.length - 1), 1.5); S.away(); S.not(key, '条件不够也记下了'); } right(S, o.when); S.point(...W(P.length - 1)); S.run(.3); S.not(key, '没从头摸起'); S.away(); for (let j = 1; j < P.length; j++) S.drag(W(j - 1), W(j), .7); S.run(.2); }; return c;
  };
  // 蹲在这儿看着，满足条件过几秒。几段条件挨个来：stages [{dial, mood, t, tick}]
  T.watch = (key, pid, stages, o = {}) => {
    stages = [].concat(stages); let i = 0, t = 0; const c = T.put(pid, 0, 0, { r: .01, id: key }); c.fs.push((c, E) => { const s = stages[i]; if (!here(E, pid) && !s.any) { if (!o.roam) i = t = 0; else t = 0; return; } if (ok(s, E)) { t += E.dt; if (t >= (s.t || 3)) { t = 0; s.done?.(E); if (++i === stages.length) { i = 0; E.note(key); } } } else t = Math.max(0, t - E.dt * .5); if (o.tick) o.tick(E, i, t); }); c.reset = () => { t = 0; };
    how[key] = S => { S.crouch(pid); stages.forEach((s, j) => { if (s.dial || s.mood) { wrong(S, s); S.run(Math.min(4, (s.t || 3) + .5)); S.not(key, '条件不够也记下了'); } right(S, s); S.not(key, '太早了'); S.run((s.t || 3) + .6); }); S.run(.5); }; return c;
  };
  // 在家附近慢慢走。R 走多远，v 多快，stop 停多久；shy 躲手指和白光
  T.roam = (c, o = {}) => {
    let wait = any(0, 3), to = null; const R = o.R || .3, v = o.v || .05; c.v0 = v; c.fs.push((c, E) => { if (c.held || c.busy || c.hidden) return; const lamp = o.shy && (E.mood === 'head' || E.mood === 'uv'), scare = o.shy && T.near(E, c, .22); if (scare && !c.run) { c.run = 1.2; const [x, z] = T.seat(c, E), a = Math.atan2(c.x - E.pt.x + (c.x - x), c.z - E.pt.z + (c.z - z)); to = [c.x0 + Math.sin(a) * R, c.z0 + Math.cos(a) * R]; } if (c.run) c.run = Math.max(0, c.run - E.dt); if (to) { if (L.step(c, to, (c.run ? 3.2 : 1) * v, E.dt, o.turn || 0)) { to = null; wait = any(...(o.stop || [1.2, 4])); } if (c.g) c.g.position.y = .003 * Math.abs(Math.sin(E.t * 9 + c.x * 9)); if (o.y) { c.y = o.y(c, E); c.root.position.set(c.x, c.y, c.z); c.root.rotation.set(0, c.yaw, 0); } else L.sit(c, o.flat || 0); } else if ((wait -= E.dt) < 0) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * R; to = [c.x0 + Math.sin(a) * r, c.z0 + Math.cos(a) * r]; if (o.can && !o.can(...to)) to = null; } if (o.y && !to) { c.y = o.y(c, E); c.root.position.set(c.x, c.y, c.z); } o.walk?.(c, E, !!to); }); return c;
  };
  // 走到一个地方去。到了返回 true
  T.go = (c, to, v, E, flat = 0) => { const at = L.step(c, to, v, E.dt); if (c.at) c.root.position.set(c.x, c.y, c.z), c.root.rotation.set(0, c.yaw, 0); else L.sit(c, flat); if (c.g) c.g.position.y = at ? 0 : .003 * Math.abs(Math.sin(E.t * 11)); return at; };
  // 一片会亮起来的小点，写的是世界里的位置。set(k)：k 从 0 到 1，一颗颗亮
  T.world = (c, k) => { const M = mesh(k); M.frustumCulled = false; if (!c.extra) { c.extra = G(); c.extra.visible = false; L.scene.add(c.extra); } c.extra.add(M); return M; };
  T.glow = (pid, k, a = 0, b = 0) => { const c = T.put(pid, a, b, { r: .01 }), M = T.world(c, k), q = parts(M), ph = Float32Array.from({ length: k.n }, () => rnd()); let was = -1; c.k = 0; c.set = v => { v = Math.round(v * 40) / 40; if (v === was) return; was = v; for (let i = 0; i < ph.length; i++) { const f = clamp((v * 1.25 - ph[i]) / .25); q.S[i * 4] = q.s0[i * 4] * f; q.S[i * 4 + 1] = q.s0[i * 4 + 1] * f; } q.up('aS'); }; c.set(0); return c; };
  // 几样东西挨个点一遍
  T.all = (key, list, o = {}) => { list.forEach(c => { c.hit = 0; c.taps.push((c, E) => { if (!ok(o.when, E)) return hint(o, E); if (c.hit) return; c.hit = 1; E.blip(300, .06, 420, .5); const n = list.filter(q => q.hit).length; o.each?.(c, E, n); if (n === list.length) E.note(key); }); }); list[0].fs.push((c, E) => { if (!here(E, c.pid) && !o.roam) for (const q of list) q.hit = 0; }); how[key] = S => { S.crouch(list[0].pid); if (o.when) { wrong(S, o.when); list.forEach(c => { if (c.pid !== S.E.me.focus.id) S.crouch(c.pid); S.poke(c); }); S.not(key, '条件不够也记下了'); right(S, o.when); } list.forEach((c, i) => { S.not(key, '没数全就记下了'); if (c.pid !== S.E.me.focus.id) S.crouch(c.pid); S.poke(c); }); }; return list; };
  // 拿一样东西放到地方，再等 t 秒看它怎么样。during(k, c, E) 每帧
  T.give = (key, c, o) => { const t = o.t || 3; let n = 0, was = 0; T.carry(c, o); c.fs.push((c, E) => { if (c.placed && !was) n = 0; was = c.placed; if (c.placed) { if (ok(o.wait, E)) { const a = n; n = Math.min(t, n + E.dt); if (a < t && n >= t) E.note(key); } } else n = Math.max(0, n - E.dt * 2); o.during?.(n / t, c, E); }); how[key] = S => { S.crouch(c.pid); if (o.wait) right(S, o.pick), wrong(S, o.wait); else right(S, o.pick); S.run(.3); S.not(key, '还没放就记下了'); c.bring(S); if (o.wait) { S.run(t + .5); S.not(key, '条件不够也记下了'); right(S, o.wait); } else S.not(key, '刚放下就记下了'); S.until(key, t + 4); }; return c; };
  // 几块放大镜（几个地方）都停下来看过
  T.stay = (S, c, s) => { for (let i = 0; i < s * 30; i++) { const [x, z] = T.seat(c, S.E); S.point(x, z); } S.away(); };
  T.looked = (key, list, o = {}) => { for (const c of list) c.on3.push((c, E) => { c.saw = 1; if (list.every(q => q.saw)) { E.note(key); o.done?.(E); } else o.each?.(c, E); }); how[key] = S => { list.forEach((c, i) => { S.not(key, '没看全就记下了'); if (S.E.me.focus?.id !== c.pid) S.crouch(c.pid); right(S, c.need[1]); T.stay(S, c, c.need[0] + .5); }); }; return list; };
  // 水位走一个来回：go() 开始记，涨过 hi 又退回 lo 以下，back 就成了 1
  T.tide = (hi = .62, lo = .5, E0 = 0) => { const s = { on: 0, up: 0, back: 0, go() { s.on = 1; s.up = s.back = 0; }, off() { s.on = s.up = s.back = 0; }, tick(E) { if (!s.on || s.back) return; if (E.dial > hi) s.up = 1; else if (s.up && E.dial < lo) s.back = 1; } }; return s; };
  T.round = S => { S.slide(.35, .8, 2); S.slide(.8, .35, 2); };
  T.flag = (L.flag ||= {}); T.ok = ok; T.right = right; T.wrong = wrong; T.here = here; return T;
}
export { G, V, any, damp, turn, clamp, lerp, sm, rr, rnd, noise, XZ, UV, height, normal, Cloud, K, parts, lit };

export const FACE = Math.PI / 4, RIGHT = Math.PI * .75, LEFT = -Math.PI / 4, BACK = -Math.PI * .75;
