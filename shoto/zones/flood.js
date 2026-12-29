// 一楼：淹了的教室。照实景照片摆：木地板塌在水里，有洞；几副锈铁架，一张倒着的课桌，靠墙的锈铁门，绿格子柜，一个木格子架，漂着的木板和掉下来的木条。
// 柜顶的玻璃缸、木门上的白盘子是搬进来的，看小鲵和蝌蚪用；它们只在四月中到八月初摆出来。
import { zone, C, XZ, YAW, MD, bx, rr, rnd, noise, fbm, clamp, lerp, mix, sm, plank, pol, hallR, at as pa, F1 } from '../base.js';
import { put as cell } from '../school.js';
import { act, deco } from '../life/tool.js';
import { grp, show, seg, wave, line, put, dk, hash, vx, bits, card, ring, inLens, beads, salam, tadp, nym, vat, dish } from '../life/flood.js';
const KZ = 3, YS = .68, W0 = v => -6.2 + .1 * (v + 7), TW = -.0997; // 柜子靠的那面墙在 u = W0(v)，比横着的线斜一点点；柜顶在 YS
const IRON = [160, 88, 56], IRON2 = [112, 64, 48], WOOD = [158, 126, 88], GREY = [146, 134, 114];
const SEASON = { dial: [.29, .60], show: [.275, .615], no: '蝌蚪和小鲵的幼体春天才有，拨到五月。' };
// 塌下去的洞：[u, v, 半长, 半宽]
const HOLE = [[-3.55, 1.75, .55, .80], [1.95, 1.95, .75, .60], [1.7, -4.1, .8, .7], [-1.35, -1.75, .60, .75]];
const hole = (u, v) => { let q = -9; for (const [a, b, p, r] of HOLE) q = Math.max(q, 1 - Math.hypot((u - a) / p, (v - b) / r)); return q + (noise(u * 2.6, 3, v * 2.6) - .5) * .34; };
const room = (u, v) => { const [r, a] = pol(u, v); return r > hallR(a) + .35 && a > -18 && a < 135; };
const DOOR = { u: -.80, b: .95 }, HEAP = { u: -2.75, b: 3.35 };
/* ---------- 不动的摆设 ---------- */
const chair = (q, c = IRON, W = .19, D = .18, S = .42, H = .80, r = .021) => { for (const x of [-W, W]) { line(q, [[x, 0, D], [x, S, D * .95]], r, c, .03); line(q, [[x, 0, -D * 1.15], [x, S, -D], [x * .96, H, -D * 1.3]], r, c, .03); line(q, [[x, S, D], [x, S, -D]], r, c, .03); line(q, [[x, .13, D], [x, .13, -D * 1.1]], r, dk(c, .8), .03); } for (const [y, z] of [[S, D], [S, -D], [H, -D * 1.3], [H - .17, -D * 1.22]]) line(q, [[-W, y, z], [W, y, z]], r, c, .03); };
const desk = (q, top, c = IRON, W = .30, D = .20, H = .66, r = .021) => { for (const x of [-W, W]) { for (const z of [-D, D]) line(q, [[x, 0, z], [x, H, z]], r, c, .03); line(q, [[x, .09, -D], [x, .09, D]], r, dk(c, .8), .03); line(q, [[x, H, -D], [x, H, D]], r, c, .03); line(q, [[x, H - .16, -D], [x, H - .16, D]], r, dk(c, .85), .03); } for (const z of [-D, D]) { line(q, [[-W, H, z], [W, H, z]], r, c, .03); line(q, [[-W, H - .16, z], [W, H - .16, z]], r, dk(c, .85), .03); } line(q, [[-W, .09, -D], [W, .09, -D]], r, dk(c, .8), .03); if (top) bx(q, 0, H + .02, 0, W * 2 + .10, .05, D * 2 + .10, [176, 140, 96], .036); };
// 一块立着的板：f(x, y) 给颜色
const plate = (h, x0, x1, y0, y1, f, z = 0, sp = .026) => { for (let x = x0 + sp / 2; x < x1; x += sp) for (let y = y0 + sp / 2; y < y1; y += sp) { const c = f(x, y); if (c) h.push(x, y, z, 0, .1, 1, 1, 0, 0, sp * .9, sp * .9, c[0], c[1], c[2], 0, 0, 0); } };
// 靠着的铁门：锈成褐红，剩几块绿松石色的漆
const slabDoor = (h, u, v, ry, lean, W, H, s, left = .5) => { const [x, z] = XZ(u, v), f = (a, b) => { const e = Math.min(W / 2 - Math.abs(a), b, H - b), n = fbm(a * 2.4 + s, 3, b * 1.9), k = noise(a * 9 + s, 5, b * 7); let c = mix(IRON, IRON2, sm(.35, .65, k)); if (n > 1 - left) c = mix([92, 176, 164], [126, 196, 180], k); if (e < .06) c = dk(c, .74); if (Math.abs(b - H * .52) < .03) c = dk(c, .8); if (Math.abs(a - W * .36) < .035 && Math.abs(b - H * .50) < .09) c = [58, 52, 50]; return c; }; h.in(x, F1, z, YAW + ry, -lean); for (const d of [0, -.035, -.07]) plate(h, -W / 2, W / 2, .03, H, d ? () => IRON2 : f, d); h.out(); };
// 窗上沿：A 到 D 是左间那扇锈窗框，ln 是它的长
const A = pa(14.1, 7.15), D = pa(14.1, 32.86), LN = Math.hypot(D[0] - A[0], D[1] - A[1]), DU = (D[0] - A[0]) / LN, DV = (D[1] - A[1]) / LN, NU = DV, NV = -DU, onW = (s, o = 0) => [A[0] + DU * s + NU * o, A[1] + DV * s + NV * o];
export const Z = zone('flood', '一楼', 1, KZ, {
  start: [-2.35, 1.35],
  raw: (h, x, z, u, v, b) => { if (h > -.55 || !room(u, v)) return h; const q = hole(u, v); return lerp(h, -1.24, sm(.02, .20, q)); },
  tint: (a, x, y, z, ny, u, v, b) => {
    if (y > -.4 || !room(u, v)) return a; const q = hole(u, v); if (q > .02) return mix([58, 50, 40], [30, 32, 30], sm(.02, .3, q));
    const i = Math.floor(v / .17 + 40), f = v / .17 + 40 - i, n = hash(i, Math.floor(u / 1.35 + hash(i, 2) * 3)), s = fbm(u * .8 + 3, 4, v * .8), c = f < .16 ? [66, 56, 42] : mix(mix([172, 134, 88], [122, 94, 64], n), [150, 140, 116], hash(i, 7) > .75 ? .6 : 0); return mix(c, [112, 106, 78], sm(.50, .66, s) * .9);
  },
  hard: 0,
  spots: [
    { id: 'flood_shelf', name: '柜顶的玻璃缸', u: -5.15, v: 1.56, h: 1.86, el: .28, rim: .96, up: 1, ru: .5, rv: 1.4 },
    { id: 'flood_mark', name: '墙上的水位', u: -4.85, v: 4.30, h: 1.80, el: .34, rim: .02, up: 1, ru: .5, rv: .85 },
    { id: 'flood_door', name: '漂着的木门', u: DOOR.u, v: DOOR.b - .05, h: 1.56, el: .86, rim: .14, ru: .62, rv: 1.2, move: (p, s) => { p.rim = s + .05; } },
    { id: 'flood_desk', name: '水底下的铁架', u: HEAP.u + .50, v: HEAP.b - .03, h: 1.70, el: .34, rim: -.40, dive: 1, ru: .7, rv: 1.3, stand: [1.0, 2.2] },
    { id: 'flood_spike', name: '窗上沿的白刺', u: 6.32, v: -1.20, h: 1.10, el: .20, rim: 1.92, up: 1, ru: .4, rv: .95 }],
  *build(g, h, w, c, R, S) {
    /* 塌了的地板：断茬翘着，几块斜插出水面 */
    for (let i = 0; i < 34; i++) { yield; const H = HOLE[i % HOLE.length], a = i * 2.4, u = H[0] + Math.cos(a) * H[2] * rr(.7, 1.0), b = H[1] + Math.sin(a) * H[3] * rr(.75, 1.0), l = rr(.35, .8), t = rr(-.5, .5); if (!room(u, c + b)) continue; plank(h, [u, c + b, F1 + rr(-.02, .05)], [u - Math.cos(a + t) * l, c + b - Math.sin(a + t) * l, F1 - rr(.10, .38)], rr(.11, .16), mix(WOOD, [112, 90, 64], rnd()), .04, 0); }
    for (const [u, b, y, U2, b2, y2, W] of [[-3.75, 1.55, -1.1, -3.35, 1.05, .30, .15], [-3.4, 2.15, -1.1, -2.95, 2.0, .20, .13], [2.35, 1.5, -1.1, 1.65, 1.3, .30, .14], [1.6, 2.35, -1.1, 2.1, 2.8, .22, .12], [2.2, -4.5, -1.1, 1.4, -4.75, .36, .15], [-1.6, -2.1, -1.05, -1.0, -2.45, .22, .13]]) { yield; plank(h, [u, c + b, y], [U2, c + b2, y2], W, mix(WOOD, GREY, hash(u, b)), .045, 0); }
    /* 一堆塌下来的木板，上头倒着一张课桌 */
    const Hu = HEAP.u - .35, Hb = HEAP.b - .55; for (let i = 0; i < 13; i++) { yield; const a = i * 1.1 + .3, l = rr(.40, .62), u = Hu + rr(-.15, .15), b = Hb + rr(-.18, .18), y = F1 + .03 + i * .021; plank(h, [u - Math.cos(a) * l, c + b - Math.sin(a) * l, y - .04], [u + Math.cos(a) * l, c + b + Math.sin(a) * l, y + .02], rr(.12, .17), mix(WOOD, [124, 100, 72], hash(i, 5)), .045, 0); }
    { const [x, z] = XZ(Hu, c + Hb); h.in(x, .235, z, YAW + .42, Math.PI + .08, .07); desk(h, 1); h.out(); } yield;
    /* 两把椅子、一张桌子，只剩铁架 */
    for (let i = 0; i < 6; i++) { yield; const a = i * 1.05, u = -3.75, b = -.05; plank(h, [u - Math.cos(a) * .42, c + b - Math.sin(a) * .42, F1 + .04 + i * .035], [u + Math.cos(a) * .42, c + b + Math.sin(a) * .42, F1 + .05 + i * .035], .15, mix(WOOD, GREY, hash(i, 9)), .045, 0); }
    { const [x, z] = XZ(-3.75, c - .05); h.in(x, F1 + .26, z, YAW - .45, -.10, -.16); chair(h); h.out(); } yield;
    { const [x, z] = XZ(HEAP.u + .15, c + HEAP.b + 1.05); h.in(x, F1 + .02, z, YAW - .5, -.02, .03); chair(h, mix(IRON, IRON2, .3)); h.out(); } yield;
    { const [x, z] = XZ(1.55, c + .55); h.in(x, F1 + .04, z, YAW + 1.05, .05, .06); desk(h, 0, mix(IRON, IRON2, .3)); h.out(); } yield;
    /* 靠着的铁门 */
    slabDoor(h, W0(5.62) + .44, c + 5.62, TW, .16, .86, 1.86, 2, .50); yield;
    for (const [t, H, s, l] of [[1.05, 1.9, 7, .30], [2.35, 1.72, 13, .16]]) { const f = (t + 1.41) / 6.89, u = lerp(-1.41, 5.48, f) + .543 * .40, v = lerp(-3.91, .54, f) - .84 * .40; slabDoor(h, u, c + v, Math.atan2(.84, .543), .15, .84, H, s, l); yield; }
    /* 墙上那道黑湿印：水退下去才露出来，上沿一高一低 */
    for (let v = 3.80; v < 6.7; v += .046) { yield; const top = -.315 + .085 * (Math.abs(Math.sin(v * 5.1)) - .5) + .06 * (noise(v * 3, 2, 1) - .5); for (let y = F1 + .1; y < top; y += .046) cell(h, W0(v) + .095, y, c + v, .995, 0, -.0995, mix([36, 40, 36], [58, 62, 48], noise(v * 8, y * 8, 2)), rr(.95, 1.05), .023); }
    /* 剩下的一截窗楣，底下挂着白刺，后头是锈透了的窗扇 */
    for (let s = LN - 3.35; s < LN - .02; s += .046) { yield; const pier = s > LN - .50, e = s - (LN - 3.35), lo = pier ? 1.05 : 2.17, up = 2.50 - (e < .5 ? .16 * noise(s * 9, 1, 2) + .10 * (1 - e / .5) : 0); for (const o of [-.10, -.05, 0, .05, .10]) for (let y = lo; y < up; y += .046) { if (!(Math.abs(o) > .08 || y < lo + .05 || y > up - .05 || e < .06)) continue; const [u, v] = onW(s, o), n = noise(s * 3, y * 4, 6), t = noise(s * 2, 7, y * 5), T = y > up - .05; cell(h, u, y, v, T ? 0 : NU * Math.sign(o || 1), T ? 1 : 0, NV * Math.sign(o || 1), !pier && y < 2.24 ? mix([236, 236, 228], [206, 204, 192], n) : mix([176, 172, 156], [132, 130, 118], sm(.35, .7, t)), rr(.96, 1.04), .023); }
      if (!pier && e > .16) for (let y = 1.66 + .10 * noise(s * 5, 3, 1); y < 2.17; y += .046) { const [u, v] = onW(s, -.09), n = noise(s * 7, y * 7, 4), bar = Math.abs((s * 1.6) % 1 - .5) < .05 || y > 2.10 || Math.abs(y - 1.90) < .03; cell(h, u, y, v, NU, 0, NV, bar ? [128, 70, 48] : mix([74, 50, 44], [98, 60, 46], sm(.3, .7, n)), rr(.95, 1.05), .023); } }
  }
});
export const notes = [
  ['flood_beat', '一秒拨十下', '手指压着上面那片小薄片来回拨，别停', '薄片抖起来，水一圈圈推到小鲵身上。日子往后数，它的头一点点变宽。下面没人拨的那条，头还是窄的。', '北海道大学的人在杯子里装了四片 2 乘 10 毫米的塑料片，一秒摆十下，摆一秒半，歇二十秒。十条刚孵的虾夷小鲵（エゾサンショウウオ）有六条长成宽头，不摆的十条一条也没有。和真蝌蚪养在一起，多半头一周里就变。它认的是水的抖动，像蝌蚪在甩尾巴。卵采自札幌附近，是在屋里做的。这里只画了一片，放大了四十倍。'],
  ['flood_puff', '蝌蚪鼓成球', '点一下左缸里的小鲵，夹起来，放进右边蝌蚪的缸里', '蝌蚪一天比一天圆，到第八天鼓得最足。小鲵一捞走，它又慢慢瘪回去。', '虾夷赤蛙（エゾアカガエル）的蝌蚪和小鲵待在一起，四天内开始鼓，八到十天最鼓。皮底下存的是水，那层从不到十分之一毫米厚到一毫米多。得挨得很近才会鼓，隔远了没用。身子一大，小鲵的嘴就包不住了。镜子里是皮的切面，颜色是示意。'],
  ['flood_dash', '谁窜得最快', '手指从左往右快快扫过长玻璃槽，扫两下，吓它们一跳', '三条一齐往右窜。最上面那条尾巴最高，窜得最远。鼓身子的排第二，普通的落在最后。', '和蜻蜓的稚虫养在一起，蝌蚪不鼓身子，只把尾鳍长高。稚虫是伸出钩子来夹的，逃得快才有用。鼓身子的也长了高尾鳍，可是身子大，水拖着它。北海道的蝌蚪，养了十二天再比起步的快慢。画的远近只表示名次。左边盒子里是和它们养在一起的天敌。'],
  ['flood_size', '谁吞得下谁', '按住铜卡尺，慢慢往右拖，一条一条量过去', '小个子的嘴宽 5.7 毫米，蝌蚪的身子宽 7.7 毫米，大个子的嘴宽 9.7 毫米。小个子扑上去咬不住，大个子一口吞了。', '这是北大天塩研究林一口水池里量的。小鲵的嘴是试验第三十四天，挑每个围笼里最大的那条量，再取平均。蝌蚪是刚放进去时量的。大个子是吃了自己的同伴才长大的。小鲵吃东西靠整个吞，嘴比猎物窄就没办法。谁吞得下谁，是照这三个数推的。三条都放大十二倍，互相的比例是真的。'],
  ['flood_drip', '化不掉的冰柱', '手指停在右边最长那根白刺的尖上，等一等', '左边那根真的冰柱滴着水，一会儿就没了。白刺一点没动。', '2014 年 5 月 4 日有人拍到，这栋楼一楼的窗上沿挂着四簇白刺，最长的约十厘米。那天附近气象站平均 8.5 度，不会是冰。多半是水从水泥里带出来的石灰，一滴一滴留下的。这是看照片推的，没有人取下来化验过。冰柱是画来比的，都放大了三倍。'],
  ['flood_mark', '一年退掉半米多', '守着那根水尺，把日子从四月下旬慢慢拨到九月上旬', '水从九十厘米一路退到三十厘米。墙上露出一道黑印，上沿一高一低，像一排山头。', '照片里能看出来，四月雪化时水最深，夏末最浅。深浅是照墙裙露出多少估的，差十五厘米上下，没有人拿尺子量过。黑印在水面以上约二十厘米。是水顺着墙爬上去的，还是水高的时候留下的，看照片分不出来。'],
  ['flood_poke', '外头软里头硬', '按住钝针往旧木板里压，压到底再松手', '头两厘米像压进豆腐，再往里就压不动了。松开手，留下一个黑洞，飘起一团碎末。', '泡在水里的木头缺氧，能啃它的多半只剩细菌，啃得很慢，从外往里。瑞典哥德堡挖出九根老房子的木桩，最烂的是外面一到三厘米，里头大多还好。他们又往八处地下水里放了九十块试木，埋得越深烂得越慢。这栋楼的地板没有人扎过，这块木头照那边画，放大了三倍多。'],
  ['flood_rust', '铁腿上的疙瘩', '往铁腿的疙瘩上敲三下，一下一层', '第一下掉了黄褐的皮，第二下裂开黑色的硬壳，第三下露出松松的橙色芯子，铁上咬了一个坑。', '淡水里的铁不长倒挂的锈冰柱，长的是锈疙瘩。有人拿沉船比过，锈冰柱只在海里有。德国哈弗尔河的钢板桩上，疙瘩里一层套一层，有小洞和过道，住满细菌。照片里这栋楼的一楼有几副生锈的铁架，上头长没长疙瘩看不清，这个是画的，放大了好几倍。']
];
const ICE0 = MD(3, 30), ICE1 = MD(12, 14), icy = d => Math.max(1 - sm(ICE0 - .012, ICE0 + .012, d), sm(ICE1 - .012, ICE1 + .012, d)), flo = E => lerp(E.sea + .02, .045, icy(E.dial));
const grain = (x, z, i, c) => { const n = noise(x * 5 + i, 2, z * 34); return n > .64 ? dk(c, .76) : n < .22 ? mix(c, [240, 220, 180], .22) : c; };
export function* life(L) {
  /* ---------- 漂着的：木板、木条、木格子架、小册子、秋天的叶子 ---------- */
  const float = (pid, at, i, f, y = 0) => deco(L, pid, at, (g, d) => { const o = grp(g); f(o); d.tick = E => { d.root.position.y = Math.max(flo(E), F1 + .05) + y + .006 * Math.sin(E.t * .7 + i * 2.1) * (1 - icy(E.dial)); o.rotation.z = .010 * Math.sin(E.t * .6 + i); o.rotation.x = .008 * Math.sin(E.t * .5 + i * 1.7); }; }, 0);
  const PL = [[-4.25, .75, 1.15, .22], [-1.95, 2.05, 1.25, -.62], [.75, 5.0, 1.2, .55], [.62, 1.55, 1.15, 1.05], [-2.35, .30, .95, .95], [.75, -1.25, 1.5, .5], [-2.0, -.75, .9, -.25], [3.0, 2.75, 1.0, -.5], [-1.15, 4.95, 1.0, .9], [2.75, -5.2, 1.3, .3], [3.5, -3.2, 1.2, -.6], [3.3, .95, .9, .2]];
  for (let i = 0; i < PL.length; i++) { const [u, b, l, r] = PL[i]; float('flood_door', [u, b], i, o => { o.parent.rotation.y += r; const w = .13 + .05 * hash(i, 1), c = mix([200, 168, 120], [152, 140, 120], hash(i, 3)); vx(L, o, .02, V => V.fill([-l / 2, l / 2, -.02, .02, -w / 2, w / 2], (x, y, z) => Math.abs(x) > l / 2 - .07 * noise(z * 30, i, 2) ? null : Math.abs(Math.abs(x) - l * .42) < .012 && Math.abs(z) < .02 && y > 0 ? [92, 58, 44] : grain(x, z, i, c))); }); if (i % 3 === 2) yield; }
  for (const [u, b, l, r, i] of [[-3.05, 1.35, .75, .2, 21], [-.05, 2.45, .62, 1.25, 22], [-4.05, 2.65, .55, -.6, 23], [1.0, 2.35, .7, -.9, 24], [-1.55, 3.2, .5, .35, 25], [1.75, -.35, .66, .1, 26]]) float('flood_door', [u, b], i, o => { o.parent.rotation.y += r; vx(L, o, .02, V => V.box(-l / 2, l / 2, -.02, .02, -.02, .02, (x, y, z) => noise(x * 8, i, 1) > .7 ? [134, 98, 64] : [210, 182, 134])); }); yield;
  // 平放的木格子架
  float('flood_door', [-2.75, -1.55], 31, o => { o.parent.rotation.y += .38; vx(L, o, .02, V => { const c = [192, 154, 106]; for (const z of [-.42, -.14, .14, .42]) V.box(-.60, .60, -.02, .02, z - .02, z + .02, (x, y, e) => grain(x, e, 3, c)); for (const x of [-.58, -.30, 0, .30, .58]) V.box(x - .02, x + .02, 0, .04, -.46, .46, (a, y, e) => grain(e, a, 7, dk(c, .92))); }); }); yield;
  // 带条纹的小册子
  float('flood_door', [-1.85, -.15], 32, o => { o.parent.rotation.y += -.5; vx(L, o, .015, V => { V.box(-.18, .18, -.015, 0, -.12, .12, [216, 210, 194]); V.box(-.18, .18, 0, .015, -.12, .12, (x, y, z) => Math.abs(x) < .012 ? [150, 146, 140] : Math.floor((z + .12) / .03) % 2 ? [88, 126, 176] : [242, 238, 226]); }); }); yield;
  // 夏末到秋天漂着的黄叶
  deco(L, 'flood_door', [-1.6, 2.4], (g, d) => { const N = bits(L, g, 26, .015, V => V.fill([-.05, .05, 0, .015, -.03, .03], (x, y, z) => Math.hypot(x / .052, z / .032) < 1 ? (Math.abs(z) < .008 ? [186, 140, 56] : [232, 192, 88]) : null)); N.forEach((o, i) => { put(o, (hash(i, 1) - .5) * 6.4, 0, (hash(i, 2) - .5) * 4.4, hash(i, 5) * 6); }); d.tick = E => { d.root.position.y = E.sea + .025; const k = seg(E.dial, .66, .80) * (E.dial < ICE1 - .01 ? 1 : 0); N.forEach(o => show(o, k > hash(o.i, 9) + .02)); }; }, 0); yield;

  /* ---------- 木门当台子：框、两块芯板、把手、合页 ---------- */
  float('flood_door', [DOOR.u, DOOR.b], 40, o => { vx(L, o, .02, V => { const X = 1.14, Z = .48, st = [176, 130, 80], pn = [142, 106, 70]; V.box(-X, X, -.04, 0, -Z, Z, (x, y, z) => grain(x, z, 1, pn)); V.box(-X, X, 0, .02, -Z, Z, (x, y, z) => { const e = Math.min(X - Math.abs(x), Z - Math.abs(z)); return e < .11 || Math.abs(x + .16) < .06 ? (e < .11 && Z - Math.abs(z) < .11 ? grain(x, z, 5, st) : grain(z, x, 8, st)) : null; }); V.box(-.24, -.10, .02, .04, .38, .46, [120, 112, 100]); V.ball(-.15, .07, .42, .035, .035, .035, [222, 184, 96]); V.box(-.22, -.20, .02, .045, .41, .43, [30, 28, 28]); for (const x of [-.86, .80]) { V.box(x - .06, x + .06, .02, .03, -.48, -.42, [128, 118, 104]); V.box(x - .06, x + .06, -.02, .04, -.50, -.48, [150, 138, 120]); } }); }); yield;
  const top = .045, dU = z => DOOR.u + z, dB = x => DOOR.b + x;
  act(L, { key: 'flood_beat', pid: 'flood_door', mode: 'rub', len: 5.5, rest: 8, ...SEASON, at: [dU(-.23), dB(-.68)], sea: top, h: .07, r: .26, name: '水里的小薄片',
    make(c, g) {
      const w = grp(g, 0, 0, .18); dish(L, w, .86, .74); vx(L, w, .02, V => V.box(-.39, .39, 0, .05, -.02, .02, [240, 240, 234]));
      c.a = salam(L, w, .42, { steps: 5 }); put(c.a, -.02, .055, -.13); c.b = salam(L, w, .42); put(c.b, -.02, .055, .20);
      c.f = grp(w, -.24, .055, -.295); vx(L, c.f, .01, V => { V.box(0, .40, -.02, .05, 0, .01, (x, y) => y > .035 ? [255, 255, 255] : [226, 236, 246]); V.box(-.01, .01, -.02, .11, -.01, .01, [196, 146, 82]); });
      c.wv = [0, 1, 2, 3, 4, 5].map(i => { const o = grp(w, -.04, .052, -.27); vx(L, o, .01, V => { for (let a = .12; a < 3.03; a += .02) V.dot(Math.cos(a) * (.17 + .030 * i), 0, Math.sin(a) * (.03 + .034 * i), i % 2 ? [236, 252, 248] : [150, 206, 200]); }); return o; }); c.n = card(L, w, 1, .325, .10, -.245, .12, 1.0); c.p = beads(L, w, 10, -.06, .02, -.405, .062); c.q = beads(L, w, 10, -.06, .02, .405, .062);
    },
    frame(c, E, k, D) { const on = c.force !== undefined ? 1 : D.me && D.d < .26 && E.pt.v > .06 ? 1 : 0; c.sh = lerp(c.sh || 0, on, .12); c.f.rotation.y = .26 * c.sh * Math.sin(E.t * 44); const q = seg(k, .12, .95); c.a.broad(q); c.a.go(E.t * 1.1, .45 + .5 * c.sh); c.b.go(E.t * .9 + 2, .4); c.wv.forEach((r, i) => show(r, c.sh > .15 && (Math.floor(E.t * 9) + 60 - i) % 3 === 0)); c.n.set(k > 0 ? Math.max(1, Math.round(7 * k)) : ''); c.p.go(Math.floor(6.99 * seg(k, .25, .98))); c.q.go(0); } }); yield;
  // 三条排着，卡尺从左量到右
  const X3 = [-.27, -.01, .27], G3 = [.068, .092, .116];
  act(L, { key: 'flood_size', pid: 'flood_door', mode: 'pull', dir: [1, 0], len: .46, sec: 5, rest: 8, ...SEASON, at: [dU(.17), dB(.0)], sea: top, h: .06, r: .22, name: '铜卡尺',
    make(c, g) {
      const w = c.w = grp(g, .27, 0, -.22); dish(L, w, .86, .74, { water: [[206, 226, 202], [180, 210, 186]] });
      c.s = salam(L, w, .230, { broad: .55 }); c.t = tadp(L, w, .32, { wide: .046 }); c.g = salam(L, w, .395, { broad: 1, c: [158, 116, 72] });
      const br = [222, 176, 90], bd = [150, 110, 56]; c.k3 = grp(w); vx(L, c.k3, .01, V => { V.box(-.12, .34, 0, .03, 0, .05, (x, y, z) => z > .03 ? dk(br, .86) : br); for (let i = 0; i < 15; i++) V.box(-.10 + i * .03, -.09 + i * .03, .03, .04, i % 5 ? .02 : .01, .04, bd); }); c.j0 = grp(c.k3); c.j1 = grp(c.k3); for (const [j, e] of [[c.j0, -1], [c.j1, 1]]) vx(L, j, .01, V => V.fill([e < 0 ? -.05 : 0, e < 0 ? 0 : .05, 0, .03, -.20, .06], (x, y, z) => Math.abs(x) < (z > -.01 ? .05 : .012 + .03 * (z + .20) / .19) ? (z > -.01 && y > .02 ? bd : br) : null));
      c.n = card(L, w, 2, .62, .12, -.10, .13, .95, [255, 210, 96], { dot: 0 });
    },
    frame(c, E, k) {
      const p = clamp(k / .6), a = clamp((k - .6) / .4), f = p * 2, i = Math.min(1, Math.floor(f)), t = seg(f - i, .25, .8), x = lerp(X3[i], X3[i + 1], t), gp = lerp(G3[i], G3[i + 1], t); c.k3.position.set(x - gp / 2, .075, .15 + .17 * seg(a, .02, .14)); c.j1.position.x = gp; const near = t < .06 ? i : t > .94 ? i + 1 : -1; c.n.set(near < 0 ? '' : [57, 77, 97][near]);
      const down = -Math.PI / 2, bump = wave(a, .04, .16, .20, .32), go = seg(a, .42, .62), eat = seg(a, .62, .86);
      c.s.position.set(X3[0] + .13 * bump, .055, -.05 + .03 * bump); c.s.rotation.y = down + 1.35 * wave(a, 0, .1, .3, .42); c.s.go(E.t * (1.4 + 6 * bump), .5); c.s.gape(.9 * wave(a, .06, .12, .22, .3));
      const gx = lerp(X3[2], X3[1] + .20, go) - .05 * eat, gz = lerp(-.09, -.03, go); c.g.position.set(gx, .06, gz); c.g.rotation.y = lerp(down, -Math.PI, go); c.g.go(E.t * (1.2 + 5 * go * (1 - eat)), .5); c.g.gape(seg(a, .52, .62) * (1 - seg(a, .84, .94)));
      show(c.t, eat < .97); c.t.position.set(X3[1] + .10 * eat, .062, -.04 + .02 * eat); c.t.rotation.y = lerp(down, 0, go); c.t.scale.setScalar(lerp(1, .55, eat)); c.t.go(E.t * (2 + 9 * (bump + eat)), .7);
    } }); yield;

  /* ---------- 柜顶：两只缸、一条长槽 ---------- */
  const ub = v => W0(v) + .17, VA = .42, VB = 1.00, VT = 2.09;
  const st = { fat: 0 }, on5 = E => E.dial > SEASON.show[0] && E.dial < SEASON.show[1];
  deco(L, 'flood_shelf', [ub(VB), VB], (g, d) => { const o = grp(g); o.rotation.y = TW; vat(L, o, .56, .36, .22); const t = tadp(L, o, .40, { steps: 6, high: .3 }); d.tick = E => { const on = on5(E); show(o, on); if (!on) { st.fat = 0; return; } t.fat(st.fat); t.position.set(-.09 + .02 * Math.sin(E.t * .5), .185 + .012 * Math.sin(E.t * .9), .02); t.go(E.t * 2.2, .5 - .25 * st.fat); }; }, YS); yield;
  deco(L, 'flood_shelf', [ub(VA), VA], (g, d) => { const o = grp(g); o.rotation.y = TW; vat(L, o, .44, .36, .22, { a: [214, 230, 198], b: [142, 182, 148] }); d.tick = E => show(o, on5(E)); }, YS); yield;
  act(L, { key: 'flood_puff', pid: 'flood_shelf', mode: 'carry', to: [ub(VB) + .05, VB + .08, YS + .085], near: .17, up: .40, sec: 9, rest: 4, ...SEASON, at: [ub(VA) + .04, VA], y: YS + .10, h: .03, r: .19, name: '小鲵的幼体',
    lens: { R: .20, dx: .16, dy: .64, D: .34, col: [40, 56, 66], make(g, c) { const row = (y, f) => { const o = grp(g); vx(L, o, .015, V => V.box(-.18, .18, y, y + .015, 0, .015, (x, Y) => Math.hypot(x, Y) < .182 ? f(x, Y) : null), .85); return o; }; for (let i = 0; i < 6; i++) row(-.18 + i * .015, (x, y) => noise(x * 30, y * 30, 2) > .55 ? [150, 84, 70] : [178, 104, 84]); c.gel = Array.from({ length: 11 }, (_, i) => row(-.09 + i * .015, (x, y) => noise(x * 26, y * 26, 4) > .64 ? [120, 190, 214] : [178, 226, 236])); c.sk2 = Array.from({ length: 12 }, (_, i) => { const o = grp(g); vx(L, o, .015, V => V.box(-.18, .18, -.09 + i * .015, -.06 + i * .015, 0, .015, (x, y) => Math.hypot(x, y) < .182 ? (y < -.075 + i * .015 ? [170, 128, 84] : [116, 86, 58]) : null), .85); return o; }); } },
    make(c, g) { const o = c.r2 = grp(g); o.rotation.y = TW; c.a = salam(L, o, .38, { broad: .8 }); c.n = grp(L.scene); const [x, z] = XZ(ub(VB) - .02, C(KZ) + VB + .10); c.n.position.set(x, YS + .52, z); c.n.rotation.y = YAW; c.d = card(L, c.n, 1, 0, 0, 0, .13, .1); c.net = grp(o); vx(L, c.net, .01, V => { for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; V.box(Math.cos(a) * .20 - .01, Math.cos(a) * .20 + .01, -.05, -.03, Math.sin(a) * .10 - .01, Math.sin(a) * .10 + .01, [230, 176, 96]); } V.fill([-.19, .19, -.08, -.05, -.10, .10], (a, y, b) => { const r = Math.hypot(a / .19, b / .095); return r < 1 && Math.abs(y + .08 - .03 * r * r) < .008 && (Math.round(a / .01) % 3 === 0 || Math.round(b / .01) % 3 === 0) ? [246, 246, 238] : null; }); V.rod([[.19, -.04, 0], [.27, .32, .02]], .013, [170, 122, 78]); }); c.extra = c.n; },
    frame(c, E, k, D) { const a = clamp((k - .5) * 2), up = seg(a, .74, .86), q = k <= .5 ? 0 : seg(a, .04, .66) * (1 - .8 * seg(a, .86, 1)); st.fat = k >= .5 ? q : Math.max(0, st.fat - E.dt * .25); if (c.force !== undefined) st.fat = q; c.a.go(E.t * 1.6, c.held ? .9 : .4); c.r2.position.y = .58 * up; c.a.rotation.y = lerp(c.a.rotation.y, k > .5 ? Math.PI : 0, .1); show(c.net, up > .01 || c.held); show(c.d, k > .5); c.d.set(k > .5 && up < .02 ? Math.max(1, Math.round(8 * seg(a, .02, .66))) : ''); if (c.gel) { const f = Math.round(11 * st.fat); c.gel.forEach((o, i) => show(o, i < f)); c.sk2.forEach((o, i) => show(o, i === f)); } } }); yield;
  // 三层的长槽：左边一格关着天敌，右边一条道
  const LW = 1.48, LH = .22, X0 = -LW / 2, XM = X0 + .38;
  act(L, { key: 'flood_dash', pid: 'flood_shelf', mode: 'blow', taps: 2, len: .50, fast: .9, sec: 4.5, rest: 7, ...SEASON, at: [ub(VT) + .02, VT], y: YS, h: .33, r: .22, name: '三条蝌蚪的长槽',
    make(c, g) {
      const o = c.w = grp(g), gl = [226, 244, 242], wd = [190, 160, 116]; o.rotation.y = TW; vx(L, o, .02, V => { for (let j = 0; j < 3; j++) { const y0 = j * LH; V.box(X0, -X0, y0, y0 + LH - .04, -.12, -.10, (x, y) => mix(x < XM ? [128, 160, 118] : [118, 176, 164], x < XM ? [204, 222, 178] : [198, 230, 214], clamp((y - y0) / LH + (noise(x * 6, y * 9, 2) - .5) * .3))); V.box(X0, -X0, y0 + LH - .05, y0 + LH - .03, -.12, -.10, [242, 252, 248]); } for (let j = 0; j <= 3; j++) V.box(X0 - .02, -X0 + .02, j * LH - .02, j * LH, -.12, .10, j % 3 ? [206, 226, 224] : wd); for (const x of [X0 - .02, -X0]) for (const z of [-.12, .08]) V.box(x, x + .02, 0, LH * 3 - .02, z, z + .02, gl); });
      vx(L, o, .01, V => { for (let z = -.10; z < .09; z += .03) V.box(XM, XM + .01, 0, LH * 3 - .02, z, z + .01, [150, 150, 146]); for (let y = 0; y < LH * 3 - .02; y += .03) V.box(XM, XM + .01, y, y + .01, -.10, .09, [168, 168, 162]); });
      c.t = [2, 1, 0].map((j, i) => { const t = tadp(L, o, .33, { fat: i === 1 ? 1 : 0, high: i === 0 ? 1 : i === 1 ? .85 : 0 }); t.y0 = j * LH + .095; t.i = i; return t; });
      c.ny = put(nym(L, o, .32), X0 + .19, LH * 2 + .085, .0); c.sa = put(salam(L, o, .35, { broad: 1 }), X0 + .18, LH + .085, .0);
      c.tr = c.t.map(() => bits(L, o, 6, .01, V => V.box(-.01, .01, 0, .01, 0, .01, [246, 255, 252])));
    },
    frame(c, E, k, D) { if (c.gust === 1 && !(c.lg > .9)) c.t0 = E.t; c.lg = c.gust || 0; const f = c.force !== undefined ? c.force * 1.4 : E.t - (c.t0 ?? -9), V = [.74, .55, .36]; c.t.forEach(t => { const go = f < 0 ? 0 : 1 - Math.exp(-4.2 * Math.min(f, 1.6)), back = f > 2.0 ? seg(f, 2.0, 3.8) : 0, x0 = XM + .18, x = x0 + V[t.i] * go * (1 - back); t.position.set(x + .010 * Math.sin(E.t * .7 + t.i), t.y0 + .006 * Math.sin(E.t + t.i), .0); t.go(E.t * (f < .8 ? 26 : 2.4), f < .8 ? .95 : .4); c.tr[t.i].forEach(b => { const s = b.i / 6; show(b, f > .03 && f < .9 && go > s * .9); b.position.set(x0 + V[t.i] * go * s - .06, t.y0 + .05 * (b.e - .5), .03); }); }); c.ny.rotation.y = .06 * Math.sin(E.t * .5); c.sa.go(E.t, .3); } }); yield;

  /* ---------- 水尺 ---------- */
  act(L, { key: 'flood_mark', pid: 'flood_mark', mode: 'season', span: [.302, .686], rest: 6, at: [W0(4.18) + .42, 4.18], y: F1, h: .85, r: .30, name: '水尺',
    make(c, g) { vx(L, g, .02, V => V.box(-.06, .06, 0, 1.40, -.02, .02, (x, y) => { const i = Math.floor(y / .10 + 1e-6), t = y - i * .10; return t > .08 && (i % 5 === 4 || x > 0) ? [44, 42, 42] : i % 2 ? [216, 72, 52] : [248, 244, 232]; })); c.f = grp(g); vx(L, c.f, .02, V => { for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; V.ball(Math.cos(a) * .13, .012, Math.sin(a) * .10, .03, .03, .03, i % 20 < 10 ? [250, 188, 66] : [252, 246, 230]); } }); c.n = card(L, g, 2, .34, 1.16, .02, .16, .2); },
    frame(c, E) { c.f.position.y = E.sea - F1; c.n.set(Math.round((E.sea - F1) * 100)); } }); yield;

  /* ---------- 水底：扎木板、敲锈疙瘩 ---------- */
  const PK = { u: HEAP.u + .95, b: HEAP.b + .12 }, BH = .33, SO = .075;
  act(L, { key: 'flood_poke', pid: 'flood_desk', mode: 'press', sec: 2.6, back: 3.2, rest: 7, at: [PK.u, PK.b], y: F1 + .03, h: BH + .05, r: .24, name: '一截旧木板',
    make(c, g) { vx(L, g, .015, V => { V.fill([-.27, .27, 0, BH, -.48, .105], (x, y, z) => { const e = Math.min(.27 - Math.abs(x), y, BH - y) + (noise(x * 14, y * 14, z * 9) - .5) * .022; if (e < 0) return null; const r = Math.sin(Math.hypot(x, y + .20) * 150); return e < SO ? (noise(x * 34, y * 34, z * 12) > .60 ? [58, 44, 36] : [92, 70, 54]) : z < .08 ? [214, 172, 116] : r > .45 ? [186, 138, 86] : [232, 192, 134]; }); });
      for (let i = 0; i < 3; i++) vx(L, g, .01, V => V.box(.29, i ? .33 : .33, BH - .03 - i * .03, BH - .02 - i * .03, .08, .10, [252, 250, 240])); vx(L, g, .01, V => V.box(.29, .30, BH - .09, BH, .08, .10, [252, 250, 240]));
      c.hf = grp(g); vx(L, c.hf, .015, V => V.box(-.03, .03, BH - SO, BH + .015, .06, .12, [20, 18, 18])); c.p = grp(g, 0, 0, .09); vx(L, c.p, .015, V => { V.box(-.015, .015, 0, .24, -.015, .015, [214, 224, 230]); V.box(-.045, .045, .24, .42, -.045, .045, (x, y) => Math.floor(y / .045) % 2 ? [232, 176, 88] : [206, 148, 72]); }); c.d = bits(L, g, 22, .01, V => V.box(-.01, .01, 0, .01, -.01, .01, [88, 66, 50])); },
    frame(c, E, k) { const dn = k <= .5 ? seg(k, 0, .42) : 1 - seg(k, .56, .74), b = clamp((k - .55) / .45); c.p.position.y = BH + .08 - (.08 + SO) * dn + (k > .30 && k <= .5 ? .003 * Math.sin(E.t * 40) : 0); show(c.hf, k > .20); c.d.forEach(o => { const f = clamp(b * 1.25 - .25 * o.f), a = o.i * 2.4; show(o, b > 0 && f > 0 && f < 1); o.position.set(Math.cos(a) * (.02 + .16 * f * o.e), BH + .02 + .26 * f * (.5 + o.f), .09 + Math.sin(a) * .10 * f); }); } }); yield;
  const RU = { u: HEAP.u + .90, b: HEAP.b + .85 };
  act(L, { key: 'flood_rust', pid: 'flood_desk', mode: 'taps', taps: 3, sec: 4.8, rest: 8, at: [RU.u, RU.b], y: F1 + .02, h: .34, r: .24, name: '铁腿上的锈疙瘩',
    make(c, g) {
      const pit = (x, y, z, r) => Math.hypot(x, y - .34, z - .085) < r; vx(L, g, .015, V => { V.fill([-.09, .09, 0, .75, -.09, .09], (x, y, z) => { const r = Math.hypot(x, z); if (r > .082) return null; if (pit(x, y, z, .050)) return null; if (pit(x, y, z, .068)) return [70, 60, 58]; const n = noise(x * 14, y * 10, z * 14); return n > .64 ? [196, 116, 62] : n < .34 ? [104, 64, 50] : [148, 84, 58]; }); for (const [x, y, z, r] of [[-.06, .60, .06, .045], [.06, .13, .06, .050], [-.07, .15, .04, .035]]) V.ball(x, y, z, r, r * .9, r, (a, b, d) => noise(a * 40, b * 40, d * 40) > .55 ? [224, 148, 74] : [174, 102, 58]); });
      const sh = (r0, r1, f, sg) => { const o = grp(g, 0, .34, .070); o.g = sg; vx(L, o, .015, V => V.fill([-r1, r1, -r1, r1, -.03, r1], (x, y, z) => { const r = Math.hypot(x, y * 1.04, z * .92) + (noise(x * 16, y * 16, z * 16) - .5) * .022; return r > r1 || r < r0 || (sg && x * sg < 0) ? null : f(x, y, z, r); })); return o; };
      c.sk = [-1, 1].map(e => sh(.128, .156, (x, y, z) => noise(x * 20, y * 20, z * 20) > .55 ? [234, 164, 82] : [198, 122, 64], e)); c.hs = [-1, 1].map(e => sh(.102, .130, (x, y, z) => noise(x * 26, y * 26, z * 26) > .6 ? [66, 60, 64] : [38, 34, 40], e)); c.co = sh(0, .104, (x, y, z, r) => noise(x * 24, y * 24, z * 24 + 4) > .64 && r > .05 ? null : noise(x * 15, y * 15, z * 15) > .5 ? [255, 158, 60] : [232, 116, 46], 0); c.cr = bits(L, g, 16, .015, V => V.box(-.015, .015, 0, .015, -.015, .015, [232, 146, 70]));
      c.hm = grp(g); vx(L, c.hm, .015, V => { V.box(-.03, .03, -.03, .03, 0, .12, (x, y, z) => z < .03 ? [170, 176, 184] : [112, 116, 124]); V.rod([[0, .02, .07], [.06, .16, .08], [.12, .30, .10]], .014, [186, 134, 84]); });
    },
    frame(c, E, k) { const s = k * 3, a = seg(s, .15, .95), b = seg(s, 1.15, 1.95), d = seg(s, 2.15, 2.9), hit = (s % 1) < .15 && s > 0 && s < 3 ? 1 - (s % 1) / .15 : 0; c.sk.forEach(o => { show(o, a < .98); o.position.set(o.g * .18 * a, .34 - .30 * a * a, .070 + .10 * a); o.rotation.z = -o.g * 1.4 * a; }); c.hs.forEach(o => { show(o, b < .98); o.position.set(o.g * .17 * b, .34 - .28 * b * b, .070 + .09 * b); o.rotation.z = -o.g * 1.2 * b; }); show(c.co, d < .97); c.co.position.y = .34 - .05 * d; c.co.scale.setScalar(Math.max(.05, 1 - d)); c.cr.forEach(o => { const f = clamp(d * 1.3 - .3 * o.f), q = o.i * 2.4; show(o, f > 0 && f < 1); o.position.set(Math.cos(q) * .16 * f, .34 - .28 * f * f + .06 * Math.sin(q), .10 + .10 * f * o.e); }); show(c.hm, k > 0 && k < 1); c.hm.position.set(.03, .38, .22 - .02 * hit + .06 * (1 - hit)); } }); yield;

  /* ---------- 窗上沿的白刺 ---------- */
  const LY = 2.165, SPK = [[LN - 3.0, 4, .20], [LN - 2.42, 6, .25], [LN - 1.80, 7, .28], [LN - 1.12, 5, .22]], TIP = [LN - 1.80, .30], [cu, cv] = onW(TIP[0], .02);
  // 一根直直的白刺：上头两三格粗，往下收成一格
  const thorn = (V, x, z, l, r) => V.fill([x - r, x + r, -l, 0, z - r, z + r], (a, y, b) => { const q = Math.max(.0056, r * (1 - .72 * (-y / l))); return Math.abs(a - x) < q && Math.abs(b - z) < q ? (noise(x * 90, y * 26, 3) > .70 ? [222, 220, 210] : [253, 253, 249]) : null; });
  deco(L, 'flood_spike', [cu, cv], (g, d) => { const o = grp(g); o.rotation.y = .349; for (const [s, n, H] of SPK) vx(L, o, .01, V => { for (let i = 0; i < n; i++) { const x = s - TIP[0] + (i - (n - 1) / 2) * .052 + .006 * Math.sin(i * 9), l = H * (.38 + .56 * hash(i, n)); if (Math.abs(x) < .045) continue; thorn(V, x, .015 * Math.sin(i * 4), l, .017); } V.box(s - TIP[0] - n * .030, s - TIP[0] + n * .030, -.01, .01, -.03, .04, [244, 244, 238]); }); }, LY); yield;
  act(L, { key: 'flood_drip', pid: 'flood_spike', mode: 'hold', sec: 7, rest: 6, dial: [.28, .92], no: '冬天真冰柱也不化，拨到五月再比。', at: [cu, cv], y: LY, h: -TIP[1], r: .15, name: '最长的一根白刺',
    make(c, g) { const o = grp(g); o.rotation.y = .349; vx(L, o, .01, V => thorn(V, 0, .01, TIP[1], .024)); c.ic = grp(o, -.36, 0, .03); vx(L, c.ic, .01, V => V.fill([-.05, .05, -.34, 0, -.05, .05], (a, y, z) => { const r = .046 * (1 + y / .36) + .004; return Math.hypot(a, z) < r ? (noise(a * 40, y * 16, 8) > .60 ? [220, 244, 255] : a < -r * .3 ? [196, 232, 250] : [146, 204, 236]) : null; })); c.dr = bits(L, o, 5, .01, V => V.ball(0, 0, 0, .014, .020, .014, [176, 224, 248])); c.ru = grp(o, .12, 0, 0); vx(L, c.ru, .01, V => V.box(-.03, .03, -.33, 0, 0, .01, (a, y) => { const t = Math.round(-y / .01) % 3 === 0, i = Math.round(-y / .03); return t && a < (i % 5 ? 0 : .02) ? [70, 62, 56] : [248, 216, 130]; })); c.n = card(L, o, 2, .40, -.26, .02, .11, .1, [255, 210, 96], { dot: 0 }); c.gl = ring(L, o, [255, 240, 190], 26, .008); },
    frame(c, E, k, D) { const f = 1 - seg(k, .05, .85), on = k > .02 || D?.me; c.ic.scale.set(lerp(.5, 1, f), Math.max(.03, f), lerp(.5, 1, f)); show(c.ic, f > .04); c.dr.forEach(o => { const t = (E.t * .9 + o.f) % 1; show(o, f > .04 && on); o.position.set(-.36, -.34 * f - .55 * t * t, .03); }); c.n.set(on ? 85 : ''); show(c.n, on); show(c.ru, on); show(c.gl, k > .02 && k < 1); c.gl.position.set(0, -TIP[1], .01); c.gl.scale.setScalar(.05 + .015 * Math.sin(E.t * 5)); } }); yield;
}
