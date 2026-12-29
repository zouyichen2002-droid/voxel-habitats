// 香蒲湾：斜斜的一道岸，左上是水，右下是草坪。切开岸看麝鼠的洞；岸上一株放大的风箱树；水里立着的桩和横枝；路外头一格没冻上的水。
import { zone, pads, cut, face, C, bx, ob, rr, noise, lerp, clamp, mix, MD, K, sm, fill, shoreD, reeds } from '../base.js';
import { act, deco, grp, part, show, seg, wave } from '../life/tool.js';
import { beetle } from '../life/cast.js';
import { kids, line, put, dotsm, muskrat, cormorant, kingfisher, hoodie, card, inLens, slabwater, open, snowy, bare, snowed } from '../life/goose.js';
const KZ = 5, c0 = C(KZ), B = K.BODY, TAU = Math.PI / 2, U0 = 13.0, V0 = -2.2, W0 = 1.14, BOT = -.66, HI = .40;
const G = [11.0, 4.9], P = [9.6, -.1], T = [18.9, .1];
const topAt = x => lerp(-.03, HI, sm(-.42, .02, x)), bed = x => lerp(-.50, HI, sm(-.62, .02, x) ** 1.2) - .02 * Math.sin(x * 9);
const pit = (u, v) => u > U0 - .02 && u < U0 + 2.6 && Math.abs(v - c0 - V0) < W0 + .55;
const PAD = pads(KZ, [[...G, .95, 1.6], [...T, 1.1, 1.9]]);
// 洞道：从水底的口子进去，斜着往上，到水面以上的小屋
const DEN = [[-.40, -.34], [-.12, -.32], [.14, -.18], [.38, -.02], [.62, .13]];
const denD = (x, y) => {
  let d = 9;
  for (let i = 1; i < DEN.length; i++) { const [a, b] = DEN[i - 1], [e, f] = DEN[i], t = clamp(((x - a) * (e - a) + (y - b) * (f - b)) / ((e - a) ** 2 + (f - b) ** 2)); d = Math.min(d, Math.hypot(x - lerp(a, e, t), y - lerp(b, f, t)) - .075); }
  return Math.min(d, Math.hypot((x - .68) / 1.55, y - .15) - .115);
};
export const Z = zone('reed', '香蒲湾', 2, KZ, { start: [13.0, .4], fill: (u, v) => pit(u, v) ? -9 : fill(u, v), trees: .7,
  raw: (h, x, z, u, v, b) => cut(PAD(h, x, z, u, v), u, b, U0, V0, W0, topAt(b - V0), BOT, .5, 1.2),
  keep: (u, v) => pit(u, v) || (Math.abs(v - c0 - V0) < W0 + .2 && u > U0 - .8 && u < U0 + .1) || open([[U0, V0, 1], [...G, 1], [...P, 1], [...T, 1]], u, v - c0) ? 0 : 1,
  tint: (a, x, y, z, ny, u, v, b) => pit(u, v) && y < .02 ? [128, 108, 82].map(k => k * (.9 + .2 * noise(u * 4, 3, v * 4))) : a,
  spots: [{ id: 'reed_cut', name: '切开的岸', u: U0, v: V0, h: 1.48, el: .38, rim: -.14, ru: .6, rv: 1.05, stand: [U0 + 1.4, V0] }, { id: 'reed_gall', name: '风箱树和千屈菜', u: G[0], v: G[1], h: 1.48, el: .32, lift: .40, rv: 1.05 }, { id: 'reed_post', name: '水里的桩子', u: P[0], v: P[1], h: 1.48, el: .24, rim: .46, rv: 1.05, stand: [12.0, -.1] }, { id: 'reed_tank', name: '没冻上的一格水', u: T[0], v: T[1], h: 1.48, el: .26, lift: .44, rv: 1.05 }],
  *build(g, h, w, c, R, S) {
    // 岸的剖面：左边浑水和水底，右边是土，里头掏出一条洞
    yield* face(h, U0, c + V0, W0, BOT - .02, HI, (x, y) => {
      const e = bed(x), n = noise(x * 6, 3, y * 9); if (y > topAt(x) + .01 && y > e) return null;
      const d = denD(x, y);
      if (y > e && d > 0) { if (y > -.005) return null; return mix([128, 180, 158], [62, 112, 100], clamp(-y / .5)).map(v => v * (.94 + .12 * n)); }
      if (d < 0) return y < -.01 ? [48, 88, 82] : x > .42 && y < .075 ? [196, 170, 104].map(v => v * (.8 + .4 * noise(x * 40, 1, y * 60))) : [58, 44, 36];
      if (d < .018) return [84, 64, 48]; const t = e - y;
      if (t < .035) return x > -.12 ? [118, 160, 70] : [104, 96, 62];
      return t < .16 ? [104, 80, 58].map(v => v * (.88 + .24 * n)) : (n > .68 ? [172, 154, 128] : [146, 118, 84]).map(v => v * (.92 + .16 * n));
    }, .0125, 0); yield;
    // 湾里成片的香蒲
    for (let i = 0, n = 0; i < 400 && n < 34; i++) { const u = rr(R[0] + .3, R[1] - .4), v = rr(R[2] + .4, R[3] - .4), d = shoreD(u, v), b = v - c; if (d > .05 || d < -1.1 || Math.abs(b - V0) < 1.5 || Math.abs(b - P[1]) < 1.5) continue; reeds(w, u, v, rr(1.0, 1.55), 8); n++; if (n % 6 === 0) yield; }
  } });
export const notes = [
  ['reed_den', '门在水底下', '手指顺着洞道划，从水底的口子一路划到最里头', '麝鼠跟着钻进去，水里进，斜着往上爬，到了一间干的小屋，抖抖毛趴下了。', '宾州的说明书写，麝鼠在岸里打洞，也用香蒲秆堆房子，两样都是门在水下，住的地方在水面以上。公园里记到过它三四次，都是看见它，洞在哪儿没有查到。这条洞的样子是画的。'],
  ['reed_lip', '闭着嘴咬东西', '手指停在水里那只麝鼠的嘴边', '它一下一下啃断了香蒲。镜子里，橙色的门牙在外头，嘴唇在牙后面合得紧紧的，水进不去。', '麝鼠的嘴唇像一道阀门，能在门牙后面合上，所以在水底下也能啃。康涅狄格州的说明书这么写，还说它最多能潜二十分钟。水珠和放大的头是画的。'],
  ['reed_gall', '四条腿的小虫', '右边那只放大的小虫，把它的腿一条一条点出来', '数来数去只有四条，全长在头那一端。点完，左边叶子上鼓起一颗颗粉红的小菜花。', '这是风箱树瘿螨。它们身子像根雪茄，只有前头两对腿。它让叶子长出毛乎乎的疙瘩，看着吓人，对树没什么大碍。这种瘿在公园里记到过一次。螨和叶子都放大了很多，一颗瘿多久长好没有查到。'],
  ['reed_beetle', '一年比一年矮', '点一下过一年，一共点四下', '小甲虫一年比一年多，紫花一年比一年少。到第四年，剩下矮矮的几根。', '千屈菜是外来的，这里记到过五次。麻省从 2000 年起放一种专吃它的小甲虫，到 2008 年有 43 处，有几处放了三四年，花丛变稀变弱。这口塘放没放过，没有查到。少了多少是画的。'],
  ['reed_dry', '湿衣服要晾', '把手拿开，等桩子上那只黑鸟自己动', '它张开翅膀，一滴滴往下淌水，举着不放，慢慢晾干了。', '双冠鸬鹚的羽毛外层会吃水，身子不那么浮，好追鱼。上了岸就得晾。斯坦福大学的短文说，它张翅膀看来只为晾干，不是为了取暖。这里四月到十一月记到过。冬天没有记录，桩子就空着。'],
  ['reed_king', '她多一条带子', '先点左边那只带鱼狗，再点右边那只', '两只都一头扎进水里，叼上来一条小鱼，转过身来。左边的胸前一条蓝带，右边的多一条锈红的。', '多带子的是雌鸟。鸟里头多半是雄的花，它反过来。它头朝下扎，眼睛闭着，逮水面附近的鱼。水不封冻，它冬天也能留下。这里只在 2024 年 11 月记到过一次，两只凑在一起是画的。'],
  ['reed_fan', '竖起来的白扇子', '拨到一月二月，等雄鸟把白扇子全打开的时候点它，点中三回', '它竖起一把镶黑边的白扇子，脑袋往后一仰，仰到背上，又收了回来。', '镜冠秋沙鸭十一月就开始找伴。雄鸟张开扇子，头往后仰，叫起来像蛙。公园里的八次记录全在十一月下旬到三月上旬。这一对和这格水是画的。'],
  ['reed_dive', '自带泳镜', '拨到一月二月，手指跟着水里那只潜下去的，一直跟到它逮住鱼', '它蹬着水左拐右拐，眼睛一直睁着，一口叼住了小鱼。', '镜冠秋沙鸭在水下靠眼睛找吃的。它有一层透明的眼皮，像泳镜一样护着眼睛，还能改眼睛折光的本事，水下也看得清。这一格水是切出来立着看的，它追鱼的路线是画的。']
];
export function* life(L) {
  const UA = U0 + .08;
  /* ---- 剖面前头的香蒲 ---- */
  deco(L, 'reed_cut', [UA, V0], (g, d) => { const stalks = (q, G3) => { for (const [x, H, lean] of [[-1.02, 1.10, .04], [-.90, .98, -.05], [-.70, .40, 0], [-.54, 1.02, .05]]) { const y0 = bed(x) - .01; for (let i = 0; i < 4; i++) { if (H < .5 && i) continue; const e = (i - 1.5) * .05, l = H * (i ? .86 - .06 * i : 1); line(q, [[x, y0, 0], [x + e * .3 + lean * .5, y0 + l * .55, .01], [x + e + lean, y0 + l, .02]], .0105, G3[i % 3], .012); } if (H > .5) ob(q, x + lean * .9, y0 + H * .90, .015, .020, .062, .020, [122, 76, 46], .012); } }; d.a = grp(g); part(L, d.a, q => stalks(q, [[116, 160, 74], [146, 182, 88], [96, 142, 66]]), 4096); d.b = grp(g); part(L, d.b, q => stalks(q, [[196, 164, 100], [214, 188, 126], [170, 138, 84]]), 4096); d.s = snowed(L, g, -.22, W0, -.5, .02, x => topAt(x) - .005); d.tick = E => { const w = bare(E); show(d.a, !w); show(d.b, w); show(d.s, snowy(E)); }; }, 0); yield;
  const AP = f => { const q = clamp(f) * (DEN.length - 1), i = Math.min(DEN.length - 2, q | 0), t = q - i; return [lerp(DEN[i][0], DEN[i + 1][0], t), lerp(DEN[i][1], DEN[i + 1][1], t), Math.atan2(DEN[i + 1][1] - DEN[i][1], DEN[i + 1][0] - DEN[i][0])]; };
  act(L, { key: 'reed_den', pid: 'reed_cut', mode: 'trace', P: DEN.map(([x, y]) => [x, .05, y]), near: .13, sec: 4.5, rest: 8, at: [UA, V0], y: 0, h: -.10, r: .30, name: '岸里的洞',
    make(c, g) { c.m = muskrat(L, .24); g.add(c.m); c.m.rotation.order = 'ZYX'; c.b = dotsm(L, g, 9, .011, [226, 246, 248]); c.f = 0; },
    frame(c, E, k) { const f = c.f = c.force !== undefined ? k : lerp(c.f, k, Math.min(1, E.dt * 5)), [x, y, a] = AP(f), end = f > .96, w = y < -.03; c.m.position.set(x, y - (w ? .035 : .055), .055); c.m.rotation.set(0, TAU, end ? 0 : a); c.m.swim(f > .02 && !end ? E.t * 1.4 : E.t * .15); c.b.forEach((o, i) => { const t = (E.t * .7 + o.f) % 1; show(o, w && f > .02); o.position.set(x + .10 + .03 * Math.sin(i * 3 + t * 6), lerp(y, Math.min(-.02, y + .25), t), .06); }); } }); yield;
  act(L, { key: 'reed_lip', pid: 'reed_cut', mode: 'hold', sec: 6, rest: 7, at: [UA + .04, V0 - .78], y: -.36, h: .08, r: .19, name: '啃香蒲的麝鼠',
    lens: { R: .28, dx: .62, dy: .42, D: .4, col: [50, 96, 96], make(g, c) {
      const FUR = [136, 90, 56];
      inLens(L, g, q => { q.blob(.02, .10, .20, .10, FUR, .004); q.blob(.10, .02, .13, .09, FUR, .004); q.blob(-.12, .10, .05, .035, [196, 150, 110], .006); q.blob(-.165, .115, .018, .014, [36, 28, 28], .010); q.blob(.02, .135, .016, .016, [18, 16, 18], .010); q.line([[-.10, .055], [-.115, -.015]], .020, [246, 158, 52], .012); q.line([[-.08, .05], [-.09, .0]], .012, [252, 190, 90], .013); }, .9);
      c.j = grp(g, .10, -.02, 0); inLens(L, c.j, q => { q.blob(-.06, -.045, .13, .045, FUR.map(v => v * .85), .005); q.line([[-.175, -.03], [-.185, .035]], .019, [246, 158, 52], .012); }, .9);
      c.lu = grp(g); inLens(L, c.lu, q => { q.blob(-.045, .025, .030, .026, [240, 150, 146], .014); }, .95);
      c.st = grp(g, -.20, 0, 0); inLens(L, c.st, q => { q.line([[0, -.17], [0, .17]], .026, [128, 178, 82], .003); q.line([[.008, -.17], [.008, .17]], .007, [176, 212, 120], .004); }, .9);
      c.wd = Array.from({ length: 7 }, (_, i) => { const o = grp(g); inLens(L, o, q => q.blob(0, 0, .013, .013, [150, 220, 246], .016), 1); o.i = i; return o; });
    } },
    make(c, g) { c.m = muskrat(L, .34); g.add(c.m); c.m.rotation.y = TAU; c.m.position.set(-.13, -.05, .03); c.t = kids(L, g, 7, q => ob(q, 0, 0, 0, .012, .008, .008, [150, 190, 96], .011), 16); c.s = grp(g, .08, .06, .0); part(L, c.s, q => line(q, [[0, 0, 0], [.004, .16, 0], [.03, .34, 0]], .013, [128, 172, 80], .012), 128); },
    frame(c, E, k) { const on = k > 0 && k < 1, a = on ? .5 + .5 * Math.sin(E.t * 11) : 0; c.m.swim(E.t * .5); c.s.rotation.z = -1.25 * seg(k, .80, .98); c.t.forEach(o => { const f = (E.t * .5 + o.f) % 1; show(o, on && k > .1); o.position.set(.06 + .12 * f * (o.e - .3), .05 + .22 * f, .04); });
      if (c.j) { c.j.rotation.z = .12 * a; const s = seg(k, .12, .3); c.lu.position.y = -.03 * s; c.lu.scale.set(1, lerp(.45, 1.5, s), 1); c.wd.forEach((o, i) => { const f = (E.t * .6 + i / 7) % 1; o.position.set(lerp(-.25, -.10, Math.min(f * 1.4, 1)), lerp(-.03, .012, f) + .02 * Math.sin(i * 4), 0); show(o, f < .9); }); } } }); yield;
  /* ---- 风箱树叶和瘿螨 ---- */
  act(L, { key: 'reed_gall', pid: 'reed_gall', mode: 'count', dial: [MD(5, 5), MD(10, 20)], no: '叶子还没长出来。拨到五月到十月再来。', P: [[-.21, .145, .09], [0, .145, .09], [-.21, -.145, .11], [0, -.145, .11]], near: .085, sec: 3, rest: 8, at: [G[0], G[1] + .02], h: .20, r: .30, name: '放大的瘿螨',
    make(c, g) {
      // 叶子：立着，在左后边
      c.lf = grp(g, -.72, .02, -.16); part(L, c.lf, q => { line(q, [[0, 0, 0], [0, .16, 0]], .014, [150, 96, 66], .013); for (let y = 0; y < .74; y += .0125) { const w = .235 * Math.pow(Math.sin(3.14 * Math.min(1, y / .74 * .93 + .06)), .72); for (let x = -w; x <= w; x += .0125) { const v = Math.abs(x) < .011 || Math.abs(((y - Math.abs(x) * .75) * 11 + 9) % 1 - .5) < .07; q.push(x, .16 + y, .03 * Math.cos(x * 7) + .03 * Math.sin(y * 4), 0, .2, 1, 1, 0, 0, .0092, .0092, ...(v ? [156, 196, 98] : [70, 132, 62].map(k => k * (.93 + .14 * noise(x * 14, y * 14, 2)))), 0, B, 0); } } }, 4096);
      c.gl = [[-.09, .30, .055], [.08, .38, .068], [-.05, .50, .062], [.10, .58, .050], [-.10, .66, .045], [.02, .74, .040], [.13, .46, .040]].map(([x, y, r], i) => { const o = grp(c.lf, x, y, .07); part(L, o, q => { for (let j = 0; j < 90; j++) { const b = 1 - 2 * (j + .5) / 90, s = Math.sqrt(1 - b * b), a = j * 2.4, k = 1 + .18 * Math.sin(a * 3) * s; q.push(Math.cos(a) * s * r * k, b * r * k, Math.sin(a) * s * r * .7, 0, 0, 1, 1, 0, 0, .0105, .0105, ...(j % 5 === 0 ? [252, 214, 214] : j % 3 ? [232, 104, 122] : [206, 72, 96]), 0, B, 0); } }, 128); o.i = i; return o; });
      // 螨：一根胡萝卜，头朝左
      part(L, g, q => { bx(q, .12, 0, 0, .74, .05, .28, [176, 142, 104], .016); for (const x of [.0, .34]) line(q, [[x, .05, 0], [x, .16, 0]], .014, [130, 104, 80], .013);
        for (let i = 0; i < 46; i++) { const f = i / 45, x = -.22 + .66 * f, r = .088 * Math.pow(Math.sin(3.14 * Math.min(1, .16 + f * .80)), .6), N = Math.max(8, Math.round(r * 6.283 / .0125)); for (let j = 0; j < N; j++) { const a = j / N * 6.283; q.push(x, .245 + Math.cos(a) * r - .03 * f, Math.sin(a) * r, 0, Math.cos(a), Math.sin(a), 1, 0, 0, .0095, .0095, ...(f < .16 ? [246, 206, 126] : i % 3 === 0 ? [222, 160, 92] : [252, 216, 146]), 0, B, 0); } }
        line(q, [[-.22, .24, 0], [-.27, .20, 0]], .013, [196, 130, 76], .012); for (const e of [-1, 1]) { line(q, [[.42, .22, e * .02], [.56, .19, e * .05]], .007, [206, 160, 110], .012); line(q, [[.10, .30, e * .06], [.12, .37, e * .12]], .0065, [206, 160, 110], .012); } }, 4096);
      const leg = (q, i, e, col, r) => { const dx = i % 2 ? .02 : -.08; line(q, [[0, 0, 0], [dx * .6, -.02, e * .06], [dx, -.10, e * .08], [dx * 1.3, -.13, e * .085]], r, col, .0115); };
      c.l = [[-.12, 1], [-.02, 1], [-.12, -1], [-.02, -1]].map(([x, e], i) => { const o = grp(g, x, .22, e * .06); part(L, o, q => leg(q, i, e, [216, 150, 86], .0125), 128); o.h = grp(o); part(L, o.h, q => leg(q, i, e, [255, 84, 56], .017), 256); return o; });
      c.n = card(L, g, 1, .30, .0, .19, .085);
    },
    frame(c, E, k) { show(c.lf, E.dial > MD(5, 1) && E.dial < MD(10, 25) || c.force !== undefined); let n = 0; c.l.forEach((o, i) => { const on = c.force !== undefined ? k * 4 > i : c.done || (c.hit || 0) >> i & 1; n += on ? 1 : 0; show(o.h, on); o.rotation.x = on ? .16 * Math.sin(E.t * 6 + i) : 0; }); c.n.set(n); const f = seg(k, .55, 1); c.gl.forEach(o => { const s = clamp(f * 1.7 - o.i * .1); show(o, s > .04); o.scale.setScalar(Math.max(.05, s)); }); } }); yield;
  /* ---- 千屈菜和小甲虫 ---- */
  act(L, { key: 'reed_beetle', pid: 'reed_gall', mode: 'taps', taps: 4, dial: [MD(5, 20), MD(10, 5)], no: '地上只剩枯秆。拨到夏天再来。', sec: 7, rest: 8, at: [G[0] - .15, G[1] + .79], h: .30, r: .30, name: '一盆千屈菜',
    make(c, g) { part(L, g, q => { bx(q, 0, 0, 0, .40, .11, .32, [198, 122, 86], .016); bx(q, 0, .105, 0, .36, .02, .28, [92, 72, 54], .016); }, 2048);
      c.s = kids(L, g, 11, (q, i) => { const H = .62 + .10 * ((i * .37) % 1); line(q, [[0, 0, 0], [0, H * .6, 0]], .0095, [116, 122, 66], .012); for (let j = 0; j < 7; j++) for (const e of [-1, 1]) line(q, [[0, .06 + j * .05, 0], [e * .055, .085 + j * .05, (j % 2 ? 1 : -1) * .02]], .0095, j % 2 ? [96, 144, 66] : [124, 164, 78], .012); }, 512);
      c.s.forEach((o, i) => { put(o, -.15 + .03 * i, .11, -.09 + .06 * (i % 4), i); o.h = .62 + .10 * ((i * .37) % 1); o.fl = grp(o, 0, o.h * .55, 0); part(L, o.fl, q => { for (let j = 0; j < 46; j++) { const f = j / 46, a = j * 2.4, r = .032 * (1 - .75 * f); ob(q, Math.cos(a) * r, f * o.h * .48, Math.sin(a) * r, .011, .011, .011, j % 4 === 0 ? [252, 170, 232] : j % 2 ? [214, 62, 180] : [184, 48, 168], .011); } }, 512); });
      c.b = Array.from({ length: 12 }, () => { const b = beetle(L, .062, [212, 150, 66], { h: .20 }); g.add(b.g); b.g.rotation.x = -1.3; return b; }); c.dry = grp(g); part(L, c.dry, q => { for (let i = 0; i < 9; i++) { const x = -.14 + .035 * i, z = -.08 + .05 * (i % 4), H = .28 + .16 * ((i * .37) % 1); line(q, [[x, .11, z], [x + .02 * (i % 3 - 1), .11 + H, z]], .0085, [150, 112, 74], .012); for (let j = 0; j < 5; j++) ob(q, x + .02 * (i % 3 - 1) * .8, .11 + H * (.7 + .07 * j), z, .011, .008, .011, [122, 86, 58], .011); } }, 512); c.n = card(L, g, 1, 0, 0, .19, .085); },
    frame(c, E, k) { const live = E.dial > MD(5, 15) && E.dial < MD(10, 10) || c.force !== undefined; show(c.dry, !live); const y = k * 4; c.n.set(Math.max(0, Math.ceil(y - .25)));
      c.s.forEach((o, i) => { const gone = i > 5 ? seg(y, 1.3 + (i - 6) * .5, 1.9 + (i - 6) * .5) : 0, s = lerp(1, .42, seg(y, .6, 3.8)) * (1 - gone); show(o, live && s > .06); o.scale.set(1, Math.max(.06, s), 1); const f = 1 - seg(y, .4 + .25 * i, 1.4 + .28 * i); show(o.fl, f > .06); o.fl.scale.setScalar(Math.max(.06, f)); o.rotation.z = .03 * Math.sin(E.t + i); });
      c.b.forEach((b, i) => { const h = lerp(.45, .20, seg(y, .6, 3.8)); show(b.g, live && y > .15 + i * .30); b.g.position.set(-.15 + .027 * i + .008 * Math.sin(E.t * 2 + i), .13 + h * ((i * .43) % 1) + .012 * Math.sin(E.t * 1.3 + i * 2), .125 + .02 * (i % 2)); b.g.rotation.z = Math.sin(i * 5) * .8; }); } }); yield;
  /* ---- 桩子：鸬鹚 ---- */
  const X = P[1];
  deco(L, 'reed_post', [P[0], X - .58], g => part(L, g, q => { for (let i = 0; i < 17; i++) ob(q, 0, -.63 + i * .06, 0, .075, .05, .075, i % 3 ? [142, 118, 94] : [116, 96, 78], .02); bx(q, 0, .335, 0, .15, .02, .15, [176, 150, 120], .016); }, 2048), 0); yield;
  act(L, { key: 'reed_dry', pid: 'reed_post', mode: 'still', sec: 6.5, away: .45, rest: 8, dial: [MD(4, 11), MD(11, 23)], no: '鸬鹚冬天不在这里。拨到四月以后再来。', at: [P[0], X - .58], y: .355, h: .24, r: .32, name: '桩子上的鸬鹚',
    make(c, g) { c.c = cormorant(L, .42); g.add(c.c); c.c.rotation.y = .35; c.d = kids(L, g, 16, q => ob(q, 0, 0, 0, .009, .014, .009, [150, 214, 240], .010), 16); },
    frame(c, E, k) { const on = E.dial > MD(4, 11) && E.dial < MD(11, 23) || c.force !== undefined; show(c.c, on); const f = seg(k, .06, .30); c.c.fly(f > .02 ? lerp(-1.25, .10 + .05 * Math.sin(E.t * 5) * (1 - k), f) : null, 0); c.c.n.rotation.y = .5 * Math.sin(E.t * .8); c.d.forEach((o, i) => { const t = (E.t * .9 + o.f) % 1, x = (o.e * 2 - 1) * .42; show(o, on && f > .5 && i / 16 > seg(k, .55, 1) - .02); o.position.set(x, lerp(.17 - .1 * Math.abs(x), -.2, t * t), .08); }); } }); yield;
  /* ---- 横枝：带鱼狗 ---- */
  deco(L, 'reed_post', [P[0], X + .40], g => part(L, g, q => { line(q, [[.80, -.65, -.05], [.78, -.35, -.05], [.70, .10, -.04], [.52, .36, -.02], [.10, .44, 0], [-.42, .47, .01]], .030, [128, 104, 84], .016); line(q, [[.50, .37, -.02], [.62, .62, -.08], [.60, .80, -.10]], .018, [128, 104, 84], .015); line(q, [[-.10, .46, 0], [-.22, .60, -.05]], .013, [128, 104, 84], .014); }, 2048), 0); yield;
  const king = male => (c, g) => { c.b = kingfisher(L, .27, male); g.add(c.b); c.f = grp(c.b.n, 0, .02, .27 * .55); part(L, c.f, q => { ob(q, 0, 0, 0, .052, .017, .012, [206, 220, 226], .011); for (const e of [-1, 1]) ob(q, -.060, e * .012, 0, .014, .009, .008, [150, 176, 186], .010); ob(q, .038, .006, .010, .006, .006, .006, [20, 20, 24], .009); }, 128); c.s = kids(L, g, 14, q => ob(q, 0, 0, 0, .011, .014, .011, [226, 246, 250], .011), 16); };
  const dip = (c, E, k, Y) => { const dn = seg(k, .06, .26), up = seg(k, .36, .62), s = dn - up, turn = seg(k, .62, .80), mv = s > .02; c.b.position.set(-.10 * s, -(Y + .10) * s, .20 * s); c.b.rotation.set(up > 0 ? 0 : 1.5 * s, lerp(-.95, .10, turn) + (mv ? .9 * s : 0), 0, 'YXZ'); c.b.fly(mv ? (up > 0 ? .8 * Math.sin(E.t * 26) : 1.0) : null, up > 0 ? 0 : 1.0); show(c.f, k > .32); c.b.n.rotation.y = k > .8 ? 0 : .3 * Math.sin(E.t * .9); c.s.forEach((o, i) => { const f = clamp((k - .25) / .20), a = i * 2.4; show(o, f > 0 && f < 1); o.position.set(-.10 + Math.cos(a) * .22 * f * (.4 + o.e), -Y + .55 * f * (1 - f) * (.5 + o.f) * 1.6, .20 + Math.sin(a) * .16 * f); }); };
  const YA = .50;
  act(L, { key: 'reed_king', pid: 'reed_post', mode: 'pair', dial: [MD(3, 8), MD(12, 22)], no: '这湾封冻了，它得找没冻的水。拨到开春以后再来。', sec: 4.5, rest: 9, at: [P[0] + .02, X + .16], y: YA, h: .10, r: .17, name: '左边的带鱼狗', at2: [P[0] + .02, X + .74], y2: YA - .04, h2: .10, r2: .17, name2: '右边的带鱼狗', make: king(1), make2: king(0),
    frame(c, E) { const on = E.dial >= MD(3, 8) && E.dial <= MD(12, 22) || c.force !== undefined; show(c.b, on); show(c.two.b, on); dip(c, E, c.done ? 1 : c.ka, YA); dip(c.two, E, c.done ? 1 : c.kb, YA - .04); } }); yield;
  /* ---- 冬天的一格水 ---- */
  const TH = .60, X0 = T[1], IN = [0, MD(3, 5)], inn = E => E.dial <= IN[1] || E.dial > MD(11, 24);
  deco(L, 'reed_tank', T, (g, d) => { slabwater(L, g, 1.96, TH, .34, .09); d.w = kids(L, g, 9, (q, i) => line(q, [[0, 0, 0], [.02, .07, 0], [0, .15 + .02 * (i % 3), 0]], .009, i % 2 ? [92, 142, 66] : [132, 160, 80], .012), 32); d.w.forEach((o, i) => put(o, -.9 + .225 * i, .08, -.08)); d.i = grp(g); part(L, d.i, q => { for (const [a, b] of [[-.98, -.80], [.84, .98]]) for (let x = a; x < b; x += .0165) for (let z = -.17; z <= .17; z += .0165) for (const y of [0, .016, .032]) q.push(x, TH + y, z, 0, 1, 0, 1, 0, 0, .0125, .0125, ...(y > .03 ? [246, 250, 254] : [190, 220, 234]), 0, B, 0); }, 4096); d.tick = E => { show(d.i, E.dial < MD(3, 5) || E.dial > MD(12, 24)); d.w.forEach((o, i) => { o.rotation.z = .1 * Math.sin(E.t + i); }); }; }); yield;
  act(L, { key: 'reed_fan', pid: 'reed_tank', mode: 'timing', every: 4.2, win: [.34, .72], taps: 3, sec: 2, rest: 7, dial: IN, no: '它们冬天才来。拨到一月二月再看。', miss: '扇子还没全开，再等等。', at: [T[0], X0 + .42], up0: TH, h: .13, r: .27, name: '头上带扇子的雄鸟',
    make(c, g) { c.d = hoodie(L, .38, 1); c.h = hoodie(L, .32, 0); g.add(c.d, c.h); c.d.rotation.y = -TAU + .15; c.h.position.set(-.45, 0, -.05); c.h.rotation.y = TAU; c.h.fan(.6); },
    frame(c, E, k) { const on = inn(E) || c.force !== undefined; show(c.d, on); show(c.h, on); const p = c.force !== undefined ? .5 : (E.t % 4.2) / 4.2, f = wave(p, .20, .36, .70, .84), bk = c.n > 0 || c.force ? wave(p, .46, .54, .60, .70) : 0; c.d.fan(f); c.d.n.rotation.x = -1.15 * bk + .05; c.d.position.y = .006 * Math.sin(E.t * 1.6); c.h.position.y = .006 * Math.sin(E.t * 1.4 + 1); c.h.n.rotation.x = .15 * Math.sin(E.t * 1.1); } }); yield;
  const DT = t => { const f = clamp(t / 7), a = f * 6.283; return [.02 + .28 * Math.sin(a * 1.2) * (1 - .2 * f), .06, .20 + .07 * Math.cos(a * 1.9) + .04 * f]; };
  act(L, { key: 'reed_dive', pid: 'reed_tank', mode: 'follow', T: DT, sec: 5.5, near: .17, rest: 7, dial: IN, no: '它们冬天才来。拨到一月二月再看。', at: [T[0], X0 - .55], h: .27, r: .30, name: '潜下去的那只',
    make(c, g) { c.d = hoodie(L, .30, 1); g.add(c.d); c.f = grp(g); part(L, c.f, q => { ob(q, 0, 0, 0, .046, .017, .012, [240, 206, 110], .011); for (const e of [-1, 1]) ob(q, -.054, e * .012, 0, .014, .009, .008, [220, 170, 90], .010); ob(q, .034, .005, .010, .006, .006, .006, [20, 20, 24], .009); }, 128); c.b = dotsm(L, g, 10, .010, [226, 246, 248]); c.px = 0; c.dr = 1; },
    frame(c, E, k) { const on = inn(E) || c.force !== undefined; show(c.d, on); show(c.f, on); const t = c.done ? 7 : c.force !== undefined ? 3 : c.ft || 0, [x, z, y] = DT(t), v = x - c.px; c.px = x; if (Math.abs(v) > .0004) c.dr = lerp(c.dr, Math.sign(v), .12); const go = t > 0 && !c.done, w = c.done || k > .97 ? 0 : 1; c.d.position.set(x - .02 * c.dr, y, z); c.d.rotation.set(.10 + .15 * Math.sin(t * 2), TAU * c.dr, 0, 'YXZ'); c.d.n.rotation.x = .75; c.d.fan(0); c.f.position.set(x + c.dr * lerp(.235, .32, w), y + lerp(.045, .07 + .03 * Math.sin(E.t * 5), w), z + .02); c.f.rotation.y = c.dr > 0 ? 0 : Math.PI; c.b.forEach(o => { const f = (E.t * .8 + o.f) % 1; show(o, on && go); o.position.set(x - c.dr * (.12 + .06 * o.e), lerp(y + .06, TH - .02, f), z); }); } }); yield;
}
