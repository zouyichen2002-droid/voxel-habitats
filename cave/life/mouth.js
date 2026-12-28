// 洞口大厅：黑墙、一张网、两只蛾子、一阵往里走的风。
import { tools, Cloud, K, G, rr, rnd, noise, clamp, lerp, damp, sm, XZ, height, FACE, RIGHT, LEFT, any } from '../tools.js';
import { spider, moth, springtail, isopod, strand, dk } from '../beasts.js';
export function* life(L) {
  const T = tools(L), head = { mood: ['head'] };
  // 黑墙：抹掉一道黑，露出底下的石头
  T.rub('soot', { key: 'sootwall', len: .4, n: 130, col: [196, 178, 148], w: .038, when: head, say: '换回头灯才看得出黑和灰', from: [-.1, -.7], to: [-.1, .7], done: E => E.say('指头黑了') });
  yield;
  // 网：斜着挂在两块石头中间，正对着人
  { const w = new Cloud(2048), R = .27, spokes = 14, A = i => i / spokes * 6.283, W = [236, 238, 234]; for (let i = 0; i < spokes; i++) strand(w, [[0, 0, 0], [Math.cos(A(i)) * R * 1.25, Math.sin(A(i)) * R * 1.2, 0]], .0044, W, K.BODY, .012); for (let r = .05; r < R; r += .021) for (let i = 0; i < spokes; i++) { const a = [Math.cos(A(i)) * r, Math.sin(A(i)) * r, 0], b = [Math.cos(A(i + 1)) * r, Math.sin(A(i + 1)) * r, 0]; strand(w, [a, b], .0036, W, K.BODY, .012); } for (let i = 0; i < 40; i++) { const a = rr(0, 6.28), r = rr(.05, R); w.push(Math.cos(a) * r, Math.sin(a) * r, .003, 0, 0, 1, 1, 0, 0, .0042, .0042, 226, 236, 240, 3, K.GLOW, 0); }
    const sp = spider(.13, [120, 76, 44], [156, 108, 70], { mark: 1 }), web = T.put('web', 0, 0, { k: 1, m: w, r: .27, h: .22, name: '最边上那根丝', yaw: FACE, flat: 1 }), s = T.put('web', 0, 0, { m: sp, r: .02, yaw: FACE, flat: 1 }); web.g.position.set(0, .30, 0); web.g.rotation.x = -L.by.web.el; const a = G(); s.g.parent.remove(s.g); web.g.add(a); a.add(s.g); s.g.rotation.x = Math.PI / 2; a.position.set(0, 0, .012);
    T.press(web, { key: 'meta', t: 2.6, back: 2.5, f: 700, start: (c, E) => E.say('丝弹了一下'), move(j, c, E) { const shake = Math.sin(E.t * 34) * .008 * Math.max(0, .35 - j) * (j > 0 ? 3 : 0); c.g.position.x = shake; const k = sm(.25, .8, j); a.rotation.z = lerp(.4, -.9, k); a.position.x = .085 * k; a.position.y = .055 * k; s.g.rotation.x = Math.PI / 2 + .16 * k * Math.sin(E.t * 5); } });
    const b = T.put('web', .5, .75, { m: spider(.09, [134, 96, 62], [150, 110, 72], { mark: 1 }), name: '另一只在墙上走的' }); T.roam(b, { R: .14, v: .03, stop: [3, 8] }); }
  yield;
  // 蛾子：橙褐色的那只挂满水珠，尺蛾那只长了霉
  { const h = T.put('moths', -.1, -.55, { m: moth(.24, [128, 68, 38], [150, 108, 76], { jag: 1, drops: 1 }), r: .13, yaw: FACE + 2.8, name: '挂着水珠的夜蛾' }), w = T.watch('herald', 'moths', { t: 4.5, mood: ['head'] }); T.tap(h, (c, E) => { w.reset(); c.shy = 1; E.say('翅膀缩了一下，掉了一颗水珠。这回别碰'); }); h.fs.push((c, E) => { c.shy = Math.max(0, (c.shy || 0) - E.dt); c.g.rotation.z = Math.sin(E.t * 30) * .03 * c.shy; });
    const d = T.put('moths', .15, .62, { m: moth(.21, [150, 140, 124], [104, 96, 86], { mould: 1 }), r: .12, yaw: FACE - 2.7, name: '长了白毛的尺蛾' }); T.lens(d, { key: 'mouldmoth', m: moth(.26, [150, 140, 124], [104, 96, 86], { mould: 1 }), pose: g => { g.position.y = -.01; g.rotation.x = Math.PI / 2 - .3; } }); T.put('moths', -.9, .2, { m: moth(.18, [120, 66, 38], [146, 106, 74], { jag: 1 }), r: .10, yaw: 1.2, name: '另一只夜蛾' }); }
  yield;
  // 风口：一小撮碎叶，和一只会写数的手指
  { const bits = []; for (let i = 0; i < 9; i++) { const c = new Cloud(32), C = [[150, 96, 52], [120, 78, 46], [168, 126, 70]][i % 3]; for (let j = -1; j < 2; j++) c.push(0, .006, j * .016, rr(-.4, .4), 1, 0, 0, 0, 1, .016, .019, ...C, 0, K.BODY, 0); bits.push(c); } const c = T.put('draft', 0, 0, { k: 1, m: bits, r: .02, yaw: 0, flat: 1, h: 0 }), P = bits.map(() => [rr(-.35, .35), rr(-.65, .1), rr(0, 6)]); let run = 0;
    T.hold(c, { key: 'breathe', t: 3, R: .55, move(k, c, E, on) { run += E.dt * (.25 + .75 * k) * .10; c.ms.forEach((q, i) => { const p = P[i], v = -.75 + ((p[1] + .75 + run * (.7 + i * .09)) % 1.5), [x, z] = XZ(p[0], v), [X, Z] = [c.x + x, c.z + z]; q.position.set(x, height(X, Z) - c.y + .012 + .012 * Math.abs(Math.sin(E.t * 3 + p[2])), z); q.rotation.y = E.t * .8 + p[2]; }); } });
    T.gauge('draft', 1.2, (x, z, E, u, v) => 5 + 2.2 * clamp((v - L.by.draft.v) / .7, -1, 1), t => t < 5 ? '从外面来的风，凉' : '里头出来的，暖一点'); }
  const g1 = T.gauge('lip', 1.2, (x, z, E) => 3 + .9 * Math.sin(E.t * 1.4), () => '门口，数字还在跳'), g2 = T.gauge('web', 1, () => 7, () => '大厅底，稳住了'); T.visit('tempdoor', [[g1, 0, 0, .7], [g2, .6, -.5, .7]], { order: 1, t: 1.5 });
  T.trace('greenlip', 'lip', [[0, -.8], [0, -.3], [0, .3], [0, .8]], { when: head, R: .2, say: '绿不绿，要用白光看', step: (i, E) => E.say(['还是绿的', '绿少了', '只剩石头缝里有一点', '没有了'][i - 1]) });
  yield;
  for (const [a, b] of [[-.6, -.5], [.7, .3], [.4, -.8]]) T.roam(T.put('lip', a, b, { m: springtail(.07, [96, 92, 104]), name: '跳虫' }), { R: .2, v: .05 }); T.roam(T.put('draft', .7, -.7, { m: isopod(.12, [104, 96, 88], { eye: 1, w: .28 }), name: '外面来的潮虫' }), { R: .25, v: .035 });
}
