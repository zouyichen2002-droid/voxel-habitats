// 美洲鲎，照同安湾的中国鲎改的：壳色深褐，刺短一点。hsc(L, s, o)：s 是头胸甲的宽（米，画里的）。头朝 +z，肚子在 y = 0，尾巴朝 -z，从头到尾尖长约 2.1 s。
//   o：c 壳色 [r,g,b]，young 小鲎（颜色浅、侧刺长），pale 刚蜕完的软壳，shell 只有空壳（没有腿和鳃），male 雄的（前沿两个缺口），rot 整个再转（一般不用）
//   返回 g：g.walk(t) 爬，t 按弧度走；g.tail(抬, 摆) 剑尾；g.fold(k) 腹甲往下折，-1 往上仰；g.gape(k) 前沿抬起来开一条缝（蜕壳）；
//          g.flip(k) 0 到 1 翻过来，看得到腿和书鳃，1 的时候背壳着地，自己会垫高；g.gill(t) 书鳃扇动，翻过来才看得见。s 小于 .16 就看不清腿了
// card(L, g, 几位, x, y, z, 字高, 前倾)：一块写数的小牌，.set(数)
import { K, m, ob, rr } from '../base.js';
import { G, meter } from '../../engine/life/kit.js';
import { grp, part } from './tool.js';
import { line } from './kin.js';
const B = K.BODY, k3 = (c, k) => c.map(v => Math.max(0, Math.min(255, v * k)));
// 头胸甲的外沿：宽是 1，z 从 -.32（两个后角）到 .46（最前头）。返回 0 正中，1 边上，大于 1 在外头
const rim = (x, z) => { const X = Math.abs(x); if (z >= -.04) return Math.hypot(x / .50, (z + .04) / .50); const w = .50 - .05 * ((-.04 - z) / .28) ** 1.6, inn = z < -.13 ? .29 + .42 * (-.13 - z) : 0; return z < -.32 || X < inn ? 9 : X / w; };
const dome = (x, z) => { const r = Math.min(1, rim(x, Math.max(z, -.15))); return .045 + .155 * Math.pow(Math.max(0, 1 - r * r), .62) * (z < -.15 ? 1 - .9 * (-.15 - z) : 1); };
// 腹甲的半宽：六边形，f 从 0（接头胸甲）到 1（接尾巴）
const hexa = f => f < .34 ? .27 + .02 * f / .34 : .29 - .15 * (f - .34) / .66;
export function hsc(L, s = .3, o = {}) {
  const g = G(), sp = Math.max(.011, s * (s > .45 ? .027 : .040)), c = o.c || (o.pale ? [226, 206, 152] : o.shell ? [168, 124, 70] : o.young ? [116, 88, 50] : [104, 74, 48]), lt = k3(c, 1.42), dk = k3(c, .52), ab = k3(c, 1.20), und = o.shell ? k3(c, 1.12) : o.pale ? [232, 216, 180] : [92, 66, 50], n = Math.ceil(1 / (sp / s)), st = 1 / n;
  const b = g.b = grp(g), P = g.pr = grp(b, 0, .10 * s, -.15 * s), A = g.op = grp(b, 0, .10 * s, -.15 * s), y0 = -.10, z0 = .15, q0 = (q, x, y, z, C, nx = 0, ny = 1, nz = 0) => q.push(x * s, y * s, z * s, nx, ny, nz, 1, 0, 0, sp * .62, sp * .62, C[0], C[1], C[2], 0, B, 0);
  const col = (x, z, r) => { const X = Math.abs(x), k = rr(.96, 1.04); return k3(r > .92 || (z < -.09 && X < .31) ? dk : X < .035 || (Math.abs(X - .215 - .05 * z) < .030 && z < .20 && z > -.32) ? lt : r > .70 ? k3(c, .90) : c, k); };
  part(L, P, q => { // 马蹄形的头胸甲
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = i * st * .5, z = j * st * .5; let r = rim(x, z); if (r > 1) continue; if (o.male && z > .34 && Math.abs(Math.abs(x) - .20) < .055) continue; const h = dome(x, z) + (Math.abs(x) < .035 || Math.abs(Math.abs(x) - .215 - .05 * z) < .030 ? .016 : 0); q0(q, x, h + y0, z + z0, col(x, z, r)); const hn = dome(x * 1.04, z * 1.04 + .001); for (let y = h - st * .5; y > hn + st * .3 && y > .02; y -= st * .5) q0(q, x, y + y0, z + z0, col(x, z, r), x, .3, z); if (r > .90) for (let y = .012; y < h; y += st * .5) q0(q, x, y + y0, z + z0, dk, x, .2, z); else if (i % 2 === 0 || r < .8) q0(q, x, Math.max(.03, h * .62 - .02) + y0, z + z0, k3(und, rr(.94, 1.04) * (.80 + .2 * r)), 0, -1, 0); }
    for (const e of [-1, 1]) { ob(q, e * s * .262, s * (dome(.25, .05) + .012 + y0), s * (.05 + z0), s * .040, s * .036, s * .062, o.shell ? k3(c, .8) : [24, 20, 24], sp * .8); ob(q, e * s * .232, s * (dome(.25, .05) + .040 + y0), s * (.05 + z0), s * .030, s * .020, s * .070, lt, sp * .8); if (!o.shell) ob(q, e * s * .022, s * (dome(0, .34) + .014 + y0), s * (.34 + z0), s * .016, s * .014, s * .016, [36, 28, 28], sp * .7); }
  }, 4096);
  part(L, A, q => { // 六角形的腹甲，两边各六根刺
    const LN = .58; for (let z = 0; z <= LN; z += st * .5) { const f = z / LN, w = hexa(f); for (let x = -w; x <= w + 1e-6; x += st * .5) { const r = Math.abs(x) / w, h = .035 + (.13 - .05 * f) * Math.pow(1 - r * r * .96, .6) + (Math.abs(x) < .032 ? .018 : 0), C = r > .88 ? dk : Math.abs(x) < .032 ? lt : (Math.abs(r - .5) < .10 && Math.floor(f * 11) % 2 === 0) ? k3(c, .56) : k3(ab, rr(.95, 1.02)); q0(q, x, h + y0, -z, C); q0(q, x, Math.max(.02, h - .06) + y0, -z, k3(und, .9), 0, -1, 0); if (r > .86) for (let y = .015; y < h; y += st * .5) q0(q, x, y + y0, -z, dk, x, 0, 0); } }
    const l = o.young || o.pale ? .19 : .11; for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const f = .20 + .145 * i, w = hexa(f), k = l * (1 - .07 * i); line(q, [[e * s * w * .97, s * (.035 + y0), -s * f * LN], [e * s * (w + k * .72), s * (.035 + y0), -s * (f * LN + k * .85)]], Math.max(.0085, s * .024), dk, sp * .8); }
  }, 4096);
  const T = g.t = grp(A, 0, -.035 * s, -.57 * s); part(L, T, q => { const l = s * .84, N = Math.ceil(l / sp * 1.3); for (let i = 0; i <= N; i++) { const f = i / N, w = Math.max(sp * .56, s * (.046 - .034 * f)); q.push(0, 0, -l * f, 0, 1, 0, 0, 0, 1, sp * .7, w, ...k3(i % 5 ? c : dk, 1.02 - .16 * f), 0, B, 0); if (f < .7) q.push(0, w * .8, -l * f, 0, 1, 0, 0, 0, 1, sp * .7, w * .6, ...lt, 0, B, 0); } }, 512);
  if (!o.shell) { // 底下：一对小的螯肢，五对腿，五片书鳃
    const lc = o.pale ? [240, 226, 190] : [204, 146, 96], ld = k3(lc, .62), F = g.leg0 = grp(P); g.legs = [grp(F), grp(F)]; g.legs.forEach((h, w) => part(L, h, q => { for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { if ((i + (e > 0)) % 2 !== w) continue; const W = Math.max(.0075, s * (i ? .026 : .018)), z = .30 - .085 * i, a = i ? .42 - .24 * i : 1.1, l = i ? .25 + .014 * i : .10, X = Math.cos(a), Z = Math.sin(a), at = (d, y) => [e * s * (.05 + d * l * X), s * (y + y0), s * (z + z0 - .10 + d * l * Z)]; line(q, [at(0, .055), at(.55, .035), at(.95, .012)], W, i % 2 ? lc : ld, sp * .8); if (i) { const t = at(1.02, .010); for (const d of [-1, 1]) line(q, [t, [t[0] + e * s * .040 * X, t[1], t[2] + s * .024 * d + s * .03 * Z]], Math.max(.0065, W * .6), i === 5 ? [206, 176, 128] : ld, sp * .7); } } ob(q, 0, s * (.05 + y0), s * (.10 + z0), s * .05, s * .02, s * .13, k3(lc, 1.2), sp * .8); }, 1024));
    g.gl = Array.from({ length: 5 }, (_, i) => { const a = grp(A, 0, (.040 - .008 * i) * s + y0 * s, -(.04 + .088 * i) * s), w = .235 - .020 * i; part(L, a, q => { for (let x = -w; x <= w; x += st * .5) for (let z = 0; z <= .10; z += st * .5) { if (Math.hypot(x / w, z / .13) > 1) continue; q0(q, x, -.006 - .10 * z, -z, k3(z > .068 ? (o.pale ? [250, 236, 206] : [232, 176, 128]) : i % 2 ? [184, 112, 84] : [164, 94, 74], Math.abs(x) < .02 ? .7 : rr(.95, 1.05)), 0, -1, 0); } }, 512); return a; });
  } else { g.legs = []; g.gl = []; }
  g.walk = t => { g.legs.forEach((h, i) => { h.rotation.y = .13 * Math.sin(t + i * 3.14); h.position.z = .02 * s * Math.cos(t + i * 3.14); }); P.rotation.x = .025 * Math.sin(t); T.rotation.y = .10 * Math.sin(t * .5); };
  g.tail = (up, side = 0) => { T.rotation.x = up; T.rotation.y = side; }; g.fold = k => { A.rotation.x = -.7 * k; }; g.gape = k => { P.rotation.x = -.36 * k; };
  g.gill = t => { g.gl.forEach((a, i) => { a.rotation.x = .30 * (.5 + .5 * Math.sin(t - i * .7)); }); };
  g.flip = k => { b.rotation.z = Math.PI * k; b.position.y = s * (.19 * k + .32 * Math.sin(Math.PI * k)); if (g.leg0) g.leg0.position.y = -.05 * s * k; };
  g.s = s; return g;
}
export function card(L, g, n, x, y, z, H = .12, lean = 0, bg = [38, 44, 52]) { const o = grp(g, x, y, z), W = H * (.9 * n + .5); o.rotation.x = -lean; part(L, o, q => { for (let i = -W / 2; i <= W / 2; i += .012) for (let j = -H * .82; j <= H * .82; j += .012) { const e = Math.abs(i) > W / 2 - .014 || Math.abs(j) > H * .82 - .014; q.push(i, j, 0, 0, 0, 1, 1, 0, 0, .0105, .0105, ...(e ? [226, 206, 160] : bg), 0, B, 0); } }, 2048); const d = meter(L.mesh, n, H, [255, 210, 96]); d.m.position.set(0, -H * .5, .025); o.add(d.m); o.set = d.set; return o; }
