// 水和冰的几块地：冰尘洞、冰面溪、冰臼、冰裂缝；雪上的两块：红雪、傍晚的雪
import { zone, ob, bx, ICE, m, mix, clamp, lerp, rr, noise, K, HOLES, brookV, surf, flatIce, waterAt, MOU, XZ } from '../base.js';
import { act, part, grp, show, size, seg, wave, deco } from '../life/tool.js';
import { worm, pen } from '../life/cast.js';
import { ripple } from '../life/props.js';
const film = (L, g, r, c, n = 200, y = .022, s = .017) => part(L, g, q => { for (let i = 0; i < n; i++) { const a = i * 2.4, f = Math.sqrt((i + .5) / n) * r, X = Math.cos(a) * f, Z = Math.sin(a) * f; q.push(X, y, Z, 0, 1, 0, 1, 0, 0, s, s, ...(typeof c === 'function' ? c(X, Z, f / r) : c), 0, K.BODY, 0); } });
const wl = i => waterAt(HOLES[i][0], HOLES[i][1]);

/* ---------- 冰尘洞 ---------- */
const cryo = { Z: zone('cryo', '冰尘洞', 1, 5, { spots: [{ id: 'crA', name: '一口冰尘洞', u: -.3, v: .05, h: 1.2, keep: 1 }, { id: 'crB', name: '一片小洞', u: 3.0, v: 3.2, h: 1.4, keep: 1 }] }),
  notes: [
    ['cr_sink', '自己挖的井', '手指停在冰上那撮黑灰上，让太阳晒着', '黑灰一点点往下沉，在冰里沉出一口直上直下的小井。', '灰颜色深，比旁边的白冰晒得热，底下的冰先化。这种洞叫冰尘洞。'],
    ['cr_deep', '不会一直深下去', '夹起那根小尺子，放进洞里', '水面下就那么深，尺子到底了。', '洞底往下化，洞口的冰面也在往下化。两边一样快的时候，深浅就停住了。'],
    ['cr_grain', '一粒一粒的', '手指停在洞底的黑泥上', '镜子里是一颗小圆球，外面缠满了细丝。', '细丝是蓝细菌，把矿物的细粒和碎屑缠成一团。洞里的别的小东西，靠它晒太阳做出来的养分过活。'],
    ['cr_bub', '底下冒泡', '看见洞底有泡的时候点一下，连点三次', '一颗小气泡脱开黑泥，摇摇晃晃升上来。', '蓝细菌见光就造养分，放出氧气。看得见的泡是画的，真的多半溶在水里。'],
    ['cr_lid', '夜里盖上盖子', '白天先看它一眼，再把天光拨到夜里', '水面结了一层薄冰，井口白了。', '晴天的夜里冰面往外散热，表面的一点水先冻上，第二天再化开。鲁特冰川上 2023 年有人采过十五口这样的洞。']],
  *life(L) {
    const [h0, h1] = HOLES, c = 28;
    act(L, { key: 'cr_grain', pid: 'crA', mode: 'hold', sec: 4, at: [h0[0], h0[1] - c], y: wl(0), h: 0, r: .17, name: '洞底的黑泥', lens: { R: .27, dx: .62, dy: .15, col: [92, 140, 164], make(g, q) { q.b = grp(g); part(L, q.b, a => { const p = pen(a); p.blob(0, 0, .135, .125, (x, y, r) => noise(x * 5, 2, y * 5) > .55 ? [150, 132, 108] : [70, 60, 52], .004, .011); for (let i = 0; i < 16; i++) { const P = [], s = i * .39; for (let j = 0; j <= 8; j++) { const t = s + j * .28, r = .11 + .035 * Math.sin(j * 1.1 + i); P.push([Math.cos(t) * r, Math.sin(t) * r]); } p.line(P, .008, i % 2 ? [58, 128, 108] : [84, 158, 128], .012); } }, 2048); } }, frame(q, E) { if (q.b) q.b.rotation.z = .12 * Math.sin(E.t * .6); } }); yield;
    act(L, { key: 'cr_sink', pid: 'crA', mode: 'hold', sec: 5, mood: 'day', no: '要有太阳才行。', at: [.05, -.42], h: .03, r: .15, name: '一撮黑灰', make(q, g) { q.w = film(L, g, .11, (x, z, f) => f > .8 ? [150, 206, 234] : [52, 104, 148], 130); q.d = grp(g); part(L, q.d, a => { for (let i = 0; i < 16; i++) { const t = i * 2.4, r = .022 * Math.sqrt(i); ob(a, Math.cos(t) * r, .035, Math.sin(t) * r, .022, .016, .022, i % 2 ? [54, 48, 44] : [74, 66, 58], .013); } }); }, frame(q, E, k) { size(q.w, k * 1.05); q.d.position.y = -.012 * k; q.d.scale.setScalar(1 - .25 * k); } }); yield;
    act(L, { key: 'cr_deep', pid: 'crA', mode: 'carry', to: [h1[0], h1[1] - c, wl(1) - .06], near: .14, up: .16, sec: 2, at: [.2, .12], h: .1, r: .15, name: '小尺子', make(q, g) { q.s = grp(g); part(L, q.s, a => { for (let i = 0; i < 9; i++) bx(a, 0, .02 + i * .034, 0, .034, .034, .02, i % 2 ? [40, 44, 50] : [250, 240, 200], .012); }); }, frame(q, E, k) { const f = seg(k, .5, 1); q.s.rotation.z = 1.35 * (q.held || q.put || k > .5 ? 0 : 1); q.s.position.y = -.05 * f; } }); yield;
    act(L, { key: 'cr_bub', pid: 'crB', mode: 'timing', every: 3, win: [.25, .7], taps: 3, sec: 1.8, miss: '现在没有泡，等下一颗。', at: [HOLES[2][0], HOLES[2][1] - c], y: wl(2), h: 0, r: .17, name: '洞里的气泡', make(q, g) { q.b = [0, 1, 2].map(i => { const o = grp(g); part(L, o, a => ob(a, 0, 0, 0, .024, .024, .024, [236, 250, 255], .012)); return o; }); }, frame(q, E) { const t = q.pt || 0; q.b.forEach((o, i) => { const f = seg(t, .2 + i * .07, .62 + i * .07); show(o, f > .02 && f < .98); o.position.set(.05 * Math.sin(i * 2 + f * 6), -.03 + .06 * f, .04 * Math.cos(i * 3)); }); } }); yield;
    act(L, { key: 'cr_lid', pid: 'crB', mode: 'sky', from: 'day', till: 'night', sec: 4, at: [HOLES[6][0], HOLES[6][1] - c], y: wl(6), h: 0, r: .17, name: '洞口的水面', make(q, g) { q.f = film(L, g, HOLES[6][2], (x, z) => noise(x * 30, 1, z * 30) > .5 ? [244, 250, 255] : [206, 230, 244], 200, .025, .014); }, frame(q, E, k) { size(q.f, E.mood === 'night' ? Math.max(.03, k) : 0); } });
  } };

/* ---------- 冰面溪 ---------- */
const bu = -1.4, bv = brookV(bu) - 14, bu2 = 4.2, bv2 = brookV(bu2) - 14;
const brook = { Z: zone('brook', '冰面溪', 1, 4, { spots: [{ id: 'brA', name: '蓝色的溪', u: bu, v: bv, h: 1.7, ru: .8, rv: 1.0, keep: 1, lift: -.15 }, { id: 'brB', name: '溪边的冰', u: bu2, v: bv2 + .55, h: 1.4, keep: 1 }] }),
  notes: [
    ['br_blue', '为什么是蓝的', '手指贴着水面，慢慢从左划到右', '越靠中间水越深，也越蓝。', '光在冰和水里走得越远，红的那一头被吃掉越多，剩下蓝的。所以深的地方最蓝，冰裂缝底下也是。'],
    ['br_chip', '跟着冰渣走', '跟住那块漂着的小冰', '它转着圈往下漂，一直往冰臼那边去。', '化出来的水在冰面上自己冲出一条沟。沟底是光溜溜的冰，没有石头，也没有泥。'],
    ['br_night', '夜里水小', '白天先看它一眼，再把天光拨到夜里', '水面上的亮纹慢下来，快停了。', '太阳一下去，冰化得少，溪也跟着小了。冰面上的溪大多是下午最大。这是一般的规律，这条溪没有专门的数。'],
    ['br_rot', '一碰就碎', '在溪边的白冰上来回拨', '面上一层酥了，散成一粒一粒。', '太阳晒进冰面里头，冰晶先从边缝化开，变得又白又松。底下还是结实的蓝冰。']],
  *life(L) {
    const u = bu, y = waterAt(bu, bv + 14);
    act(L, { key: 'br_blue', pid: 'brA', mode: 'slow', long: .55, max: .55, fast: '划得太快了，慢一点。', at: [u + .3, brookV(u + .3) - 14], y, h: 0, r: .5, weak: 1, name: '水面', make(q, g) { q.r = [0, 1].map(() => ripple(L, g)); }, frame(q, E, k) { q.r.forEach((r, i) => { r.go(k > .02 && k < 1 ? (E.t * .8 + i / 2) % 1 : 0, .5); r.position.set(lerp(-.5, .5, k), .03, 0); }); } }); yield;
    act(L, { key: 'br_chip', pid: 'brA', mode: 'follow', sec: 5, near: .22, at: [u, bv], y, h: 0, r: .2, name: '漂着的小冰', T: t => { const z = -.45 + .42 * (1 - Math.cos(t * .5)), x = brookV(bu + z) - brookV(bu) + .12 * Math.sin(t * .9); return [x, z, .03]; }, make(q, g) { q.b = grp(g); part(L, q.b, a => bx(a, 0, .02, 0, .13, .07, .10, [246, 251, 254], .018)); }, frame(q, E) { const p = q.o.T(q.ft || E.t * .3); q.b.position.set(p[0], .01, p[1]); q.b.rotation.y = E.t * .5; } }); yield;
    act(L, { key: 'br_night', pid: 'brA', mode: 'sky', from: 'day', till: 'night', sec: 5, at: [u - .42, brookV(u - .42) - 14], y, h: 0, r: .22, name: '水上的亮纹', make(q, g) { q.l = Array.from({ length: 12 }, (_, i) => { const o = grp(g); part(L, o, a => { for (let j = 0; j < 7; j++) a.push(.012 * Math.sin(j), .03, j * .024, 0, 1, 0, 0, 0, 1, .011, .011, 206, 240, 250, 0, K.BODY, 0); }); o.X = ((i * .618) % 1 - .5) * .7; o.p = (i * .37) % 1; return o; }); q.s = 1; }, frame(q, E, k) { const w = E.mood === 'night' ? 1 - .85 * Math.max(k, .1) : 1; q.a = (q.a || 0) + E.dt * w; q.l.forEach((o, i) => { const f = (q.a * .5 + o.p) % 1, z = -.4 + 1.5 * f; o.position.set(o.X + brookV(q.u + z) - brookV(q.u), 0, z); show(o, i < 12 * w && f < .95); }); } }); yield;
    act(L, { key: 'br_rot', pid: 'brB', mode: 'rub', len: 1.4, at: [bu2 + .1, bv2 + 1.15], h: .04, r: .2, name: '白冰', make(q, g) { q.b = Array.from({ length: 30 }, (_, i) => { const o = grp(g), a = i * 2.4, r = .038 * Math.sqrt(i), s = rr(.03, .05); part(L, o, c => bx(c, 0, 0, 0, s, s, s, i % 3 ? [246, 251, 254] : [214, 234, 246], .016, a)); o.X = Math.cos(a) * r; o.Z = Math.sin(a) * r; return o; }); film(L, g, .2, [112, 184, 224], 220, .024); }, frame(q, E, k) { q.b.forEach((o, i) => { const f = seg(k, i / 45, i / 45 + .35), e = 1 + 1.1 * f, X = o.X * e, Z = o.Z * e; o.position.set(X, .05 + .06 * Math.sin(3.14 * f), Z); o.rotation.set(f * 3, f * 2, 0); }); } });
  } };

/* ---------- 冰臼 ---------- */
const mTop = flatIce(MOU[0], MOU[1]);
const moulin = { Z: zone('moulin', '冰臼', 2, 4, { spots: [{ id: 'moA', name: '冰臼口', u: 16.25, v: 0, h: 4.2, ru: 1.6, rv: 1.9, keep: 1 }, { id: 'moB', name: '洞口边的冰', u: 16.9, v: 1.6, h: 1.3 }] }),
  notes: [
    ['mo_drop', '掉下去', '点一下洞口边那块冰', '它滑进洞里，往下掉，掉到看不见的地方。', '冰面上的水找着缝，就往下钻，钻出一根竖着的洞，叫冰臼。鲁特冰川上有，没有专门的装备下不去。'],
    ['mo_hear', '听水', '搅一下洞口，再把手拿开，静静等着', '溪水一头栽下去，白花花一条，很久才落到底。', '水从这儿进到冰里头，在里面冲出冰洞。洞有多深画不出来，这里只挖了两米。'],
    ['mo_two', '白冰和蓝冰', '先点那块白的，再点那块蓝的', '白的里头全是小气泡，蓝的几乎没有。', '气泡把光都散开，看着就白。压得久的冰，气泡挤没了，晶粒也大，光走得远，看着就蓝。']],
  *life(L) {
    deco(L, 'moA', [MOU[0], 0], (g, d) => { d.f = Array.from({ length: 34 }, (_, i) => { const o = grp(g); part(L, o, q => ob(q, 0, 0, 0, .035, .10, .035, i % 3 ? [226, 244, 252] : [160, 214, 240], .022)); o.X = ((i * .618) % 1 - .5) * .75; o.p = (i * .41) % 1; return o; }); d.tick = E => { const w = E.mood === 'night' ? .45 : 1; d.f.forEach((o, i) => { const t = (E.t * .8 + o.p) % 1, y = mTop - .18 - 1.75 * t * t; show(o, i < 34 * w); o.position.set(o.X * (1 - .2 * t), y - d.y, -MOU[2] + .10 + .5 * t); }); }; }, mTop); yield;
    act(L, { key: 'mo_drop', pid: 'moA', mode: 'tap', sec: 4, at: [MOU[0] + .5, 1.62], y: mTop + .08, h: .08, r: .24, name: '一块冰', make(q, g) { q.b = grp(g); part(L, q.b, a => bx(a, 0, .08, 0, .26, .18, .22, [226, 242, 250], .024)); }, frame(q, E, k) { const f = seg(k, .05, .35), d = clamp((k - .3) / .45); q.b.position.set(-.85 * f - .25 * d, -1.95 * d * d, -.3 * f); q.b.rotation.set(2 * d, d * 3, -.4 * f); show(q.b, d < .98); } }); yield;
    act(L, { key: 'mo_hear', pid: 'moA', mode: 'still', pre: 1, sec: 5, away: .5, at: [MOU[0] - .95, -.1], y: mTop, h: 0, r: .5, weak: 1, name: '水往下栽的地方', make(q, g) { q.r = [0, 1, 2].map(() => ripple(L, g)); }, frame(q, E, k) { q.r.forEach((r, i) => { r.go(k > .02 && k < 1 ? (E.t * .5 + i / 3) % 1 : 0, .7); r.position.set(0, .05, .8); }); } }); yield;
    const bl = (g, c, n, d) => part(L, g, q => { bx(q, 0, .12, 0, .30, .24, .24, c, .020); for (let i = 0; i < n; i++) ob(q, rr(-.13, .13), .245, rr(-.10, .10), .012, .010, .012, d, .012); }, 1024);
    act(L, { key: 'mo_two', pid: 'moB', mode: 'pair', sec: 3, at: [16.85, 1.2], h: .2, r: .2, name: '白的冰', at2: [16.85, 2.0], h2: .2, r2: .2, name2: '蓝的冰', make(q, g) { q.b = grp(g); bl(q.b, [240, 246, 250], 30, [255, 255, 255]); q.p = part(L, g, a => { for (let i = 0; i < 26; i++) ob(a, rr(-.13, .13), rr(.27, .5), rr(-.08, .08), .012, .012, .012, [255, 255, 255], .012); }); }, make2(e, g) { e.b = grp(g); bl(e.b, [86, 166, 220], 1, [200, 232, 248]); e.p = part(L, g, a => { for (let i = 0; i < 2; i++) ob(a, i * .1 - .05, .34 + .06 * i, 0, .012, .012, .012, [255, 255, 255], .012); }); }, frame(q, E) { show(q.p, q.ka > .02 && q.ka < 1); q.p.position.y = .15 * q.ka; const e = q.two; show(e.p, q.kb > .02 && q.kb < 1); e.p.position.y = .15 * q.kb; q.b.position.y = .06 * Math.sin(3.14 * q.ka); e.b.position.y = .06 * Math.sin(3.14 * q.kb); } });
  } };

/* ---------- 冰裂缝 ---------- */
const crack = { Z: zone('crack', '冰裂缝', 0, 3, { spots: [{ id: 'ckA', name: '最宽的一道', u: -12.55, v: .2, h: 2.6, ru: 1.2, rv: 1.6, keep: 1 }] }),
  notes: [
    ['ck_open', '冰也会扯开', '点住缝边上那面小旗，往右拉', '小旗牵着绳绷紧了，缝边掉下几粒冰渣。', '冰川往前走，有的地方快，有的地方慢。上面一层冰脆，扯不动就裂开。'],
    ['ck_blue', '越往下越蓝', '手指停在裂缝上，往里看', '缝口发白，往下变成浅蓝，再往下是深蓝。', '光钻得越深，剩下的越蓝。有个老传说讲冰里的蓝是冰虫弄的，那不是真的。'],
    ['ck_line', '一层一层', '沿着裂缝边，一段一段划过去', '亮的一道，暗的一道，挨着排下去。', '一年年的雪压成冰，中间夹着灰，就留下了一道道的线。这里的层是示意，没有照哪一处真的冰壁描。']],
  *life(L) {
    const e = surf(...XZ(-12.6, .2), -12.6, .2);
    act(L, { key: 'ck_open', pid: 'ckA', mode: 'pull', dir: [1, 0], len: .3, sec: 2, at: [-12.45, -.7], h: .2, r: .22, name: '小旗', make(q, g) { part(L, g, a => bx(a, 0, .18, 0, .03, .40, .03, [90, 80, 74], .015)); q.f = grp(g); part(L, q.f, a => bx(a, .10, .32, 0, .20, .12, .02, [226, 86, 60], .018)); q.c = Array.from({ length: 6 }, (_, i) => { const o = grp(g); part(L, o, a => bx(a, 0, 0, 0, .05, .05, .05, [240, 248, 252], .018)); o.i = i; return o; }); }, frame(q, E, k) { q.f.scale.x = 1 + .5 * clamp(k / .6); q.f.rotation.y = .15 * Math.sin(E.t * 3); q.c.forEach(o => { const f = clamp((k - .6) / .4 - o.i * .06); show(o, f > .01 && f < .95); o.position.set(.12 * o.i - .3, .03 - 1.6 * f * f, -.35 - .45 * f); }); } }); yield;
    act(L, { key: 'ck_blue', pid: 'ckA', mode: 'hold', sec: 4, at: [-13.6, .55], y: e - .1, h: 0, r: .4, name: '裂缝里头', make(q, g) { q.p = Array.from({ length: 5 }, (_, i) => { const o = grp(g); part(L, o, a => ob(a, 0, 0, 0, .05, .05, .05, mix([246, 251, 254], ICE.deep, i / 4), .02)); return o; }); }, frame(q, E, k) { q.p.forEach((o, i) => { const f = seg(k, i * .16, i * .16 + .2); size(o, f * (k < 1 ? 1 : .01)); o.position.set((i - 2) * .16, .10 - .42 * i * .3, 0); }); } }); yield;
    const P = [-.6, -.2, .2, .6].map(x => [x, -.02, .05]);
    act(L, { key: 'ck_line', pid: 'ckA', mode: 'trace', P, near: .2, sec: 2, at: [-12.72, .85], h: .05, r: .3, name: '裂缝边', make(q, g) { q.l = P.map((p, i) => { const o = grp(g, p[0], q.gy(p[0], p[1]) + .03, p[1]); part(L, o, a => { for (let j = 0; j < 12; j++) ob(a, (j - 5.5) * .034, 0, 0, .019, .012, .03, i % 2 ? [92, 160, 208] : [130, 120, 112], .015); }); return o; }); }, frame(q, E, k) { q.l.forEach((o, i) => size(o, clamp(k * 4 - i))); } });
  } };

/* ---------- 红雪 ---------- */
const RED = [[226, 104, 108], [206, 78, 90], [238, 140, 134]], red = { Z: zone('red', '红雪', 0, 2, { spots: [{ id: 'reA', name: '发红的老雪', u: -13.4, v: .4, h: 1.4 }, { id: 'reB', name: '一块白一块红', u: -10.6, v: 3.2, h: 1.4 }] }),
  notes: [
    ['re_press', '按出一个红印', '手指按住雪停一会儿，再松开', '压实的雪印里，颜色一下子深了，像西瓜瓤。', '红的是雪藻，一种单细胞的藻，住在正在化的雪里。英文里就叫它西瓜雪。'],
    ['re_cell', '红颜色是遮阳伞', '手指停在最红的那一小块上', '镜子里一颗颗红圆球，里面透着一点绿。', '它本来是绿藻，红色素把强光挡掉一部分。颜色一深，也把旁边的雪晒化了，正好有水喝。'],
    ['re_melt', '红的化得快', '白雪上停一会儿，再到红雪上停一会儿', '白的矮了一点，红的陷下去一大块。', '同在阿拉斯加的哈丁冰原上，有人把藻刮掉一些、留下一些来比。长着藻的地方，雪大约多化 17%。'],
    ['re_water', '给它一点水', '在那块淡红的雪上点三下，滴三滴水', '淡红慢慢变成了深红。', '还是那个试验：浇水的、施肥的地方，藻都长得更多。雪化得越多，水越多，藻也越多。']],
  *life(L) {
    act(L, { key: 're_press', pid: 'reA', mode: 'press', sec: 1.5, back: 2.5, at: [-13.3, -.1], h: .03, r: .17, name: '红雪', make(q, g) { q.f = film(L, g, .13, (x, z, f) => f > .82 ? [250, 220, 218] : [196, 58, 76], 190, .026); }, frame(q, E, k) { size(q.f, seg(k, .05, .6)); } }); yield;
    act(L, { key: 're_cell', pid: 'reA', mode: 'hold', sec: 4, at: [-13.55, .62], h: .03, r: .16, name: '最红的一块', make(q, g) { film(L, g, .12, (x, z, f) => RED[(noise(x * 30, 1, z * 30) * 3) | 0], 170, .026); }, lens: { R: .27, dx: .52, dy: .2, col: [232, 226, 236], make(g, q) { q.c = [[-.08, .06, .072], [.09, .08, .056], [.03, -.08, .078], [-.12, -.10, .046], [.15, -.05, .042]].map(([x, y, r]) => { const o = grp(g, x, y, .01); part(L, o, a => { const p = pen(a); p.blob(0, 0, r, r, (X, Y, f) => f > .86 ? [250, 206, 200] : Math.hypot(X - .3, Y + .25) < .32 ? [120, 158, 74] : f > .55 ? [214, 66, 70] : [188, 42, 56], 0, .009); }, 512); o.b = [x, y]; return o; }); } }, frame(q, E) { q.c?.forEach((o, i) => o.position.set(o.b[0] + .008 * Math.sin(E.t + i * 2), o.b[1] + .008 * Math.cos(E.t * .8 + i), .01)); } }); yield;
    const heap = (g, col) => { const o = grp(g); part(L, o, a => { for (let j = 0; j < 5; j++) bx(a, 0, .02 + j * .045, 0, .34 - j * .008, .045, .28, j % 2 ? col : col.map(v => v * .96), .022); }, 1024); return o; };
    act(L, { key: 're_melt', pid: 'reB', mode: 'pairhold', sec: 3, at: [-10.75, 2.75], h: .16, r: .2, name: '白雪', at2: [-10.75, 3.4], h2: .16, r2: .2, name2: '红雪', make(q, g) { q.b = heap(g, [250, 252, 254]); }, make2(e, g) { e.b = heap(g, RED[2]); }, frame(q) { q.b.position.y = -.05 * q.ka; q.two.b.position.y = -.15 * q.kb; } }); yield;
    act(L, { key: 're_water', pid: 'reB', mode: 'taps', taps: 3, sec: 3, at: [-10.2, 3.75], h: .04, r: .18, name: '淡红的雪', make(q, g) { film(L, g, .19, [246, 206, 204], 240, .022); q.f = film(L, g, .19, (x, z) => RED[(noise(x * 20, 1, z * 20) * 3) | 0], 260, .034); q.d = grp(g); part(L, q.d, a => ob(a, 0, 0, 0, .026, .038, .026, [120, 196, 232], .013)); }, frame(q, E, k) { size(q.f, k); const f = (k * 3) % 1, on = q.n > 0 && k < q.n / 3 - .01; show(q.d, on && f < .4); q.d.position.y = .4 * (1 - f / .4); } });
  } };

/* ---------- 傍晚的雪：冰虫 ---------- */
const DUSK = ['dusk', 'night'], NO = '太阳底下它们都在雪里头，等傍晚。', iw = (L, g, s = .24) => { const o = worm(L, s, s * .045, t => Math.floor(t * 22) % 2 ? [48, 36, 34] : [74, 54, 48], { n: 16, seg: .12 }); g.add(o); return o; };
const crawl = (o, x, z, y, r, t, s = .24) => { o.position.set(x, y + s * .05, z); o.rotation.y = r; o.m.u.uBend.value.set(s * .22 * Math.sin(t * 2.2), 0, 0); };
const wormz = { Z: zone('worm', '傍晚的雪', 0, 5, { spots: [{ id: 'woA', name: '一片平雪', u: -13.6, v: -.6, h: 1.3 }, { id: 'woB', name: '雪上的黑线', u: -10.8, v: 3.0, h: 1.3 }] }),
  notes: [
    ['wo_up', '太阳一落就上来', '晴天先看看这片雪，再把天光拨到傍晚', '雪面上一个个小黑点冒出来，越伸越长，是虫。', '这是冰虫，跟蚯蚓一类，一到三厘米长，一辈子住在冰川上。白天躲在雪和冰里，太阳落了才钻上来。'],
    ['wo_eat', '吃红雪', '傍晚，手指停在低着头的那条上', '镜子里它的嘴贴着雪，把一颗颗红藻吞进去。', '冰虫夜里在雪面上刮雪藻吃，也吃细菌和风吹来的碎屑。'],
    ['wo_follow', '跟着一条', '傍晚，手指跟住那条爬着的', '它一伸一缩，在雪粒之间钻来钻去。', '身子细，能在雪粒和冰晶的缝里走。它离不开零度上下：太冷不行，冬天雪底下低过零下七度的冰川上没有它。'],
    ['wo_count', '数一数', '傍晚，把这一小块雪上的六条都点到', '六条，这还不算多。', '多的地方一平方米大约三百条。华盛顿州的一条冰川上，有人数到过两千六百条。阿拉斯加的要稀一些。'],
    ['wo_down', '天亮就回去', '夜里先看它一眼，再把天光拨到晴天', '它们掉过头往下钻，雪面上只剩几个小洞。', '早年有人试过，它们上不上来，主要看雪面上有多亮。']],
  *life(L) {
    const pop = key => (key === 'wo_up' ? { from: 'day', till: 'dusk', at: [-13.5, -1.1] } : { from: 'night', till: 'day', at: [-11.0, 2.45] });
    act(L, { key: 'wo_up', pid: 'woA', mode: 'sky', ...pop('wo_up'), sec: 5, h: .03, r: .28, name: '雪面', make(q, g) { q.w = Array.from({ length: 7 }, (_, i) => { const o = grp(g), a = i * 2.4, r = .10 * Math.sqrt(i); o.X = Math.cos(a) * r * 1.2; o.Z = Math.sin(a) * r; o.w = iw(L, o); return o; }); }, frame(q, E, k) { const on = E.mood !== 'day' && E.mood !== 'rain'; q.w.forEach((o, i) => { const f = on ? seg(Math.max(k, E.mood === 'night' ? 1 : 0), i * .1, i * .1 + .35) : 0; size(o, f); o.position.set(o.X, q.gy(o.X, o.Z) + .015, o.Z); crawl(o.w, 0, 0, 0, i * 1.7 + .2 * Math.sin(E.t * .4 + i), E.t + i); }); } }); yield;
    act(L, { key: 'wo_eat', pid: 'woA', mode: 'hold', sec: 4, mood: DUSK, no: NO, at: [-13.85, -.25], h: .03, r: .17, name: '低着头的一条', make(q, g) { q.w = iw(L, g, .28); film(L, g, .10, (x, z) => RED[(noise(x * 30, 1, z * 30) * 3) | 0], 90, .026, .012).position.x = .12; }, lens: { R: .26, dx: -.42, dy: .10, col: [196, 210, 230], make(g, q) { q.h = grp(g); part(L, q.h, a => { const p = pen(a); p.blob(-.14, .05, .15, .058, (x) => Math.floor((x + 1) * 6) % 2 ? [58, 42, 40] : [84, 62, 54], .004, .010, -.25); p.blob(.01, .0, .048, .046, [104, 78, 66], .008, .010); }, 1024); q.a = Array.from({ length: 7 }, (_, i) => { const o = grp(g); part(L, o, a => pen(a).blob(0, 0, .022, .022, i % 2 ? [214, 66, 70] : [236, 112, 104], 0, .009)); return o; }); } }, frame(q, E) { const day = !DUSK.includes(E.mood); show(q.w, !day); crawl(q.w, -.06, 0, .02, 1.57, E.t * .5, .28); if (q.h) { q.h.position.set(.02 * Math.sin(E.t * 2), 0, .01); q.a.forEach((o, i) => { const f = (E.t * .16 + i / 7) % 1; o.position.set(.20 - .17 * f, -.12 + .10 * f + .03 * Math.sin(i * 5), .006); show(o, f < .92); }); } } }); yield;
    act(L, { key: 'wo_follow', pid: 'woA', mode: 'follow', sec: 5, near: .22, mood: DUSK, no: NO, at: [-13.35, -.35], h: .03, r: .2, name: '爬着的一条', T: t => [.30 * Math.sin(t * .4), .16 * Math.sin(t * .8), .05], make(q, g) { q.w = iw(L, g, .26); }, frame(q, E) { show(q.w, DUSK.includes(E.mood)); const t = q.ft || E.t * .3, a = q.o.T(t), b = q.o.T(t + .1); crawl(q.w, a[0], a[1], q.gy(a[0], a[1]) + .02, Math.atan2(b[0] - a[0], b[1] - a[1]), E.t * 1.6, .26); } }); yield;
    const P = [[-.34, -.12], [-.14, .16], [.02, -.2], [.18, .08], [.36, -.14], [.42, .2]].map(p => [...p, .03]);
    act(L, { key: 'wo_count', pid: 'woB', mode: 'count', P, near: .13, sec: 2, mood: DUSK, no: NO, at: [-10.7, 3.35], h: .03, r: .5, weak: 1, name: '雪上的虫', make(q, g) { q.w = P.map((p, i) => { const o = iw(L, g, .19); o.i = i; return o; }); }, frame(q, E) { const on = DUSK.includes(E.mood); q.w.forEach((o, i) => { show(o, on); const hit = (q.hit || 0) >> i & 1; crawl(o, P[i][0], P[i][1], q.gy(P[i][0], P[i][1]) + (hit ? .06 : .02), i * 1.3, E.t * (hit ? 2 : .7) + i, .19); }); } }); yield;
    act(L, { key: 'wo_down', pid: 'woB', mode: 'sky', ...pop('wo_down'), sec: 5, h: .03, r: .24, name: '几条虫', make(q, g) { q.w = [0, 1, 2, 3, 4].map(i => { const o = grp(g); o.X = [-.24, .02, .2, -.1, .16][i]; o.Z = [-.1, -.17, .02, .14, .2][i]; o.w = iw(L, o, .2); return o; }); q.d = part(L, g, a => { for (const o of q.w) ob(a, o.X, q.gy(o.X, o.Z) + .02, o.Z, .020, .012, .020, [96, 132, 164], .012); }); }, frame(q, E, k) { const dark = DUSK.includes(E.mood); show(q.d, !dark && k > .5); q.w.forEach((o, i) => { const f = dark ? 1 : k > 0 ? 1 - seg(k, i * .1, i * .1 + .4) : 0; size(o, f); o.position.set(o.X, q.gy(o.X, o.Z) + .015, o.Z); crawl(o.w, 0, 0, 0, i * 2.3 + .4, E.t + i, .2); }); } });
  } };
export { cryo, brook, moulin, crack, red, wormz as worm };
