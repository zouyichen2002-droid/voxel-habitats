// 河边那排的小道具：泥地上的脚印、一根尺子、一层层的泥
import { K, rr, lerp, noise, clamp, mix, XZ, UV, height } from '../base.js';
import { pt3 } from './cast.js';
const B = K.BODY;
// 地面切成方块以后，(x, z) 那一格的顶在哪。贴地的薄东西用它才不会被埋住。s 是格子多大：平常 .05，凑近看的地方 .0125
export const top = (x, z, s = .05) => { const [u, v] = UV(x, z), h = height(...XZ((Math.floor(u / s) + .5) * s, (Math.floor(v / s) + .5) * s)); return (Math.floor((h + 4) / s + 1e-6) + 1) * s - 4; };
// 舞台上的同一件事：给 act 的 make 用
export const flat = (c, s = .0125) => (x, z) => top(...XZ(c.u0 + z, c.v0 + x), s) - c.y0;
// 贴在地上的一道印子：c.gy 给地面高度。P 是 [[x, z], …]
export function dent(q, gy, P, w, col, st = .008) { for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / st)); for (let j = 0; j < n; j++) { const f = (j + .5) / n, x = lerp(a[0], b[0], f), z = lerp(a[1], b[1], f), k = rr(.9, 1.06); q.push(x, gy(x, z) + .001, z, 0, 1, .1, (b[0] - a[0]) / l, 0, (b[1] - a[1]) / l, st * .9, w, col[0] * k, col[1] * k, col[2] * k, 0, B, 0); } } }
const rot = (x, z, a, X, Z) => [x + X * Math.cos(a) + Z * Math.sin(a), z - X * Math.sin(a) + Z * Math.cos(a)];
// 三趾鸟脚印：s 中趾多长，back 后趾占几成（鹭长，鹬几乎没有）。a 朝哪边
export function birdfoot(q, gy, x, z, a, s, col, back = .7, w = s * .055) { for (const e of [-.62, 0, .62]) dent(q, gy, [rot(x, z, a, 0, 0), rot(x, z, a, Math.sin(e) * s, Math.cos(e) * s)], w, col); if (back) dent(q, gy, [rot(x, z, a, 0, 0), rot(x, z, a, -s * .16 * back, -s * back)], w, col); }
// 浣熊的手印：掌心加五根指头
export function hand(q, gy, x, z, a, s, col, flip = 1) { for (let i = 0; i < 26; i++) { const r = Math.sqrt((i + .5) / 26), b = i * 2.4, [X, Z] = rot(x, z, a, Math.cos(b) * r * s * .34, Math.sin(b) * r * s * .28); q.push(X, gy(X, Z) + .001, Z, 0, 1, .1, 1, 0, 0, s * .09, s * .08, ...col, 0, B, 0); } for (let i = 0; i < 5; i++) { const e = (-1.05 + i * .5) * flip, l = s * (i === 0 ? .72 : i === 4 ? .85 : 1); dent(q, gy, [rot(x, z, a, Math.sin(e) * s * .34, Math.cos(e) * s * .30), rot(x, z, a, Math.sin(e) * l * .92, Math.cos(e) * l * .92)], s * .060, col); } }
// 竖着的水尺：从 y0 到 y1，十厘米一段，红白相间
export function ruler(q, w, y0, y1, c = [232, 224, 204], d = [186, 62, 48]) { const n = Math.round((y1 - y0) * w / .00016); for (let i = 0; i < n; i++) { const x = rr(-w / 2, w / 2), y = rr(y0, y1), t = Math.floor(y / .10 + 100) % 2, half = Math.floor(y / .05 + 100) % 2, e = t ? c : d, k = rr(.96, 1.03) * (half && x > w * .15 ? .55 : 1); q.push(x, y, 0, 0, .3, 1, 0, 1, 0, .011, .011, e[0] * k, e[1] * k, e[2] * k, 0, B, 0); } }
// 草帘似的一层泥，盖在一处。col(x, z, 花纹)
export const slab = (q, gy, rx, rz, col, lift, sp = .020, x0 = 0, z0 = 0) => { const n = Math.round(3.14 * rx * rz / sp / sp * 1.3); for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / n), x = x0 + Math.cos(a) * r * rx, z = z0 + Math.sin(a) * r * rz, h = noise(x * 9, 2, z * 9), c = typeof col === 'function' ? col(x, z, h) : col, k = rr(.9, 1.08); q.push(x, gy(x, z) + lift + .010 * h, z, rr(-.15, .15), 1, .15, Math.cos(i), 0, Math.sin(i), sp * 1.2, sp * .95, c[0] * k, c[1] * k, c[2] * k, 0, B, 0); } };
// 一滴水
export const drop = (q, r, c = [196, 220, 224]) => { q.ball(r * .8, r, r * .8, { c, d: c, k: B, grain: .04, f: 9 }, r * .45); pt3(q, -r * .3, r * .4, r * .7, r * .22, [255, 255, 250], [0, .5, .85], 1); };
export { clamp, mix };
// 从墙头挂下来的一把爬藤。L 挂多长；秋天变红
export function hang(w, u, v, y, L) { for (let s = 0; s < 9; s++) { const [x0, z0] = XZ(u + rr(0, .05), v + rr(-.35, .35)), l = L * rr(.5, 1.1), n = Math.round(l / .045), [dx, dz] = XZ(0, rr(-.18, .18)); for (let i = 0; i < n; i++) { const f = i / n, a = rr(-.8, .8), [nx, nz] = XZ(1, a), k = rr(.82, 1.12), P = [x0 + dx * f + rr(-.02, .02), y - l * f, z0 + dz * f + rr(-.02, .02)]; for (const [p, q, c] of [[.17, .70, [92, 132, 66]], [.70, .88, [186, 58, 46]]]) { w.when(p, q); w.push(...P, nx, .4, nz, -nz, -.4, nx, .038, .030, c[0] * k, c[1] * k, c[2] * k, 1, K.LEAF, .12); } w.when(); if (i % 2) w.push(...P, nx, 0, nz, 0, 1, 0, .034, .010, 96, 74, 58, 1, K.GRASS, .02); } } }
// 探针的读数牌：切成方块以后数字会陷进牌面里，往前挪一点；牌子离镜头太近会被「给人让开的洞」切掉，手指在前半边时往后退 back。紧跟在 probe() 后面调
export function face(L, back = 0) { const g = L.scene.children[L.scene.children.length - 2], card = g.children[1]; const p = card.position, set = p.set.bind(p); p.set = (x, y, z) => set(x, y, z - (y < 0 ? 0 : back)); }
