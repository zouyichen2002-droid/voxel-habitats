// 搁浅的浮石阵：一条横带，密密停着桌子到汽车大小的灰白石头，下半截裹着米黄的壳。带子上头一片光滩，先来的小草和后来的盐草。
import { ground, skin, block, pumiceCol, lumps, foam, crust, saltgrass, motes, soft, col, XZ, height, mix, lerp, sm, fbm, noise, rnd, rr, K, dialOf } from '../base.js';
import { pebbles, scatter } from '../../engine/growth.js';
import { mat } from '../../engine/land.js';

const C = col(1);
export const BIG = { u: 2.35, b: -2.3, rx: 1.0, ry: .44, rz: .62 }, SHELL = { u: 2.7, b: 3.2, rx: .62, ry: .42, rz: .50 }, UNDER = { u: 4.35, b: -5.0, rx: .62, ry: .42, rz: .5 }, RAFT = { u: 4.4, b: .7 }, PATCH = { u: -1.4, b: 2.4 };
// 最上头一排：顶一样高
export const TOP = 1.75;
const spots = [
  { id: 'bigrock', name: '最大的一块', u: BIG.u, v: C + BIG.b, ru: .9, rv: 1.1, rim: .62, h: 2.0, el: .60, stand: [BIG.u - 1.15, C + BIG.b + .9] },
  { id: 'crusted', name: '裹了壳的石头', u: SHELL.u + .3, v: C + SHELL.b, ru: .7, rv: .8, rim: .42, h: 1.6, el: .48, stand: [SHELL.u - .2, C + SHELL.b + 1.35] },
  { id: 'beneath', name: '石头底下', u: UNDER.u + .42, v: C + UNDER.b, ru: .6, rv: .7, rim: .05, h: 1.4, el: .56, stand: [UNDER.u + .3, C + UNDER.b + 1.25] },
  { id: 'raft', name: '石头中间的水', u: RAFT.u + .5, v: C + RAFT.b, ru: .8, rv: 1.0, rim: .02, h: 1.8, el: .76, stand: [RAFT.u - .3, C + RAFT.b + 1.4], fine: 2 },
  { id: 'patch', name: '一块光滩', u: PATCH.u, v: C + PATCH.b, ru: .9, rv: 1.1, rim: .62, h: 2.0, el: .80, stand: [PATCH.u - 1.2, C + PATCH.b + .9], fine: 2 }
];
const B = [[BIG.u, BIG.b, BIG.rx, BIG.ry, BIG.rz, 0], [SHELL.u, SHELL.b, SHELL.rx, SHELL.ry, SHELL.rz, 0], [UNDER.u, UNDER.b, UNDER.rx, UNDER.ry, UNDER.rz, 0]];
{ let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 900 && B.length < 40; i++) { const f = r(), u = lerp(2.0, 6.5, f ** 1.3), b = -6.7 + 13.4 * r(), k = .24 + .42 * r() * r() + (f < .3 ? .1 : 0), rx = k * (1 + .5 * r()), rz = k; if (Math.hypot(u - RAFT.u - .5, b - RAFT.b) < 1.55 || Math.hypot(u - 3.0, b - SHELL.b - 1.2) < .9 || Math.hypot(u - 4.7, b - UNDER.b - 1.2) < .9 || Math.hypot(u - 1.2, b - BIG.b - .9) < .7 || Math.abs(b) < .55 && u < 7) continue; if (B.some(q => Math.hypot(q[0] - u, q[1] - b) < (Math.max(q[2], q[4]) + rx) * .86 + .1)) continue; B.push([u, b, rx, k * (.55 + .3 * r()), rz, i]); } }
const raw = (x, z, u, v) => { let h = ground(x, z, u, .8); for (const [a, b, rx, , rz] of B) h -= .05 * sm(Math.max(rx, rz) * 1.7, Math.max(rx, rz) * .8, Math.hypot(u - a, v - C - b)); return h; };
const tint = (x, y, z, ny, lv, u, v) => { let c = skin(x, y, z, ny), d = 9; for (const [a, b, rx, , rz] of B) d = Math.min(d, Math.hypot(u - a, v - C - b) / Math.max(rx, rz)); { const a = fbm(x * .55 + 17, 8, z * .55), b = noise(x * 7, 2, z * 7), up = sm(.05, .4, y); c = mix(c, mix([196, 195, 191], [150, 150, 150], sm(.4, .7, b)), up * .82); c = mix(c, [104, 106, 108], sm(.70, .80, noise(x * 13, 4, z * 13)) * up * .6); c = mix(c, b > .5 ? [112, 112, 80] : [88, 92, 66], sm(.46, .56, a + (b - .5) * .12) * sm(.35, .6, y) * .72); } c = mix(c, [96, 94, 90], sm(1.7, 1.0, d) * .6); const p = Math.hypot(u - PATCH.u, (v - C - PATCH.b) * .8) + (noise(x * 1.4, 3, z * 1.4) - .5) * .8; return mix(c, [190, 184, 170], sm(1.7, 1.0, p) * .5); };
function* build(g, h, w) {
  for (const [i, [u, b, rx, ry, rz]] of B.entries()) { block(g, u, C + b, rx, ry, rz, 3.1 + i * 1.7, { sp: i < 3 ? .026 : .030, coat: i === 0 ? .42 : .30 + (i * .37 % 1) * .35 }); yield; }
  // 碎浮石，挤在大石头中间
  yield* scatter([.6, 6.8, C - 6.8, C + 6.8], 5200, 760, (x, z, y, u, v) => { let d = 9; for (const [a, b, rx, , rz] of B) d = Math.min(d, Math.hypot(u - a, v - C - b) / Math.max(rx, rz)); if (d < 1 || rnd() > sm(3.2, 1.1, d) * .8 + .06) return 0; const r = rr(.02, .075) * (rnd() < .1 ? 1.5 : 1); h.in(x, y + r * .25, z, rr(0, 6), rr(-.3, .3), rr(-.3, .3)).ball(r, r * .7, r * .85, { c: [184, 180, 170], d: [138, 134, 126], grain: .16, f: 18 }, Math.max(.010, r * .30)).out(); return 1; });
  // 光滩：1970 年代先是稀拉的一年生小草，后来盐草爬过来
  const inP = (u, v) => Math.hypot(u - PATCH.u, (v - C - PATCH.b) * .8);
  const herb = (n, R, red) => scatter([PATCH.u - 1.6, PATCH.u + 1.6, C + PATCH.b - 1.9, C + PATCH.b + 1.9], n * 6, n, (x, z, y, u, v) => { if (inP(u, v) > R) return 0; const k = rr(.7, 1.2); for (let i = 0; i < 26; i++) { const a = rr(0, 6.28), q = rr(.2, 1), H = .16 * k; w.push(x + Math.cos(a) * q * .07 * k, y + H * rr(.1, 1), z + Math.sin(a) * q * .07 * k, Math.cos(a), .6, Math.sin(a), Math.cos(a) * .6, .8, Math.sin(a) * .6, .015, .0052, ...(red ? [168, 92, 74] : [120, 134, 84]).map(c => c * rr(.85, 1.15)), 1, K.GRASS, .3); } return 1; });
  w.when(dialOf(1969), dialOf(1977)); yield* herb(46, 1.5, 0); w.when(dialOf(1972), dialOf(1981)); yield* herb(60, 1.35, 1);
  for (let i = 0; i < 6; i++) { w.when(dialOf(1970 + i * 2), dialOf(1983)); const e = PATCH.u - 1.7 + i * .55; yield* saltgrass(w, [e - .5, e + .4, C + PATCH.b - 1.8, C + PATCH.b + 1.8], 1400, 105, (x, z, y, u, v) => { const n = (noise(x * 1.8, 8, z * 1.8) - .5) * .7; return Math.abs(u - e + n) < .34 ? 1.15 : 0; }, { n: 8 }); }
  w.when();
  { // 光滩上本来就有的：漂上来的小浮石、去年的枯草茬、盐壳边，还有一根伸着胳膊爬过来的盐草
    const at = (u, b) => { const [x, z] = XZ(PATCH.u + u, C + PATCH.b + b); return [x, height(x, z), z]; };
    for (const [u, b, r] of [[-.62, -.72, .085], [-.50, -.55, .040], [.38, .86, .070], [.50, .70, .034], [.16, -.95, .052], [-.10, .15, .030], [.52, -.30, .058], [.60, -.18, .026], [-.72, .42, .036], [-.05, -.42, .022], [.30, .22, .020], [-.38, .78, .028]]) { const [x, y, z] = at(u, b), k = rr(.86, 1.05); h.in(x, y + r * .42, z, rr(0, 6), rr(-.2, .2)).ball(r * 1.15, r * .74, r * .95, { c: [206 * k, 202 * k, 192 * k], d: [140 * k, 136 * k, 128 * k], grain: .3, f: 16 }, Math.max(.0085, r * .22)).out(); }
    for (const [u, b, n] of [[-.34, -.18, 16], [.10, .52, 13], [.34, -.62, 15], [-.58, .10, 10], [-.12, -.80, 11], [.55, .32, 9]]) for (let i = 0; i < n; i++) { const [x, y, z] = at(u + rr(-.045, .045), b + rr(-.045, .045)), a = rr(0, 6.28), l = rr(.05, .13), ln = rr(.2, .9), k = rr(.85, 1.1); for (let j = 0; j < 4; j++) { const f = (j + .5) / 4; w.push(x + Math.cos(a) * ln * l * f, y + l * f * (1 - .25 * ln * f), z + Math.sin(a) * ln * l * f, -Math.cos(a) * ln, 1, -Math.sin(a) * ln, Math.cos(a) * ln, 1, Math.sin(a) * ln, l / 4 * .72, .0036, lerp(150, 214, f) * k, lerp(122, 186, f) * k, lerp(78, 122, f) * k, 1, K.GRASS, f * l * .5); } }
    const R = f => [.62 - 1.25 * f, -1.02 + 1.55 * f + .10 * Math.sin(f * 7)]; for (let i = 0; i < 70; i++) { const f = i / 69, [u, b] = R(f), [e, g] = R(f + .01), [x, y, z] = at(u, b), [X, Y, Z] = at(e, g); h.push(x, y + .008, z, 0, 1, 0, X - x, Y - y, Z - z, .017, .0052, 196, 176, 118, 0, K.HARD, 0); if (i % 6 === 3) for (let k = 0; k < 9; k++) { const a = rr(0, 6.28), l = rr(.05, .10) * (1.25 - f * .5), ln = rr(.15, .7); for (let j = 0; j < 3; j++) { const q = (j + .5) / 3; w.push(x + Math.cos(a) * ln * l * q, y + l * q, z + Math.sin(a) * ln * l * q, -Math.cos(a), 1, -Math.sin(a), Math.cos(a) * ln, 1, Math.sin(a) * ln, l / 3 * .74, .0044, lerp(92, 156, q), lerp(110, 170, q), lerp(60, 96, q), 1, K.GRASS, q * l * .6); } } }
    for (let i = 0; i < 420; i++) { const a = rr(0, 6.28), q = .95 + (noise(Math.cos(a) * 2, 5, Math.sin(a) * 2) - .5) * .7 + rr(-.05, .05), [x, y, z] = at(Math.cos(a) * q * .62 + .05, Math.sin(a) * q * .82), k = rr(.9, 1.05); h.push(x, y + .005, z, rr(-.3, .3), 1, rr(-.3, .3), 1, 0, 0, rr(.006, .018), rr(.005, .013), 236 * k, 234 * k, 226 * k, 0, K.HARD, 0); }
  }
  yield* saltgrass(w, [-7, .2, C - 7, C + 7], 14000, 3300, (x, z, y, u, v) => { if (inP(u, v) < 1.9 || y < .46) return 0; const q = fbm(x * .55 + 17, 8, z * .55); return q > .46 ? .8 + q * .6 : 0; });
  yield* scatter([-6.8, .8, C - 6.8, C + 6.8], 1600, 170, (x, z, y, u, v) => { if (inP(u, v) < 1.8 || y < .3 || noise(x * .7, 5, z * .7) < .5) return 0; mat(w, x, z, rr(.10, .20), 26, rr(.08, .16), (q => () => q)(rnd() < .5 ? [142, 86, 66] : [126, 138, 92]), .02); return 1; });
  yield* crust(h, [-5, 1.6, C - 7, C + 7], 2600, 520, (x, z, y) => y > .28 && y < 1.2 && noise(x * .8 + 4, 3, z * .8) > .58 ? 1 : 0); yield* foam(w, [-7, 6.9, C - 7, C + 7], 6000); motes(w, { u0: -7, u1: 7, v0: C - 7, v1: C + 7 }, 240);
}
export default { id: 'blocks', name: '搁浅的浮石阵', start: [.1, C + .1], raw, tint, spots, lights: [], build, soft, stone: (x, y, z) => pumiceCol(x, y, z, 0), fine: .032 };
