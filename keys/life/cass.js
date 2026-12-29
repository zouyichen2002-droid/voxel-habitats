// 会一缩一放的倒立水母。所有地块共用这一个模型。
//   const j = cass(L, g, { R: .3, v: 0 });   R 伞的半径（米），v 颜色 0 到 4（见 base.js 的 JEL）
//   j.pulse(k)   k 从 0（张开）到 1（缩紧）；  j.beat(E, 一分钟几下)   自己按节奏缩，返回现在的 k；夜里慢一档要自己传慢的数
//   j.root 整只，j.b 伞，j.a 口腕（可以单独藏掉或拿起来）
import { bell, arms, height, XZ, C, rr } from '../base.js';
import { deco, grp, part } from './tool.js';
export function cass(L, g, { R = .3, v = 0, sp = Math.max(.011, Math.min(.022, R * .066)), ph = Math.random() } = {}) {
  const root = grp(g), b = grp(root), a = grp(root); part(L, b, q => bell(q, R, v, sp), 4096); part(L, a, q => arms(q, R, v, sp), 4096); const j = { root, b, a, R, v, ph, n: 0 };
  j.pulse = k => { b.scale.set(1 - .20 * k, 1 + .9 * k, 1 - .20 * k); a.scale.set(1 - .10 * k, 1 + .10 * k, 1 - .10 * k); a.position.y = .20 * R * k; };
  j.beat = (E, rate = 58) => { j.ph += E.dt * rate / 60; if (j.ph > 1) { j.ph -= 1; j.n++; } const f = j.ph, k = f < .16 ? f / .16 : f < .55 ? 1 - (f - .16) / .39 : 0; j.pulse(k * k * (3 - 2 * k)); return k; };
  return j;
}
// 每分钟几下，小水母的数；越大越慢，bed 里自己打折
// 一片会动的水母做背景：list 是 [u, 离中线多远, R, v]。白天和夜里的快慢在这里统一
export const RATE = E => E.mood === 'night' ? 39 : E.mood === 'cold' ? 24 : 58;
export const bed = (L, pid, list) => { for (const [u, b, R, v] of list) deco(L, pid, [u, b], (g, d) => { const j = cass(L, g, { R, v, sp: Math.max(.026, R * .13) }); j.root.rotation.y = rr(0, 6); d.tick = E => j.beat(E, RATE(E) * (R < .2 ? 1 : R < .32 ? .8 : .6) * (.85 + .3 * (Math.abs(u * 7.3 + b * 3.1) % 1))); }); };
