import { act, wait, probe, glass, thing, roam, H, BUG, dab, mk, G, m, rr, sm, lerp, clamp, XZ, height, shake, Cloud, K, any } from '../play.js';
import { crab, ring, cord } from '../models.js';
import { U, C, TOP, SMALL } from '../zones/smoker.js';
import { UV } from '../play.js';
const M0 = () => UV(TOP[0][0], TOP[0][2]);
export const how = {
  hot: S => { const [u, v] = M0(); S.crouch('smouth'); S.hold(...XZ(u, v), 1); S.not('hot', '刚伸进去就记下了'); S.hold(...XZ(u, v), 4); S.away(); },
  inches: S => { const [u, v] = M0(); S.crouch('smouth'); S.hold(...XZ(u, v), .5); S.not('inches', '没往外移就记下了'); S.drag(XZ(u, v), XZ(u + .02, v + .62), 5); S.away(); },
  black: H.act('smouth', 'black', 8), listen: H.act('smouth', 'listen', 9),
  glow: H.wait('smouth', 'glow', 16, { mood: 'off' }), gsb: H.act('smouth', 'gsb', 9, { bad: { mood: 'head', run: 8 }, mood: 'off' }),
  regrow: H.act('snap', 'regrow', 16),
  years: S => { S.crouch('slog'); S.dial(.08); S.poke(S.one('years')); S.run(4); S.not('years', '只量了一次就记下了'); S.dial(.95); S.poke(S.one('years')); S.until('years', 6); }
};
export function* life(L) {
  const [mu, mv] = M0(), Y = TOP[0][1];
  // 口子上的探头：耐热的，几厘米就从三百多掉到两度
  probe(L, 'smouth', { hot: 999, field(u, v, E) { const d = Math.hypot(u - mu, v - mv), top = 348 + 28 * E.dial; const T = 2 + (top - 2) * sm(.26, .09, d) + 26 * sm(.42, .20, d) + shake(E, 3 * sm(.4, .1, d), 4); return { T, S: clamp((T - 2) * 30, 0, 9000) > 1500 ? 1500 : (T - 2) * 30, more: T > 200 ? '　没有开' : '' }; }, goals: [
    { key: 'hot', T: 2.5, at: [(u, v, E, r) => r.T > 330] }, { key: 'inches', n: 7, idx: (u, v, E, r) => { const d = Math.hypot(u - mu, v - mv); return d < .62 ? Math.floor(d / .088) : -1; } }] });
  // 一撮黑烟
  glass(L, 'black', 'smouth', mu + .05, mv + .55, { y: Y + .55, m: mk(c => { c.cyl(.045, .03, .05, m([236, 236, 230]), .010); ring(c, .07); cord(c, .09); for (let i = 0; i < 14; i++) c.push(rr(-.03, .03), .055, rr(-.03, .03), 0, 1, 0, 1, 0, 0, .010, .010, 30, 28, 30, 0, K.BODY); }), r: .16, name: '接烟的小杯　放大看', R: .17, up: -.20, lv: .18, bg: [70, 72, 76], T: 3.5, draw(R, bug) { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .82 * Math.sqrt((i + .4) / 26); bug(BUG.xtal(R * rr(.07, .13), [[214, 176, 84], [40, 38, 44], [120, 104, 90]][i % 3]), Math.cos(a) * r, Math.sin(a) * r, { go: .15 }); } } });
  // 听音器：一圈圈声波，几个固定的调
  { const g = G(), f = mk(c => { cord(c, .05); c.ball(.034, .034, .05, m([30, 34, 40]), .009); c.seg([0, 0, -.05], [0, .05, -.26], .008, .008, m([220, 140, 50]), .014, true); }); g.add(L.mesh(f)); const R = [0, 1, 2].map(() => { const q = L.mesh(mk(c => { for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; c.push(Math.cos(a) * .1, Math.sin(a) * .1, 0, 0, 0, 1, -Math.sin(a), Math.cos(a), 0, .010, .004, 90, 170, 190, 2, K.GLOW); } })); q.visible = false; g.add(q); return q; }); let nx = 0;
    act(L, 'listen', 'smouth', mu + .12, mv - .62, { y: Y + .12, m: g, r: .16, name: '听音器　贴近烟柱', T: 6, stay: 1, say: '别出声，听。', step(c, t, E) { const on = c.on === 1; R.forEach((q, i) => { const k = (E.t * .7 + i / 3) % 1; q.visible = on; q.scale.setScalar(.4 + k * 2.2); q.position.z = .05; }); c.b.position.x = .22 * sm(0, .15, t); if (on && E.t > nx) { nx = E.t + .22; E.blip([62, 84, 118][Math.random() * 3 | 0], .5, [60, 84, 118][Math.random() * 3 | 0], .5); } } }); }
  // 关了灯，口子自己的一点暗红。相机长时间曝光才拍得到
  { const g = mk(c => { for (let i = 0; i < 190; i++) { const f = i / 190, a = i * 2.39996, r = (.115 + .05 * f) * Math.sqrt((i * 7 % 190) / 190); c.push(Math.cos(a) * r, .01 + .30 * f, Math.sin(a) * r, 0, .5, .8, 1, 0, 0, .026, .026, 46 * (1 - f * .55), 7 * (1 - f), 4 * (1 - f), 2, K.GLOW); } }), q = L.mesh(g); let told = 0;
    wait(L, 'glow', 'smouth', mu, mv, { y: Y - .02, m: q, r: .1, T: 13, mood: ['off'], calm: 2, see: E => E.mood === 'off', step(c, k, E) { q.visible = k > .12; q.scale.setScalar(sm(.1, .9, k) * (1 + .05 * Math.sin(E.t * 7))); if (k > .02 && !told) { told = 1; E.say('相机开始长时间曝光。人眼其实看不见这点光。', 6); } } }); }
  glass(L, 'gsb', 'smouth', mu + .30, mv + .30, { y: Y - .30, m: mk(c => { c.cyl(.016, .016, .09, m([150, 196, 190]), .008); ring(c, .11, .018); cord(c, .13); }), r: .12, name: '口子边的一滴水　放大看', R: .16, up: -.12, lu: .1, lv: -.1, bg: [10, 16, 14], T: 4, need: (E) => E.mood === 'off' ? '' : '灯太亮了，把灯关掉再看。', draw(R, bug) { for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .74 * Math.sqrt((i + .4) / 12); bug(BUG.rod(R * rr(.09, .13), [70, 190, 90]), Math.cos(a) * r, Math.sin(a) * r, { go: rr(.2, .6) }); } } });
  yield;
  // 小烟囱：碰断，先长白的，再糊黑的
  { const [x, z] = XZ(U + SMALL[0], C + SMALL[1]), g = G(), low = mk(c => { for (let i = 0; i < 700; i++) { const y = i / 700 * .42, a = i * 2.4, r = .105 * (1 - y * .7) * (.8 + .5 * noise3(a, y)); c.push(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a), .2, Math.sin(a), 0, 1, 0, .017, .016, ...[84, 70, 60].map((q => v => v * q)(rr(.7, 1.2))), 0, K.BODY); } }), tip = C2 => mk(c => { for (let i = 0; i < 260; i++) { const y = i / 260 * .20, a = i * 2.4, r = .062 * (1 - y * 1.6) * (.8 + .5 * noise3(a, y + 3)); c.push(Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a), .2, Math.sin(a), 0, 1, 0, .013, .012, ...C2.map((k => v => v * k)(rr(.85, 1.12))), 0, K.BODY); } }); g.add(L.mesh(low)); const old = G(), wh = G(), bk = G(); old.add(L.mesh(tip([84, 72, 60]))); wh.add(L.mesh(tip([236, 232, 220]))); bk.add(L.mesh(tip([84, 72, 60]))); for (const q of [old, wh, bk]) { q.position.y = .40; g.add(q); }
    act(L, 'regrow', 'snap', U + SMALL[0], C + SMALL[1], { m: g, r: .26, h: .4, dy: -.04, name: '细烟囱的尖　碰一下', T: 12, stay: 2, back: .05, say: '断了。等一等，看它怎么长回来。', step(c, t, E) { const f = sm(0, .10, t), on = c.on === 1 || c.on === 2; old.position.set(.10 * f + .12 * sm(.02, .12, t), .40 - .36 * f * f, .08 * f); old.rotation.z = -1.5 * f; if (!on) { old.position.set(0, .4, 0); old.rotation.z = 0; } old.visible = !on || t < .30; const w = on ? sm(.18, .62, t) : .001; wh.visible = on && t > .16; wh.scale.set(.5 + .5 * w, Math.max(.02, w), .5 + .5 * w); const b = sm(.60, .98, t); bk.visible = on && t > .58; bk.scale.set(1.04 * (.6 + .4 * b), Math.max(.02, b) * 1.02, 1.04 * (.6 + .4 * b)); } }); }
  // 记温度的仪器：头几年量一次，晚年再量一次
  { const g = G(); g.add(L.mesh(mk(c => { c.box(.36, .16, .22, m([176, 122, 44], [150, 100, 38], { edge: .2 }), .014); c.in(0, .162, -.05).box(.30, .16, .02, m([34, 38, 44]), .014).out(); c.tube([[.16, .06, .1], [.4, .02, .2], [.62, .06, .05], [.8, .02, .1]], .010, m([40, 42, 46]), .018); }))); const bars = [0, 1].map(i => { const b = G(); b.add(L.mesh(mk(c => c.box(.09, .12, .006, m(i ? [255, 110, 60] : [120, 200, 190]), .010)))); const q = b.children[0]; b.position.set(-.07 + i * .14, .175, -.036); b.visible = false; g.add(b); return b; }); const c = thing(L, 'years', 'slog', U + 2.4, C - 2.3, { m: g, r: .3, h: .12, name: '温度记录仪　量一次', lo: 0 }); c.a = c.z2 = 0;
    L.U.years = (c, E) => { if (c.on) { c.t += E.dt; if (c.t > 2) { const T = Math.round(350 + 30 * E.dial); c.on = 0; if (E.dial < .3) c.a = T; else if (E.dial > .75) c.z2 = T; if (c.a && c.z2 && c.z2 - c.a >= 12) { E.say(`早先 ${c.a} 度，现在 ${c.z2} 度。`, 5); E.see('years'); } else E.say(E.dial < .3 ? `${T} 度，记下了。过十来年再量一次。` : E.dial > .75 ? `${T} 度，记下了。再拨回头几年量一次，比一比。` : `${T} 度。头几年量一次，第十年以后再量一次，才比得出来。`, 5); } } const h = [c.a, c.z2]; bars.forEach((b, i) => { b.visible = !!h[i]; b.scale.y = h[i] ? (h[i] - 330) / 50 : .1; }); };
    L.POKE.years = (c, E) => { if (c.on) return; c.on = 1; c.t = 0; E.blip(500, .1, 700, .4); }; }
  for (const [a, b, s] of [[2.8, -.4, 1.4], [3.1, 2.6, 1.2]]) roam(L, 'crabSmoker', 'snap', U + a, C + b, crab(L, s), { side: 1, R: .9, name: '喷口蟹' }); yield;
}
import { noise } from '../play.js';
const noise3 = (a, y) => noise(Math.cos(a) * 2 + 5, y * 12, Math.sin(a) * 2);
