// 蛋白石池：奶蓝的一池，有时满，有时空，有时忽然喷一下。前头切开一面看它怎么喷，旁边一只缩小的干碗，岸上一排年份。
import { zone, cut, C, height, XZ, PITS, rho, runD, dye, bx, ob, rr, noise, fbm, lerp, clamp, mix, plant, sm, face, matc, puff, sock, stone, COL, inSpot } from '../base.js';
import { act } from '../life/tool.js';
import { grp, part, kids, line, show, size, seg, reveal, puffm } from '../life/kin.js';
import { B, water, sheet, mask, jet, card, clock, bc } from '../life/turq.js';
const U0 = 17.3, V0 = -4.2, W0 = 1.05, TOP = -.36, BOT = -1.36, F = U0 + .07, CX = -.26, WHITE = [234, 232, 214], OR = [212, 124, 54], Q0 = [98, 184, 190], Q1 = [176, 214, 214];
const DRY = [9.5, 1.2], bowl = d => d < 0 || d > .27 ? 0 : .60 * Math.sqrt(1 - (d / .275) ** 2);
const PIPE = [[CX, -.25], [CX + .04, -.42], [CX - .06, -.56], [CX + .03, -.70], [CX - .02, -.98]], pipeX = y => { for (let i = 1; i < PIPE.length; i++) if (y >= PIPE[i][1]) return lerp(PIPE[i - 1][0], PIPE[i][0], (PIPE[i - 1][1] - y) / (PIPE[i - 1][1] - PIPE[i][1])); return PIPE[4][0]; };
const dryD = (u, b) => { const a = Math.atan2(u - DRY[0], b - DRY[1]); return Math.hypot(u - DRY[0], b - DRY[1]) / (.74 * (1 + .06 * Math.sin(a * 3 + 1) + .04 * Math.sin(a * 5))); };
// 往北拖着的黑褐水迹：从池子右后边出去，越远越宽
const tail = (u, b) => { const s = b - 2.2, m = 12.1 - .10 * s + .35 * Math.sin(b * 1.1); return s < 0 ? 9 : Math.abs(u - m) - (.34 + .16 * s) + (noise(u * 1.6, 3, b * 1.6) - .5) * .7; };
export const Z = zone('opal', '蛋白石池', 2, 5, { start: [16.4, .4],
  dye: (u, v) => rho(PITS.opal, u, v) < 1.2 ? [138, 208, 214, 46] : dye(u, v),
  keep: (u, v) => tail(u, v - C(5)) < .3 || (u > 16.2 && Math.abs(v - C(5) - V0) < 1.8) || Math.hypot(u - 17.6, v - C(5) - 2.5) < 1.7 ? 0 : 1,
  raw: (h, x, z, u, v, b) => { h = cut(h, u, b, U0, V0, W0, TOP, BOT, .15, .85); const d = dryD(u, b); if (d < 1.5) h = d < 1 ? -.36 - .20 * Math.sqrt(1 - d * d) - (d < .13 ? .25 : 0) : lerp(-.35, h, sm(1, 1.5, d)); return h; },
  spots: [
    { id: 'opal_mid', name: '一池奶蓝的水', u: 13.7, v: -.6, h: 5.5, ru: .9, rv: 1.2, stand: [17.0, .4] },
    { id: 'opal_cut', name: '切开的喷口', u: U0, v: V0, h: 1.55, el: .36, rim: -.43, ru: .55, rv: 1.05 },
    { id: 'opal_dry', name: '一只干了的碗', u: DRY[0], v: DRY[1], h: 1.9, ru: .75, rv: .9, stand: [10.9, 1.2] },
    { id: 'opal_north', name: '池子北边的岸', u: 14.1, v: 4.35, h: 2.0, ru: .7, rv: 1.2 },
    { id: 'opal_line', name: '一排年份', u: 18.3, v: 2.5, h: 1.5, el: .30, lift: .42, ru: .5, rv: 1.05 }],
  tint: (a, x, y, z, ny, u, v, b) => { let c = a; const n = noise(u * 2.1, 4, v * 2.1), r = rho(PITS.opal, u, v), t = tail(u, b);
    if (r > 1.0 && r < 1.5) c = mix(c, mix(OR, [232, 176, 84], n), sm(1.30, 1.12, r + (n - .5) * .22) * sm(.99, 1.05, r) * .85);
    if (t < .5 && r > .98) { c = mix(c, [206, 150, 88], sm(.45, .1, t) * .6); c = mix(c, mix([64, 54, 48], [104, 78, 56], n), sm(.12, -.15, t) * .92); }
    const d = dryD(u, b); if (d < 1.5) { c = mix(c, [226, 206, 170], sm(1.5, 1.05, d)); if (d < 1.02) c = d < .14 ? [38, 34, 36] : Math.sin(d * 34) > .75 ? [212, 196, 158] : [242, 240, 226]; }
    if (u > U0 - .1 && u < U0 + 2.1 && Math.abs(b - V0) < W0 + .5 && y < TOP - .10) c = mix([190, 176, 162], [164, 150, 142], n); return c; },
  *build(g, h, w, c, R, S) {
    yield* face(h, U0, c + V0, W0, BOT - .02, TOP, (x, y) => { const d = TOP - y, Y = -d, n = noise(x * 5, 3, y * 9), e = (noise(x * 2.2, 5, 1) - .5) * .07, a = Math.abs(x - CX); if (a < bowl(d)) return d < .10 ? mix(OR, [236, 184, 96], n) : WHITE; if (d > .2) { const q = Math.abs(x - pipeX(Y)); if (q < .040) return [60, 116, 134, .010]; if (q < .066) return [226, 230, 226]; } if (d < .12 + e) return Math.sin(y * 130 + n * 3) > .2 ? [240, 234, 218] : [220, 208, 186]; if (d < .30 + e) return Math.sin(y * 90 + n * 5) > .3 ? [214, 204, 188] : [198, 184, 166]; return noise(x * 4.5 + 9, 8, y * 24) > .66 ? [124, 106, 100] : mix([186, 166, 154], [162, 144, 136], n); }, .0112, .12); yield;
    // 干碗四周裂开、翘起来的旧席子
    for (let i = 0; i < 90; i++) { const a = i * 2.4, r = rr(.90, 1.32) * .74, u = DRY[0] + Math.sin(a) * r, v = c + DRY[1] + Math.cos(a) * r, [x, z] = XZ(u, v); bx(h, x, height(x, z) + .012, z, rr(.06, .12), .018, rr(.05, .09), [[150, 104, 62], [184, 130, 74], [122, 92, 62]][i % 3], .024, rr(0, 3), rr(-.3, .3), rr(-.3, .3)); }
    for (let i = 0; i < 5; i++) { const [x, z] = XZ(rr(12.2, 14), c + rr(-2, 1.6)); puff(h, x, -.55, z, rr(.6, 1.0), rr(1.0, 1.8), rr(.02, .04), [232, 242, 242]); } yield;
    yield* plant([7.4, 19.8, c - 6.8, c + 6.8], S, 700, 44, (x, z, y, u, v) => rho(PITS.opal, u, v) > 1.4 && runD(u, v)[0] > .3 && height(x, z) > -.7 && noise(u * .6 + 4, 3, v * .6) > .5, (x, z, y, u, v) => stone(h, u, v, rr(.05, .12), noise(u, 2, v) > .5 ? COL.sinter2 : COL.grey), .2);
    // 水迹里积着的浅水洼
    yield* plant([10.5, 13.4, c + 3, c + 6.8], S, 400, 26, (x, z, y, u, v) => tail(u, v - c) < -.25, (x, z, y) => ob(h, x, y + .012, z, rr(.08, .2), .022, rr(.06, .14), [112, 140, 146], .036), .05);
    for (const [u, b, H] of [[8.4, -5.6, 2.2], [19.2, 5.9, 2.0]]) sock(h, u, c + b, H);
  } });
export const notes = [
  ['opal_wait', '多半等不到', '把手拿开，什么也不碰，看日历一页一页自己翻', '一页，又一页，池子一点动静都没有。翻到不知第几页，水忽然冲了起来。', '1947 年头一回有人记到它喷，1953 年以后停了。1979 年起又喷，多数年份至少一回，没有准时候。日历翻几页会喷是随手定的，真去等，多半白等。'],
  ['opal_burst', '一大股就完了', '手指停在池子中间，水冲起来也别挪开，看岸边一圈灯数秒，一盏五秒', '头一下最高，后面全是小水花，越来越矮。十二盏灯亮满，池子又静了。', '记下来的样子是一次一大股，再溅一阵，合起来约一分钟。最高的有 24 米，矮的 6 米。画里的水柱照池子的大小压矮了。'],
  ['opal_boil', '水先在底下翻', '盯着喷口，看见一团水翻上来的时候点一下，点中两回', '第二团翻到水面，鼓起一个包，紧跟着整股水就冲出去了。', '看过的人说，喷以前看得见水在翻。可是它来得突然，没有准时候。头一团翻上来又落回去，是画里安排的，口子底下的样子也是猜的。'],
  ['opal_clock', '喷完三个多小时', '手指绕着钟面转三圈，从 5 点 36 分转到 8 点 56 分，看碗里的水', '水面一点一点低下去，碗边那圈橙色的席子整个露在外面，只剩碗底一小汪。', '2024 年 10 月 15 日清早 5 点 36 分，有人记到它喷了约 19 米，8 点 56 分又记了一笔，说水掉得很深。掉了几米没有写，画里的深浅是猜的。'],
  ['opal_peel', '揭开一片干席子', '点住碗里那片干席子，往右拉，把它揭起来', '席子卷成一卷，掉着渣。底下是一只白碗，正中一个黑口子，一滴水也没有。', '它在 2005 年干透过，2008 年又回满，成了一池鲜绿。2014 年 9 月也有人记到它干了，第二天又见了水。这里是一只缩小的碗，口子多大、碗底什么样都是画的。'],
  ['opal_years', '满一回，空一回', '把六块年份牌一块一块点亮，看上面的玻璃杯', '1947、1953、1979 在喷，2005 是空的，2008 一杯绿水，2024 又满又喷。', '1953 年以后停了二十多年，1979 年才又喷。记录断断续续，中间漏掉的多，杯子只画记到的那几年。前三只杯子里水多深没有人记，这里不画水。为什么一会儿满一会儿空，没有查到。'],
  ['opal_spill', '水往北边淌', '手指从池子边往右划，给满出来的水引一条路', '薄薄一层水跟着手指铺开。水走过的白石头，慢慢变成了褐黑色。', '2024 年 7 月有人记它满了，水从北边溢出去。2022 年 8 月从天上拍的照片里，北边也拖着一大片黑褐的水迹，就是旁边那一条的样子。黑的是什么没有查到，也许是喜欢湿的菌。画里右边算北。'],
  ['opal_gem', '拿块蛋白石比一比', '夹起那块蛋白石，放到池边，凑着水比颜色', '石头奶白里泛着蓝，跟池水差不多。石头里还闪着几点红和绿，水里没有。', '名字大概是照颜色起的，这句是推想。巧的是，热水边刚结出来的硅华，也是蛋白石一类的东西，只是不闪彩。放大镜里从左到右是宝石、池水、新结的硅华。']
];
export function* life(L) {
  // 池子正中：等它喷，和喷起来以后
  const mid = [13.8, -.5], Y = PITS.opal.y;
  act(L, { key: 'opal_wait', pid: 'opal_mid', mode: 'still', away: 1.0, sec: 13, rest: 8, at: [13.3, -3.95], y: Y + .22, h: .1, r: .5, weak: 1, name: '',
    make(c, g) { const o = grp(g, -.15, .30, .1); o.rotation.x = -.5; part(L, o, q => { bc(q, 0, 0, -.03, .82, .80, .04, [168, 108, 70], .035); bc(q, 0, 0, 0, .72, .70, .03, [252, 248, 236], .035); bc(q, 0, .29, .02, .72, .13, .03, [214, 74, 56], .035); for (const x of [-.2, .2]) bc(q, x, .38, .03, .05, .12, .05, [90, 90, 100], .03); }, 2048); c.pg = kids(L, o, 3, q => { bc(q, 0, 0, .0, .70, .56, .02, [250, 244, 228], .035); }, 512); c.nn = card(L, o, 2, 0, -.06, .06, .30, 0, [252, 248, 236], [70, 66, 80]); c.j = jet(L, grp(g, 3.45, -.3, .5), 150, .045); },
    frame(c, E, k) { const n = k * 34, f = n % 1, go = k > 0 && k < .82; c.nn.set(go || k ? 1 + Math.floor(Math.min(n, 27.9)) : 1); c.pg.forEach((o, i) => { show(o, i === 0 && go); o.position.set(0, -.04 + .5 * f * f, .08 + .9 * f); o.rotation.x = -1.8 * f; }); const H = seg(k, .84, .88) * (1 - seg(k, .93, 1)); c.j.go(E, 2.6 * H, .75, .9); } });
  act(L, { key: 'opal_burst', pid: 'opal_mid', mode: 'hold', sec: 9, rest: 9, at: mid, y: Y + .02, h: .05, r: .75, name: '池子正中',
    make(c, g) { c.j = jet(L, g, 170, .045); c.s = jet(L, g, 60, .040); c.l = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283, o = grp(g, Math.sin(a) * 2.0, .06, -Math.cos(a) * 1.35), p = grp(o), q1 = grp(o); part(L, p, q => ob(q, 0, 0, 0, .10, .07, .10, [94, 116, 126], .035), 128); part(L, q1, q => ob(q, 0, .03, 0, .13, .10, .13, [255, 206, 74], .035), 128); o.p = p; o.q = q1; return o; }); c.b = kids(L, g, 16, q => ob(q, 0, 0, 0, .07, .04, .07, [240, 250, 252], .03), 32); },
    frame(c, E, k) { const on = k > 0 && !c.done, H = seg(k, .06, .12) * (1 - seg(k, .22, .36)), s = seg(k, .2, .28) * (1 - seg(k, .5, .98)) * (.6 + .4 * Math.abs(Math.sin(E.t * 2.3))); c.j.go(E, 2.7 * H, .8, .9); c.s.go(E, 1.1 * s, .8, 1.2); c.l.forEach((o, i) => { const v = k * 12.2 > i + .9; show(o.q, v); show(o.p, !v && k > 0); }); for (const o of c.b) { const f = (E.t * .8 + o.f) % 1, a = o.i * 2.4; show(o, on); o.position.set(Math.cos(a) * (.2 + .9 * f), .03, Math.sin(a) * (.2 + .7 * f)); o.scale.setScalar(Math.max(.1, 1 - f)); } } }); yield;
  // 剖面：翻水和钟
  const st = {};
  act(L, { key: 'opal_boil', pid: 'opal_cut', mode: 'timing', taps: 2, every: 4.6, win: [.50, .86], sec: 5, rest: 6, miss: '还没翻上来，再等一下。', at: [F, V0 + CX], y: TOP, h: .02, r: .30, name: '喷口上的水',
    make(c, g) { c.w = water(L, g, -.6, .6, -.27, -.015, .03, (x, y) => Math.abs(x) < bowl(-y) - .008 ? mix(Q1, Q0, clamp(-y * 5)) : null); c.j = jet(L, grp(g, 0, -.05, .06), 130, .013); c.d = kids(L, g, 26, q => ob(q, 0, 0, 0, .017, .015, .015, [222, 246, 246], .012), 32); c.h = grp(g, 0, -.03, .04); part(L, c.h, q => { ob(q, 0, 0, 0, .15, .06, .05, [206, 236, 236], .014); ob(q, 0, .03, 0, .09, .05, .045, [236, 250, 250], .014); }, 512); },
    frame(c, E, k) { const lv = st.k || 0, p = c.pt || 0, up = seg(p, .06, .5), y = -.035 - .185 * lv, blow = k > .5 ? seg(k, .55, .66) * (1 - seg(k, .84, .98)) : 0; c.w(y); for (const o of c.d) { const q = lerp(-.95, y, clamp(up * 1.12 - .12 * o.f)), a = o.i * 2.4; show(o, p > .06 && p < .95); o.position.set(pipeX(Math.min(q, -.26)) - CX + (q > -.25 ? Math.cos(a) * .10 * o.e : .022 * Math.cos(a)), q + .02 * Math.sin(E.t * 9 + a), .045); } size(c.h, lv > .3 ? 0 : seg(p, .48, .60) * (1 - seg(p, .84, .94)) * (1 + .1 * Math.sin(E.t * 12))); c.h.position.y = y + .01; c.j.go(E, .74 * blow, .20, 1.1); } });
  act(L, { key: 'opal_clock', pid: 'opal_cut', mode: 'circle', turns: 3, rest: 7, at: [F, V0 + .68], y: TOP - .13, h: 0, r: .27, name: '一座钟',
    make(c, g) { c.c = clock(L, g, 0, 0, .03, .23); },
    frame(c, E, k) { st.k = k; const m = 336 + 200 * k; c.c.set(m / 60, m % 60); } }); yield;
  // 干碗
  act(L, { key: 'opal_peel', pid: 'opal_dry', mode: 'pull', dir: [1, 0], len: .5, sec: 3, rest: 8, at: DRY, y: -.42, h: .03, r: .42, name: '一片干席子',
    make(c, g) { const T = [[158, 108, 62], [190, 136, 76], [132, 96, 62], [206, 160, 100]]; c.s = Array.from({ length: 13 }, (_, i) => { const x = (i - 6) * .082, o = grp(g, x, 0, 0), l = .50 * Math.sqrt(1 - (i - 6) ** 2 / 46); part(L, o, q => { for (let z = -l; z < l; z += .02) for (let a = -.041; a < .042; a += .02) { const n = noise((x + a) * 9, 3, z * 9), cr = Math.abs(noise((x + a) * 6 + 4, 8, z * 6) - .5) < .025; q.push(a, .012 + .018 * n, z, 0, 1, 0, 1, 0, 0, .014, .014, ...(cr ? [82, 62, 46] : T[Math.floor(n * 3.99)]), 0, B, 0); } }, 512); o.x = x; o.i = i; return o; }); c.p = puffm(L, g, 22, .16, [176, 134, 86]); },
    frame(c, E, k) { const p = c.force !== undefined ? clamp(k / .6) : c.put ? 1 : c.pull || 0, t = seg(k, .6, .9), e = -.56 + 1.12 * p; c.s.forEach(o => { const s = o.x - e; if (s >= 0) { o.position.set(o.x + .7 * t, .7 * t * .1, 0); o.rotation.z = 0; } else { const a = Math.min(-s / .115, 7.5), r = .115 - .006 * a; o.position.set(e + Math.sin(-a) * r + .7 * t, r - Math.cos(a) * r + .02 + .07 * t, 0); o.rotation.z = -a; } }); c.p.go(clamp(k * 1.4), 1.1); } }); yield;
  // 北边：引水，和一块蛋白石
  { const at = [14.1, 3.16], P = [[.02, 0], [.42, .10], [.84, -.04], [1.26, .10], [1.68, -.02], [2.08, .08]], mz = x => { for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], clamp((x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]))); return P[5][1]; };
    act(L, { key: 'opal_spill', pid: 'opal_north', mode: 'trace', sec: 6, rest: 9, near: .15, at, h: .02, r: .16, P, name: '',
      make(c, g) { const tile = (k, y, f) => part(L, g, q => { for (let x = -.16; x < 2.35; x += .025) for (let z = -.6; z < .6; z += .025) { const w = (.10 + .15 * x) * k * (.8 + .5 * noise(x * 6, 3, z * 3)) * Math.min(1, (2.42 - x) * 3), d = Math.abs(z - mz(x)); if (d > w) continue; q.push(x, Math.max(c.gy(x, z), x < .1 ? Y - c.y0 : -9) + y, z, 0, 1, 0, 1, 0, 0, .0175, .0175, ...f(x, z, d / w), 0, B, 0); } }, 4096); c.a = reveal(tile(1.6, .010, (x, z, d) => mix([62, 50, 44], [124, 88, 58], clamp(d * 2 - 1.1) * .6 + .35 * noise(x * 8, 2, z * 8))), .3); c.b = reveal(tile(.75, .022, (x, z, d) => mix([92, 164, 182], [150, 200, 208], d)), .06); c.l = kids(L, g, 16, q => bc(q, 0, 0, 0, .07, .014, .018, [246, 254, 255], .014), 16); part(L, g, q => { for (const [x, z] of P) ob(q, x, c.gy(x, z - .0) + .045, z, .020, .014, .020, [255, 214, 90], .014); }, 256); },
      frame(c, E, k) { c.b(k); c.a(clamp(k * 1.25 - .25)); for (const o of c.l) { const f = (E.t * .28 + o.f) % 1, x = f * 2.1; show(o, f < k - .04); const z = mz(x) + (o.e - .5) * .12; o.position.set(x, Math.max(c.gy(x, z), -.1) + .06, z); } } }); }
  act(L, { key: 'opal_gem', pid: 'opal_north', mode: 'carry', sec: 3.5, rest: 9, at: [14.85, 4.55], to: [14.62, 3.24, -.54], h: .06, r: .15, near: .17, name: '一块蛋白石', lens: { R: .30, dx: .50, dy: .06, D: .7, col: [58, 66, 76], make(e, c) { const bl = (x, f) => part(L, e, q => { for (let i = -5; i <= 5; i++) for (let j = -10; j <= 10; j++) q.push(x + i * .0135, j * .0135, .03, 0, 0, 1, 1, 0, 0, .0092, .0092, ...f(i, j), 0, B, 0); }, 512); bl(-.18, (i, j) => { const n = noise(i * .9 + 3, 2, j * .9); return n > .68 ? [240, 110, 104] : n < .30 ? [96, 212, 150] : n > .60 ? [255, 214, 130] : mix([196, 222, 236], [232, 240, 240], n); }); bl(0, (i, j) => mix([112, 188, 206], [160, 212, 222], noise(i * .3, 5, j * .3))); bl(.18, (i, j) => Math.sin(j * 1.1 + noise(i * .5, 1, j * .3) * 3) > .2 ? [246, 242, 230] : [226, 220, 204]); } },
    make(c, g) { part(L, g, q => { ob(q, 0, .055, 0, .105, .062, .080, [206, 228, 238], .016); ob(q, .045, .085, .015, .058, .045, .050, [228, 238, 240], .016); for (const [x, y, z, k] of [[-.05, .10, .04, 0], [.02, .12, .05, 1], [.07, .10, .055, 2], [-.02, .07, .078, 1], [.05, .065, .068, 0], [-.075, .07, .045, 2]]) ob(q, x, y, z, .017, .014, .014, [[240, 104, 100], [90, 214, 150], [255, 206, 110]][k], .013); }, 1024); },
    frame() { } }); yield;
  // 一排年份
  { const YR = [1947, 1953, 1979, 2005, 2008, 2024], X = i => -.90 + .36 * i, P = YR.map((_, i) => [X(i), .02, .46]), LV = [0, 0, 0, 0, .9, .92], JET = [1, 1, 1, 0, 0, 1];
    act(L, { key: 'opal_years', pid: 'opal_line', mode: 'count', sec: 3, rest: 10, near: .20, at: [18.3, 2.5], h: .4, r: .17, P, name: '年份牌',
      make(c, g) { c.y = YR.map((y, i) => { const o = grp(g, X(i), c.gy(X(i), 0), 0); part(L, o, q => { bc(q, 0, .13, -.01, .035, .28, .03, [150, 104, 70], .015); bc(q, 0, .33, 0, .27, .03, .10, [186, 136, 92], .015); for (const s of [-1, 1]) line(q, [[s * .105, .35, .02], [s * .115, .58, .02]], .011, [226, 240, 244], .013); line(q, [[-.105, .355, .02], [.105, .355, .02]], .011, [226, 240, 244], .013); if (i === 3) for (const x of [-.06, -.01, .05]) ob(q, x, .375, .02, .026, .010, .018, [164, 112, 66], .012); }, 1024); const n = card(L, o, 4, 0, .19, .03, .064); n.set(y); const w = LV[i] ? water(L, o, -.09, .09, .36, .57, .01, () => i === 4 ? [92, 200, 112] : [150, 206, 216]) : null, j = JET[i] ? jet(L, grp(o, 0, .37, .02), 34, .011) : null, lamp = grp(o, 0, .06, .02); part(L, lamp, q => ob(q, 0, 0, 0, .026, .026, .018, [255, 206, 70], .013), 64); return { o, w, j, lamp, a: 0 }; }); },
      frame(c, E) { c.y.forEach((q, i) => { const on = c.force !== undefined ? c.force * 6.1 > i : c.done || (c.hit || 0) >> i & 1; q.a = clamp(q.a + (on ? E.dt : -E.dt) * 1.2); show(q.lamp, q.a > .05); if (q.w) q.w(.36 + .215 * LV[i] * q.a); if (q.j) q.j.go(E, .42 * q.a, .07, 1.3); }); } }); }
}
