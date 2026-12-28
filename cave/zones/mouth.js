// 洞口大厅：黑墙、雪、铁门，左边天光照进来。
import { cave, base, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, roof, stones, leaves, leaf, motes, stal, scatter, bumpAt, SOLID, K, day, stick, CU, CV } from '../base.js';
import { at } from '../../engine/props.js';
import { sooty } from '../close.js';
const cu = CU(0), cv = CV(0), snow = (x, z, u, v) => sm(1.15, .75, bumpAt(u, v, cu - 3.4, cv - 4.6, 2.3, 2.6) + (noise(x * 1.7, 4, z * 1.7) - .5) * .7) * sm(cu - 5.0, cu - 4.4, u + (noise(z * 2, 3, x) - .5) * .8), moss = (x, z, u, v) => sm(1.0, .35, bumpAt(u, v, cu + 2.4, cv - 3.4, 2.9, 3.4) + (noise(x * 1.2, 5, z * 1.2) - .5) * .8);
export default cave({
  id: 'mouth', dry: 1, name: '洞口大厅', r: 0, k: 0, start: [2.6, 1.6], H: 2.9, lift: .8,
  spots: [['soot', '黑墙', -3.2, 1.2, { h: 1.3, el: .52, st: [1.2, .9] }], ['web', '蜘蛛的角落', -2.2, 4.6, { h: 1.1, st: [1, -.9] }], ['moths', '蛾子过冬的石头', .3, -.6, { h: 1.2, el: .62 }], ['draft', '风口', 1.2, 4.9, { h: 1.6, st: [1, -.6] }], ['lip', '绿边', 2.6, -3.0, { h: 1.6, ru: .7, rv: 1, st: [1.1, 1] }]],
  lights: [{ p: [...XZ(cu - 2.5, cv - 5.5)].flatMap((a, i) => i ? [5.2, a] : [a]), c: [30, 40, 52], r: 13, on: day }, { p: [...XZ(cu + 4, cv - 5)].flatMap((a, i) => i ? [4.2, a] : [a]), c: [9, 12, 15], r: 8, on: day }],
  shape(h, x, z, u, v) { const w = .9 * sm(1.0, .35, bumpAt(u, v, cu - 3.9, cv + 1.6, 1.5, 2.6) + (noise(x, 5, z) - .5) * .4); return h + w + .30 * sm(1, .2, bumpAt(u, v, cu + .1, cv - .7, 1.1, 1.3)) + .10 * snow(x, z, u, v) + .16 * sm(.55, .7, noise(x * 1.1, 3, z * 1.1)); },
  mud: (x, z, u, v) => sm(.45, .62, fbm(x * .5 + 60, 1, z * .5)) * .8,
  over(c, x, y, z, ny, lv, u, v) { c = mix(c, [30, 28, 29], .93 * sm(1.95, 2.35, y + (noise(x * 1.6, y, z * 1.6) - .5) * .7) * sm(cv - 5, cv - 2, v + (noise(x * 2, 1, z * 2) - .5) * 2)); c = mix(c, noise(x * 5, 2, z * 5) > .5 ? [92, 118, 56] : [66, 92, 50], moss(x, z, u, v) * sm(.42, .62, noise(x * 2.2 + 5, 2, z * 2.2)) * .85); return mix(c, [226, 232, 238], sm(.35, .6, snow(x, z, u, v))); },
  *build(g, h, w, Z) {
    for (const a of [[-1.2, -2.6, .75, .55, .6, .1, 11], [-4.6, 5.4, .8, .7, .7, .2, 12], [3.6, 3.4, .6, .4, .5, .05, 13], [4.4, -1.2, .5, .36, .6, .05, 14], [-2.2, -.4, .42, .3, .36, .04, 15], [4.9, 5.6, .5, .42, .46, .06, 16], [1.6, -5.6, .55, .4, .5, .05, 17], [-3.8, 3.4, .36, .3, .4, .05, 18]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    roof(g, h, cu - 5.6, cv + 3.6, 1.5, 1.1, 5.0, 12, .8); yield; roof(g, h, cu - 5.8, cv - 1.6, 1.2, .9, 5.3, 7, .7); yield;
    sooty(h, cu - 3.2, cv + 1.2); yield;
    // 旧铁门，歪在一边
    const iron = { c: [104, 74, 54], d: [70, 56, 48], rust: .6 }; at(h, cu - .6, cv + 6.0, 0, -.5, -.16); for (let i = 0; i < 9; i++) h.in(-.7 + i * .175, 0, 0).cyl(.016, .016, 1.75, iron, .026).out(); for (const y of [.12, .9, 1.66]) h.in(0, y, 0).box(1.5, .05, .03, iron, .03).out(); h.in(.52, .86, .03).box(.14, .2, .05, { c: [60, 56, 52], rust: .3 }, .03).out(); h.out(); { const [x, z] = XZ(cu - .6, cv + 6); SOLID.push({ x, z, r: .5 }); } yield;
    yield* stones(h, [cu - 5, cu + 6.6, cv - 6.6, cv + 6.8], 5000, 620, (x, z, y, u, v) => noise(x * .8 + 9, 3, z * .8) > .50 && Z.keep(u, v, .6), { r1: .13, sp: .022 }); yield* leaves(h, [cu - 4, cu + 6, cv - 6.8, cv + 5], 5000, 420, (x, z, y, u, v) => rnd() < sm(cv + 5, cv - 6, v) && noise(x * 1.3, 7, z * 1.3) > .42);
    // 绿边上的苔：一小撮一小撮
    yield* scatter([cu - .6, cu + 5.6, cv - 6.8, cv + .8], 16000, 2600, (x, z, y, u, v) => { if (rnd() > moss(x, z, u, v)) return 0; const q = rr(.7, 1.15), t = rnd() < .3; for (let i = 0; i < 9; i++) w.leaf(x + rr(-.05, .05), y + rr(.004, .03), z + rr(-.05, .05), rr(-.4, .4), .9, rr(-.4, .4), .013, t ? [128 * q, 150 * q, 66 * q] : [72 * q, 104 * q, 48 * q], .02); return 1; });
    // 雪里露出来的枯草和雪面上的细碎光点
    yield* scatter([cu - 6, cu + 1, cv - 7, cv - 1], 2600, 320, (x, z, y, u, v) => { if (snow(x, z, u, v) < .6) return 0; h.push(x, y + .006, z, 0, 1, 0, 1, 0, 0, .012, .010, 240, 246, 255, 1, K.GLOW, 0); return 1; }); motes(w, { u0: cu - 7, v0: cv - 7, u1: cu + 7, v1: cv + 5 }, 420, .3, 2.6, [220, 230, 240]);
  }
});
