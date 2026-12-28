import { act, wait, probe, glass, place, roam, H, BUG, dab, mk, G, m, rr, sm, lerp, clamp, XZ, height, shake, Cloud, K } from '../play.js';
import { worm, crab, eel } from '../models.js';
import { U, C, dens } from '../zones/riftia.js';
import { tube, plume } from '../base.js';

export const how = {
  plume: H.act('rfront', 'plume', 9, { bad: { dial: .05 }, dial: .42 }), nomouth: H.act('rfront', 'nomouth', 8), trophosome: H.act('rcut', 'trophosome', 8),
  updown: H.hold('rfront', 'updown', [[U + 1.75, C - .55], [U + .75, C - .55]], 3), seconds: H.hold('rfront', 'seconds', [[U + 1.2, C - .2]], 9),
  grow: H.place('rmark', 'grow', .42, .54), spawn: H.wait('rmark', 'spawn', 14, { bad: { dial: .1 }, dial: .5 }), tenants: H.act('rwall', 'tenants', 8)
};
export function* life(L) {
  const old = E => E.dial > .2, at = (a, b) => [U + a, C + b];
  // 最前面那一丛：一碰全缩
  { const g = G(), W = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .06 + .062 * Math.sqrt(i) * 1.5, w = worm(L, rr(.55, .95) * (1.1 - r), .026, { a: a, lean: rr(.02, .18), L: rr(.16, .21), n: 70 }); w.g.position.set(Math.cos(a) * r * 1.5, -.03, Math.sin(a) * r * .8); w.d = rr(0, .3); g.add(w.g); W.push(w); }
    act(L, 'plume', 'rfront', ...at(1.35, -.6), { m: g, r: .42, h: .55, name: '巨型管虫　碰一下', see: old, T: 5, stay: 1, back: .1, f: 160, step(c, t, E) { if (c.on === 3) return; W.forEach(w => { const s = c.on ? Math.min(sm(.10, .0, t - w.d * .05), 1) + sm(.35 + w.d, .62 + w.d * 1.2, t) : 1; w.set(clamp(s), Math.sin(E.t * .8 + w.d * 20)); }); } }); }
  yield;
  // 羽毛底下：有血管有心，没有嘴
  glass(L, 'nomouth', 'rfront', ...at(1.62, .12), { m: worm(L, .42, .030, { L: .16, n: 70 }).g, r: .16, h: .3, see: old, name: '羽毛底下　放大看', R: .17, up: .30, bg: [40, 26, 30], T: 4, say: '从头找到尾，找它的嘴。', draw(R, bug, b) {
    for (let i = 0; i < 90; i++) { const a = rr(-1, 1), y = rr(.30, .92); dab(b, a * R * .42, y * R, 1.57 + a * .5, R * .10, R * .024, [212 * rr(.8, 1.15), 40, 40]); } for (let y = -.95; y < .30; y += .09) for (let x = -.40; x <= .41; x += .09) dab(b, x * R, y * R, 0, R * .055, R * .055, y > .05 ? [232, 214, 200] : [226, 206, 178], .010); for (let y = -.9; y < .55; y += .045) { dab(b, -R * .08, y * R, 1.57, R * .04, R * .022, [190, 34, 38], .015); dab(b, R * .08, y * R, 1.57, R * .04, R * .022, [120, 30, 60], .015); }
    bug(BUG.cell(R * .10, [226, 40, 44]), 0, .12, { a: 0 }); }, tick(c, B, E) { B[0].b.scale.setScalar(1 + .25 * Math.max(0, Math.sin(E.t * 4))); } });
  // 量脚下和羽毛边
  probe(L, 'rfront', { field(u, v, E) { const d = dens(u - .5, v), low = sm(U + 1.3, U + 1.65, u), T = 2 + (4 + 7 * clamp(d + .5)) * (1 + .1) + shake(E, 5.5 * clamp(d + .6), 2.6); const q = Math.max(2, T); return { T: q, S: clamp((q - 2) * (low > .5 ? 3.2 : 7.5), 0, 400), more: low > .5 ? '　管子脚下' : '　羽毛旁边' }; }, goals: [
    { key: 'updown', T: 2, at: [(u, v) => u > U + 1.55 && u < U + 2.1, (u, v) => u < U + 1.05 && u > U + .2], next: ['脚下记住了。再往上，量羽毛旁边。', '羽毛边记住了。再量管子脚下。'] }, { key: 'seconds', T: 7, at: [(u, v) => u < U + 1.5] }] });
  yield;
  // 剖开的一条
  { const c = new Cloud(4096), n = 60; for (let i = 0; i < n; i++) { const f = i / n, x = (f - .5) * .95, z = .05 * Math.sin(f * 5); for (let j = 0; j < 9; j++) { const a = j / 8 * Math.PI, r = .042; c.push(x, .040 - Math.sin(a) * r * .8, z + Math.cos(a) * r, 0, Math.sin(a), -Math.cos(a), 1, 0, 0, .011, .012, 224, 210, 190, 0, K.BODY); } for (let j = 0; j < 5; j++) { const q = (j - 2) * .013, k = rr(.8, 1.15); c.push(x, .030 + rr(-.004, .008), z + q, rr(-.4, .4), 1, rr(-.4, .4), 1, 0, 0, .013, .010, 92 * k, 96 * k, 48 * k, 0, K.BODY); } } plume(c, [[.48, .03, .01], [.95, .1, .2]], .16, .04, [150, 50, 48], 50, K.BODY, 0);
    glass(L, 'trophosome', 'rcut', ...at(3.3, 2.0), { m: c, r: .4, dy: .01, name: '剖开的死虫　放大看', R: .2, bg: [44, 48, 26], T: 3.5, draw(R, bug) { for (let i = 0; i < 34; i++) { const a = i * 2.4, r = .85 * Math.sqrt(i / 34); bug(BUG.cell(R * rr(.06, .09), i % 3 ? [196, 204, 110] : [226, 224, 160]), Math.cos(a) * r, Math.sin(a) * r, { go: rr(.2, .5) }); } } }); }
  // 套记号：圈留在原处，上面长出一截新的
  { const g = G(), o = mk(c => tube(c, 0, -.02, 0, .62, .027, .4, .03, { sp: .016, k: K.BODY })), n = G(), pl = G(); g.add(L.mesh(o)); n.position.set(.018, .60, .008); n.add(L.mesh(mk(c => tube(c, 0, 0, 0, .50, .0268, .4, .02, { sp: .016, k: K.BODY, dirt: .01, c: [240, 236, 226] })))); pl.add(L.mesh(mk(c => plume(c, [[0, 0, 0], [0, 1, 0]], .19, .033, [202, 26, 30], 80, K.BODY, 0, 14)))); const r = G(); r.position.set(.012, .59, .005); r.add(L.mesh(mk(c => c.cyl(.034, .034, .03, m([250, 190, 40]), .008, 0)))); r.visible = false; g.add(n, pl, r);
    place(L, 'grow', 'rmark', ...at(1.5, -4.4), { m: g, r: .3, h: .4, d: .08, see: old, name: '一根高管子　套个记号圈', say: '圈套好了。把年份往后拨一年，再回来看。', change(c, k, E, on) { r.visible = on; const q = Math.max(.02, sm(0, 1, k)); n.scale.y = q; n.visible = q > .03; pl.position.set(.018 + .02 * q, .60 + .485 * q, .008); const s = 1 + .16 * Math.sin(E.t * .8); pl.scale.set(s, 1, s); } }); }
  { const g = G(), W = [worm(L, .72, .026, { a: 1, L: .18, n: 70 }), worm(L, .52, .024, { a: 4, L: .16, n: 60 }), worm(L, .60, .024, { a: 5.4, L: .16, n: 60 })]; W.forEach((w, i) => { w.g.position.set([0, .13, -.12][i], 0, [0, .06, .08][i]); g.add(w.g); }); let nx = 0;
    wait(L, 'spawn', 'rmark', ...at(1.35, -3.75), { m: g, r: .28, h: .4, T: 7, name: '静静立着的管虫', see: old, ok: E => E.dial > .33 && E.dial < .86, step(c, k, E) { W.forEach((w, i) => w.set(1 - .08 * Math.max(0, Math.sin(E.t * .8 + i)), Math.sin(E.t * .7 + i * 2))); if (k > .45 && E.t > nx) { nx = E.t + .28; const p = W[0].g.localToWorld(W[0].pl.position.clone()); E.puff(p.x, p.y + .10, p.z, 3, 3, .04, [236, 236, 230]); } } }); }
  yield;
  // 管壁上的房客
  { const g = G(), a = worm(L, .62, .034, { L: .18, n: 70 }); g.add(a.g); g.add(L.mesh(mk(c => { for (let i = 0; i < 34; i++) { const y = rr(.06, .56), q = rr(-1.4, 1.8), r = .036; c.in(Math.cos(q) * r + .02, y, Math.sin(q) * r).ball(.011, .008, .011, m([196, 172, 132], [150, 118, 84]), .006).out(); } })));
    glass(L, 'tenants', 'rwall', ...at(1.6, 3.9), { m: g, r: .24, h: .3, see: old, name: '管壁　放大看', R: .19, T: 4, bg: [120, 108, 88], draw(R, bug) { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .74 * Math.sqrt((i + .5) / 9); bug(i % 3 === 2 ? BUG.snail(R * .13) : BUG.limpet(R * rr(.11, .16)), Math.cos(a) * r, Math.sin(a) * r, { go: .12 }); } bug(BUG.worm(R * .26), .1, -.25, { go: .8, z: .02 }); bug(BUG.worm(R * .2, [196, 90, 80]), -.3, .4, { go: .9, z: .02 }); bug(BUG.cop(R * .09), .45, .3, { go: 1.4, z: .024 }); } }); }
  // 住在林子里的
  for (const [a, b, s] of [[2.6, -1.2, 1.5], [2.9, 1.2, 1.2], [3.4, -3.4, 1.3]]) roam(L, 'crabRiftia', 'rfront', U + a, C + b, crab(L, s), { side: 1, R: 1.0, see: E => E.dial > .12, name: '喷口蟹' });
  roam(L, 'eelRiftia', 'rwall', U + 2.2, C + 2.6, eel(L, .42), { y: .16, R: .9, sp: .05, see: E => E.dial > .2, name: '粉色的绵鳚' });
  yield;
}
