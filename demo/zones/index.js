import { CFG } from '../../engine/cfg.js';
import { K, rnd, rr, noise, fbm, sm } from '../../engine/splat.js';
import { join, XZ, height, mix, rockAt, SOLID } from '../../engine/coast.js';
import { pebbles, scatter } from '../../engine/growth.js';
import { bush } from '../../engine/land.js';
import { m, G } from '../../engine/life/kit.js';
const COL = [[96, 88, 78], [70, 92, 70], [110, 80, 60], [84, 84, 100], [120, 104, 70], [60, 80, 90], [100, 70, 84]];
const make = (r, k) => {
  const u0 = -21 + 14 * r, v0 = -49 + 14 * k, cu = u0 + 7, cv = v0 + 7, base = [.9, .3, -1.2][r], id = 'a' + r + k, P = { id: id + 'p', name: '小坑' + r + k, u: cu + 2, v: cv + 2, ru: .7, rv: .9, dep: .25, rim: base, h: 1.6, el: .7, stand: [cu + .9, cv + 1.6] };
  return { id, name: '地' + r + k, start: [cu, cv], spots: [P], lights: [{ p: [...XZ(cu - 2, cv - 2)].flatMap((a, i) => i ? [base + 1.6, a] : [a]), c: [5, 2.6, 1], r: 3.4, on: n => .3 + .8 * n }], notes: [['t' + id, '碰球' + r + k, '碰一下球', '它跳了一下。', '样板。']], smoky: 1,
    raw(x, z, u, v) { const d = Math.hypot((u - P.u) / P.ru, (v - P.v) / P.rv); return base + (fbm(x * .3, 1, z * .3) - .5) * .5 * sm(.8, 1.8, d) - P.dep * sm(1, .4, d); },
    tint(x, y, z) { return mix(COL[k], COL[(k + 3) % 7], sm(.4, .6, fbm(x * .7, 2, z * .7))); },
    *build(g, h, w) {
      rockAt(g, cu - 3, cv + 3, .6, .5, .6, .1, 5 + k); yield;
      const [x, z] = XZ(cu - 2, cv - 2), y = height(x, z); SOLID.push({ x, z, r: .4 });
      for (let i = 0; i < 6; i++) { h.when(i ? i * .15 : 0); h.in(x, y + i * .35, z).cyl(.3 - i * .03, .28 - i * .03, .36, { c: [70, 62, 56], d: [110, 90, 60], k: 0 }, .03).out(); } h.when(.3);
      for (let i = 0; i < 26; i++) h.push(x + rr(-.08, .08), y + 1.7, z + rr(-.08, .08), .9, 1, .8, rr(-1, 1) * .3, 0, rr(-1, 1) * .3, .16, .15, 42, 40, 44, 0, K.STEAM, 2.6 / 3); h.when();
      h.when(0, .4); { const [a, b] = XZ(cu + 1, cv - 3); h.in(a, height(a, b), b).box(.6, .6, .6, { c: [220, 220, 210] }, .03).out(); } h.when();
      { const [a, b] = XZ(cu - 1, cv + 4); h.in(a, height(a, b) + .2, b).ball(.3, .3, .3, { c: [120, 200, 90], a: 12 }, .03).out(); }
      if (!CFG.deep) { const [a, b] = XZ(cu + 3, cv - 4); bush(w, a, height(a, b) + .5, b, .6, .5, .6, 900, .05, (q, r) => [70 + 40 * r, 110 + 30 * r, 50]); } yield* pebbles(h, [u0, u0 + 14, v0, v0 + 14], 900, 200, () => true);
    },
    *life(L) { const [x, z] = XZ(P.u, P.v), c = L.add('t' + id, P.id, x, z, .14, { j: 0 }); c.root.add(L.mesh(ball())); L.U['t' + id] = (c, E) => { c.j = Math.max(0, c.j - E.dt); c.root.position.y = c.y + .1 + .2 * c.j; }; L.POKE['t' + id] = (c, E) => { c.j = 1; E.note('t' + id); }; yield; } };
};
import { Cloud } from '../../engine/splat.js';
const ball = () => { const c = new Cloud(512); c.ball(.1, .1, .1, m([220, 90, 60]), .012); return c; };
const rows = [0, 1, 2].map(r => [0, 1, 2, 3, 4, 5, 6].map(k => make(r, k))); join(rows, rows.flat().map(z => z.id));
