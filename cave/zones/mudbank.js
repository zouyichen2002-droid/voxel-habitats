// 泥滩：一层压一层的洪水泥，前沿被河切出一面断面。
import { cave, sm, noise, fbm, mix, XZ, height, rr, rnd, rockAt, stones, motes, scatter, bumpAt, K, CU, CV, SOLID, ripple, ON, lamp, lerp, roof, stal, mudC, smooth } from '../base.js';
const cu = CU(1), cv = CV(3), lights = [{ p: [0, 0, 0], c: [7.6, 5.8, 3.6], r: 6, on: ON(1) }], cut = (x, z, u, v) => u - cu - .9 - .5 * Math.sin((v - cv) * .55) - (noise(x * .9, 5, z * .9) - .5) * .5, wide = v => sm(6.6, 5.4, Math.abs(v - cv)), crack = (x, z) => Math.abs(noise(x * 1.9, 2, z * 1.9) - .5) + Math.abs(noise(x * 4.1, 4, z * 4.1) - .5) * .45;
import { cracks, pit, casts, boot, trail, gravel } from '../bits.js';
export default cave({
  id: 'mudbank', dry: 1, name: '泥滩', r: 1, k: 3, start: [-2.2, -.4], lift: .5, lights, soft: [92, 70, 50], fine: .033,
  spots: [['cut', '泥的断面', 1.05, -2.8, { h: 1.25, el: .5, rim: .12, st: [1.2, .9] }], ['crack', '裂开的泥皮', -1.7, 3.6, { h: 1.15, st: [-.9, .9] }], ['print', '平滑的一块泥', -.8, -.9, { h: 1.2, st: [-1.0, -.8] }], ['clod', '泥块', -4.4, 2.2, { h: 1.0, st: [.9, .9] }], ['stones', '压在泥里的石头', -4.0, -3.9, { h: 1.15, st: [1.0, .8] }]],
  shape(h, x, z, u, v) { const t = cut(x, z, u, v), top = .78 + .12 * noise(x * .5, 3, z * .5) - .02 * (u - cu), q = u < cu - 5.4 ? sm(cu - 6.8, cu - 5.4, u) : 1, Y = lerp(top, -.52, sm(-.12, .30, t)); return lerp(h, u > cu + 3 ? Math.min(h, -.5) : Y, wide(v) * q * sm(cu + 4.6, cu + 3, u)) - (.022 + .05 * sm(1.5, .8, Math.hypot(u - cu + 1.7, v - cv - 3.6))) * sm(.05 + .02 * sm(1.5, .8, Math.hypot(u - cu + 1.7, v - cv - 3.6)), .0, crack(x, z)) * sm(-.3, -.8, t) * wide(v); },
  mud: () => 1,
  over(c, x, y, z, ny, lv, u, v) { const k = wide(v), t = cut(x, z, u, v); if (ny < .85 && t > -.4 && t < .8) { const l = ((y + noise(x * .7, 1, z * .7) * .06) / .052) % 1, b = Math.floor((y + noise(x * .7, 1, z * .7) * .06) / .052); c = mix(c, noise(b * 3.7, 1, 2) > .5 ? [168, 128, 82] : [84, 62, 46], .7 * k); if ((l + 1) % 1 < .25) c = mix(c, [58, 44, 34], .6 * k); } else if (t < -.2) c = mix(c, [58, 44, 34], .8 * sm(.05, .012, crack(x, z)) * k); return c; },
  grain(q, x, z, u, v, y) { smooth(q, x, z); return 1; },
  *build(g, h, w, Z) {
    for (const a of [[-5.4, -.6, .7, .5, .6, .06, 131], [3.0, -5.6, .6, .4, .5, .02, 132], [4.4, 2.0, .6, .36, .5, .02, 133], [2.9, 5.2, .5, .34, .46, .02, 134], [-5.0, 5.6, .6, .5, .5, .06, 135]]) { rockAt(g, cu + a[0], cv + a[1], ...a.slice(2)); yield; }
    // 翘起来的泥皮，枯水的时候才有
    h.when(0, .55); yield* scatter([cu - 5, cu + .6, cv - 5.6, cv + 5.8], 12000, 900, (x, z, y, u, v) => { if (crack(x, z) > .07 || cut(x, z, u, v) > -.3 || !Z.keep(u, v, .5)) return 0; const a = rr(0, 6.28), r = rr(.05, .11), C = mudC(x, y, z), k = rr(1.02, 1.25); for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { const b = a + i / 7 * 2.2, q = r * (1 - j * .25); h.push(x + Math.cos(b) * q, y + .014 + .012 * (1 - j), z + Math.sin(b) * q, -Math.cos(b) * .5, .9, -Math.sin(b) * .5, -Math.sin(b), 0, Math.cos(b), r * .24, .016, C[0] * k, C[1] * k, C[2] * k, 0, K.HARD, 0); } return 1; }); h.when();
    // 断面脚下掉下来的泥块，压在泥里的石头
    yield* stones(h, [cu + .8, cu + 2.6, cv - 5.6, cv + 5.6], 3000, 260, (x, z, y, u, v) => cut(x, z, u, v) > .15, { r0: .03, r1: .12, cols: [[126, 98, 68], [98, 76, 56], [150, 118, 80]], sp: .02, k: K.BODY }); yield* stones(h, [cu - 5.6, cu - 2.6, cv - 5.4, cv - 2.2], 900, 70, (x, z, y, u, v) => Z.keep(u, v, .5), { r0: .05, r1: .14, sp: .022 });
    // 断面上露出来的一层层小石子
    for (let i = 0; i < 1500; i++) { const v = rr(cv - 5.2, cv + 5.2), u = cu + 1.0 + .5 * Math.sin((v - cv) * .55) + rr(-.1, .35), [x, z] = XZ(u, v), y = height(x, z), b = Math.floor(y / .052); if (noise(b * 5.1, 7, 2) < .6 || y < -.4 || y > .72) continue; const r = rr(.006, .016), q = rr(.7, 1.1); h.in(x, y, z).ball(r, r * .7, r, { c: [170 * q, 158 * q, 136 * q], k: K.BODY }, .010).out(); } yield;
    // 蹲下来能看见的：每处两三样
    { const at = (id, a, b) => { const p = Z.spots.find(q => q.id === id); return [p.u + a * p.ru, p.v + b * p.rv]; };
      gravel(h, cv - 5.0, cv + 5.0, .30, .37, cu + .3, cu + 2.4, 620, .008, .030); yield; gravel(h, cv - 4.8, cv - .6, .035, .075, cu + .3, cu + 2.4, 260, .006, .018); yield; for (const [a, b] of [[-1.35, -.5], [-1.45, .55]]) casts(h, ...at('cut', a, b), .8, 3);
      cracks(h, ...at('crack', .05, .1), 1.05, .27, { w: .024 }); yield; casts(h, ...at('crack', -.75, -.55), 1.1, 4); casts(h, ...at('crack', .62, .62), .8, 3); trail(h, [at('crack', -.95, .3), at('crack', -.6, .5), at('crack', -.35, .95)]); pit(h, ...at('crack', .85, -.35), .040); yield;
      boot(h, ...at('print', .45, .95), 2.5, 1.0); boot(h, ...at('print', -.85, 1.25), 2.7, 1.0); for (const [a, b, r] of [[-.8, .10, .045], [-.62, .32, .026], [-.98, .30, .030], [.80, -.62, .036]]) pit(h, ...at('print', a, b), r); casts(h, ...at('print', .55, -.98), 1, 4); trail(h, [at('print', -.42, -.52), at('print', -.1, -.85), at('print', .25, -.95), at('print', .5, -1.3)]); yield;
      casts(h, ...at('clod', -.55, .72), 1.1, 5); for (const [a, b, r] of [[-.75, -.55, .042], [-.95, -.30, .026], [.78, -.02, .032]]) pit(h, ...at('clod', a, b), r); trail(h, [at('clod', .85, -.95), at('clod', .55, -.55), at('clod', .36, -.36)], .8); cracks(h, ...at('clod', -.2, -1.1), .6, .2, { w: .015 }); yield;
      casts(h, ...at('stones', .72, .52), 1, 4); casts(h, ...at('stones', -.8, -.25), .8, 3); boot(h, ...at('stones', 1.15, .95), 2.4, 1.0); for (const [a, b, r] of [[.85, .05, .034], [-.72, .62, .040]]) pit(h, ...at('stones', a, b), r); yield; }
    ripple(h, [cu + 1.6, cu + 6.8, cv - 6.9, cv + 6.9], 420, () => [.1, 1], [150, 140, 122], .8); for (const s of [[-5.8, 1.0, .5, .13], [-5.9, 3.2, .8, .16], [-5.7, -4.6, .6, .13]]) stal(h, cu + s[0], cv + s[1], s[2], s[3]); roof(g, h, cu - 5.9, cv - 2.0, 1.4, .7, 3.7, 9, .5); yield;
    yield* stones(h, [cu + 2.2, cu + 6.8, cv - 6.8, cv + 6.8], 6000, 800, () => true, { r1: .1, sp: .02 }); lights[0].p = lamp(h, cu - 3.0, cv + .7, 1.2); motes(w, { u0: cu - 6, v0: cv - 6, u1: cu + 5, v1: cv + 6 }, 200);
  }
});
