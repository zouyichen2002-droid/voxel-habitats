// 树根里的小鱼：红树根中间挤满了小灰笛鲷、石鲈和鲻鱼，天一黑就散出去。小柠檬鲨贴着底慢慢转。鱼都放大了画。
import { zone, pads, C, height, K, bx, ob, rr, rnd, noise, lerp, clamp, mix, sm, XZ, thal, still, tone, lumpy } from '../base.js';
import { act, deco } from '../life/tool.js';
import { grp, part, glowing, kids, line, put, show, size, seg, wave, vis, shrimpm, crab } from '../life/kin.js';
import { snapper, grunt, mullet, shark, seahorse, shoal, twin, vox, card } from '../life/fish.js';
import { lived, stand, HOT } from '../life/root.js';
const B = K.BODY, U = .3, V = 2.3, D0 = -.90, HU = 1.5, HV = -3.4;
export const Z = zone('fish', '树根里的小鱼', 1, 0, { start: [1.5, 0], jelly: .7, keep: (u, v) => Math.abs(u - 4.7) < 1.7 && v < -40 && v > -45.2 || Math.hypot(u - 4.4, v + 37.2) < 2.1 ? 0 : 1,
  raw: pads(0, [[U - .2, V, 1.7, 2.8, D0 - 10], [HU, HV, .9, 1.8, -10.86], [4.6, -1.0, 1.2, 2.2, -10.92], [4.4, 4.8, 1.5, 2.4, -10.96]]),
  spots: [{ id: 'fishbar', name: '根缝里', u: U, v: V, h: 1.75, el: .30, rim: -.40, ru: .8, rv: 1.15 }, { id: 'fishhorse', name: '根边的海马', u: HU, v: HV, h: 1.15, el: .28, rim: -.52, ru: .5, rv: .8 },
    { id: 'fishrope', name: '拉到草地的绳', u: 4.6, v: -1.0, h: 1.75, lift: .05, ru: .7, rv: 1.2 }, { id: 'fishshark', name: '小鲨转圈的水道', u: 4.4, v: 4.8, h: 2.1, lift: .05, ru: .9, rv: 1.4 }],
  tint: (a, x, y, z, ny, u, v, b) => { const d = Math.hypot(u - U + .4, (b - V) * .8); return mix(a, mix([150, 128, 98], [118, 98, 76], sm(.4, .6, noise(u * 1.3, 3, v * 1.3))), .55 * sm(2.4, .8, d)); },
  *build(g, h, w, c, R, S) {
    const v = c + V; stand(h, w, U - 1.7, v - .75, [[U - .75, v - 1.25], [U - .45, v - .55], [U - .95, v - .1], [U - 1.5, v - 1.5]], { H: 2.7, den: .7 }); yield;
    stand(h, w, U - 1.6, v + .85, [[U - .55, v + .25], [U - .40, v + .95], [U - .8, v + 1.5], [U - 1.1, v + .4]], { H: 2.6, den: .7 }); yield;
    stand(h, w, U - 3.0, v + .1, [[U - 2.0, v - .5], [U - 1.9, v + .1], [U - 2.0, v + .7]], { H: 2.7, den: .5 }); yield;
    // 海马那条根：斜着下来，旁边一丛海草
    const q = c + HV; stand(h, w, HU - 1.9, q - .1, [[HU - 1.7, q - .9], [HU - 1.8, q + .7]], { H: 2.4 }); lived(h, [[HU - 1.9, q - .15, .75], [HU - .95, q - .42, .56], [HU - .18, q - .30, -.20], [HU - .08, q - .16]], { r: .040, den: .8, sp: ['fire', 'purple', 'yellow'] }); lived(h, [[HU - 1.9, q - .05, .75], [HU - 1.1, q + .36, .52], [HU - .5, q + .56, -.2], [HU - .45, q + .52]], { r: .036, sp: ['yellow', 'blue', 'fire'] }); lived(h, [[HU - 1.9, q - .1, .7], [HU - 1.35, q - .02, .5], [HU - .8, q + .04, -.3], [HU - .78, q + .06]], { r: .034, sp: ['orange', 'pink'] });
    for (const [a, b] of [[-.3, .52], [-.55, .28], [-.4, -.62], [.12, .62], [-.6, -.4]]) thal(w, ...XZ(HU + a, q + b), .26, 5); yield;
    // 根脚的落叶
    for (let i = 0; i < 90; i++) { const a = U - rr(.1, 2.4), b = v + rr(-2, 2), [x, z] = XZ(a, b), k = [[224, 168, 62], [176, 116, 62], [146, 98, 60]][i % 3]; ob(h, x, height(x, z) + .018, z, .055, .012, .026, k, .016, rr(0, 6)); }
    // 绳子右头的一片草；左头的根
    const r = c - 1.0; for (let i = 0; i < 34; i++) { const [x, z] = XZ(4.6 + rr(-.95, .75), r + rr(.95, 1.75)); thal(w, x, z, rr(.18, .28), 5); } for (const [a, b] of [[4.0, -1.12], [4.45, -1.22], [4.95, -1.14]]) lived(h, [[3.7, r - 4.4, .7], [lerp(3.7, a, .45), r - 2.9, .66], [a - .06, r + b - .22, -.1], [a, r + b]], { r: .034, sp: ['fire', 'yellow', 'purple'] }); stand(h, w, 3.7, r - 4.4, [[4.5, r - 4.2], [4.3, r - 5.0]], { H: 2.3 }); yield;
    // 水道里头那排根
    const k = c + 4.8; for (const [a, b] of [[3.45, -1.2], [3.2, -.55], [3.3, .1], [3.15, .7], [3.4, 1.25]]) lived(h, [[1.95, k + .1 + b * .1, .75], [2.45, k + .1 + b * .45, .70], [a - .14, k + b, -.1], [a, k + b]], { r: .036, sp: ['orange', 'purple', 'fire'] }); stand(h, w, 1.95, k + .1, [], { H: 2.3 });
  } });
export const notes = [
  ['fish_bar', '眼睛上的一道杠', '晴天，手指先停在一群小鱼跟前，等它们围过来，再到右边那条大的旁边停一停', '小的脸上一道黑杠，从嘴尖穿过眼睛，眼睛几乎看不出来。大的那道杠淡多了。', '这是灰笛鲷，在这片树根里最好认的一种。小时候有这道杠，大了就淡下去。为什么有，没查到，看着像把眼睛藏了起来，这一句是推想。鱼都放大了画。'],
  ['fish_out', '天黑就出门', '夜里，手指挨着根缝里最大的一条，跟着它走', '它离开树根，贴着底往外游，绕了好大一圈。再回头看，根缝空了一大半。', '在佛罗里达群岛的北段，人们给灰笛鲷装过会发声的标签：白天在红树这样有遮挡的地方，夜里去浅海草上。小鱼白天就在海草里吃，大鱼才等到天黑。'],
  ['fish_near', '最近的饭不吃', '夜里，从树根那头起，顺着绳上的结一个个照过去', '紧挨树根的虾最多，来吃的灰笛鲷却只有一条。越往外照，鱼才越多。', '迈阿密边上的比斯坎湾量过：红树边上吃的多，拴在那里的饵也最容易被别的鱼吃掉。灰笛鲷躲开了近岸。真的那条线拉到离红树一百二十米，这里缩成了一根短绳。'],
  ['fish_cold', '冷空气来的那晚', '夜里先看绳子下头深蓝杆上的一排鱼，再换到冷空气过来的那天，等浅蓝杆上摆出第二排', '两排不是同一批。有的两边都在，有的只在一边。', '比斯坎湾夜里拉过网，不同季节捞到的鱼明显不一样，作者说多半跟水温有关。具体换了哪几种，这里排的只是示意。冷空气过来的那一两天鱼怎么变，没查到。'],
  ['fish_ruler', '半米长的鲨鱼', '晴天水不太浅的时候，按住尺子的头，从鲨鱼的嘴尖往右拉到尾巴', '一格十厘米，拉到第六格还差一点。背上两片三角鳍，一前一后，差不多一样大。', '这是柠檬鲨，生下来就有五六十厘米。母鲨到浅水里来生，小的在这里住好几年。Key West 西边的 Marquesas 就有一处这样的浅水。'],
  ['fish_deep', '水深了才进来', '守在这里，把潮位从低潮慢慢推到高潮', '水浅时一条也没有。水涨上来，几条小鲨钻到根最密的地方，外头有个大影子在转。', '这是巴哈马的比米尼看到的：水一深，半大的柠檬鲨也能靠岸，小的就往红树里躲，越小的来得越勤，走得越晚。Key West 这边是照它推想的。'],
  ['fish_year', '一年长多少', '点一下上头那张鲨鱼剪影，挪到下头那张上叠齐，看它们过一年', '刚生下来时一样长。过了一年，红的那张长出了一截。', '红的是 Marquesas 的，蓝的是巴哈马比米尼的。两边都给小鲨打过皮下的电子标签，每年去量，Marquesas 的头一年长得快得多。差几厘米没查到，长出的这一截只是示意。'],
  ['fish_horse', '给它一根指头', '把手指横在海马尾巴旁边，停住别动', '尾巴慢慢绕上来，卷了一圈，不松了。', '海马不大会游，靠尾巴拴住自己，红树根、海草、海绵都行。这是条纹海马，最长不到二十厘米，画里放大了。另一种长吻海马夜里不吃也不游，卷着一样东西等天亮。']
];
export function* life(L) {
  const by = D0, day = E => E.mood === 'day' || E.mood === 'cold';
  // 根中间的鱼群，夜里走掉一大半
  const sn = snapper(L, .30), gr = grunt(L, .32), mu = mullet(L, .40);
  shoal(L, 'fishbar', [U - 1.0, V], [[7, sn], [5, gr]], [[-1.25, -.1], [-.6, .35], [-.1, .0], [.5, .35], [1.25, .05], [.7, -.65], [0, -.35], [-.7, -.7]], { y: by, y0: .16, y1: .60, wide: .16, sp: .028 }); yield;
  shoal(L, 'fishbar', [U - 1.8, V + .1], [[5, twin(gr)], [5, twin(sn)]], [[-1.5, 0], [0, .35], [1.5, 0], [0, -.5]], { y: by, y0: .15, y1: .6, sp: .022 });
  shoal(L, 'fishbar', [2.6, .6], [[9, mu]], [[-2.6, .3], [-.4, 1.0], [1.6, .5], [3.0, -.2], [.8, -.5], [-1.2, -.4]], { y: -.80, y0: .22, y1: .42, sp: .02, stay: 2, wide: .34 }); yield;
  // 脸上的杠
  act(L, { key: 'fish_bar', pid: 'fishbar', mode: 'pairhold', sec: 2.6, mood: 'day', at: [U + .15, V - .52], y: by + .36, h: .04, r: .34, at2: [U + .20, V + .50], y2: by + .42, r2: .34, h2: 0, name: '一群小鱼', name2: '大的一条',
    make(c, g) { const m = snapper(L, .40); c.a = [0, 1, 2, 3, 4].map(i => { const o = i ? twin(m) : m; g.add(o); o.i = i; return o; }); }, make2(e, g) { e.f = snapper(L, .82, 1); g.add(e.f); },
    frame(c, E) { const k = c.ka || 0, T = [[.0, .02, .10, -1.57], [-.32, .23, -.10, 1.45], [.02, .29, -.16, -1.5], [-.34, -.20, .02, 1.7], [.08, -.24, .0, -1.7]]; c.a.forEach(o => { const [x, y, z, r] = T[o.i], s = seg(k, 0, .8), b = E.t * .8 + o.i * 1.7; show(o, day(E)); o.position.set(lerp(x * 1.55 - .12, x, s) + .02 * Math.sin(b), lerp(y * 1.25, y, s) + .012 * Math.sin(b * 1.4), lerp(z - .35, z, s)); o.rotation.y = r + .10 * Math.sin(b * .6); o.swim(E.t * (6 + 3 * (1 - s)) + o.i * 2); }); const f = c.two.bag.f, q = seg(c.kb || 0, 0, .7); show(f, day(E)); f.position.set(.02 + .02 * Math.sin(E.t * .7), .02 * Math.sin(E.t), lerp(-.22, .06, q)); f.rotation.y = -1.57 + .06 * Math.sin(E.t * .5); f.swim(E.t * 4); } }); yield;
  const pos = t => { const f = (t % 15) / 15, P = [[-.55, -.55, .42], [-.40, -.10, .36], [.05, .20, .20], [.60, .25, .16], [.90, -.10, .18], [.60, -.42, .30], [.05, -.55, .42]], n = f * P.length, i = Math.floor(n), u = n - i, p = k => P[(i + k + P.length) % P.length]; return [0, 1, 2].map(e => { const [a, b, c, d] = [-1, 0, 1, 2].map(k => p(k)[e]); return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u); }); };
  act(L, { key: 'fish_out', pid: 'fishbar', mode: 'follow', near: .30, sec: 6, mood: 'night', at: [U, V], y: by, h: .3, r: .9, weak: 1, name: '根缝里最大的一条', no: '要等到夜里，它才肯出门。', T: t => { const [x, z, y] = pos(t); return [x, z, y]; },
    make(c, g) { c.f = snapper(L, .74, 1); g.add(c.f); c.l = grp(g); glowing(L, c.l, q => { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; ob(q, Math.cos(a) * .46, Math.sin(a) * .22, 0, .010, .010, .008, [255, 214, 110], .011); } }, .7); },
    frame(c, E) { const n = E.mood === 'night' || E.mood === 'dusk', t = c.ft || 0, [x, z, y] = pos(t), [X, Q] = pos(t + .15); show(c.f, n); c.f.position.set(x, y, z); const a = Math.atan2(X - x, Q - z); c.f.rotation.y = t ? a : 1.57; c.f.swim(E.t * 8); show(c.l, E.mood === 'night' && c.on); c.l.position.set(x, y, z + .05); } }); yield;
  // 绳子
  const RX = [-.92, -.46, 0, .46, .92], NS = [9, 5, 3, 2, 1], NF = [1, 1, 2, 3, 4];
  act(L, { key: 'fish_near', pid: 'fishrope', mode: 'trace', near: .17, sec: 4, mood: 'night', P: RX.map(x => [x, .20]), at: [4.6, -1.0], h: .04, r: .9, weak: 1, name: '绳上的结',
    make(c, g) { part(L, g, q => { for (let x = -1.05; x < 1.1; x += .016) ob(q, x, c.gy(x, .20) + .05 + .008 * Math.sin(x * 60), .20, .012, .012, .012, Math.floor(x * 30) % 2 ? [246, 226, 160] : [214, 184, 116], .012); for (const x of RX) ob(q, x, c.gy(x, .2) + .06, .20, .034, .034, .034, [240, 96, 56], .014); }, 2048);
      const f0 = snapper(L, .27); let first = 1; const s0 = grp({ add() {} }); part(L, s0, q => { for (let i = 0; i < 5; i++) ob(q, 0, .012 + .010 * Math.sin(i * .8), .030 - .016 * i, .013, .014, .011, i % 2 ? [255, 120, 80] : [255, 176, 130], .011); }, 64);
      c.p = RX.map((x, i) => { const o = grp(g, x, 0, 0); o.l = grp(o); glowing(L, o.l, q => { for (let j = 0; j < 330; j++) { const f = Math.sqrt((j + .5) / 330), a = j * 2.4, X = Math.cos(a) * f * .24, Z2 = Math.sin(a) * f * .36 - .02, k = 1.05 - .4 * f; q.push(X, c.gy(x + X, Z2) + .016, Z2, 0, 1, 0, 1, 0, 0, .0125, .0125, ...[226, 196, 134].map(v => v * k * rr(.94, 1.05)), 0, B, 0); } }, .55);
        o.s = Array.from({ length: NS[i] }, (_, j) => { const e = s0.clone(true), a = j * 2.4, r = .05 + .15 * Math.sqrt(j / 9); o.add(e); e.position.set(Math.cos(a) * r, c.gy(x, 0) + .03, -.06 + Math.sin(a) * r * 1.3); e.rotation.y = j * 1.9; return e; });
        o.f = Array.from({ length: NF[i] }, (_, j) => { const e = first ? (first = 0, f0) : twin(f0); o.add(e); e.position.set((j % 2 ? .09 : -.09) * (NF[i] > 1), c.gy(x, 0) + .15 + .03 * j, -.28 + .155 * j + (NF[i] === 1 ? .16 : 0)); e.rotation.y = (j % 2 ? 1.4 : -1.5) + .3 * j; return e; }); o.q = 0; return o; }); },
    frame(c, E, k) { const nt = E.mood === 'night'; c.p.forEach((o, i) => { const on = nt && ((c.i || 0) > i || c.done || c.force !== undefined); o.q = clamp(o.q + (on ? 1 : -1) * E.dt * 3); show(o, o.q > .02); show(o.l, o.q > .3); o.s.forEach((e, j) => { e.position.y = c.gy(RX[i], 0) + .03 + .012 * Math.max(0, Math.sin(E.t * 3 + j * 2)); }); o.f.forEach((e, j) => { e.swim(E.t * 6 + j + i); e.scale.setScalar(Math.max(.05, o.q)); }); }); } }); yield;
  act(L, { key: 'fish_cold', pid: 'fishrope', mode: 'sky', from: 'night', till: 'cold', sec: 6, rest: 9, at: [5.25, -1.0], h: .05, r: .3, weak: 1, name: '两排鱼',
    make(c, g) { const M = [snapper(L, .30), grunt(L, .30), mullet(L, .32)], used = [0, 0, 0], mk = (i, x, z) => { const o = used[i]++ ? twin(M[i]) : M[i], e = grp(g, x, c.gy(x, z) + .12, z); e.add(o); o.rotation.y = 1.57; e.o = o; return e; }; c.a = [0, 1, 1, 0].map((s, i) => mk(s, -.84 + i * .37, -.16)); c.b = [0, 2, 2, 0].map((s, i) => mk(s, -.84 + i * .37, .14)); part(L, g, q => { for (const [z, k] of [[-.03, [70, 96, 150]], [.27, [176, 220, 236]]]) for (let x = -1.0; x < .5; x += .02) ob(q, x, c.gy(x, z) + .02, z, .012, .012, .012, k, .013); }, 512); },
    frame(c, E, k) { const nt = E.mood === 'night', on = c.force !== undefined || c.saw || c.done; c.a.forEach((o, i) => { show(o, on && (nt || E.mood === 'cold')); o.o.swim(E.t * 4 + i); }); c.b.forEach((o, i) => { const f = E.mood === 'cold' || c.force !== undefined ? seg(k, .08 + i * .2, .30 + i * .2) : 0; show(o, f > .02); o.position.x = -.84 + i * .37 + .9 * (1 - f); o.o.swim(E.t * (4 + 6 * (1 - f)) + i); }); } }); yield;
  // 小鲨
  const sh = shark(L, .96), ok2 = E => E.dial > .32;
  act(L, { key: 'fish_ruler', pid: 'fishshark', mode: 'pull', dir: [1, 0], len: .95, sec: 1.6, rest: 7, mood: 'day', dial: [.42, 1], show: [.30, 1], no: '水太浅，小鲨还没进来，把潮位推高一点。', at: [4.82, 4.18], h: .06, r: .22, name: '尺子的头',
    make(c, g) { g.add(sh); c.s = sh; c.h0 = grp(g); part(L, c.h0, q => { bx(q, -.03, .05, 0, .09, .10, .16, [236, 84, 56], .0125); bx(q, -.03, .105, 0, .05, .02, .10, [255, 236, 190], .0125); }, 512); c.t = kids(L, g, 6, (q, i) => { bx(q, .08, .03, 0, .155, .022, .12, i % 2 ? [255, 244, 206] : [255, 206, 74], .0125); bx(q, .156, .045, 0, .014, .016, .12, [60, 48, 46], .0125); for (let j = 0; j <= i; j++) ob(q, .025 + (j % 3) * .035, .050, -.022 + (j / 3 | 0) * .045, .011, .010, .011, [60, 48, 46], .011); }, 512); },
    frame(c, E, k) { const a = E.t * .5; c.s.position.set(.47 + .008 * Math.sin(a), .10 + .008 * Math.sin(a * 1.7), -.36); c.s.rotation.y = -1.57 + .03 * Math.sin(a); c.s.swim(E.t * 2.6, .12); const f = c.put || c.done ? 1 : c.pull || (c.force ?? 0); c.t.forEach((o, i) => { const q = clamp(f * 6 - i); show(o, q > .03); o.position.x = i * .162; o.scale.x = Math.max(.05, q); }); } }); yield;
  act(L, { key: 'fish_deep', pid: 'fishshark', mode: 'season', span: [.10, .84], at: [4.0, 4.8], h: .1, r: .001, weak: 1, name: '小鲨转圈的水道',
    make(c, g) { const m = shark(L, .60); c.a = [0, 1, 2].map(i => { const o = i ? twin(m) : m; g.add(o); o.i = i; return o; }); c.b = shark(L, 1.55, .03, [112, 104, 84], [130, 122, 100]); g.add(c.b); },
    frame(c, E, k) { const X = [[-.80, -.42], [-.10, -.62], [.75, -.60]]; c.a.forEach(o => { const f = seg(k, .28 + .14 * o.i, .62 + .16 * o.i), [x, z] = X[o.i], a = E.t * .5 + o.i * 2.1; show(o, k > .26 + .14 * o.i); const px = lerp(-1.9, x, f) + .16 * Math.cos(a) * f, pz = lerp(z + .5, z, f) + .12 * Math.sin(a) * f; o.position.set(px, .12 + .03 * o.i, pz); o.rotation.y = f < .98 ? 1.75 : -a; o.swim(E.t * 5 + o.i * 2, .3); }); const g2 = seg(k, .72, .95), a = E.t * .28; show(c.b, k > .70); c.b.position.set(-.85 + .42 * Math.sin(a) - (1 - g2) * 1.4, .16, 1.18 + .22 * Math.cos(a)); c.b.rotation.y = 1.57 + .35 * Math.cos(a * 1.3); c.b.swim(E.t * 2, .2); } }); yield;
  // 剪影：牌子上的影子，只有一层
  const sil = (g, s, col) => part(L, g, q => { const sp = .0125, P = t => t < .1 ? .035 + t * .35 : t < .3 ? .070 : t < .8 ? .070 - (t - .3) * .1 : .02; for (let x = -s / 2; x <= s / 2; x += sp) for (let z = -.2; z <= .22; z += sp) { const t = .5 - x / s, y = -z / s; let on = Math.abs(y + .0) < P(t) * 1.05; if (t > .82) on = y > (t - .82) * 1.0 - .04 && y < (t - .82) * 1.0 + .03; if (t > .82 && t < .93 && y < 0 && y > -.10 * (1 - (t - .82) / .11)) on = true; for (const a of [.34, .62]) { const u = y - .05; if (u > 0 && u < .10 && t > a + u * .6 && t < a + .11 + u * .15) on = true; } if (t > .28 && t < .42 && y < -.04 && y > -.15 && t > .28 + (-y - .04) * .8) on = true; if (Math.hypot(t - .08, y - .02) < .016) on = false; if (on) q.push(x + s / 2, 0, z, 0, 1, 0, 1, 0, 0, sp * .56, sp * .56, ...col, 0, B, 0); } }, 4096);
  const yr = act(L, { key: 'fish_year', pid: 'fishshark', mode: 'carry', sec: 5, rest: 7, at: [4.98, 5.65], to: [5.30, 5.65, -.93], y: -.92, up: .10, near: .13, h: .03, r: .24, name: '红的剪影',
    make(c, g) { c.m = grp(g, -.30, .02, 0); sil(c.m, .60, [236, 78, 58]); },
    frame(c, E, k) { const f = seg(k, .62, .95); c.m.scale.set(1 + .40 * f, 1, 1 + .40 * f); c.m.position.y = .02; if (c.b2) { c.b2.scale.set(1 + .12 * f, 1, 1 + .12 * f); c.n.set(Math.round(f)); } } });
  { deco(L, 'fishshark', [5.30, 5.65], g => { const o = grp(g, -.30, .085, 0); sil(o, .60, [70, 130, 206]); yr.b2 = o; const n = card(L, g, 1, -.62, .10, -.06, .12, .8); n.set(0); yr.n = n; }); } yield;
  // 海马
  act(L, { key: 'fish_horse', pid: 'fishhorse', mode: 'hold', calm: 1, sec: 4, rest: 7, soft: 1, at: [HU + .05, HV + .16], y: -.74, h: 0, r: .17, name: '海马的尾巴尖',
    make(c, g) { c.s = seahorse(L, .72); g.add(c.s); c.r = grp(g); glowing(L, c.r, q => { for (let i = 0; i < 18; i++) { const a = i * .349; ob(q, Math.cos(a) * .075, Math.sin(a) * .075, .05, .008, .008, .008, [255, 240, 180], .009); } }, .6); },
    frame(c, E, k) { const nt = E.mood === 'night', f = seg(k, .05, .95), a = E.t; c.s.position.set(.02 + .012 * Math.sin(a * .8) * (1 - f), -.03 + .012 * Math.sin(a * 1.1) * (1 - f), 0); c.s.rotation.z = .05 * Math.sin(a * .7) * (1 - f); c.s.curl(f); c.s.f.scale.x = nt ? .7 : .75 + .25 * Math.sin(a * 26); show(c.r, k < .04); c.r.position.set(.02, .02, 0); } }); yield;
  // 海马旁边的小虾和小蟹
  deco(L, 'fishhorse', [HU + .22, HV - .52], (g, c) => { const s = shrimpm(L, .24, [255, 190, 150], [236, 120, 90]); g.add(s); s.rotation.y = 1.0; c.tick = E => s.go(E.t); }); deco(L, 'fishhorse', [HU + .12, HV + .66], (g, c) => { const s = crab(L, .16, { c: [150, 110, 70], mark: [104, 78, 58], cc: [214, 170, 120], cl: [.6, .6] }); g.add(s); c.tick = E => { s.walk(E.t * 2); s.eat(E.t * 2.4); }; });
}

