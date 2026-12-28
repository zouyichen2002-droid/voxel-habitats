// 最后一点天光：左半边还有淡蓝的光，右边墙上结着一层银。
import { cave, sm, noise, fbm, mix, XZ, height, normal, rr, rnd, rockAt, roof, stones, leaves, motes, scatter, bumpAt, K, ON, day, lamp, CU, CV, spike, straws, stal, curtain, SOLID } from '../base.js';
import { beads, bead, spark } from '../bits.js';
import { limb } from '../../engine/land.js';
const cu = CU(0), cv = CV(1), silver = (x, z, u, v) => sm(1.05, .55, bumpAt(u, v, cu - 3.6, cv + 3.6, 2.0, 3.0) + (noise(x * 1.4, 4, z * 1.4) - .5) * .5);
const lights = [{ p: [...XZ(cu - .5, cv - 7.5)].flatMap((a, i) => i ? [3.8, a] : [a]), c: [16, 22, 29], r: 9.5, on: day }, { p: [0, 0, 0], c: [5.5, 4.2, 2.6], r: 5, on: ON(1) }];
export default cave({
  id: 'twilight', dry: 1, name: '最后一点天光', r: 0, k: 1, start: [2.4, -.6], H: 2.6, lights, lift: .7,
  spots: [['silver', '银墙', -2.7, 3.4, { h: 1.35, el: .55, st: [1.3, -.4], ru: .6, rv: .9 }], ['crickets', '灶马的石头', -2.4, -3.2, { h: 1.3, el: .6 }], ['bark', '一段老木头', 1.0, -4.4, { h: 1.3, el: .74, dy: .16 }], ['edge', '光的边', 2.8, 1.6, { h: 1.7, ru: .7, rv: 1.1 }], ['dry', '干和湿的交界', .9, 4.6, { h: 1.6, ru: .6, rv: 1.0, st: [1, -1.2] }]],
  shape(h, x, z, u, v) { return h + 1.2 * silver(x, z, u, v) * sm(cu - 2.4, cu - 3.6, u) + .32 * sm(1, .2, bumpAt(u, v, cu - 2.6, cv - 3.2, 1.2, 1.4)) + .18 * sm(.55, .72, noise(x * .9 + 3, 3, z * .9)); },
  mud: (x, z, u, v) => sm(.40, .60, fbm(x * .45 + 20, 1, z * .45) + .12 * sm(cv - 2, cv + 5, v)),
  flow: (x, z, u, v) => .55 * sm(.52, .64, fbm(x * .5 + 80, 1, z * .5)) + .3 * silver(x, z, u, v),
  *build(g, h, w, Z) {
    for (const a of [[-.6, -1.0, .6, .42, .5, .05, 21], [4.3, -4.6, .62, .4, .56, .05, 22], [-4.4, -5.6, .8, .6, .7, .1, 23], [4.6, 4.6, .5, .4, .5, .05, 24], [-.4, 1.4, .4, .28, .34, .03, 25], [3.9, -1.9, .32, .24, .3, .03, 26]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    roof(g, h, cu - 5.7, cv - 3.8, 1.3, .9, 4.7, 9, .8, { straw: 30 }); yield; roof(g, h, cu - 5.9, cv + 5.2, 1.2, .8, 4.6, 12, .9, { straw: 60 }); yield;
    // 银珠子：斜着照才亮，所以用跟着头灯的那一路
    yield* scatter([cu - 6, cu - 1.4, cv + .4, cv + 6.9], 60000, 9000, (x, z, y, u, v) => { if (Math.hypot((u - cu + 2.7) / 1.15, (v - cv - 3.4) / 1.35) < 1 || rnd() > silver(x, z, u, v) * sm(.36, .5, noise(x * 3, y * 3, z * 3))) return 0; const n = normal(x, z, .03), r = rr(.004, .010); h.push(x + n.x * .008, y + n.y * .008, z + n.z * .008, n.x, n.y, n.z, 1, 0, 0, r, r, 206, 222, 230, 3, K.GLOW, 0); return 1; });
    for (const b of beads(cu - 2.7, cv + 3.4, 1.15, 1.35, 13000, .018)) { bead(h, b); if (b[9] > .0058 && rnd() < .8) spark(h, b, [150, 162, 170], 3, .8); } yield; // 蹲下来看的这一片：一颗颗水珠，下沿一点亮
    for (const s of [[-4.9, 1.0, .5, .1], [-4.4, .5, .8, .13], [4.9, .4, .35, .09], [5.4, 1.4, .5, .12], [-1.0, 5.6, .6, .12], [-1.7, 6.1, .9, .15]]) stal(h, cu + s[0], cv + s[1], s[2], s[3]); yield;
    yield* stones(h, [cu - 5, cu + 6.6, cv - 6.8, cv + 6.8], 5000, 560, (x, z, y, u, v) => noise(x * .8 + 9, 3, z * .8) > .50 && Z.keep(u, v, .55), { r1: .10, sp: .02 }); yield* leaves(h, [cu - 3, cu + 6, cv - 7, cv + 1], 3000, 170, (x, z, y, u, v) => rnd() < sm(cv + 1, cv - 6, v) && noise(x * 1.3, 7, z * 1.3) > .5);
    // 一段老木头：洪水不到这里，是人搬进来的
    { const p = (u, v, d) => { const [x, z] = XZ(cu + u, cv + v); return [x, height(x, z) + d, z]; }, B = { c: [122, 92, 64], d: [74, 56, 42], f: 3, grain: .24 }; limb(h, [p(.95, -5.7, .11), p(1.0, -4.6, .12), p(.9, -3.3, .10)], .135, .115, B, .020); const [x, y, z] = p(.9, -3.28, .10); h.in(x, y, z, Math.PI * .75, Math.PI / 2).cyl(.112, .112, .02, { c: [178, 142, 96], d: [140, 104, 68], f: 9 }, .018).out(); for (let v = -5.6; v < -3.2; v += .4) { const [x, z] = XZ(cu + .95, cv + v); SOLID.push({ x, z, r: .12 }); } } yield;
    lights[1].p = lamp(h, cu - .3, cv + 3.0, 1.1); motes(w, { u0: cu - 6, v0: cv - 7, u1: cu + 6, v1: cv + 3 }, 380, .3, 2.2, [210, 220, 230]);
  }
});
