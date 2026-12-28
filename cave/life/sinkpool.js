// 入口深潭：外来的和本地的，挤在同一片叶子上。
import { tools, Cloud, K, G, rr, rnd, noise, clamp, lerp, sm, damp, XZ, UV, height, normal, any, FACE, LEFT, RIGHT, BACK } from '../tools.js';
import { m, strand, isopod, amphipod, flea, worm, copepod, copy } from '../beasts.js';
import { leafy, chunk } from '../props.js';
import { LEAVES } from '../base.js';
const TAN = [150, 118, 82];
export function* life(L) {
  const T = tools(L), P = L.by, dim = LEAVES.map(c => c.map(v => v * .9));
  // 头灯照住两只：没眼睛的那只掉头就跑
  { const A = T.put('leafbed', -.1, -.35, { m: amphipod(.12, TAN, { eye: 1 }), r: .10, name: '有眼睛的那只', yaw: RIGHT }), B = T.put('leafbed', .05, -.05, { m: amphipod(.12), r: .10, name: '没眼睛的那只', yaw: LEFT }), hide = T.at('leafbed', -.85, .55), c = T.put('leafbed', 0, -.2, { r: .02 }); T.hold(c, { key: 'lightsplit', t: 2.6, R: .3, when: { mood: ['head'] }, say: '要用白光照', move(k, c, E, on) { if (on && k > .15) T.go(B, hide, .30, E); else if (!on && !B.held) T.go(B, [B.x0, B.z0], .06, E); B.g.rotation.x = on ? .06 * Math.sin(E.t * 20) : 0; A.g.rotation.y = .05 * Math.sin(E.t * 1.6); } });
    const lf = T.put('leafbed', .55, .35, { k: 1, m: leafy(.15, [152, 104, 58]), r: .03, flat: .5 }), br = T.put('leafbed', .5, .30, { m: amphipod(.10, TAN, { eye: 1 }), r: .07, name: '抱着叶子啃的', yaw: FACE }), wh = T.put('leafbed', .6, -.65, { m: amphipod(.11), r: .10, name: '一只白钩虾' }); T.give('twoshrimp', wh, { goal: T.at('leafbed', .62, .50), R: .13, t: 3.2, pick: { mood: ['red'] }, say: '白光下它不肯待着，换红灯', during(k, c, E) { br.g.rotation.x = .05 * Math.sin(E.t * 7); c.g.rotation.y = c.placed ? .35 * Math.sin(E.t * 1.8) : 0; } }); }
  yield;
  // 涨水：碎叶一片片落下来
  { const p = P.leafbed, bits = []; for (let i = 0; i < 14; i++) { const c = T.put('leafbed', rr(-1.1, 1.1), rr(-1.2, 1.2), { k: 1, m: leafy(rr(.05, .085), dim[i % 5]), r: .01, hidden: true, y: () => 0 }); c.ph = rnd(); bits.push(c); c.fs.push((c, E) => { const on = E.dial > .6; c.hidden = !on && c.f !== 1; if (c.hidden) return; const q = (c.ph += E.dt * .11) % 1; c.f = !on && q > .95 ? 0 : 1; const g = height(c.x0, c.z0), y = lerp(E.sea - .05, g + .02, Math.min(1, q * 1.25)); c.root.position.set(c.x0 + .10 * Math.sin(q * 14), y, c.z0 + .06 * Math.cos(q * 11)); c.y = y; c.g.rotation.set(q < .8 ? .5 * Math.sin(q * 20) : 0, q * 6, 0); }); } T.watch('leafrain', 'leafbed', [{ dial: [.62, 1], t: 4 }]); }
  { const c = T.put('leafbed', -.55, -.75, { k: 1, m: leafy(.12, [128, 88, 52]), r: .10, name: '一片叶子的背面' }); T.lens(c, { key: 'waterflea', m: flea(.075), top: 0, pose: g => { g.rotation.y = Math.PI / 2; g.position.y = -.07; }, tick: (g, E) => { const q = (E.t * .9) % 1; g.position.y = -.07 + .05 * Math.sin(q * 3.14) * (q < .5 ? 1 : .5); g.position.x = .03 * Math.sin(E.t * .7); } }); }
  yield;
  // 一路三片叶子，颜色越往里越浅
  { const list = [['leafbed', -.35, .62, [128, 100, 74], 1, '褐的'], ['ledge', .1, .0, [170, 148, 118], 1, '浅褐的'], ['shade', -.1, -.55, undefined, 0, '白的']].map(([p, a, b, col, eye, t]) => { const bug = T.put(p, a, b, { m: isopod(.11, col, { eye, ant: eye ? .5 : .8 }), r: .06, name: '水栉虱', hidden: true }), c = T.put(p, a, b, { k: 1, m: leafy(.17, dim[(b * 9 | 0) + 6 & 3]), r: .13, name: '翻一片叶子' }); c.bug = bug; c.t = t; c.fs.push((c, E) => { c.j = lerp(c.j, c.up ? 1 : 0, damp(5, E.dt)); c.g.rotation.z = 1.5 * c.j; c.g.position.y = .10 * c.j; c.g.position.x = -.10 * c.j; bug.hidden = c.j < .2; if (!T.here(E, c.pid)) c.up = 0; }); return c; }); T.all('halfway', list, { roam: 1, when: { mood: ['head'] }, say: '看颜色要用白光', each: (c, E) => { c.up = 1; E.say(c.t); } }); }
  yield;
  // 水和砾石的温度
  { const p = P.gravel, g = T.gauge('gravel', 1.05, (x, z, E, u, v) => (v - p.v) / p.rv > .15 ? 8 : 5, (t, u, v) => t > 6 ? '砾石底下，暖一点' : '水里，凉'); T.visit('rockheat', [[g, 0, -.5, .35], [g, .1, .6, .3]], { order: 1, t: 1.6 }); T.put('gravel', .15, .6, { k: 1, m: chunk(.12, [150, 142, 128], [108, 102, 96], 80), r: .02 }); T.roam(T.put('gravel', -.6, -.6, { m: amphipod(.10, TAN, { eye: 1 }), name: '褐钩虾' }), { R: .2, v: .10 }); }
  // 交界：五只褐的，两只白的
  { const herd = (n, col, eye, sd) => { const c = new Cloud(4096); for (let i = 0; i < n; i++) { const a = i * 2.4 + sd, r = .055 + .035 * Math.sqrt(i); copy(c, isopod(.09 + .012 * (i % 3), col, { eye, ant: eye ? .5 : .8 }), Math.cos(a) * r, Math.sin(a) * r, i * 1.7 + sd); } return c; }; T.put('shade', .25, .15, { k: 1.2, m: leafy(.26, dim[1]), r: .02 }); const a = T.put('shade', .15, .02, { m: herd(5, [134, 106, 78], 1, 0), r: .14, name: '褐的几只', lift: .012 }), b = T.put('shade', .42, .30, { m: herd(2, undefined, 0, 2), r: .11, name: '白的几只', lift: .012 }); T.all('openq', [a, b], { each: (c, E) => E.say(c === a ? '褐的，五只' : '白的，两只') }); for (const c of [a, b]) c.fs.push((c, E) => { c.g.rotation.y = .05 * Math.sin(E.t * 1.3 + c.x); }); }
}
