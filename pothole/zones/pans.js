// 浅盘坑：几个巴掌深的坑，晒得最狠，干得最快。仙女虾就爱这种坑。
import { zone, rubble, plant, tuft, stone, mudplates, bx, ob, COL, D, K, XZ, height, lerp, clamp, mix, rr, rnd, sm, noise, m } from '../base.js';
import { act, deco, part, glowing, grp, show, size, reveal, seg, wave, probe, sit } from '../life/tool.js';
import { ripple, puff, bubble } from '../life/props.js';
import { shrimp, midge, wriggler, pen, strand, lizard } from '../life/beasts.js';
export const Z = zone('pans', '浅盘坑', 1, 2, { start: [1.5, .5], spots: [
  { id: 'pnhot', name: '石面和水', u: 1.6, v: -.85, h: 1.35, dep: 0, lift: .03 }, { id: 'pnfairy', name: '肚皮朝天的虾', u: 1.2, v: 1.5, h: 1.0, dep: 1 }, { id: 'pndry', name: '最浅的坑', u: -2.4, v: -3.2, h: 1.1 }, { id: 'pncup', name: '两只杯子', u: -1.0, v: 3.7, h: 1.0, lift: .06 }],
  *build(g, h, w, c, R, S) {
    for (const p of ['p1', 'p2', 'p3', 'p4']) yield* mudplates(h, p, S, [214, 184, 146], .24);
    yield* rubble(h, S, [R[0] + .4, R[1] - .4, c - 6.6, c + 6.6], 60); yield* plant([-6.5, 6.5, c - 6.6, c + 6.6], S, 300, 14, (x, z, y, u, v) => noise(u * .8, 3, v * .8) > .62, (x, z) => tuft(w, x, z, rr(.14, .28), 10, [152, 160, 96], [222, 200, 134], .5));
  } });
const deg = (a, b, c, d) => E => ({ dawn: a, day: b, dusk: c, night: d })[E.mood];
export const notes = [
  ['pn_day', '一天里两个季节', '清晨把手指停在水里，正午再停一次', '清晨凉丝丝的，到了正午，水热得像洗澡水。', '浅坑的水薄，太阳一晒就烫，天一黑就凉。早晚能差十七度左右。旁边的石头更厉害，夏天能晒到六十多度。这里写的度数是照着这个差编的。', 'N4 N1 猜'],
  ['pn_ph', '一天里两种水', '把小瓶试剂分别点进清晨和正午的水，看颜色', '清晨那杯发黄，正午那杯发蓝。', '白天藻类晒着太阳，把水里的二氧化碳用掉，水就变碱；夜里大家只喘气，水又变酸。这一带的坑，酸碱度十二天里变过五个单位。', 'P1'],
  ['pn_fairy', '倒着游的', '手指跟着一只仙女虾', '它肚皮朝天，十一对细腿像风吹麦子一样，一浪一浪往后推。', '仙女虾一辈子仰着游。腿一划，既往前走，又把水里的小东西扫到嘴边。这里画大了十倍左右。', 'N4'],
  ['pn_legs', '用脚喘气', '手指停在它的腿上', '镜子里每条腿都是一片薄叶子，边上长着细毛。', '它没有鼻子。氧气就从这些薄薄的腿上渗进去，所以腿得一直划。', 'N4'],
  ['pn_race', '抢在水干以前', '守着仙女虾，把日子从雨停拨到第十三天', '小点点长成虾，虾肚子上鼓起一个装卵的小袋。小坑里那种第七天就开始产卵。', '同在一片石头上，有一种七天就能产卵，另一种要十一天。所以最浅、最晒的坑里，只有快的那种活得下来。', 'P6'],
  ['pn_dry', '一下子没了', '守着最浅的坑，把日子从第三天拨到第十四天', '水缩成一小汪，虾挤在一起，再过一会儿，只剩裂开的泥和一层细点。', '大的死了，可它们没有输。泥里那层细点就是卵，能等到下一场雨，等上好多年也行。', 'N1 N5'],
  ['pn_o2', '热水里没有气', '点一下凉水杯，再点一下热水杯', '凉水杯里的虾慢慢划。热水杯里的气泡一串串跑掉，虾划得飞快。', '水越热，能留住的氧越少。正午的浅坑又热又闷，虾只好把腿划得更勤。', 'N2 常识']
];
export function* life(L) {
  probe(L, { pid: 'pnhot', k: .9, marks: { water: { at: [1.35, -.35], y: 1.20, t: deg(13, 30, 24, 17), say: E => '水' }, rock: { at: [1.85, -1.55], t: deg(12, 58, 36, 18), say: E => '石面' } }, notes: [{ key: 'pn_day', need: ['water@dawn', 'water@day'] }] }); yield;
  act(L, { key: 'pn_ph', pid: 'pnhot', mode: 'pair', sec: 4, at: [2.0, -.9], h: .16, r: .13, name: '清晨的水', at2: [2.0, -.45], h2: .16, r2: .13, name2: '正午的水',
    make(c, g) { c.cup = (c, g, col) => { part(L, g, q => { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; for (let j = 0; j < 9; j++) if (j === 0 || j === 8 || i % 4 === 0) q.push(Math.cos(a) * .085, .02 + j * .024, Math.sin(a) * .085, Math.cos(a), .2, Math.sin(a), 0, 1, 0, .013, .012, 236, 244, 246, 0, K.BODY, 0); } }, 512); const f = k => part(L, g, q => ob(q, 0, .10, 0, .075, .085, .075, k, .02), 512); c.a = f([176, 214, 226]); c.b = f(col); c.d = part(L, g, q => ob(q, 0, 0, 0, .022, .03, .022, [122, 60, 150], .012), 32); }; c.cup(c, g, [240, 206, 74]); }, make2(c, g) { c.one.bag.cup(c, g, [62, 116, 206]); },
    frame(c, E, k) { for (const [o, t] of [[c, c.ka], [c.two, c.kb]]) { show(o.d, t > .01 && t < .35); o.d.position.y = lerp(.46, .16, seg(t, 0, .33)); show(o.a, t < .45); show(o.b, t >= .45); } } }); yield;
  act(L, { key: 'pn_fairy', pid: 'pnfairy', mode: 'follow', sec: 5, near: .19, dial: [D(2.5), D(17)], at: [1.2, 1.5], h: 0, r: .2, name: '仙女虾', pool: ['p2', -.04], T: t => [.46 * Math.sin(t * .6), .24 * Math.sin(t * 1.1 + 1), .02],
    make(c, g) { c.b = shrimp(L, .30); g.add(c.b); }, frame(c, E) { const t = c.ft || E.t * .5, q = c.o.T(t), n = c.o.T(t + .1); c.b.position.set(q[0], 0, q[1]); c.b.rotation.y = Math.atan2(n[0] - q[0], n[1] - q[1]); c.b.swim(E.t * 1.4); } }); yield;
  act(L, { key: 'pn_legs', pid: 'pnfairy', mode: 'hold', sec: 3.5, dial: [D(2.5), D(17)], at: [1.42, 2.1], h: .03, r: .15, name: '停着的一只', pool: ['p2', -.04],
    make(c, g) { c.b = shrimp(L, .30, [252, 196, 150]); c.b.rotation.y = -1.2; g.add(c.b); }, lens: { R: .26, dx: -.62, dy: .14, col: [70, 128, 138], make(g, c) { c.lf = Array.from({ length: 5 }, (_, i) => { const o = grp(g, -.17 + i * .085, .10, .01 + i * .004); part(L, o, q => { const p = pen(q); p.blob(0, -.10, .042, .11, (x, y, r) => r > .8 ? [236, 160, 112] : [254, 214, 174], 0, .011); for (let j = 0; j < 7; j++) p.line([[.03, -.03 - j * .025], [.062, -.045 - j * .026]], .006, [255, 240, 220], .004); }, 256); return o; }); part(L, g, q => pen(q).blob(0, .13, .22, .05, [240, 170, 124], .004, .012), 256); } },
    frame(c, E) { c.b.swim(E.t); if (c.glass.visible) c.lf.forEach((o, i) => { o.rotation.z = .4 * Math.sin(E.t * 5 - i * .8); }); } }); yield;
  act(L, { key: 'pn_race', pid: 'pnfairy', mode: 'season', span: [.085, D(13)], at: [.72, 1.42], h: .04, r: .16, name: '一窝小的', pool: ['p2', -.035],
    make(c, g) { c.b = Array.from({ length: 6 }, (_, i) => { const b = shrimp(L, .22, i % 2 ? [246, 184, 140] : [240, 168, 118], [232, 96, 62], 1); g.add(b); b.i = i; return b; }); },
    frame(c, E, k) { for (const b of c.b) { const slow = b.i % 2, f = seg(k, .02, slow ? .95 : .62); size(b, .12 + .88 * f); const t = E.t * .4 + b.i * 1.05; b.position.set(.34 * Math.sin(t + b.i), 0, .18 * Math.cos(t * 1.3 + b.i * 2)); b.rotation.y = t * 1.2; b.swim(E.t * 1.6 + b.i); } } }); yield;
  act(L, { key: 'pn_dry', pid: 'pndry', mode: 'season', span: [D(3), D(14)], at: [-2.4, -3.2], h: .02, r: .3, name: '最浅的坑底',
    make(c, g) { c.b = Array.from({ length: 7 }, (_, i) => { const b = shrimp(L, .17); g.add(b); b.i = i; b.a = i * 2.4; return b; }); c.e = part(L, g, q => { for (let i = 0; i < 90; i++) { const a = i * 2.4, r = Math.sqrt(i / 90), x = Math.cos(a) * r * .5, z = Math.sin(a) * r * .32; ob(q, x, c.gy(x, z) + .035, z, .014, .012, .014, i % 3 ? [196, 104, 58] : [232, 156, 92], .012); } }, 1024); c.cr = part(L, g, q => { for (const P of [[[-.6, -.1], [-.25, .02], [0, -.12], [.3, .04], [.62, -.06]], [[-.25, .02], [-.18, .34]], [[0, -.12], [.05, -.4]], [[.3, .04], [.24, .36]], [[.05, -.26], [.42, -.32]]]) for (let i = 1; i < P.length; i++) for (let j = 0; j < 16; j++) { const f = j / 16, x = lerp(P[i - 1][0], P[i][0], f), z = lerp(P[i - 1][1], P[i][1], f); q.push(x, c.gy(x, z) + .022, z, 0, 1, 0, 1, 0, 0, .016, .014, 112, 82, 62, 0, K.BODY, 0); } }, 512); },
    frame(c, E, k) { const f = seg(k, 0, .75); for (const b of c.b) { const r = lerp(.5, .10, f), t = E.t * lerp(.35, .1, f) + b.a; b.position.set(Math.cos(t) * r, .05 - .03 * f, Math.sin(t) * r * .6); b.rotation.set(0, -t, 1.4 * seg(k, .66, .8)); b.swim(E.t * (1 - f)); size(b, 1 - seg(k, .82, .97)); } size(c.e, seg(k, .6, .9)); show(c.e, k > .6); c.e.scale.set(1, 1, 1); show(c.cr, k > .85); } }); yield;
  act(L, { key: 'pn_o2', pid: 'pncup', mode: 'pair', sec: 5, at: [-1.0, 3.42], h: .14, r: .17, name: '凉水杯', at2: [-1.0, 4.0], h2: .14, r2: .17, name2: '热水杯',
    make(c, g) { c.mk = (c, g, hot) => { part(L, g, q => { bx(q, 0, 0, 0, .34, .02, .30, [240, 244, 240], .02); for (const [x, z, w, d] of [[0, -.15, .34, .02], [-.17, 0, .02, .30], [.17, 0, .02, .30]]) bx(q, x, .02, z, w, .24, d, [212, 232, 238], .02); bx(q, 0, .02, .15, .34, .05, .02, [226, 240, 244], .02); bx(q, 0, .02, -.02, .30, .015, .24, hot ? [238, 176, 128] : [120, 184, 206], .02); bx(q, .10, .26, -.16, .08, .05, .02, hot ? [226, 72, 48] : [62, 128, 206], .02); }, 2048); c.s = shrimp(L, .22); c.s.rotation.y = 1.5; g.add(c.s); c.bb = Array.from({ length: 9 }, (_, i) => { const b = bubble(L, g, .016); b.x = -.12 + .03 * i; return b; }); }; c.mk(c, g, 0); }, make2(c, g) { c.one.bag.mk(c, g, 1); },
    frame(c, E) { for (const [o, t, hot] of [[c, c.ka, 0], [c.two, c.kb, 1]]) { o.s.position.set(.03 * Math.sin(E.t), .12, .02); o.ph = (o.ph || 0) + E.dt * (t > .02 && t < 1 ? hot ? 4.5 : .8 : .5); o.s.swim(o.ph); o.bb.forEach((b, i) => { const f = hot && t > .02 ? (t * 3 + i * .37) % 1 : .25 + .06 * i; show(b, hot ? t > .02 && t < .8 : true); b.position.set(b.x, .05 + .22 * f, .13); }); } } });
}
