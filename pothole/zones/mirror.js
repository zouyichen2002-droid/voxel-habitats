// 天空之镜：坑群正中间的大水坑，倒映着天。五十多天才干透，蝌蚪虾、潜水甲虫、水老虎都住得下。
import { zone, rubble, plant, tuft, stone, knobs, mudplates, bx, ob, POOLS, COL, D, K, XZ, height, lerp, clamp, mix, rr, rnd, sm, noise, m } from '../base.js';
import { act, deco, part, glowing, grp, show, size, reveal, seg, wave, sit } from '../life/tool.js';
import { ripple, puff, bubble } from '../life/props.js';
import { shrimp, triops, diver, watertiger, tadpole, lizard, pen, strand, wren } from '../life/beasts.js';
export const Z = zone('mirror', '天空之镜', 1, 3, { start: [2.5, 0], spots: [
  { id: 'mrsky', name: '静下来的水面', u: 1.5, v: 2.6, h: 1.3, ru: .7, rv: 1.0 }, { id: 'mrmud', name: '搅浑了的一块', u: 1.6, v: -2.2, h: 1.0, dep: 1 }, { id: 'mrdeep', name: '水面上的气泡', u: -1.6, v: .3, h: 1.0, dep: 1 }, { id: 'mrshore', name: '坑沿的圈', u: 4.25, v: .3, h: 1.3, lift: .05 }],
  *build(g, h, w, c, R, S) {
    yield* mudplates(h, 'big', S, [198, 172, 138], .34); yield* rubble(h, S, [R[0] + .5, R[1] - .5, c - 6.6, c + 6.6], 70);
    // 坑沿石缝里的几丛草
    yield* plant([-6.4, 6.6, c - 6.6, c + 6.6], S, 500, 26, (x, z, y, u, v) => { const d = Math.hypot((u - .1) / 4.6, (v - c) / 5.35); return d > 1.18 && d < 1.45 && noise(u, 3, v) > .5; }, (x, z) => tuft(w, x, z, rr(.18, .34), 12, [146, 158, 92], [216, 196, 128], .5));
  } });
export const notes = [
  ['mr_sky', '一面镜子', '在水面上晃几下，再把手拿开，等它静', '云的影子先碎成一片，过一会儿又一块块拼回来。', '水坑没有进水口，也没有出水口，里头的水全是天上掉下来的。没有风的时候，它就是地上的一块天。', 'N3'],
  ['mr_triops', '翻泥的盾牌', '手指跟着那面会动的小盾', '它一路把底泥掀起来，身后拖着一道浑水。', '蝌蚪虾白天翻泥找吃的。搅起来的碎屑，正好喂饱了旁边滤水吃的仙女虾和贝虾。这里画大了十五倍左右。', 'N19'],
  ['mr_eye', '三只眼', '手指停在趴着的蝌蚪虾头上', '镜子里两只大黑眼中间，还藏着一只浅色的小眼。', '它的学名就从这儿来，意思是三只眼。胸前六十来对小腿，又划水，又扒食。', 'N19'],
  ['mr_night', '夜里关门', '正午先看它一眼，再把天光拨到夜里', '天一黑，它拿盾沿往下拱，拱几下，只剩两根尾丝露在泥外头。', '蝌蚪虾白天忙，夜里埋进坑底歇着。水坑里也有上班和下班。', 'N19'],
  ['mr_beetle', '上来带一口气', '等甲虫屁股顶到水面，正好点它一下，要点中两次', '它尾巴尖上挂着一颗亮晶晶的气泡，又潜下去了。', '潜水甲虫把空气夹在翅膀底下带着走，用完再上来换。水坑快干的时候，它展开翅膀飞去下一个坑。', 'N4 N1'],
  ['mr_tiger', '水老虎', '点一下那条长身子的虫', '它猛地一窜，两把弯钩合上，咬住了旁边的小虾。', '这是潜水甲虫小时候。坑里没有鱼，它就是老虎。水留得久的大坑才养得起它，因为它长大要时间。', 'N4 P4'],
  ['mr_ring', '水的日历', '守着坑沿，把日子从第七天拨到第四十天', '水往下退，石头上一道一道白印子留了下来。', '水只会晒走，盐和细泥带不走，停一阵就在石头上画一条线。越往后水越少，剩下的越咸。', 'N2 猜']
];
export function* life(L) {
  const S = L;
  act(S, { key: 'mr_sky', pid: 'mrsky', mode: 'still', pre: 1, sec: 7, rest: 6, away: .5, at: [1.5, 2.6], h: .02, r: .55, weak: 1, soft: 1, name: '水面', pool: ['big', .012],
    make(c, g) { c.bits = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = Math.sqrt(i / 26), o = grp(g), sun = i < 5; o.hx = sun ? .52 + .07 * Math.cos(a) : -.18 + Math.cos(a) * r * .50; o.hz = sun ? -.26 + .06 * Math.sin(a) : .05 + Math.sin(a) * r * .18; o.a = a; part(L, o, q => { for (let j = 0; j < 9; j++) q.push((j % 3 - 1) * .045, 0, ((j / 3 | 0) - 1) * .035, 0, 1, 0, 1, 0, 0, .026, .021, ...(sun ? [255, 236, 170] : i % 3 ? [250, 252, 255] : [226, 238, 248]), 0, K.BODY, 0); }, 16); return o; }); c.rp = [0, 1, 2].map(() => ripple(L, g)); c.wv = 0; },
    frame(c, E, k, D) { const w = D.me && c.pre && k < .3 ? 1 : 0; c.wv += clamp(w - c.wv, -E.dt * .5, E.dt * 4); for (const o of c.bits) { const q = c.wv; o.position.set(o.hx + q * .26 * Math.cos(o.a + E.t * 2), 0, o.hz + q * .18 * Math.sin(o.a * 2 + E.t * 2.6)); size(o, 1 - .55 * q * (.6 + .4 * Math.sin(E.t * 6 + o.a))); } c.rp.forEach((r, i) => r.go(c.wv > .2 ? (E.t * .6 + i / 3) % 1 : 0, .55)); } }); yield;
  act(L, { key: 'mr_triops', pid: 'mrmud', mode: 'follow', sec: 5, rest: 5, near: .2, at: [1.6, -2.2], h: 0, r: .2, name: '会动的小盾', pool: ['big', -.05], T: t => { const a = t * .55; return [.42 * Math.sin(a), .26 * Math.sin(a * 2 + .6), .03]; },
    make(c, g) { c.b = triops(L, .40); g.add(c.b); c.p = [0, 1, 2, 3].map(() => puff(L, g, 40, .09, [176, 146, 104])); c.last = [0, 0]; },
    frame(c, E, k) { const t = c.ft || E.t * .4, q = c.o.T(t), n = c.o.T(t + .1); c.b.position.set(q[0], -.03, q[1]); c.b.rotation.y = Math.atan2(n[0] - q[0], n[1] - q[1]); c.b.swim(E.t); c.p.forEach((p, i) => { const f = (E.t * .5 + i / 4) % 1, b = c.o.T(t - f * 2); p.go(f); p.position.x = b[0]; p.position.z = b[1]; p.position.y = -.05 + .05 * f; }); } }); yield;
  act(L, { key: 'mr_eye', pid: 'mrmud', mode: 'hold', sec: 3.5, at: [1.32, -2.82], h: .05, r: .17, name: '趴着的蝌蚪虾', pool: ['big', -.06],
    make(c, g) { c.b = triops(L, .34, [138, 126, 84]); c.b.rotation.y = .7; g.add(c.b); },
    lens: { R: .27, dx: .62, dy: .12, col: [96, 120, 104], make(g, c) { part(L, g, q => { const p = pen(q); p.blob(0, -.02, .23, .20, (x, y, r) => r > .9 ? [112, 92, 50] : [172, 150, 90], .002, .012); for (const e of [-1, 1]) { p.blob(e * .085, .06, .050, .042, [30, 24, 26], .010, .010); p.dot(e * .072, .075, .012, [250, 250, 240], .018); } p.blob(0, .10, .022, .026, [246, 232, 184], .012, .009); for (let i = 0; i < 9; i++) for (const e of [-1, 1]) p.line([[e * .10, -.08 - i * .008], [e * (.16 + .01 * i), -.13 - .006 * i]], .008, [214, 132, 86], .012); }, 1024); } },
    frame(c, E) { c.b.swim(E.t * .6); } }); yield;
  act(L, { key: 'mr_night', pid: 'mrmud', mode: 'sky', from: 'day', till: 'night', sec: 5, rest: 6, at: [1.98, -1.62], h: .05, r: .16, name: '另一只蝌蚪虾', pool: ['big', -.08],
    make(c, g) { c.b = triops(L, .36, [164, 140, 86]); g.add(c.b); c.pf = puff(L, g, 60, .16, [186, 156, 112]); c.md = part(L, g, q => { for (let i = 0; i < 70; i++) { const a = i * 2.4, r = Math.sqrt(i / 70); ob(q, Math.cos(a) * r * .22, .01 + .04 * (1 - r), Math.sin(a) * r * .24, .028, .020, .028, [186, 158, 118].map(v => v * rr(.88, 1.08)), .02); } }, 1024); },
    frame(c, E, k) { const n = E.mood === 'night' ? Math.max(k, .02) : 0, f = seg(n, .1, .85); c.b.position.set(.03 * Math.sin(E.t * 14) * wave(n, .1, .2, .7, .85), -.11 * f, 0); c.b.rotation.x = .35 * wave(n, .05, .25, .6, .9); c.b.swim(E.t * (1 - .9 * f)); size(c.md, f); c.pf.go(seg(n, .15, .9)); } }); yield;
  act(L, { key: 'mr_beetle', pid: 'mrdeep', mode: 'timing', every: 4.4, win: [.42, .72], taps: 2, sec: 1.6, miss: '它还在底下，等屁股顶到水面。', at: [-1.7, .5], h: .02, r: .2, name: '潜水甲虫', pool: ['big', -.02],
    make(c, g) { c.b = diver(L, .26); g.add(c.b); c.r = ripple(L, g); }, frame(c, E, k) { const t = c.pt || 0, u = seg(t, .18, .42) - seg(t, .74, .98); c.b.position.set(.16 * Math.sin(t * 6.28), -.16 * (1 - u) - .02, .12 * Math.cos(t * 6.28)); c.b.rotation.set(.55 * u, 1.2 + t * 2, 0); c.b.swim(E.t * (1 - .7 * u)); size(c.b.bub, .35 + .75 * (t < .42 ? 1 - t * 1.6 : 1 - .3 * t)); c.r.go(u > .8 ? (t - .4) * 3 : 0, .3); c.r.position.y = .035; } }); yield;
  act(L, { key: 'mr_tiger', pid: 'mrdeep', mode: 'tap', sec: 5, rest: 6, at: [-1.42, -.32], h: .03, r: .2, name: '长身子的虫', pool: ['big', -.05],
    make(c, g) { c.b = watertiger(L, .36); g.add(c.b); c.f = shrimp(L, .22); g.add(c.f); c.pf = puff(L, g, 30, .08, [206, 176, 130]); },
    frame(c, E, k) { const a = seg(k, .12, .20), h = k > .19; c.b.position.set(-.26 + .24 * a + .08 * seg(k, .4, 1), 0, .05); c.b.rotation.y = 1.45 + .1 * Math.sin(E.t * 1.5); c.b.m.u.uBend.value.set(.05 * Math.sin(E.t * (h ? 9 : 2)), 0, 0); c.f.position.set(h ? c.b.position.x + .22 : .24 + .04 * Math.sin(E.t), h ? 0 : .02, h ? .06 : .05 + .05 * Math.sin(E.t * 1.7)); c.f.rotation.y = h ? .4 : 2.2 + .3 * Math.sin(E.t * .8); c.f.swim(E.t * (h ? 2.4 * (1 - k) : 1)); show(c.f, k < .95); c.pf.go(seg(k, .16, .6)); c.pf.position.x = .15; } }); yield;
  act(L, { key: 'mr_ring', pid: 'mrshore', mode: 'season', span: [D(7), D(40)], at: [4.25, .3], h: .06, r: .3, name: '坑沿的白印子',
    make(c, g) { c.ln = [0, 1, 2, 3, 4].map(i => { const z = -.02 - i * .13; return part(L, g, q => { for (let x = -.75; x < .75; x += .022) { const Z = z + .05 * Math.sin(x * 3 + i) ; q.push(x, c.gy(x, Z) + .022, Z, 0, 1, .4, 1, 0, 0, .016, .013, ...(i % 2 ? [255, 252, 240] : [246, 228, 196]), 0, K.BODY, 0); } }, 128); }); c.rl = part(L, g, q => { bx(q, .62, c.gy(.62, -.2) - .1, -.2, .07, .62, .025, [250, 240, 214], .013); for (let i = 0; i < 9; i++) bx(q, .62 - (i % 2 ? .012 : 0), c.gy(.62, -.2) - .02 + i * .055, -.183, i % 2 ? .035 : .06, .012, .012, [176, 60, 44], .012); }, 2048); },
    frame(c, E, k) { c.ln.forEach((l, i) => show(l, k > .08 + i * .18)); } });
}
