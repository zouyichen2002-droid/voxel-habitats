// 浮石阵：推不动的大石头、漂过来的一小块、敲两截、石头底下的蛹、光滩上谁先来。
import { N } from '../notes.js';
import { tools, flyband, Cloud, K, G, rnd, rr, sm, noise, XZ, UV, height, lerp, clamp, damp, m, parts, disc, dot } from './tools.js';
import { pupa } from './beasts.js';
import { front } from '../base.js';
import { dialOf, yOf } from '../config.js';
import { BIG, SHELL, UNDER, RAFT, PATCH, TOP } from '../zones/blocks.js';
export const notes = N.blocks;
export function* life(L) {
  const T = tools(L), { put, go, eye, act, stroll, drag, glass, layer, hot, world, over, many } = T, { mesh, by, zone } = L, C = zone.c;
  flyband(T, L, 'fliesB', { n: 1500, mat: 3400, dens: b => .12 + .6 * sm(-6, 7, b) }); yield;
  /* 推大石头 */
  { const c = put('heavy', 'bigrock', BIG.u + .2, C + BIG.b, { y: by.bigrock.rim, r: .55, h: 0, name: '大浮石　按住来回推', p: 0 }), k = new Cloud(256); for (let i = 0; i < 40; i++) k.push(rr(-.7, .7), rr(-.3, -.1), rr(.3, .6), 0, 1, .3, 1, 0, 0, .008, .007, 196, 190, 178, 0, K.BODY, 0); const M = mesh(k), w = parts(M), x0 = w.P.slice(); c.g.add(M); w.off(); w.up('aS'); c.d = 9;
    c.tick = (c, E) => { const on = hot('bigrock', E) && over(c, E) < .6 && E.pt.v > .1; if (on) { c.p += E.dt; if (c.p > (c.nx || .5)) { c.nx = c.p + .6; c.d = 0; E.blip(70 + 20 * Math.random(), .16, 58, .8); } if (c.p > 2.2) E.note('budge'); } else if (!hot('bigrock', E)) c.p = c.nx = 0; if (c.d < 1.4) { c.d += E.dt; for (let i = 0; i < 40; i++) { w.P[i * 3 + 1] = x0[i * 3 + 1] - c.d * c.d * .5; const v = Math.max(0, 1 - c.d / 1.2); w.S[i * 4] = w.s0[i * 4] * v; w.S[i * 4 + 1] = w.s0[i * 4 + 1] * v; } w.up('aPos', 'aS'); } }; c.tap = (c, E) => E.say('按着别松，来回使劲推。', 3); }
  yield;
  /* 放一块浮石，让风吹过去 */
  { const A = [RAFT.u + 1.15, C + RAFT.b + .8], Z = [RAFT.u - .12, C + RAFT.b - .75], k = new Cloud(1024); k.in(0, .03, 0, .4, .2, .1).ball(.085, .06, .07, { c: [198, 194, 184], d: [128, 124, 116], k: K.BODY, grain: .2, f: 26 }, .012).out(); const c = put('floatstone', 'raft', ...A, { y: .02, r: .13, h: .04, name: '干浮石　放到水上', cloud: k, st: 0 });
    c.tick = (c, E) => { const lv = E.sea; c.t += E.dt; if (c.st === 0) { go(c, A[0], A[1], Math.max(height(c.x, c.z), lv) + .10); c.g.rotation.set(0, 0, 0); } else { const f = sm(0, 1, clamp((c.t - .4) / 6.2)), y = lv + (c.st === 2 ? 0 : .10 * (1 - sm(0, .35, c.t))); go(c, lerp(A[0], Z[0], f) + .05 * Math.sin(c.t * 1.7) * (1 - f), lerp(A[1], Z[1], f) + .06 * Math.sin(c.t * 1.1) * (1 - f), y - .012 + .006 * Math.sin(E.t * 2.3)); c.g.rotation.set(.12 * Math.sin(E.t * 1.9), c.t * .3 * (1 - f * .4), .14 * Math.sin(E.t * 2.4)); if (c.st === 1 && c.t > 6.6) { c.st = 2; c.t = 0; E.blip(160, .05, 120, .6); E.note('drift'); c.t = 7; } if (c.st === 2 && c.t > 14) { c.st = 0; c.t = 0; } } };
    c.tap = (c, E) => { if (E.sea > .3) return E.say('水太深了，石头阵还在底下。', 3); if (E.sea < -.12) return E.say('水退远了，这儿是干的。', 3); if (!c.st) { c.st = 1; c.t = 0; E.splash(.12, 1000, .3); } }; }
  yield;
  stroll([[TOP, C - 5.4], [TOP - .2, C - 3.6], [TOP - .2, C + .1], [TOP, C + 2.0], [TOP, C + 5]], .95, 'onelevel', { cond: E => E.dial > .93 && !E.dive, step: (i, E) => i === 3 && E.say('手平伸出去，还是齐着石头顶。', 3) });
  stroll([[3.4, C + .1], [4.4, C + .6], [5.6, C - .2]], 1.0, 'sunken', { cond: E => E.dive && E.dial < .06, step: (i, E) => { E.splash(.1, 420, .3); if (i === 1) E.say('石头全在脚底下，再往外游一段。', 4); } });
  yield;
  /* 敲上半截，敲下半截 */
  { const hit = many('coat', 2), y0 = height(...XZ(SHELL.u, C + SHELL.b)); [['uppart', .66, '上半截　敲一敲', 150, '闷闷的，像敲泡沫板。'], ['lowpart', .16, '下半截　敲一敲', 1500, '脆的，壳是硬的。']].forEach(([type, y, name, f, t], i) => { const c = put(type, 'crusted', SHELL.u + (i ? .60 : .42), C + SHELL.b - .08 + i * .12, { y: y0 + y, r: .20, h: 0, name }), k = new Cloud(64); for (let j = 0; j < 14; j++) { const a = j / 14 * 6.283; k.push(Math.cos(a) * .05, Math.sin(a) * .05, .06, 0, 0, 1, -Math.sin(a), Math.cos(a), 0, .012, .004, 250, 240, 214, 2, K.GLOW, 0); } const M = mesh(k); c.g.add(M); M.visible = false; c.q = 9; c.tick = (c, E) => { c.q += E.dt; M.visible = c.q < .5; M.scale.setScalar(.5 + c.q * 4); }; c.tap = (c, E) => { c.q = 0; E.blip(f, i ? .03 : .09, f * .8, 1); if (i) E.blip(f * 1.7, .02, f * 1.5, .5); if (hit(i, E)) E.say(t, 3); }; }); }
  yield;
  /* 石头底下：手摸过去，玻璃里一粒一粒亮出来 */
  { const p = by.beneath, c = glass('underlens', 'beneath', UNDER.u + .78, C + UNDER.b + .32, .24, .25, { name: '石头朝下的那一面　来回摸', col: [52, 48, 42], arm: [.02, .1] }), D = []; layer(c, k => { for (let i = 0; i < 620; i++) { const q = Math.sqrt((i + .5) / 620) * .235, a = i * 2.39996, x = Math.cos(a) * q, y = Math.sin(a) * q, s = noise(x * 26, 3, y * 26), v = s > .62 ? .5 : .78 + s * .4; dot(k, x, y, .0105, [150 * v, 144 * v, 130 * v]); } }, .010); const P = layer(c, k => { for (let i = 0; i < 120; i++) { const q = Math.sqrt((i + .5) / 120) * .215, a = i * 2.39996 + rr(-.1, .1), x = Math.cos(a) * q, y = Math.sin(a) * q, t = rr(-.5, .5) + 1.2; for (let j = -2; j <= 2; j++) { const e = j / 2; dot(k, x + Math.cos(t) * e * .010, y + Math.sin(t) * e * .010, .0046, j % 2 ? [150, 100, 56] : [112, 72, 40], .0072 * (1 - .4 * e * e), t); D.push([x, y]); } dot(k, x - .003, y + .003, .003, [226, 186, 132], .002, t); D.push([x, y]); } }, .024), w = parts(P.m), on = new Float32Array(D.length); w.off(); w.up('aS'); let last = 0;
    c.tick = (c, E) => { const q = E.sea > yOf(6380) - .001 && c.loc(E); if (q) { let n = 0; for (let i = 0; i < D.length; i++) { if (Math.hypot(D[i][0] - q[0], D[i][1] - q[1]) < .075) on[i] = 1; n += on[i]; w.S[i * 4] = w.s0[i * 4] * on[i]; w.S[i * 4 + 1] = w.s0[i * 4 + 1] * on[i]; } if (n !== last) { w.up('aS'); last = n; if (Math.random() < .3) E.blip(500 + 300 * Math.random(), .02, 400, .15); } if (n > D.length * .7) E.note('underside'); } if (!hot('beneath', E) && last) { on.fill(0); last = 0; w.off(); w.up('aS'); } }; c.tap = (c, E) => E.say(E.sea > yOf(6380) - .001 ? '贴着石头底下来回摸，摸遍它。' : '石头脚已经干了，底下只有空壳。水淹着的时候再来。', 4); }
  yield;
  drag('patch', dialOf(1960), dialOf(1981), 'pioneer', { tol: .03, draw: (c, E, at) => { if (at && !c.said && c.on === 1) { c.said = 1; E.say('1960 年，这儿还在水下。慢慢往后拖。', 4); } } });
}
