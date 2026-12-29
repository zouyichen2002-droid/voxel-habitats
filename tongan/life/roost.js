// 鹭：头朝 +z，脚在 y = 0。白鹭、夜鹭、池鹭三种，一眼要分得清：
// 白鹭通身白、黑嘴、长脖子；夜鹭矮胖、黑帽黑背、灰翅膀、红眼睛；池鹭栗红的头颈、深蓝的背、白肚皮、黄嘴。
import { K, m, ob, bx, rr, lerp, YAW, bush, limb, XZ, height, SOLID } from '../base.js';
import { grp, part, line } from './kin.js';
const WH = [250, 250, 246], W2 = [226, 230, 234], BK = [44, 54, 68], GR = [156, 166, 178], CH = [164, 70, 44], SL = [58, 66, 92], YE = [240, 196, 66], IN = [36, 34, 38];
const LEG = { egret: .20, night: .10, pond: .11 }, NECK = { egret: [.15, .11], night: [.16, .09], pond: [.14, .10] };
export function heB(q, kind, sit) { // 身子
  const lg = sit ? 0 : LEG[kind], sp = .017;
  if (kind === 'egret') { q.in(0, lg + .09, 0, 0, -.35).ball(.072, .080, .165, 0, sp, (x, y) => m(y < -.3 ? W2 : WH)).out(); for (const x of [-.04, 0, .04]) line(q, [[x, lg + .12, -.06], [x * 1.4, lg + .03, -.22]], .012, x ? WH : W2, sp); }
  if (kind === 'night') { q.in(0, lg + .10, 0, 0, -.45).ball(.092, .100, .160, 0, sp, (x, y) => m(y < -.25 ? [240, 238, 230] : GR)).out(); q.in(0, lg + .155, -.015, 0, -.45).ball(.066, .058, .125, m(BK), sp).out(); bx(q, 0, lg + .015, -.17, .07, .03, .08, GR, sp); }
  if (kind === 'pond') { q.in(0, lg + .09, 0, 0, -.40).ball(.074, .082, .145, 0, sp, () => m(WH)).out(); q.in(0, lg + .140, -.03, 0, -.40).ball(.058, .046, .130, m(SL), sp).out(); ob(q, 0, lg + .10, .10, .050, .055, .040, CH, sp); bx(q, 0, lg + .02, -.15, .06, .025, .07, WH, sp); }
  if (!sit) for (const e of [-1, 1]) { line(q, [[e * .032, lg + .03, 0], [e * .032, .012, .012]], .011, kind === 'egret' ? IN : YE, .014); ob(q, e * .032, .010, .034, .016, .010, .034, YE, .014); }
}
export function heH(q, kind) { // 头和脖子，原点在脖子根
  const sp = .015;
  if (kind === 'egret') { line(q, [[0, -.03, -.02], [0, .07, .05], [0, .17, .005], [0, .25, .02]], .026, WH, sp); ob(q, 0, .272, .045, .034, .032, .052, WH, sp); line(q, [[0, .268, .090], [0, .250, .235]], .013, IN, .012); for (const e of [-1, 1]) { ob(q, e * .030, .285, .064, .010, .010, .010, IN, .010); ob(q, e * .022, .270, .088, .012, .010, .012, YE, .010); line(q, [[e * .010, .29, .005], [e * .016, .22, -.055], [e * .022, .12, -.085]], .010, WH, .012); } }
  if (kind === 'night') { ob(q, 0, .02, .01, .055, .065, .055, [240, 238, 230], sp); q.in(0, .085, .045).ball(.054, .048, .068, 0, sp, (x, y) => m(y > -.05 ? BK : [244, 242, 234])).out(); line(q, [[0, .080, .100], [0, .062, .205]], .018, IN, .013); for (const e of [-1, 1]) { ob(q, e * .050, .092, .070, .014, .015, .015, [236, 52, 40], .010); line(q, [[e * .010, .125, .0], [e * .014, .09, -.09], [e * .018, .01, -.16]], .010, WH, .012); } }
  if (kind === 'pond') { line(q, [[0, -.03, -.01], [0, .06, .045], [0, .13, .02]], .036, CH, sp); ob(q, 0, .155, .040, .040, .037, .058, CH, sp); line(q, [[0, .150, .090], [0, .142, .165]], .014, YE, .012); line(q, [[0, .142, .165], [0, .138, .205]], .014, IN, .012); for (const e of [-1, 1]) { ob(q, e * .036, .168, .062, .011, .011, .011, [250, 214, 80], .010); line(q, [[e * .010, .17, 0], [e * .014, .10, -.07]], .012, [118, 46, 36], .012); } }
}
export function heron(L, kind, s = 1, sit = 0) { // 活的：g.h 是头，能点能转
  const g = grp({ add() { } }), b = grp(g); part(L, b, q => { q.in(0, 0, 0); heB(q, kind, sit); q.out(); }, 2048); const [ny, nz] = NECK[kind]; g.h = grp(b, 0, (sit ? 0 : LEG[kind]) + ny, nz); part(L, g.h, q => heH(q, kind), 1024); g.scale.setScalar(s); g.b = b; return g;
}
export const heronAt = (h, x, y, z, kind, ry, sit) => { h.in(x, y, z, YAW + ry); heB(h, kind, sit); h.in(0, (sit ? 0 : LEG[kind]) + NECK[kind][0], NECK[kind][1]); heH(h, kind); h.out(); h.out(); };
export function flying(L, kind) { // 飞着的：脖子缩着，腿拖在后头
  const g = grp({ add() { } }), sp = .017, A = kind === 'night' ? GR : WH; part(L, g, q => { ob(q, 0, 0, 0, .062, .058, .165, kind === 'night' ? [236, 236, 230] : WH, sp); if (kind === 'night') ob(q, 0, .035, -.01, .050, .042, .120, BK, sp); ob(q, 0, .03, .175, .044, .042, .060, kind === 'night' ? BK : WH, sp); line(q, [[0, .025, .22], [0, .010, kind === 'night' ? .31 : .35]], kind === 'night' ? .017 : .013, IN, .012); for (const e of [-1, 1]) { line(q, [[e * .02, 0, -.14], [e * .02, -.01, kind === 'night' ? -.24 : -.36]], .012, kind === 'night' ? YE : IN, .013); ob(q, e * .042, .04, .195, .010, .010, .012, kind === 'night' ? [236, 52, 40] : IN, .010); } }, 1024);
  g.w = [-1, 1].map(e => { const o = grp(g, e * .045, .03, .03); part(L, o, q => { for (let i = 0; i < 18; i++) { const f = i / 17, w = .165 * (1 - .55 * f * f); for (let z = -w * .6 - .05 * f; z < w * .4; z += .016) q.push(e * (.01 + .30 * f), .02 * Math.sin(f * 3), z, 0, 1, 0, 1, 0, 0, .014, .014, ...(z < -w * .35 ? A.map(v => v * .86) : A), 0, 6, 0); } }, 512); o.e = e; return o; }); g.flap = t => { for (const o of g.w) o.rotation.z = o.e * (.15 + .65 * Math.sin(t)); g.position.y += .02 * Math.sin(t + 2); }; return g;
}
export const chick = (q, s) => { ob(q, 0, s * .30, 0, s * .26, s * .30, s * .26, [246, 244, 232], .015); line(q, [[0, s * .45, 0], [0, s * .80, s * .04]], s * .09, [232, 226, 200], .014); ob(q, 0, s * .92, s * .06, s * .15, s * .14, s * .18, [250, 248, 238], .014); for (const e of [-1, 1]) ob(q, e * s * .12, s * .96, s * .19, .007, .007, .007, IN, .010); };
export const beak = (q, s) => { for (const e of [-1, 1]) line(q, [[0, 0, 0], [0, s * (.10 + .10 * e), s * .30]], Math.max(.010, s * .055), [236, 150, 92], .011); };
// 一只窝：一把细树枝搭的浅盘子，稀稀的
export const nest = (q, R = .20, n = 34) => { for (let i = 0; i < n; i++) { const a = i * 2.4, b = a + 1.9 + .8 * ((i * .7549) % 1), y = .012 + .062 * ((i * .5698) % 1), k = [[132, 100, 74], [168, 134, 98], [104, 80, 64]][i % 3], r = R * (1 + .16 * ((i * .33) % 1)); line(q, [[Math.cos(a) * r, y + .02, Math.sin(a) * r], [(Math.cos(a) + Math.cos(b)) * r * .30, y - .008, (Math.sin(a) + Math.sin(b)) * r * .30], [Math.cos(b) * r, y + .02, Math.sin(b) * r]], .0095, k, .014); } };
export const nestAt = (h, x, y, z, R, ry = 0) => { h.in(x, y, z, YAW + ry); nest(h, R); h.out(); };
// 台湾相思：深绿的树冠，一串串黄绒球。arms 是矮枝：[朝右多少, 朝前多少, 离地多高]，窝就搭在枝头
const leaf = (n, k) => { const t = Math.min(1, Math.max(0, n * .5 + .5)) * .8 + .2 * k; return [lerp(58, 128, t), lerp(112, 176, t), lerp(56, 78, t)]; }, GOLD = [255, 216, 58];
export function acacia(h, w, u, v, H, R, arms = [], o = {}) {
  const [x, z] = XZ(u, v), y = height(x, z) - .06, bk = m([146, 128, 112], [112, 98, 88], { grain: .16, f: 5 }), t = [x + rr(-.1, .1), y + H * .50, z + rr(-.1, .1)]; limb(h, [[x, y, z], [x + .03, y + H * .25, z], t], .115, .085, bk, .038);
  for (let i = 0, N = o.n || 6; i < N; i++) { const a = i / N * 6.283 + rr(-.25, .25), l = R * rr(.45, .72), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l, Y = y + H * rr(.74, .90), s = R * rr(.44, .54); limb(h, [t, [lerp(x, X, .5), lerp(t[1], Y, .5), lerp(z, Z, .5)], [X, Y, Z]], .055, .025, bk, .036); bush(w, X, Y + .1, Z, s, s * .56, s, Math.round(s * s * 1050), .060, leaf, .12, -.6); puffs(w, X, Y + .1, Z, s, 8); }
  bush(w, x, y + H * .98, z, R * .6, R * .36, R * .6, Math.round(R * R * 400), .060, leaf, .12, -.6); puffs(w, x, y + H * .98, z, R * .6, 9);
  for (const [b, f, up] of arms) { const [X, Z] = XZ(u + f, v + b), Y = height(X, Z) + up - .015; limb(h, [[x, y + up * .55 + .06, z], [lerp(x, X, .55), lerp(y + up * .55, Y, .62), lerp(z, Z, .55)], [X, Y, Z]], .050, .026, bk, .030); }
  SOLID.push({ x, z, r: .25 }); return [x, y, z];
}
// 高处的东西凑近了要跟树叶一起藏掉，所以把片的种类换成叶子
export const asLeaf = (w, f) => { const n0 = w.n; f(w); for (let i = n0; i < w.n; i++) { const o = i * 20; w.f[o + 14] = 1; w.f[o + 15] = K.LEAF; w.f[o + 16] = 0; } };
const puffs = (w, x, y, z, s, n) => asLeaf(w, w => { for (let i = 0; i < n; i++) { const a = rr(0, 6.28), f = Math.sqrt(rr(.05, 1)); ob(w, x + Math.cos(a) * f * s, y + s * .52 * Math.sqrt(1.05 - f * f * .9) + .02, z + Math.sin(a) * f * s, .042, .040, .042, GOLD, .032); } });
// 矮枝上的一团叶子
export const clump = (w, u, v, up, r, n = 5) => { const [x, z] = XZ(u, v), y = height(x, z) + up; bush(w, x, y, z, r, r * .62, r, Math.round(r * r * 1500), .040, leaf, .12, -.8); for (let i = 0; i < n; i++) { const a = i * 2.4 + u; ob(w, x + Math.cos(a) * r * .7, y + r * .3, z + Math.sin(a) * r * .5 + .05, .042, .042, .042, GOLD, .022); } };
// 一小枝相思：弯弯的长条叶，夹着黄绒球。从原点往 (dx, dy) 伸
export const sprig = (q, dx, dy, n = 6, s = 1) => { line(q, [[0, 0, 0], [dx * .5, dy * .5 + .03, .01], [dx, dy, .02]], .011 * s, [136, 116, 92], .013); for (let i = 0; i < n; i++) { const f = (i + .8) / n, e = i % 2 ? 1 : -1, X = dx * f, Y = dy * f + .03 * Math.sin(f * 3); for (let j = 0; j < 9; j++) { const t = j / 8; ob(q, X + (.05 + .10 * t) * s * Math.sign(dx || 1), Y + e * s * (.02 + .12 * t - .05 * t * t), .02 + .03 * (i % 3), .015, .017 * (1.1 - Math.abs(t - .5)), .009, [[92, 150, 72], [118, 172, 80]][i % 2], .012); } if (i % 2 === 0) ob(q, X, Y - e * .035 * s, .05, .024 * s, .024 * s, .022 * s, GOLD, .013); } };
