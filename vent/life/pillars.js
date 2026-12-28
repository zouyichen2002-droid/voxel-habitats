import { act, wait, probe, thing, drift, roam, H, mk, G, m, rr, rnd, sm, lerp, clamp, XZ, UV, height, shake, Cloud, K, noise } from '../play.js';
import { squat, shrimp, anemone, cord } from '../models.js';
import { U, C, P, CUT, TOP } from '../zones/pillars.js';
export const how = {
  measure: H.act('ptall', 'measure', 8), hours: H.drag('ptall', 'hours', [U + .9, C - 1.7], [U - 2.4, C - 2.9], 7), hollow: H.act('pcut', 'hollow', 7), roof: H.act('pspace', 'roof', 7), eddy: H.act('pspace', 'eddy', 14),
  squat: H.act('pgap', 'squat', 7), bristle: H.wait('pgap', 'bristle', 9, { mood: 'blue' }), anemone: H.act('ptop', 'anemone', 9, { bad: { dial: .1 }, dial: .5 })
};
export function* life(L) {
  const at = (a, b) => [U + a, C + b], [px, py, pz] = TOP[0], [pu, pv] = UV(px, pz);
  // 量高：灯带从柱脚一直升到柱顶
  { const g = G(), n = 35, D = Array.from({ length: n }, (_, i) => { const q = L.mesh(mk(c => c.push(0, 0, 0, 0, 0, 1, 1, 0, 0, i % 5 ? .030 : .055, .008, 250, 170, 70, 2, K.GLOW))); q.position.y = i * .1; q.visible = false; g.add(q); return q; }), lp = L.mesh(mk(c => c.ball(.045, .045, .045, m([240, 150, 50]), .012))); g.add(lp); const H0 = P[0][2];
    act(L, 'measure', 'ptall', pu + .52, pv + .42, { m: g, r: .5, h: 1.2, name: '最高的柱子　从脚量到顶', T: 5, stay: 3, step(c, t, E) { const y = H0 * t; D.forEach((q, i) => { q.visible = c.on > 0 && i * .1 <= y; }); lp.position.set(0, y + .05, 0); if (c.on === 1) { const k = Math.floor(y * 2) / 2; if (k !== c.q) { c.q = k; if (k) E.say(`${k.toFixed(1)} 米`, 1.2); } } else c.q = 0; } }); }
  // 绕着柱子数横棱：手指从柱脚划到柱顶
  probe(L, 'ptall', { field: (u, v, E) => ({ T: 2 + shake(E, .04), more: Math.abs(v - pv) < .9 ? '　横棱' : '' }), goals: [{ key: 'hours', n: 7, idx: (u, v, E, r) => r.more ? Math.floor((U + 1.0 - u) / .42) : -1 }] });
  yield;
  // 往断柱里照
  { const g = G(), lp = L.mesh(mk(c => { c.ball(.032, .032, .032, m([255, 238, 196]), .010); c.seg([0, .03, 0], [0, .7, 0], .008, .008, m([190, 96, 44]), .014, true); })), gl = L.mesh(mk(c => { for (let i = 0; i < 240; i++) { const a = i * 2.39996, y = -.5 * (i / 240), k = (.5 + .5 * noise(a, y * 14, 2)) * (1 + y * 1.2); c.push(Math.cos(a) * .235, y, Math.sin(a) * .235, -Math.cos(a), .2, -Math.sin(a), -Math.sin(a), 0, Math.cos(a), .030, .012, 96 * k, 112 * k, 128 * k, 2, K.GLOW); } })); gl.visible = false; g.add(lp, gl); const [cx, cy, cz] = TOP.cut, [cu, cv] = UV(cx, cz);
    act(L, 'hollow', 'pcut', cu, cv, { y: cy, m: g, r: .34, h: .05, name: '断柱的口子　往里照', T: 4, stay: 2.5, step(c, t) { lp.position.y = lerp(.30, -.30, sm(0, .5, t)); gl.visible = t > .12; gl.scale.set(1, Math.max(.1, sm(.1, .6, t)), 1); } }); }
  // 抬灯看拱顶
  { const g = G(), bm = G(), ry = L.mesh(mk(c => { for (let q = 0; q < 7; q++) for (let i = 0; i < 46; i++) { const f = i / 46, a = (q - 3) * .085, k = 1 - f; c.push(Math.sin(a) * (.08 + f * 1.3), .08 + Math.cos(a) * f * 1.3, .02, 0, 0, 1, Math.sin(a), Math.cos(a), 0, .020, .0035 + .004 * f, 60 + 130 * k, 60 + 112 * k, 56 + 76 * k, 2, K.GLOW); } })); bm.add(L.mesh(mk(c => c.ball(.05, .05, .05, m([255, 238, 196]), .012))), ry); g.add(bm);
    act(L, 'roof', 'pspace', ...at(1.15, 2.75), { m: g, r: .30, h: .2, name: '拱顶底下　抬灯往上照', T: 4, stay: 2, step(c, t, E) { bm.rotation.z = c.on ? .5 * Math.sin(t * 9) : 0; bm.scale.setScalar(c.on ? 1 : .6); ry.visible = c.on > 0; } }); }
  drift(L, 'eddy', 'pspace', ...at(1.9, 1.7), { T: 10, name: '小漂子　放开它', path: s => { const q = sm(.55, 1, s); return [U + 1.9 - .5 * s + 1.6 * q * q, C + 1.7 + 1.0 * s + .15 * Math.sin(s * 9) + .3 * q, .15 + .35 * s + .5 * q]; }, say: '它先慢慢往北漂。跟着它。' });
  yield;
  // 铠甲虾：手一伸，它倒着退进缝里
  { const q = squat(L, 1.9), g = G(); g.add(q.g); act(L, 'squat', 'pgap', ...at(.0, 2.2), { m: g, r: .22, h: .06, name: '柱缝边的铠甲虾', T: 3.5, stay: 2, step(c, t, E) { const a = sm(0, .2, t), b = sm(.3, .95, t); q.g.position.set(-.30 * b, 0, -.24 * b); q.g.rotation.y = .5; q.cl.forEach((k, i) => { k.rotation.x = -.85 * a - .06 * Math.sin(E.t * 3 + i); k.rotation.y = (i ? 1 : -1) * .3 * a; }); } }); }
  { const q = squat(L, 1.7), g = G(); q.g.rotation.y = -.6; g.add(q.g); wait(L, 'bristle', 'pgap', ...at(.05, 2.75), { m: g, r: .2, h: .06, T: 4, mood: ['blue'], name: '另一只铠甲虾', step(c, k, E) { q.cl.forEach((a, i) => { a.rotation.x = -.3 * k - .1 * k * Math.sin(E.t * 2 + i); }); } }); }
  { const [tx, ty, tz] = TOP[6], [tu, tv] = UV(tx, tz), g = G(), A = [[0, 0, .085], [.15, .05, .06], [-.13, .07, .065], [.03, -.13, .055], [-.09, -.10, .05]].map(([x, z, r]) => { const q = L.soft(anemone(r, r * .8, [206, 130, 112], [226, 160, 138], [246, 214, 198], [[12, .5, 1.1, .5], [9, .35, .9, 1.0]])); q.position.set(x, 0, z); g.add(q); return q; });
    act(L, 'anemone', 'ptop', tu, tv, { y: ty - .02, m: g, r: .3, h: .06, name: '柱顶的海葵　带起一点水', see: E => E.dial > .24, T: 5, stay: .5, step(c, t, E) { A.forEach((a, i) => { const s = c.on ? 1 - sm(0, .08 + i * .02, t) * (1 - sm(.5, .95, t)) * .9 : 1; a.u.uOpen.value = s; a.u.uBend.value.x = .012 * Math.sin(E.t * .8 + i); }); } }); }
  { const q = shrimp(L, 1.7); roam(L, 'shrimpPillars', 'pspace', ...at(2.9, .9), q, { R: 1.0, sp: .05, name: '长腿虾' }); } yield;
}
