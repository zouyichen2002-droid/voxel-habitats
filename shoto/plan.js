// 沼东小学的平面：圆校舍摆在哪、几层楼多高、怎么切开；水塘的岸线。只有数和小函数，不画东西。
// 尺寸照美唄市 2023 年公开的设计图和现场照片（见 research/r0.md）：正十四边形，角到角 28.2 米，七瓣，每层约 3.7 米。
import { noise } from '../engine/splat.js';
import { clamp, lerp } from '../engine/coast.js';
export const DEG = 57.29578;
/* ---------- 圆校舍（B 栋） ---------- */
// 圆心、外墙角、大厅的内柱、楼梯井、中间的白圆筒，单位米。角度从镜头这边量起，往右是正的：0 朝前（北），90 朝右（西），±180 朝后，-90 朝左（东）
export const OU = -6.2, OV = -7, RO = 14.1, RH = 5.7, RC = 2.4, RP = 1.0;
// 一楼地面、二楼、三楼、楼顶。水面在 0 上下
export const F1 = -.8, FL = 3.7, F2 = F1 + FL, F3 = F2 + FL, FR = F3 + FL, TH = .25;
export const pol = (u, v) => [Math.hypot(u - OU, v - OV), Math.atan2(v - OV, u - OU) * DEG];
export const at = (r, a) => [OU + Math.cos(a / DEG) * r, OV + Math.sin(a / DEG) * r];
const gon = (R, n, off) => a => { const w = 360 / n, q = (((a - off) % w) + w) % w - w / 2; return R * Math.cos(w / 2 / DEG) / Math.cos(q / DEG); };
// 七道隔墙的角度；外墙的角在隔墙上和两道隔墙正中，一共十四个
export const W7 = 360 / 7, P0 = 84.29, WALLS = [-172.85, -121.42, -69.99, -18.57, 32.86, P0, 135.72];
export const outR = gon(RO, 14, P0), hallR = gon(RH, 7, P0);
export const inB = (u, v, m = 0) => { const [r, a] = pol(u, v); return r < outR(a) + m; };
// 圆楼切成四瓣，像旋梯一样一格格往上升：右前是淹水的一楼，左前二楼，左后三楼，右后楼顶。切口落在 0、±90、180 度上，
// 每一瓣的切口往里还留着半间屋子，所以地面从隔墙那儿才抬起来
export const deck = (r, a) => r < hallR(a) - .06 || (a > WALLS[3] && a < WALLS[6]) ? F1 : a <= WALLS[3] && a > WALLS[1] ? F2 : a <= WALLS[1] ? F3 : FR;
// 切口上悬着的楼板：第 k 层（2、3、4 是楼顶）在 (r, a) 这儿有没有
const seg = (a, p, q) => a >= p && a <= q;
export const slab = (k, r, a) => { if (r < RC || r > outR(a) + .1) return false; const hall = r < hallR(a) + .02; if (k === 2) return hall ? a <= 0 || a >= 90 : seg(a, WALLS[3] - .1, 0) || seg(a, 90, WALLS[6] + .7); if (k === 3) return hall ? a <= -90 || a >= 90 : seg(a, WALLS[1] - .1, -90) || seg(a, 90, WALLS[6] + .7); return hall ? a >= 90 : seg(a, 90, WALLS[6] + .7) || (a <= -90 && r > outR(a) - .62); };
// 楼顶从外往里：一圈高草，一圈浅水，中间一块干的。e 是离外墙多远，返回水圈有多深（0 到 1）
export const ringW = (u, v) => { const [r, a] = pol(u, v), e = outR(a) - r + (noise(u * .8, 2, v * .8) - .5) * 1.1, s = (x, y, t) => { const q = clamp((t - x) / (y - x)); return q * q * (3 - 2 * q); }; return s(2.3, 2.9, e) * s(6.0, 5.2, e); };

/* ---------- 水塘 ---------- */
// 水偏在东、北两边（左边和前边）；西边是堆起来的煤矸石，只剩墙脚一条窄沟
const POND = [[-23, -26.4], [-14, -26.8], [-4, -26.6], [3.5, -26], [9, -23.6], [12.6, -19], [14.8, -13], [15.2, -7], [13.8, -1.5], [10.8, 2.8], [7, 5.8], [2.6, 8.0], [-2, 9.4], [-7, 9.8], [-12, 9.4], [-17, 7.6], [-23, 4]];
const segD = (u, v, [a, c], [e, f]) => { const t = clamp(((u - a) * (e - a) + (v - c) * (f - c)) / ((e - a) ** 2 + (f - c) ** 2)); return Math.hypot(u - lerp(a, e, t), v - lerp(c, f, t)); };
export const lineD = (P, u, v) => { let d = 99; for (let i = 1; i < P.length; i++) d = Math.min(d, segD(u, v, P[i - 1], P[i])); return d; };
export const shoreD = (u, v) => { let d = 99, ins = false; for (let i = 0, j = POND.length - 1; i < POND.length; j = i++) { const A = POND[i], B = POND[j]; d = Math.min(d, segD(u, v, A, B)); if ((A[1] > v) !== (B[1] > v) && u < (B[0] - A[0]) * (v - A[1]) / (B[1] - A[1]) + A[0]) ins = !ins; } return (ins ? -d : d) + (noise(u * .7 + 3, 1, v * .7) - .5) * .8; };
