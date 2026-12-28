import { act, wait, probe, glass, thing, roam, H, BUG, dab, mk, G, m, rr, sm, lerp, clamp, XZ, height, shake, Cloud, K, damp, any } from '../play.js';
import { crab, crawler, strand, ring } from '../models.js';
import { tube } from '../base.js';
import { U, C } from '../zones/pompeii.js';
const P = [198, 186, 160], TB = { sp: .014, ring: .16, c: P, d: [130, 112, 88], k: K.BODY };
// 四片红鳃，中间一张嘴
const gills = r => mk(c => { for (let i = 0; i < 4; i++) for (let j = 0; j < 16; j++) { const a = i * 1.571 + .6, f = j / 15, q = (j % 2 ? 1 : -1) * r * .34 * (1 - f * .5); c.push(Math.cos(a) * r * (.3 + f * 1.1) - Math.sin(a) * q, f * r * 1.5, Math.sin(a) * r * (.3 + f * 1.1) + Math.cos(a) * q, Math.cos(a) * -.3, .9, Math.sin(a) * -.3, Math.cos(a), .8, Math.sin(a), r * .30, r * .15, 224 - 40 * f, 66, 50, 0, K.BODY); } c.ball(r * .5, r * .5, r * .5, m([216, 150, 120]), r * .2); });
export const how = {
  peek: S => { S.crouch('pmouth'); S.run(7); const c = S.one('peek'); S.not('peek', '还没碰就记下了'); S.poke(c); S.until('peek', 4); },
  twoends: H.hold('pmouth', 'twoends', [[U - .12, C - 3.02], [U - .62, C - 3.02]], 3), spike: H.hold('pmouth', 'spike', [[U - .62, C - 2.1]], 11),
  fleece: H.act('pback', 'fleece', 8), stone: H.act('pback', 'stone', 8), nibble: H.wait('pback', 'nibble', 12, { mood: 'red' }), embryo: H.act('pfoot', 'embryo', 16), cousin: H.act('pfoot', 'cousin', 10)
};
export function* life(L) {
  const at = (a, b) => [U + a, C + b];
  // 一根管子，等它探头再碰
  { const g = G(), t = new Cloud(1024), p = tube(t, 0, 0, 0, .36, .062, 0, .08, TB); g.add(L.mesh(t)); const q = G(); q.add(L.mesh(gills(.062))); q.position.set(...p[0]); g.add(q); const c = thing(L, 'peek', 'pmouth', ...at(-.30, -2.58), { m: g, r: .16, h: .36, name: '庞贝虫　等它出来再碰', dy: -.02 }); c.k = 0; c.hit = 0;
    L.U.peek = (c, E) => { const calm = E.t > c.hit + 2.2 && !(E.pt.on && E.pt.v > .8), on = E.me.focus?.id === c.pid; c.k = lerp(c.k, calm ? 1 : 0, damp(calm ? .8 : 14, E.dt)); q.position.y = p[0][1] - .10 + .11 * c.k; q.scale.setScalar(.35 + .65 * c.k); q.rotation.y = .3 * Math.sin(E.t * .7); if (c.want && E.t > c.hit + .9) { c.want = 0; if (on) E.see('peek'); } };
    L.POKE.peek = (c, E) => { if (c.k < .8) { E.say('还缩在里头。停住，等红鳃张开。', 3); return; } c.hit = E.t; c.want = 1; E.blip(240, .08, 120, .5); }; }
  // 两根躺着的管子：一根量两头，一根看它怎么跳
  const lay = (a, b) => { const c = thing(L, 'tubeLay', 'pmouth', ...at(a, b), { m: mk(c => { c.in(0, .05, .30, 0, -1.45); tube(c, 0, 0, 0, .66, .058, 0, .02, TB); c.out(); }), r: .01, name: '' }); L.U.tubeLay ||= c => { c.hidden = false; }; const q = L.mesh(gills(.05)); q.position.set(0, .05, .34); q.rotation.x = 1.4; c.b.add(q); }; lay(-.42, -3.02); lay(-.62, -2.1);
  probe(L, 'pmouth', { k: () => 3, field(u, v, E) { const a = u - U, b = v - C; if (Math.abs(b + 3.02) < .13 && a < .1 && a > -.95) { const f = sm(-.12, -.5, a); return { T: lerp(22, 80, f) + shake(E, 2 + 3 * f, 2), more: f > .5 ? '　管子里头' : '　管口' }; } if (Math.abs(b + 2.1) < .14 && a < -.1 && a > -1.1) return { T: clamp(62 + 56 * Math.sin(E.t * 1.9) * Math.sin(E.t * .83 + 1) + 14 * Math.sin(E.t * 5), 14, 119), more: '　管子中间' }; return 9 + 8 * sm(.4, -1, a) + shake(E, 4); }, goals: [
    { key: 'twoends', T: 2, at: [(u, v, E, r) => r.more === '　管口', (u, v, E, r) => r.more === '　管子里头'], next: ['管口记住了。再伸进管子里头量。', '里头记住了。再量管口。'] }, { key: 'spike', T: 9, at: [(u, v, E, r) => r.more === '　管子中间'] }] });
  yield;
  // 背上的白毛
  { const g = G(), w = crawler(L, .46, .050, [206, 128, 104], { n: 11 }); g.add(w.g); g.add(L.mesh(mk(c => { for (let i = 0; i < 260; i++) { const z = rr(-.21, .16), a = rr(-.9, .9), l = rr(.02, .05); c.push(Math.sin(a) * .05, .040 + Math.cos(a) * .046, z, Math.sin(a), Math.cos(a), 0, rr(-.4, .4), .5, -1, l, .0044, 226, 224, 210, 0, K.BODY); } }))); w.g.position.y = .004;
    glass(L, 'fleece', 'pback', ...at(-.95, 1.35), { m: g, r: .26, h: .06, yaw: .9, name: '露着背的庞贝虫　放大看', R: .19, T: 4, bg: [120, 70, 58], draw(R, bug) { for (let i = 0; i < 26; i++) { const a = rr(-.9, .9), y = rr(-.7, .7); bug(BUG.fil(R * rr(.18, .34), [232, 230, 218], R * .026), a * .8, y, { a: 1.3 + rr(-.4, .4), go: rr(.1, .3) }); } }, tick(c, B, E) { w.crawl(E.t * .5, .3); } }); }
  glass(L, 'stone', 'pback', ...at(-.62, 2.05), { m: mk(c => { c.in(0, .045, 0, .6, 1.5); tube(c, 0, -.12, 0, .26, .045, 0, .02, { sp: .014, c: [222, 178, 84], d: [160, 120, 62], k: K.BODY }); c.out(); }), r: .16, name: '没人住的老管子　看断口', R: .18, T: 3.5, bg: [36, 32, 30], draw(R, bug, b) { for (let q = 0; q < 6; q++) { const r = R * (.30 + q * .115), n = Math.round(r * 6.28 / (R * .085)); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + q, w = 1 + .06 * Math.sin(a * 3 + q), C2 = q % 2 ? [150, 112, 54] : [246, 204, 104]; dab(b, Math.cos(a) * r * w, Math.sin(a) * r * w, a + 1.57, R * .055, R * .044, C2.map((k => v => v * k)(rr(.8, 1.15)))); } } for (let i = 0; i < 5; i++) bug(BUG.xtal(R * .07, [255, 224, 140]), rr(-.7, .7), rr(-.7, .7)); } });
  // 来啃的小虾：红灯底下才敢出来
  { const g = G(), t = new Cloud(1024); tube(t, 0, 0, 0, .26, .055, 0, .1, TB); g.add(L.mesh(t)); const A = Array.from({ length: 9 }, (_, i) => { const b = G(); b.add(L.mesh(mk(c => { for (let j = 0; j < 6; j++) c.ball ? c.in(0, .012 + .008 * Math.sin(j * .6), .022 - j * .009).ball(.010, .012, .007, m([238, 206, 160], [214, 170, 124]), .006).out() : 0; }))); g.add(b); return { b, a: i * .7, f: rr(0, 9) }; });
    wait(L, 'nibble', 'pback', ...at(-1.45, .95), { m: g, r: .2, h: .16, T: 7, mood: ['red'], name: '管丛底下', step(c, k, E) { A.forEach((q, i) => { const on = sm(i / 12, i / 12 + .25, k), r = lerp(.34, .085, on) + .02 * Math.max(0, Math.sin(E.t * 3 + q.f)), hop = Math.max(0, Math.sin(E.t * 2.6 + q.f)) ** 6; q.b.visible = on > .05; q.b.position.set(Math.cos(q.a + E.t * .12) * r, .01 + hop * .07 + .05 * (i % 3), Math.sin(q.a + E.t * .12) * r); q.b.rotation.y = -q.a - 1.57 - E.t * .12; }); } }); }
  yield;
  // 卵：烫的地方、两度的水、十来度的地方
  { const g = G(), pad = (x, C2) => g.add(L.mesh(mk(c => c.in(x, 0, 0).cyl(.10, .10, .022, m(C2, C2.map(v => v * .8)), .015).out()))); pad(-.30, [150, 62, 42]); pad(0, [62, 94, 128]); pad(.30, [158, 122, 62]); const eg = [0, 1, 2, 3].map(() => { const q = L.mesh(mk(c => c.ball(.034, .034, .034, m([236, 208, 170], [220, 184, 140]), .009))); g.add(q); return q; });
    act(L, 'embryo', 'pfoot', ...at(1.65, .5), { m: g, r: .34, name: '一粒卵　挪去冷水', T: 11, stay: 2.5, say: '先从烫的地方挪到两度的水里。', step(c, t, E) { const x = lerp(-.30, 0, sm(.02, .14, t)) + .30 * sm(.45, .56, t), s1 = sm(.62, .72, t), s2 = sm(.82, .92, t); if (c.on === 1 && t > .5 && c.told !== c.t0) { c.told = c.t0 = 1; E.say('冷水里它一动不动。再挪到十来度的地方。', 4); } eg.forEach((q, i) => { const sx = i % 2 ? 1 : -1, sy = i > 1 ? 1 : -1; q.position.set(x + sx * .022 * s1, .055 + .03 * Math.sin(Math.min(1, t * 7) * 3.14) * (t < .14 ? 1 : 0), sy * .020 * s2); q.scale.setScalar(1 - .16 * s1 - .14 * s2); q.visible = i < 1 || (i < 2 ? s1 > .02 : s2 > .02); }); if (!c.on) c.told = 0; } }); }
  // 坐不住的亲戚：绕着管口转
  { const w = crawler(L, .20, .024, [214, 96, 80], { n: 9, bristle: [240, 226, 190] }), c = act(L, 'cousin', 'pfoot', ...at(1.95, -.35), { m: w.g, r: .17, name: '毛茸茸的短虫　用手指试试', T: 5, say: '手指过去，它也不躲，照样走。', step(c, t, E) { const a = E.t * .35, r = .26, [x, z] = XZ(U + 1.95 + Math.cos(a) * r * .7, C - .35 + Math.sin(a) * r); c.x = x; c.z = z; c.yaw = Math.PI / 4 - a + Math.PI; L.sit(c, .5); w.crawl(E.t, 1); } }); c.wide = 11; }
  { const c = thing(L, 'tubeUp', 'pfoot', ...at(1.95, -.35), { r: .01, name: '', m: mk(c => { for (const [x, z, h] of [[0, 0, .26], [.09, .04, .18], [-.07, .07, .21]]) tube(c, x, -.02, z, h, .045, 0, .1, TB); }) }); L.U.tubeUp = () => { }; }
  for (const [a, b] of [[3.2, -3.0], [3.0, 2.4]]) roam(L, 'crabPompeii', 'pfoot', U + a, C + b, crab(L, 1.4), { side: 1, R: 1, name: '喷口蟹' }); yield;
}
