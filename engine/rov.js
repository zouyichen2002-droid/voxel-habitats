// 深海里没有人，只有一台小潜器：黄色浮力块、黑框架、两盏灯、四个推进器、两只机械手。画得比真的小（真的有两三米长）。
import * as THREE from 'three';
import { Cloud, K, setSeed } from './splat.js';

export function buildRov(mesh, o = {}) {
  setSeed(5); const k = K.BODY, m = (a, b = a.map(v => v * .85), q = {}) => ({ c: a, d: b, k, grain: .1, f: 5, ...q });
  const foam = m(o.foam || [196, 146, 48], undefined, { edge: .25 }), frame = m([44, 48, 54]), metal = m([140, 146, 150], [104, 110, 116]), white = m([214, 216, 208]), claw = m([196, 92, 44]), sp = .015;
  const G = () => new THREE.Group(), part = (f, x = 0, y = 0, z = 0) => { const c = new Cloud(4096); f(c); const g = G(); g.position.set(x, y, z); g.add(mesh(c)); return g; }, root = G(), hull = G(); root.add(hull);
  hull.add(part(c => {
    c.in(0, .10, -.02).box(.62, .20, .86, foam, sp, '+').out(); c.in(0, .30, -.02).box(.50, .03, .74, foam, sp).out(); c.in(0, .20, .415).box(.40, .05, .012, white, sp).out();
    for (const s of [-1, 1]) { c.in(s * .28, -.30, 0).box(.05, .05, .94, frame, sp, '+').out(); for (const z of [-.36, 0, .36]) c.in(s * .28, -.26, z).box(.035, .37, .035, frame, sp).out(); c.in(s * .28, -.08, 0).box(.028, .03, .80, frame, sp, '+').out(); }
    for (const z of [-.38, .36]) c.in(0, -.26, z).box(.54, .035, .035, frame, sp, '+').out();
    c.in(0, -.20, -.10).box(.36, .24, .40, metal, sp * 1.1, '+').out(); c.in(.10, -.22, .16, 0, Math.PI / 2).cyl(.055, .055, .16, white, sp).out();
    for (const s of [-1, 1]) for (const z of [-.44, .10]) c.in(s * .36, .0, z, s * .5, Math.PI / 2).cyl(.075, .075, .10, frame, sp, 0).cyl(.022, .022, .10, metal, sp).out(); // 推进器
    c.in(0, .34, -.30).cyl(.022, .014, .16, frame, sp).in(0, .16, 0).ball(.022, .022, .022, { c: [255, 80, 50], k: K.GLOW, a: 0 }, .014).out().out(); // 顶上的信标和缆
    c.tube([[0, .36, -.34], [.02, .62, -.42], [-.05, 1.0, -.60], [.06, 1.6, -.80], [.0, 2.4, -1.05]], .012, m([224, 150, 60]), .03);
  }));
  const lamps = part(c => { for (const s of [-1, 1]) { c.in(s * .22, 0, 0, 0, Math.PI / 2).cyl(.058, .050, .07, frame, sp * .8, 1).in(0, .072, 0).ball(.046, .010, .046, { c: [255, 246, 220], k: K.GLOW, a: 3 }, .012).out().out(); } c.in(0, -.02, -.02, 0, Math.PI / 2).cyl(.05, .05, .10, metal, sp * .8).in(0, .10, 0).ball(.034, .010, .034, m([20, 26, 40]), .010).out().out(); }, 0, .02, .43); hull.add(lamps);
  const arms = [-1, 1].map(s => {
    const up = part(c => { c.in(0, 0, 0).ball(.040, .040, .040, metal, sp * .8).out(); c.seg([0, 0, 0], [0, 0, .24], .026, .024, claw, sp * .8, true); }, s * .20, -.16, .42), lo = part(c => { c.ball(.032, .032, .032, metal, sp * .8); c.seg([0, 0, 0], [0, 0, .22], .022, .018, claw, sp * .8, true); for (const q of [-1, 1]) c.tube([[0, 0, .21], [q * .035, 0, .25], [q * .010, 0, .31]], .010, metal, .010); }, 0, 0, .24); up.add(lo); hull.add(up); return [up, lo];
  });
  const damp = (r, dt) => 1 - Math.exp(-r * dt), lerp = (a, b, t) => a + (b - a) * t; let roll = 0, last = 0, reach = 0;
  // 手指指着哪儿，右边那只手就往哪儿伸
  const pose = ({ P, yaw, t, dt, wk, cr, focus, pt }) => {
    const turn = ((yaw - last + Math.PI * 5) % 6.28319) - Math.PI; last = yaw; roll = lerp(roll, Math.max(-.22, Math.min(.22, -turn / Math.max(dt, .004) * .12)), damp(4, dt)); reach = lerp(reach, focus && pt.on ? 1 : 0, damp(5, dt));
    root.position.copy(P); root.rotation.set(.10 * wk + .16 * cr, yaw, roll, 'YXZ'); hull.position.y = .02 * Math.sin(t * .9); lamps.rotation.x = .22 + .25 * cr;
    const ay = focus && pt.on ? Math.max(-.9, Math.min(.9, ((Math.atan2(pt.x - P.x, pt.z - P.z) - yaw + Math.PI * 5) % 6.28319) - Math.PI)) : 0;
    arms.forEach(([a, b], i) => { const r = i ? reach : 0; a.rotation.y = lerp(a.rotation.y, (i ? .35 : -.35) * (1 - r) + ay * r, damp(6, dt)); a.rotation.x = lerp(.75, .20, r) + .03 * Math.sin(t * 1.1 + i); b.rotation.x = lerp(-1.35, .10, r) + .04 * Math.sin(t * 1.4 + i * 2); });
  };
  return { root, pose, mute: true, gear: [], arms: [], legs: [], feet: [] };
}
