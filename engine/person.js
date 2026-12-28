// 走在海岸上的人：几段身体，每段一团片，关节在 main.js 里动。gear 是下水才戴的：面镜、呼吸管、脚蹼。
import * as THREE from 'three';
import { Cloud, K, S, setSeed } from './splat.js';

// o：衣服的颜色（coat pant boot pack scarf，都是 [r,g,b]），helmet 给了颜色就戴一顶带灯的头盔
export function buildPerson(mesh, o = {}) {
  setSeed(5); const k = K.BODY, m = (a, b = a, o = {}) => ({ c: a, d: b, k, grain: .1, f: 5, ...o });
  const dk = (c, k) => c.map(v => v * k), C0 = o.coat || [206, 164, 78], coat = m(C0, dk(C0, .88)), coatD = m(dk(C0, .72)), skin = m([206, 160, 128], [196, 146, 116]), hair = m([34, 30, 30], [48, 42, 40]), pant = m(o.pant || [48, 54, 58], dk(o.pant || [48, 54, 58], .85)), boot = m(o.boot || [150, 58, 46], dk(o.boot || [150, 58, 46], .85)), pack = m(o.pack || [84, 88, 68], dk(o.pack || [84, 88, 68], .84), { edge: .3 }), scarf = m(o.scarf || [152, 56, 44], dk(o.scarf || [152, 56, 44], .84)), roll = m([120, 104, 78]);
  const sp = .014, G = () => new THREE.Group(), part = (f, x = 0, y = 0, z = 0) => { const c = new Cloud(4096); f(c); const o = mesh(c); const g = G(); g.position.set(x, y, z); g.add(o); return g; };
  const root = G(), hip = G(); hip.position.y = .8; root.add(hip);
  const torso = part(c => {
    c.in(0, -.16, 0); for (const [y, r0, r1, h, mt] of [[0, .235, .205, .2, coat], [.2, .205, .175, .22, coat], [.42, .175, .15, .14, coat]]) { const n = c.n; c.in(0, y, 0).cyl(r0, r1, h, mt, sp, 0).out(); for (let i = n; i < c.n; i++) c.f[i * S + 2] *= .78; } c.in(0, 0, 0).box(.4, .015, .3, coatD, sp * 1.4).out(); c.out();
    c.in(0, .4, 0).ball(.165, .07, .125, coat, sp).out(); c.in(0, .44, -.06).ball(.13, .07, .1, coatD, sp).out(); c.in(0, .455, .012).ball(.095, .045, .09, scarf, sp).out(); c.in(.05, .3, .125, 0, -.1, .12).box(.05, .16, .02, scarf, sp).out(); c.in(0, .06, .168, 0, -.06).box(.012, .34, .004, coatD, sp).out();
    c.in(0, .05, -.225).box(.29, .36, .16, pack, sp).in(0, .05, -.09).box(.2, .16, .05, pack, sp).out().in(-.19, .39, -.01, 0, 0, -1.57).cyl(.062, .062, .38, roll, sp).out().in(.12, .34, 0).cyl(.008, .006, .36, boot, .02).in(0, .36, 0).ball(.016, .016, .016, { c: [255, 80, 50], k: K.GLOW, a: 0 }, .016).out().out().out();
  }); hip.add(torso);
  const head = part(c => {
    c.in(0, -.02, 0).cyl(.045, .045, .08, skin, sp).out();
    c.in(0, .15, .005).ball(.098, .118, .105, 0, sp * .85, (x, y, z) => z > .3 && y < .42 && y > -.95 && Math.abs(x) < .8 ? skin : y < -.55 && z > -.2 ? skin : hair).out(); c.in(0, .165, -.018).ball(.118, .125, .118, 0, sp, (x, y, z) => (z < .25 || y > .55) && y > -.8 ? hair : null).out(); c.in(0, .225, .075, 0, .5).box(.17, .05, .03, hair, sp).out();
    if (o.helmet) { const hm = m(o.helmet, dk(o.helmet, .85)); c.in(0, .19, -.008).ball(.135, .115, .140, 0, sp, (x, y) => y > .05 ? hm : null).out(); c.in(0, .20, .0).cyl(.150, .148, .012, hm, sp).out(); c.in(0, .235, .128).ball(.026, .024, .018, { c: [255, 240, 200], k: K.GLOW, a: 2 }, .010).out(); }
    for (const s of [-1, 1]) c.push(s * .036, .142, .108, 0, 0, 1, 1, 0, 0, .011, .014, 28, 24, 24, 0, k);
  }, 0, .48, 0); torso.add(head);
  // 面镜，和一根从背包接到嘴边的管子
  const gear = [], frame = m([224, 108, 48], [196, 92, 42]), glass = m([92, 168, 178], [66, 132, 150]), hose = m([44, 46, 46], [58, 60, 58]);
  { const g = part(c => { c.in(0, .158, .088).ball(.088, .052, .040, 0, .0095, (x, y, z) => z < -.1 ? null : Math.max(Math.abs(x), Math.abs(y) * 1.05) < .74 ? glass : frame).out(); for (const s of [-1, 1]) c.seg([s * .080, .160, .085], [s * .112, .165, -.05], .010, .010, hose, .012, true); c.in(0, .068, .112).ball(.026, .018, .020, hose, .010).out(); c.tube([[.018, .066, .118], [.10, .04, .11], [.155, -.02, .01], [.12, -.10, -.12], [.05, -.16, -.17]], .013, hose, .013); }); head.add(g); gear.push(g); }
  const arms = [], legs = [], feet = [];
  for (const s of [-1, 1]) {
    const up = part(c => c.in(0, -.27, 0).cyl(.05, .06, .29, coat, sp).out(), s * .175, .4, 0), lo = part(c => { c.in(0, -.2, 0).cyl(.052, .05, .21, coat, sp).out(); c.in(0, -.245, 0).ball(.032, .045, .035, skin, sp).out(); }, 0, -.27, 0); up.add(lo); up.rotation.z = s * .16; torso.add(up); arms.push([up, lo]);
    const th = part(c => c.in(0, -.38, 0).cyl(.058, .08, .4, pant, sp).out(), s * .085, 0, 0), sh = part(c => { c.in(0, -.2, 0).cyl(.05, .058, .2, pant, sp).out(); c.in(0, -.38, 0).cyl(.058, .062, .2, boot, sp).out(); }, 0, -.38, 0), ft = part(c => c.in(0, -.05, .035).box(.1, .075, .22, boot, sp).out(), 0, -.37, 0); sh.add(ft); th.add(sh); hip.add(th); legs.push([th, sh]); feet.push(ft);
    // 脚蹼：从脚面往前越来越宽，中间两道筋
    const fin = part(c => { for (let z = .06; z < .52; z += .011) { const f = (z - .06) / .46, w = .052 + .062 * f, n = Math.round(w * 2 / .011); for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 - 1, rib = Math.abs(Math.abs(a) - .82) < .14, k = rib ? 1.16 : .92 + .06 * Math.sin(f * 30); c.push(a * w, -.012 + (rib ? .010 : 0) - .02 * f, z + .02 * (1 - a * a) * f, 0, 1, 0, 1, 0, 0, .0105, .0105, 226 * k, 104 * k, 46 * k, 0, K.BODY, 0); } } }); ft.add(fin); gear.push(fin);
  }
  for (const g of gear) g.visible = false; return { root, hip, torso, head, arms, legs, feet, gear };
}
