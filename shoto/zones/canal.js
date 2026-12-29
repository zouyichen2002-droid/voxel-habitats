// 水渠：这一带的名字里都有贝。渠边摆着几样东西：三块地名牌，一缸切开的河底，一缸鱼，一张木台，一道切开的小坝。
// 渠是画的，渠里有没有珍珠贝没有查到。贝和鱼的事都是在北海道别的河里查的。
import { zone, C, K, XZ, YAW, MD, broad, tuft, noise, clamp, lerp, mix, sm, m, COL } from '../base.js';
import { act } from '../life/tool.js';
import { frog } from '../life/cast.js';
import { SP, TAU, grp, part, glowing, show, seg, reveal, line, kids, dk, hash, px, pz, card, runs, inLens, peb, soil, wat, slab, frame, capped, fish, mus, wag, leafAt } from '../life/seep.js';
const KZ = 6, c0 = C(KZ), B = K.BODY;
const NM = { u: -4.4, b: -4.6, y: 1.46 }, SD = { u: -3.6, b: 5.6, y: 1.48, W: .66 }, FT = { u: 1.2, b: 5.7, y: 1.54, W: .98 }, TB = { u: 3.0, b: -2.9, y: 1.36 }, DM = { u: -1.2, b: -1.7, y: 1.38, W: 1.28 }, TY = TB.y + .26;
const near = (u, b, p, W, F = 2.6) => u > p.u - .1 && u < p.u + F && Math.abs(b - p.b) < W + .12 * noise(u * 3, 2, b * 3);
/* 地名牌上的字：16 × 16 的点阵 */
const KJ = { 美: '820.440.7ffc.100.100.3ff8.100.100.fffe.100.100.7ffc.280.440.1830.e00e', 唄: '1fc.7904.4904.49fc.4904.4904.49fc.4904.4904.49fc.7800.4888.84.102.202.0', 沼: '27fc.1084.1084.8084.4104.4114.1208.1400.23fc.e204.2204.2204.2204.23fc.204.0', 貝: '3ff8.2008.2008.3ff8.2008.2008.3ff8.2008.2008.3ff8.0.820.1010.2008.4004.0', 東: '100.100.fffe.100.100.3ff8.2108.3ff8.2108.3ff8.2388.540.920.3118.c106.100' };
const KB = Object.fromEntries(Object.entries(KJ).map(([k, s]) => [k, s.split('.').map(h => parseInt(h, 16))])), DOT = .022, bit = (k, i, j) => i >= 0 && i < 16 && j >= 0 && j < 16 && KB[k][j] >> (15 - i) & 1;
const BOARD = [['沼貝', 1.20], ['美唄', .78], ['沼東', .36]], BW = .43, BH = .19;
const ink = (s, x, y) => { for (const e of [0, 1]) { const i = Math.floor((x - (e ? .025 : -.375)) / DOT), j = Math.floor((.176 - y) / DOT); if (bit(s[e], i, j)) return 1; } return 0; };
const GOLDK = [[1, 0], [1, 5], [0, 0]]; // 每块牌子上跟贝有关的那个字：第几个字，从第几列起
/* 河底的贝：x、尾尖离沙面多高、斜多少 */
const CLAM = [[-.52, .10, .1], [-.22, .11, -.16], [.13, .095, .12], [.45, .10, -.1], [-.38, -.05, .3], [-.07, -.04, -.2], [.30, -.05, .26], [.56, -.09, -.3], [-.56, -.20, -.25], [.10, -.24, .5]], SF = x => .46 + .03 * Math.sin(x * 5) + .015 * noise(x * 6, 1, 1);
export const Z = zone('canal', '水渠', 1, KZ, {
  start: [0, 1.0], trees: .5,
  raw: (h, x, z, u, v, b) => { if (Math.abs(b - 3.4) < 1.5) return h; for (const [p, r0, r1] of [[NM, 1.2, 1.9], [SD, 1.0, 1.4], [FT, 1.1, 1.5], [TB, 1.2, 1.9], [DM, 1.5, 2.2]]) { const d = Math.hypot(u - p.u - .3, b - p.b); if (d < r1) h = lerp(h, p.y, sm(r1, r0, d)); } return h; },
  fill: (u, v) => { const b = v - c0; if (Math.abs(b - 3.4) < .95) return .17; return near(u, b, NM, 1.0) || near(u, b, SD, .8) || near(u, b, FT, 1.1) || near(u, b, DM, 1.4) ? -7 : -9; },
  keep: (u, v) => { const b = v - c0; return near(u, b, NM, 1.1, 2) || near(u, b, SD, .9, 2) || near(u, b, FT, 1.1, 2) || near(u, b, DM, 1.5, 2) || Math.hypot(u - TB.u, b - TB.b) < 1.4 ? 0 : 1; },
  spots: [
    { id: 'canal_name', name: '三块地名牌', u: NM.u, v: NM.b, ru: 1.1, rv: 1.3, h: 1.86, el: .24, rim: NM.y + .74, up: 1 },
    { id: 'canal_sand', name: '一缸河底', u: SD.u, v: SD.b, ru: 1.0, rv: 1.1, h: 1.36, el: .28, rim: SD.y + .52, up: 1 },
    { id: 'canal_fish', name: '一缸鱼', u: FT.u, v: FT.b, ru: 1.0, rv: 1.2, h: 1.46, el: .26, rim: FT.y + .58, up: 1 },
    { id: 'canal_shell', name: '木台上的大贝壳', u: TB.u, v: TB.b - .22, ru: .9, rv: 1.5, h: 2.1, rim: TY },
    { id: 'canal_dam', name: '切开的小坝', u: DM.u, v: DM.b, ru: 1.2, rv: 1.6, h: 2.0, el: .24, rim: DM.y + .78, up: 1 }],
  *build(g, h, w, c) {
    /* 地名牌 */
    { const [x, z] = XZ(NM.u, c + NM.b); h.in(x, 0, z, YAW); for (const e of [-1, 1]) h.in(e * .50, NM.y - .1, -.05).box(.07, 1.52, .07, m([128, 104, 80], [98, 80, 62]), SP * 2).out(); h.out(); }
    for (const [s, Y] of BOARD) yield* slab(h, NM.u, c + NM.b, [-BW, BW, NM.y + Y - BH, NM.y + Y + BH], .05, (x, y0) => { const y = y0 - NM.y - Y; if (ink(s, x, y)) return [58, 46, 38]; const e = Math.min(BW - Math.abs(x), BH - Math.abs(y)); return e < .016 ? [138, 108, 76] : mix([224, 206, 170], [202, 180, 140], noise(x * 3, y * 26 + Y * 9, 2)); });
    capped(w, NM.u, c + NM.b, 0, BW, .06, NM.y + 1.39); yield;
    /* 一缸河底 */
    yield* slab(h, SD.u, c + SD.b, [-SD.W, SD.W, SD.y, SD.y + .92], .34, (x, y) => { const Y = y - SD.y, q = SF(x); if (Y > q) return wat(x, y, (.92 - Y) / .46); const n = noise(x * 20, Y * 20, 3); return Y < .07 ? peb(x, y, .06) : mix([176, 156, 118], [138, 120, 88], n); }, { top: () => [156, 206, 202] }); frame(h, SD.u, c + SD.b, 0, SD.W, .35, SD.y - .02, SD.y + .94); yield;
    /* 一缸鱼 */
    yield* slab(h, FT.u, c + FT.b, [-FT.W, FT.W, FT.y, FT.y + 1.06], .34, (x, y) => { const Y = y - FT.y; return Y < .12 + .02 * Math.sin(x * 6) ? peb(x, y, .06) : wat(x, y, (1.06 - Y) / .94); }, { top: () => [156, 206, 202] }); frame(h, FT.u, c + FT.b, 0, FT.W, .35, FT.y - .02, FT.y + 1.08); yield;
    /* 木台：左边一只大壳，右边两条水槽 */
    { const [x, z] = XZ(TB.u, c + TB.b); h.in(x, TY - .20, z, YAW); for (let i = 0; i < 10; i++) h.in(0, 0, -.60 + i * .133).box(2.36, .14, .12, m(mix([176, 140, 98], [146, 114, 78], hash(i, 5))), .026).out();
      for (const [x0, x1] of [[.12, .60], [.68, 1.16]]) pz(h, SP * 1.5, [x0, x1, -.58, .60], (a, b) => { const e = Math.min(a - x0, x1 - a, b + .58, .60 - b); return e < .022 ? [78, 116, 178, .075] : e < .045 ? [246, 248, 246, .04] : [...mix([196, 178, 138], [164, 146, 110], noise(a * 16, 1, b * 16)), 0]; }, .165);
      pz(h, SP * 1.5, [-1.14, .02, -.50, .50], (a, b) => { const e = Math.min(a + 1.14, .02 - a, b + .5, .5 - b); return e < .02 ? [176, 84, 66, 0] : [...mix([206, 96, 74], [190, 84, 66], noise(a * 30, 1, b * 30)), 0]; }, .165); h.out(); } yield;
    /* 切开的小坝：不动的底子、下游、右边的水泥桩和一小条地 */
    yield* slab(h, DM.u, c + DM.b, [-DM.W, DM.W, DM.y, DM.y + .34], .36, (x, y) => { const Y = y - DM.y; if (x < .06) return Y < .20 ? peb(x, y, .07) : null; const q = .15 + .03 * noise(x * 4, 1, 2); return x > .92 ? soil(x, y, .34 - Y) : Y < q ? peb(x, y, .07) : Y < .28 ? wat(x, y, (.28 - Y) / .12) : null; }, { top: x => x > .92 ? [134, 110, 78] : [156, 206, 202] });
    broad(h, w, DM.u - .24, c + DM.b - 1.12, 1.30, 'alder', { force: 1, free: 1, y: DM.y - .06, r: .040, crown: .40, n: 6, thick: 1.1, lean: [0, .10] });
    { const [x, z] = XZ(DM.u - .06, c + DM.b); h.in(x, DM.y, z, YAW); line(h, [[-1.06, .98, 0], [-.80, .97, .03], [-.50, .92, .05]], .017, [128, 116, 104], .02); h.in(1.08, .30, -.06).box(.11, .52, .11, m(COL.conc), SP * 2).out(); h.out();
      w.when(MD(4, 26), 10 / 15); for (let i = 0; i < 14; i++) { const [X, Zz] = XZ(DM.u - .05 - .06 * (i % 5), c + DM.b + .95 + .022 * i); tuft(w, X, Zz, .12, 4, [[116, 160, 60], [196, 208, 100]], .3, .012, { y: DM.y + .34 }); } w.when(); } yield;
  }
});
export const notes = [
  ['canal_name', '名字里的贝', '三块地名牌，找出跟贝有关的字，一个一个点亮', '沼貝的貝，美唄右半边的貝，沼東的沼，都亮了。亮一个，牌子旁边就冒出一只黑壳的贝。', '美唄（びばい）从阿伊努语的ピパオイ来，意思是有贝的地方。1906 年设村时照意思写成沼貝，1926 年才改叫美唄。是哪种贝没有定论，有的写川真珠贝，有的写另一种河蚌。学校 1918 年改叫沼东，像是沼贝东边的意思，这一句是推想。'],
  ['canal_two', '错开的日子', '两只贝，两条鱼。把日子从五月初慢慢拨到八月中，看哪只贝先动', '五月中，右边小的先喷出一团白点，全冲着白点鲑去。大的一直等到七月底，才把白点撒向樱鳟。', '白点是贝的幼体，要在鱼鳃上住一阵才长得成。川真珠贝（カワシンジュガイ）认樱鳟，小川真珠贝（コガタカワシンジュガイ）认白点鲑，北海道的两处调查差了两个多月。白点放大了一百多倍。这道渠是画的，渠里有没有这两种贝没有查到。'],
  ['canal_gill', '鳃上的搭车客', '手指在樱鳟的鳃盖上停一会儿，往里看', '镜子里一排红红的鳃丝，丝尖上夹着小白点。每一粒都是合着的两片小壳。', '川真珠贝的幼体只有 50 到 60 微米，碰上鳃就夹住，鳃再把它包起来。道央一条河里查过 77 条樱鳟，一半多带着，多半只有 1 粒，最多的一条有 2,093 粒。镜子里放大了五百倍上下，数目是示意的。'],
  ['canal_buried', '沙子底下还有', '先数沙面上露出几只，再用手指来回拨，把前头的沙拨开', '露在外头的只有四只。沙子拨开，底下还埋着六只，有的整个躺在石头边上。', '道央一条贝很多的河里，从水面上看得见的只占四成，其余全埋着。另一条贝很少的河正好反过来，一只不落都露在外头，而且大约十六年没有添过小贝。小贝多半埋在沙里，看不见小贝不等于没有。十只是照比例画的。'],
  ['canal_rings', '一年一圈', '手指从壳的左边慢慢划到右边，一圈一圈往外数。划快了会数乱', '划过一圈亮一圈，旁边的数跟着往上加。越靠边，圈挤得越密。', '有人给 48 只贝做了记号放回河里，隔一年再看，38 只正好多了一圈。剩下的多半是八厘米以上的老贝，圈太挤，读不清。日本的淡水贝里，查到最老的一只有 79 年，这是转述的。这只壳画了二十圈，放大了八倍。'],
  ['canal_leaf', '贝留下的落叶', '两条水槽，左边有贝，右边没有。各点一下，放落叶下来', '有贝的那条，叶子卡在贝中间堆了起来，一只蛙钻进去。没有贝的那条，叶子大半冲走了。', '北海道东部一条沙底的小河，2015 年八月到十一月底，把几段河里的贝全拿走。那几段积下的落叶堆少了，钻在叶堆里过冬的虾夷赤蛙（エゾアカガエル）也少了。用水槽来演是示意，叶子和蛙都没有按比例。'],
  ['canal_dam', '切低一截', '从坝顶往下划，把这道坝切低一截', '坝矮了，后头存着的水和沙跟着低下去。底下那条鱼一跃，过了坝，往上游去了。', '北海道的小防砂坝有三万五千座以上。三条溪改过坝，修鱼道或者切低，白点鲑和樱鳟在上游都多了，最久的一处过了十年还有效。有一座只切了半米宽的口子，被漂来的木头堵住，鱼又少了。真的工程要做很久，这里压成几秒。'],
  ['canal_wag', '两只鹡鸰', '坝顶站着两只长尾巴的鸟。手指跟住黄肚皮的那只，看它去哪儿', '黄肚皮的灰鹡鸰飞进林子，停在枝上点尾巴。黑白的那只飞去另一头，落在地边的水泥桩上。', '北海道一千多条调查路上，灰鹡鸰（キセキレイ）在混交林的路上有 58% 碰得到，农田只有 10%。白鹡鸰（ハクセキレイ）反过来，农田 87%，森林 6%，还都在坝和水库堤一带。两种在北海道都是夏天的鸟，白的有少数在城里过冬。']
];
/* ---------- 动起来 ---------- */
export function* life(L) {
  /* 地名 */
  act(L, { key: 'canal_name', pid: 'canal_name', mode: 'count', name: '地名牌', at: [NM.u + .03, NM.b], y: NM.y, h: .78, r: 1.0, near: .20, sec: 1.6, P: [[.20, .02, 1.20], [.25, .02, .78], [-.20, .02, .36]],
    make(c, g) { c.g = BOARD.map(([s, Y], n) => { const [e, i0] = GOLDK[n], o = grp(g, 0, Y, .012); glowing(L, o, q => { for (let i = i0; i < 16; i++) for (let j = 0; j < 16; j++) if (bit(s[e], i, j)) for (const a of [.25, .75]) for (const b of [.25, .75]) q.push((e ? .025 : -.375) + (i + a) * DOT, .176 - (j + b) * DOT, 0, 0, 0, 1, 1, 0, 0, DOT * .3, DOT * .3, 255, 196, 72, 0, B, 0); }, .95); const M = grp(g, n === 2 ? -.68 : .68, Y - .02, .02); mus(L, M, .36); return { o, M }; }); },
    frame(c, E, k) { c.g.forEach(({ o, M }, i) => { const on = (c.hit || 0) >> i & 1 || k >= .999; M.a = clamp((M.a || 0) + (on ? E.dt * 2.4 : -E.dt * 3)); show(o, on); show(M, M.a > .02); M.scale.setScalar(Math.max(.02, M.a * (1 + .18 * Math.sin(M.a * 3.14)))); M.rotation.z = .12 * Math.sin(E.t * 1.6 + i); }); } }); yield;
  /* 河底 */
  act(L, { key: 'canal_buried', pid: 'canal_sand', mode: 'rub', len: 1.5, name: '河底的沙', at: [SD.u + .03, SD.b], y: SD.y, h: .30, r: .62,
    make(c, g) {
      const s = .27; CLAM.forEach(([x, d, a], i) => { const M = grp(g, x, SF(x) + d - s * .48, .035); M.rotation.z = a; mus(L, M, s * (i > 5 ? .82 : 1), i % 3 ? [62, 54, 50] : [82, 68, 54]); });
      const P = []; for (let x = -SD.W + .012; x < SD.W; x += .0175) for (let y = .012; y < .56; y += .0175) if (y < SF(x) + .006) P.push([x, y, noise(x * 5, y * 5, 7) * .8 + Math.abs(x) * .35 + (y < .10 ? -.5 : 0)]); P.sort((a, b) => b[2] - a[2]);
      c.s = reveal(part(L, g, q => { for (const [x, y] of P) { const n = noise(x * 20, y * 20, 3); q.push(x, y, .095, 0, .1, 1, 1, 0, 0, .0135, .0135, ...mix([188, 166, 124], [146, 126, 92], n), 0, B, 0); } }, 8192), .05); c.fl = runs(L, g, 7, [-.6, .6], [.62, .86], .02); },
    frame(c, E, k) { c.s(1 - .86 * seg(k, 0, 1)); c.fl.go(E, .25); } }); yield;
  /* 一缸鱼 */
  const F = {}, Y0 = FT.y; act(L, { key: 'canal_two', pid: 'canal_fish', mode: 'season', name: '两只贝和两条鱼', at: [FT.u + .03, FT.b], y: Y0, h: .5, r: .95, span: [MD(5, 1), MD(8, 12)],
    make(c, g) { F.m = grp(g, -.36, .78, .07); F.mw = fish(L, F.m, .84, 'masu'); F.c = grp(g, .42, .52, .07); F.cw = fish(L, F.c, .66, 'char'); F.c.rotation.y = Math.PI; c.big = grp(g, -.60, .24, .05); mus(L, c.big, .30); c.big.rotation.z = .12; c.sm = grp(g, .66, .20, .05); mus(L, c.sm, .20, [96, 78, 56]); c.sm.rotation.z = -.12; const dot = q => { for (const [x, y] of [[0, 0], [.012, .006], [-.008, .012]]) q.push(x, y, 0, 0, .1, 1, 1, 0, 0, .0115, .0115, 255, 252, 236, 0, B, 0); }; c.a = Array.from({ length: 26 }, (_, i) => { const o = grp(g); glowing(L, o, dot, .7); o.i = i; o.f = (i * .7549) % 1; o.e = (i * .5698 + .2) % 1; return o; }); },
    frame(c, E, k) {
      const D = E.dial, a = sm(MD(5, 10), MD(5, 18), D) * sm(MD(6, 20), MD(6, 5), D), b = sm(MD(7, 18), MD(7, 28), D) * sm(MD(9, 8), MD(8, 24), D); F.mw.go(E.t, .7); F.cw.go(E.t + 1, .7); F.m.position.y = .78 + .012 * Math.sin(E.t); F.c.position.y = .52 + .012 * Math.sin(E.t * 1.2 + 1); c.big.scale.x = 1 + .10 * b * Math.sin(E.t * 5); c.sm.scale.x = 1 + .12 * a * Math.sin(E.t * 5);
      for (const o of c.a) { const s = o.i % 2, on = s ? a : b, t = (E.t * .22 + o.f) % 1, q = 1 - (1 - t) ** 2, [x0, y0, x1, y1] = s ? [.66, .31, .23, .52] : [-.60, .40, -.13, .78]; show(o, o.i / 26 < on); const w = .16 * Math.sin(q * 3.14); o.position.set(lerp(x0, x1, q) + (o.e - .5) * w, lerp(y0, y1, q) + (o.f - .5) * w * 1.2, .16); }
    } }); yield;
  act(L, { key: 'canal_gill', pid: 'canal_fish', mode: 'hold', name: '樱鳟的鳃盖', at: [FT.u + .06, FT.b - .14], y: Y0 + .78, h: 0, r: .16, sec: 3, dial: [MD(7, 26), MD(9, 20)], no: '川真珠贝的幼体七月下旬才放出来，拨到八月。', lens: { R: .28, dx: .60, dy: .02, D: .4, col: [92, 44, 44], make(g, c) {
      inLens(L, g, q => { q.line([[-.24, .16], [0, .20], [.24, .16]], .022, [236, 206, 190], .002); for (let i = 0; i < 9; i++) { const x = -.20 + .05 * i, b = -.15 + .03 * Math.sin(i * 1.3); q.line([[x, .18], [x + .004, b]], .015, i % 2 ? [226, 92, 86] : [204, 72, 70], .004); for (let y = .13; y > b + .02; y -= .032) q.line([[x - .020, y], [x + .020, y]], .0065, [246, 146, 130], .006); } });
      c.v = [[-.15, -.12], [-.05, -.10], [.05, -.14], [.15, -.10], [-.10, .02], [.10, .00]].map(([x, y]) => { const o = grp(g, x, y, .012); o.x = x; o.y = y; o.r = []; for (const e of [-1, 1]) { const r = grp(o); inLens(L, r, q => { q.blob(e * .013, 0, .015, .027, [250, 244, 220], 0, .007); q.line([[e * .004, -.020], [e * .002, .020]], .005, [170, 146, 110], .004); }); r.e = e; o.r.push(r); } return o; }); } },
    make(c, g) { c.d = grp(g, .02, 0, .072); part(L, c.d, q => { for (let i = 0; i < 7; i++) q.push(.022 * Math.sin(i * 2.1), -.05 + .016 * i, 0, 0, .1, 1, 1, 0, 0, .0115, .0115, 252, 246, 226, 0, B, 0); }, 32); },
    frame(c, E, k) { show(c.d, k > .15); c.v.forEach((o, i) => { const f = seg(k, .12 * i, .12 * i + .28); show(o, k > .12 * i + .01); o.position.set(o.x + .10 * (1 - f) * (i % 2 ? 1 : -1), o.y - .12 * (1 - f), .012); for (const r of o.r) r.rotation.z = -r.e * .55 * (1 - seg(k, .12 * i + .22, .12 * i + .36)); }); } }); yield;
  /* 大贝壳 */
  const SX = -.56, UX = -.30, NR = 20, SL = .50, sh = (x, z) => ((x - SX) / SL) ** 2 + (z / .245) ** 2, ringAt = (x, z) => { const dx = (x - SX) / SL - UX, dz = z / .245, n = Math.hypot(dx, dz); if (n < 1e-4) return 0; const p = UX * dx / n; return n / (-p + Math.sqrt(Math.max(0, p * p + 1 - UX * UX))); }, RT = i => 1 - Math.pow(1 - i / NR, 1.55);
  act(L, { key: 'canal_rings', pid: 'canal_shell', mode: 'slow', name: '壳上的圈', at: [TB.u, TB.b + SX], y: TY + .04, h: .02, r: .5, long: .42, max: .6, fast: '慢一点，圈数乱了', rest: 6,
    make(c, g) { const col = (x, z) => { const q = sh(x, z); if (q > 1) return null; const r = ringAt(x, z), y = .085 * Math.sqrt(1 - q); let i = 0; while (i < NR && RT(i) < r) i++; const e = Math.abs(r - RT(i)) < .010 + .010 * (1 - r); return [...(r < .13 ? [222, 208, 180] : e ? [30, 26, 24] : dk(mix([104, 84, 64], [62, 54, 50], sm(.1, .8, r)), .9 + .2 * noise(x * 14, 1, z * 14))), y]; }; part(L, g, q => { pz(q, SP, [SX - SL, SX + SL, -.29, .29], col); pz(q, SP, [SX - SL, SX + SL, -.29, .29], (x, z) => sh(x, z) < 1 ? [70, 60, 52, -.03] : null); }, 8192);
      c.r = Array.from({ length: NR }, (_, i) => { const o = grp(g), R = RT(i + 1) * .985; glowing(L, o, q => { const N = Math.round(30 + 110 * R); for (let j = 0; j < N; j++) { const a = j / N * TAU, C0 = Math.cos(a), S0 = Math.sin(a), p = UX * C0, r = (-p + Math.sqrt(p * p + 1 - UX * UX)) * R, x = SX + (UX + r * C0) * SL, z = r * S0 * .245; q.push(x, .096 * Math.sqrt(Math.max(0, 1 - sh(x, z))) + .012, z, 0, 1, 0, 1, 0, 0, .0085, .0085, 255, 206, 96, 0, B, 0); } }, .95); return o; }); c.card = card(L, g, 2, SX + .36, .03, .40, .14, .6); },
    frame(c, E, k) { const n = Math.round(k * NR); c.card.set(n); c.r.forEach((o, i) => show(o, i < n && (i % 2 === 1 || i === n - 1))); } }); yield;
  /* 两条水槽 */
  const LS = .15, trough = (g, on) => { if (on) [[-.13, .02, .4], [.02, .12, -.3], [.14, -.02, .2], [-.05, -.10, -.1], [.10, .24, .5]].forEach(([x, z, a]) => { const M = grp(g, x, .05, z); M.rotation.set(-.35, a, a * .4); mus(L, M, .19); }); const lf = Array.from({ length: 16 }, (_, i) => { const o = grp(g); part(L, o, q => pz(q, SP, [-LS * .6, LS * .6, -LS * .6, LS * .6], (x, z) => { const e = leafAt(i % 4, x, z, LS); return e && [...(i % 4 ? e : [150, 116, 66]), 0]; }), 256); o.i = i; o.f = (i * .618) % 1; o.x = -.15 + .30 * ((i * .7549) % 1); return o; }); const fl = kids(L, g, 7, q => pz(q, SP, [-SP / 2, SP / 2, -.05, .05], () => [232, 244, 240, 0]), 16); return { lf, fl }; };
  const tr = (e, E, k, on) => { for (const o of e.lf) { const t0 = o.i * .035, f = clamp((k - t0) / .45), stay = on ? o.i % 8 !== 7 : o.i % 8 === 7, zt = on ? -.12 + .22 * o.f : .20 + .2 * o.f, z0 = lerp(-.50, .62, f), at = stay && z0 > zt; show(o, k > t0 && (at || z0 < .52)); o.position.set(o.x * (on && stay ? .75 : 1), at ? .035 + (on ? .012 * o.i : 0) : .10, at ? zt : z0); o.rotation.y = o.i * 1.7 + (at ? 0 : E.t * .8); } for (const o of e.fl) { const f = (E.t * (on ? .22 : .42) + o.f) % 1; o.position.set(-.16 + .32 * o.e, .10, lerp(-.48, .50, f)); show(o, 1); } };
  act(L, { key: 'canal_leaf', pid: 'canal_shell', mode: 'pair', name: '有贝的水槽', name2: '没有贝的水槽', at: [TB.u, TB.b + .36], y: TY - .03, h: .06, r: .26, at2: [TB.u, TB.b + .92], y2: TY - .03, h2: .06, r2: .26, sec: 4, dial: [MD(10, 8), MD(12, 1)], no: '要等叶子落下来，拨到十月底。',
    make(c, g) { c.T = trough(g, 1); c.fr = grp(g); c.fr.add(frog(L, .26)); }, make2(c, g) { c.T = trough(g, 0); },
    frame(c, E) { tr(c.T, E, c.ka, 1); tr(c.two.T, E, c.kb, 0); const f = seg(c.ka, .74, .97); show(c.fr, c.ka > .72); c.fr.position.set(.0, .24 * Math.sin(f * 3.14) + .07, lerp(.50, .16, f)); c.fr.rotation.y = Math.PI - .4 * f; } }); yield;
  /* 坝 */
  const H = {}, TOP = .74, LOW = .40; act(L, { key: 'canal_dam', pid: 'canal_dam', mode: 'strokedown', long: .30, name: '坝', at: [DM.u + .03, DM.b], y: DM.y + .56, h: 0, r: .5, rest: 7, dial: [MD(4, 18), MD(12, 1)], no: '雪把它盖住了，拨到四月底以后再看。',
    make(c, g) { const base = c.base = -.56; H.b = grp(g, 0, base, -.045); part(L, H.b, q => { px(q, SP, [-DM.W, -.06, .02, TOP], (x, y) => { const s = TOP - .12 + .02 * Math.sin(x * 7); return y > s ? wat(x, y, (TOP - y) / .12) : y > s - .10 ? peb(x, y, .05) : mix([176, 156, 118], [132, 114, 84], noise(x * 9, y * 22, 3)); }); pz(q, SP * 2, [-DM.W, -.06, -.31, 0], () => [156, 206, 202, 0], TOP); }, 8192);
      H.d = grp(g, 0, base, -.02); part(L, H.d, q => { px(q, SP, [-.07, .07, .02, TOP + .03], (x, y) => dk(COL.conc, .82 + .22 * noise(x * 14, y * 14, 3))); pz(q, SP * 2, [-.07, .07, -.33, 0], () => [...COL.conc, 0], TOP + .03); for (let z = -.33; z < 0; z += .022) for (let y = .30; y < TOP + .03; y += .022) q.push(.07, y, z, 1, 0, 0, 0, 0, 1, .017, .017, ...dk(COL.conc, .78), 0, B, 0); }, 4096);
      c.w = kids(L, g, 20, q => px(q, SP, [-SP, SP, -.03, .03], () => [232, 246, 244]), 16); c.f = grp(g); c.fw = fish(L, c.f, .34, 'masu'); c.up = runs(L, g, 6, [-1.2, -.1], [0, .01], .02); c.dn = runs(L, g, 6, [.12, .88], [base + .24, base + .27], .02); },
    frame(c, E, k) { const lo = (TOP - LOW) * seg(k, 0, .7), top = TOP - lo + c.base; H.b.position.y = c.base - lo; H.d.position.y = c.base - lo; H.top = TOP - lo; for (const o of c.w) { const f = (E.t * (.8 + .3 * o.e) + o.f) % 1; o.position.set(.10 + .05 * f, lerp(top + .02, c.base + .28, f), -.30 + .30 * o.e); } c.up.go(E, .25); for (const o of c.up) o.position.y = top - .03 - .05 * o.e; c.dn.go(E, .35);
      const j = seg(k, .74, .90), s = seg(k, .88, 1), x = j <= 0 ? .52 + .16 * Math.sin(E.t * .8) : lerp(lerp(.45, -.18, j), -.85, s), y = j <= 0 ? c.base + .22 : lerp(c.base + .22, top - .06, j) + .26 * Math.sin(j * 3.14); c.f.position.set(x, y, .05); c.f.rotation.y = Math.PI; c.f.rotation.z = j > 0 && j < 1 ? lerp(-.8, .5, j) : 0; c.fw.go(E.t * (j > 0 ? 2 : 1), 1); } }); yield;
  /* 鹡鸰 */
  const PT = t => { const f = seg(t / 3.0, .12, .80); return [lerp(-.03, -.80, f), .04, lerp((H.top || TOP) + .05, .985, f) + .16 * Math.sin(f * 3.14)]; };
  act(L, { key: 'canal_wag', pid: 'canal_dam', mode: 'follow', name: '黄肚皮的鸟', at: [DM.u - .06, DM.b], y: DM.y, h: .8, r: .7, near: .19, sec: 3.4, T: PT, dial: [MD(4, 25), MD(9, 20)], show: [MD(4, 18), MD(10, 5)], no: '它们回南边去了，拨到五六月。',
    make(c, g) { c.a = grp(g); c.aw = wag(L, c.a, 'gray', .0105); c.b = grp(g); c.bw = wag(L, c.b, 'white', .0105); c.ca = card(L, g, 2, -.36, 1.28, .04, .12, .1); c.cb = card(L, g, 2, .74, .94, .04, .12, .1, [236, 240, 244]); },
    frame(c, E, k) { const t = c.force !== undefined ? c.force * 3.2 : (c.ft || 0), q = PT(t), f = seg(t / 3, .12, .80), fl = f > .01 && f < .99; c.a.position.set(q[0], q[2], q[1]); c.a.rotation.y = f > .01 ? Math.PI : 0; c.aw.fly(fl, E.t); if (!fl) c.aw.bob(E.t); const u = seg(t / 3, .30, .95), f2 = u > .01 && u < .99; c.b.position.set(lerp(.06, 1.08, u), lerp((H.top || TOP) + .05, .84, u) + .22 * Math.sin(u * 3.14), lerp(-.16, .0, u)); c.bw.fly(f2, E.t + 1); if (!f2) c.bw.bob(E.t + .6); c.ca.set(k > .95 ? 58 : ''); c.cb.set(k > .95 ? 87 : ''); } }); yield;
}
