// 由 gen.mjs 从 voxel/splat.js 生成，别直接改
// 由 gen-splat.mjs 从 engine/splat.js 生成，别直接改
// 泼溅渲染：把表面打散成小椭圆片（splat），每片只有一个颜色，光照逐片实时计算。
import * as THREE from 'three';
import { CELL, NU, NV, U0, V0, U1, V1 } from '../engine/grid.js';
import { CFG } from '../engine/cfg.js';

/* ---------- 随机与噪声 ---------- */
let seed = 7;
export const setSeed = s => { seed = s; };
export function rnd() { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
export const rr = (a, b) => a + (b - a) * rnd();
// 空间里平滑起伏的随机数：八个角各取一个，中间插值。铺一块地要算上百万次，所以摊开来写
export function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), M = 1274126177; let u = x - X, v = y - Y, w = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = Math.imul(X, 374761393), b = Math.imul(X + 1, 374761393), c = Math.imul(Y, 668265263), d = Math.imul(Y + 1, 668265263), e = Math.imul(Z, 873357470), f = Math.imul(Z + 1, 873357470);
  let n = a + c + e | 0; n = Math.imul(n ^ n >>> 13, M); const p = ((n ^ n >>> 16) >>> 0) / 4294967296; n = b + c + e | 0; n = Math.imul(n ^ n >>> 13, M); const q = p + (((n ^ n >>> 16) >>> 0) / 4294967296 - p) * u;
  n = a + d + e | 0; n = Math.imul(n ^ n >>> 13, M); const r = ((n ^ n >>> 16) >>> 0) / 4294967296; n = b + d + e | 0; n = Math.imul(n ^ n >>> 13, M); const s = q + (r + (((n ^ n >>> 16) >>> 0) / 4294967296 - r) * u - q) * v;
  n = a + c + f | 0; n = Math.imul(n ^ n >>> 13, M); const g = ((n ^ n >>> 16) >>> 0) / 4294967296; n = b + c + f | 0; n = Math.imul(n ^ n >>> 13, M); const h = g + (((n ^ n >>> 16) >>> 0) / 4294967296 - g) * u;
  n = a + d + f | 0; n = Math.imul(n ^ n >>> 13, M); const i = ((n ^ n >>> 16) >>> 0) / 4294967296; n = b + d + f | 0; n = Math.imul(n ^ n >>> 13, M); return s + (h + (i + (((n ^ n >>> 16) >>> 0) / 4294967296 - i) * u - h) * v - s) * w;
}
export const fbm = (x, y, z) => noise(x, y, z) * .55 + noise(x * 2.1 + 5, y * 2.1, z * 2.1) * .29 + noise(x * 4.3, y * 4.3 + 9, z * 4.3) * .16;
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export { sm };

/* ---------- 种类 ---------- */
// TENT 是会动的软东西：触手、棘刺、海星腕。sway 存它离根部多远
// STEAM 是往上冒的：a 是 1 就是水里的气泡；a 是 0 就是热气，不和别的片一起画，单独做成半透明的一层（见 steam）。sway 存升多高（1 是三米），切线是往哪边飘
// FLOW 是贴着水面往前淌的一道白，sway 存一趟淌多远（米），切线是往哪边淌；切线朝下就是挂在石头上的小瀑布
export const K = { HARD: 0, LEAF: 1, GRASS: 2, SCREEN: 3, GLOW: 4, GROUND: 5, BODY: 6, MOTE: 7, TENT: 8, STEAM: 9, FLOW: 10 };
export const SIZE_MAX = .2;           // 尺寸用 8 位存，这是 255 对应的米数
export const S = 20;                  // 每片的浮点数个数

/* ---------- 点云构建器 ---------- */
export class Cloud {
  constructor(cap = 1 << 15) { this.f = new Float32Array(cap * S); this.n = 0; this.m = new THREE.Matrix4(); this.st = []; this.w0 = this.w1 = 0; }
  // 从这一句往后画的片，dial 走到 a 才长出来，走到 b 就没了（都是 0 到 1；b 按十五分之一取整）。when() 不带数就是一直都在
  when(a = 0, b = 0) { this.w0 = a; this.w1 = b; return this; }
  get cap() { return this.f.length / S; }
  push(px, py, pz, nx, ny, nz, tx, ty, tz, su, sv, r, g, b, a = 0, k = 0, sway = 0) {
    if (this.n >= this.cap) { const f = new Float32Array(this.f.length * 2); f.set(this.f); this.f = f; }
    const e = this.m.elements, o = this.n++ * S, f = this.f;
    f[o] = e[0] * px + e[4] * py + e[8] * pz + e[12]; f[o + 1] = e[1] * px + e[5] * py + e[9] * pz + e[13]; f[o + 2] = e[2] * px + e[6] * py + e[10] * pz + e[14];
    f[o + 3] = e[0] * nx + e[4] * ny + e[8] * nz; f[o + 4] = e[1] * nx + e[5] * ny + e[9] * nz; f[o + 5] = e[2] * nx + e[6] * ny + e[10] * nz;
    f[o + 6] = e[0] * tx + e[4] * ty + e[8] * tz; f[o + 7] = e[1] * tx + e[5] * ty + e[9] * tz; f[o + 8] = e[2] * tx + e[6] * ty + e[10] * tz;
    f[o + 9] = su; f[o + 10] = sv; f[o + 11] = r; f[o + 12] = g; f[o + 13] = b; f[o + 14] = a; f[o + 15] = k; f[o + 16] = sway; f[o + 17] = 1; f[o + 18] = this.w0; f[o + 19] = this.w1;
  }
  // 局部坐标系：in(x,y,z, 绕Y, 绕X, 绕Z) … out()
  in(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    this.st.push(this.m.clone());
    this.m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z)); return this;
  }
  out() { this.m = this.st.pop(); return this; }
  world(x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(this.m); }

  // 材质 → 颜色。edge 是到最近棱边的距离，用来做掉漆和锈
  put(px, py, pz, nx, ny, nz, tx, ty, tz, su, sv, mt, edge = 9, dk = 1) {
    const e = this.m.elements, x = e[0] * px + e[4] * py + e[8] * pz + e[12], y = e[1] * px + e[5] * py + e[9] * pz + e[13], z = e[2] * px + e[6] * py + e[10] * pz + e[14];
    const wy = e[1] * nx + e[5] * ny + e[9] * nz, q = mt.f || 1.6;
    let t = sm(.3, .7, fbm(x * q, y * q, z * q)); const c = mt.c, d = mt.d || c;
    let r = c[0] + (d[0] - c[0]) * t, g = c[1] + (d[1] - c[1]) * t, b = c[2] + (d[2] - c[2]) * t;
    if (mt.edge && edge < .045 && noise(x * 7, y * 7, z * 7) > .35) { const w = 1 + mt.edge; r *= w; g *= w; b *= w; }
    if (mt.rust) {
      const u = fbm(x * 2.3 + 9, y * .8, z * 2.3) * .7 + noise(x * 11, y * 3, z * 11) * .3 + (edge < .09 ? .1 : 0), w = sm(1 - mt.rust, 1.1 - mt.rust, u + .12);
      const v = noise(x * 9, y * 9, z * 9); r += (84 + 50 * v - r) * w; g += (60 + 30 * v - g) * w; b += (45 + 16 * v - b) * w;
    }
    if (mt.moss) { const w = sm(1 - mt.moss, 1.12 - mt.moss, fbm(x * 1.4, y * 1.4 + 3, z * 1.4) + wy * .22) * .85; r += (70 - r) * w; g += (74 - g) * w; b += (46 - b) * w; }
    if (mt.dirt) { const w = mt.dirt * sm(1.1, 0, y) * .6; r += (58 - r) * w; g += (50 - g) * w; b += (36 - b) * w; }
    const j = dk * (1 + (rnd() - .5) * (mt.grain ?? .16)); this.push(px, py, pz, nx, ny, nz, tx, ty, tz, su, sv, r * j, g * j, b * j, mt.a || 0, mt.k || 0, 0);
  }
  // 原点在底面中心
  box(w, h, d, mt, sp = .05, skip = '') {
    const F = [['px', 1, 0, 0, 0, 0, 1, d, h], ['nx', -1, 0, 0, 0, 0, 1, d, h], ['pz', 0, 0, 1, 1, 0, 0, w, h], ['nz', 0, 0, -1, 1, 0, 0, w, h], ['py', 0, 1, 0, 1, 0, 0, w, d], ['ny', 0, -1, 0, 1, 0, 0, w, d]];
    for (const [id, nx, ny, nz, tx, , tz, lu, lv] of F) {
      if (skip.includes(id) || (id === 'ny' && !skip.includes('+'))) continue;
      const U = Math.max(1, Math.round(lu / sp)), V = Math.max(1, Math.round(lv / sp)), su = lu / U, sv = lv / V;
      for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
        const a = (i + .5 + (rnd() - .5) * .4) * su, b = (j + .5 + (rnd() - .5) * .4) * sv, u = a - lu / 2, v = b - lv / 2, ed = Math.min(a, b, lu - a, lv - b);
        const x = nx * w / 2 + tx * u, y = ny ? (ny > 0 ? h : 0) : b, z = nz * d / 2 + tz * u + (ny ? v : 0);
        let dk = 1; if (mt.seam && lu > mt.seam * 1.4 && lv > mt.seam * .9) { const p = ((u / mt.seam + 50.5) % 1 + 1) % 1 * mt.seam, r = ((b / (mt.seam * .8) + 50) % 1 + 1) % 1 * mt.seam * .8; if (p < .032 || (r < .032 && b > .06)) dk = .42; else if (p < .07 || (r < .07 && b > .06)) dk = 1.12; }
        this.put(x, y, z, nx, ny, nz, tx, 0, tz, su * 1.12, sv * 1.12, mt, ed, dk);
      }
    }
    return this;
  }
  cyl(r0, r1, h, mt, sp = .05, cap = 3) {
    const H = Math.max(1, Math.round(h / sp)), sl = (r0 - r1) / h, L = Math.hypot(1, sl);
    for (let j = 0; j < H; j++) {
      const t = (j + .5) / H, r = r0 + (r1 - r0) * t, A = Math.max(5, Math.round(6.283 * r / sp)), of = rnd() * 6;
      for (let i = 0; i < A; i++) { const a = of + (i + rnd() * .5) / A * 6.283, c = Math.cos(a), s = Math.sin(a); this.put(c * r, t * h, s * r, c / L, sl / L, s / L, -s, 0, c, Math.max(6.283 * r / A, .02) * 1.1, h / H * 1.12, mt, Math.min(t * h, h - t * h)); }
    }
    for (const [on, y, r, ny] of [[cap & 1, 0, r0, -1], [cap & 2, h, r1, 1]]) if (on) {
      const N = Math.max(1, Math.round(3.14 * r * r / sp / sp)); for (let i = 0; i < N; i++) { const a = i * 2.39996, q = Math.sqrt((i + .5) / N) * r; this.put(Math.cos(a) * q, y, Math.sin(a) * q, 0, ny, 0, 1, 0, 0, sp * 1.1, sp * 1.1, mt, r - q); }
    }
    return this;
  }
  ball(rx, ry, rz, mt, sp = .05, fn) {
    const N = Math.round(4 * 3.14 * Math.pow((Math.pow(rx * ry, 1.6) + Math.pow(rx * rz, 1.6) + Math.pow(ry * rz, 1.6)) / 3, 1 / 1.6) / sp / sp * 1.15);
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996, x = Math.cos(a) * r, z = Math.sin(a) * r;
      const m = fn ? fn(x, y, z) : mt; if (!m) continue;
      let nx = x / rx, ny = y / ry, nz = z / rz; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      let tx = -nz, tz = nx; const q = Math.hypot(tx, tz) || 1; tx = q === 1 && !tx && !tz ? 1 : tx / q; tz /= q;
      this.put(x * rx, y * ry, z * rz, nx, ny, nz, tx, 0, tz, sp * 1.12, sp * 1.12, m);
    }
    return this;
  }
  // 两点之间的长方体 / 圆柱
  seg(a, b, w, d, mt, sp, round) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), l = A.distanceTo(B), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    this.st.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().compose(A, q, new THREE.Vector3(1, 1, 1)));
    round ? this.cyl(w, d, l, mt, sp) : this.box(w, l, d, mt, sp, '+'); return this.out();
  }
  tube(pts, r, mt, sp = .04) {
    const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), L = cv.getLength(), N = Math.ceil(L / sp), P = cv.getSpacedPoints(N), A = Math.max(4, Math.round(6.283 * r / sp));
    const up = new THREE.Vector3(), t = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      t.subVectors(P[i + 1], P[i]).normalize(); up.set(0, 1, 0); if (Math.abs(t.y) > .9) up.set(1, 0, 0); u.crossVectors(up, t).normalize(); v.crossVectors(t, u);
      for (let k = 0; k < A; k++) { const a = (k + rnd() * .3) / A * 6.283, c = Math.cos(a), s = Math.sin(a), nx = u.x * c + v.x * s, ny = u.y * c + v.y * s, nz = u.z * c + v.z * s; this.put(P[i].x + nx * r, P[i].y + ny * r, P[i].z + nz * r, nx, ny, nz, t.x, t.y, t.z, L / N * 1.05, Math.max(r * .9, .014), mt); }
    }
    return this;
  }
  // 垂下的电缆
  cable(a, b, sag, r, mt) { const p = []; for (let i = 0; i <= 8; i++) { const t = i / 8; p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * 3.1416) * sag, a[2] + (b[2] - a[2]) * t]); } return this.tube(p, r, mt); }
  // 画布贴到 XY 平面（朝 +z），每个像素一片
  image(cv, w, h, k = 0, a = 0) {
    const W = cv.width, H = cv.height, D = cv.getContext('2d').getImageData(0, 0, W, H).data;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = (j * W + i) * 4; if (D[o + 3] < 99) continue; this.push((i + .5) / W * w - w / 2, h - (j + .5) / H * h, 0, 0, 0, 1, 1, 0, 0, w / W * 1.1, h / H * 1.1, D[o], D[o + 1], D[o + 2], a, k); }
    return this;
  }
  leaf(x, y, z, nx, ny, nz, s, c, sway = .4) {
    // 几何方向随机，但法线偏向外侧，整团叶子才有体积感
    const a = rr(-1, 1), b = rr(-1, 1), d = rr(-1, 1); let ux = nx + a * .7, uy = ny + b * .5 + .15, uz = nz + d * .7; const l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l;
    let tx = uy * d - uz * b, ty = uz * a - ux * d, tz = ux * b - uy * a; const q = Math.hypot(tx, ty, tz) || 1, j = rr(.86, 1.12);
    this.push(x, y, z, ux, uy, uz, tx / q, ty / q, tz / q, s * rr(1.05, 1.6), s * rr(.5, .75), c[0] * j, c[1] * j, c[2] * j * rr(.8, 1.1), 0, K.LEAF, sway);
  }
}

/* ---------- 体素遮蔽：环境光遮蔽 + 固定灯的可见性 ---------- */
// 在 (u,v) 坐标里开一个只罩住这块地的盒子（海里的矮一些，岸后面有树有塔，高一些）。side(u,v) 给出盒子边上邻居地面的高度，免得接缝处突然变亮
export function* bake(clouds, z, side) {
  const { u0, u1, v0, v1, lights } = z, C = .1, Q = .7071068, BY = z.bake || CFG.bake[z.row], O = [u0 - .2, BY[0], v0 - 1], D = [144, Math.ceil((BY[1] - BY[0]) / C), Math.ceil((v1 - v0 + 2) / C)], occ = new Float32Array(D[0] * D[1] * D[2]);
  const at = (u, y, v) => { const i = (u - O[0]) / C | 0, j = (y - O[1]) / C | 0, k = (v - O[2]) / C | 0; return u < O[0] || y < O[1] || v < O[2] || i >= D[0] || j >= D[1] || k >= D[2] ? -1 : (j * D[2] + k) * D[0] + i; };
  for (const c of clouds) for (let i = 0; i < c.n; i++) { if (i % 20000 === 0) yield; const o = i * S, f = c.f, k = f[o + 15]; if (k === K.GLOW || k === K.SCREEN || k >= K.MOTE) continue; const x = f[o] - f[o + 3] * .04, z = f[o + 2] - f[o + 5] * .04, q = at((x + z) * Q, f[o + 1] - f[o + 4] * .04, (x - z) * Q); if (q >= 0) occ[q] += (k === K.GRASS ? .01 : k === K.LEAF ? .05 : f[o + 9] * f[o + 10] / .01) * (f[o + 18] || f[o + 19] ? .4 : 1); }
  if (side) for (let k = 0; k < D[2]; k++) { const v = O[2] + (k + .5) * C; for (let i = 0; i < D[0]; i++) { const u = O[0] + (i + .5) * C; if (v > v0 && v < v1 && u > u0 && u < u1) continue; const q = at(u, side(u, v) - .04, v); if (q >= 0) occ[q] = 1; } }
  for (let i = 0; i < occ.length; i++) occ[i] = Math.min(.9, occ[i] * 1.3);
  const dirs = []; for (let i = 0; i < 22; i++) { const y = 1 - 2 * (i + .5) / 22, r = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  const steps = [.17, .31, .52, .9], LT = lights.map((l, k) => [(l.p[0] + l.p[2]) * Q, l.p[1], (l.p[0] - l.p[2]) * Q, l.r, k]);
  // 每个方向、每一步的偏移先乘好
  const N = dirs.length, G = new Float64Array(N * 3), E = new Float64Array(N * 12); dirs.forEach((d, i) => d.forEach((a, k) => { G[i * 3 + k] = a; steps.forEach((q, j) => { E[(i * 4 + j) * 3 + k] = a * q; }); }));
  const [O0, O1, O2] = O, [D0, D1, D2] = D;
  // 从 a 片算到 b 片。单独一个函数，里面只有数，引擎才肯把它编译到最快
  const some = (f, vis, a, b) => {
    for (let i = a; i < b; i++) {
      const o = i * S, nu = (f[o + 3] + f[o + 5]) * Q, ny = f[o + 4], nv = (f[o + 3] - f[o + 5]) * Q, u = (f[o] + f[o + 2]) * Q + nu * .08, y = f[o + 1] + ny * .08, v = (f[o] - f[o + 2]) * Q + nv * .08; let s = 0, w = 0;
      for (let g = 0; g < N; g++) {
        const c0 = G[g * 3] * nu + G[g * 3 + 1] * ny + G[g * 3 + 2] * nv; if (c0 < .12) continue; let t = 1;
        for (let e = g * 12, z = e + 12; e < z; e += 3) { const a = u + E[e], b = y + E[e + 1], c = v + E[e + 2]; if (a < O0 || b < O1 || c < O2) continue; const i = (a - O0) / C | 0, j = (b - O1) / C | 0, k = (c - O2) / C | 0; if (i >= D0 || j >= D1 || k >= D2) continue; t *= 1 - occ[(j * D2 + k) * D0 + i]; if (t < .05) break; }
        s += t * c0; w += c0;
      }
      f[o + 17] = w ? s / w : 1;
      for (const L of LT) {
        const du = L[0] - u, dy = L[1] - y, dv = L[2] - v, d = Math.hypot(du, dy, dv); if (d > L[3]) continue; const eu = du / d, ey = dy / d, ev = dv / d; let t = 1;
        for (let q = .15; q < d - .3; q += .1) { const p = at(u + eu * q, y + ey * q, v + ev * q); if (p >= 0) t *= 1 - occ[p]; if (t < .04) break; }
        vis[i * 2 + L[4]] = t * 255;
      }
    }
  };
  for (const c of clouds) { c.vis = new Uint8Array(c.n * 2); for (let i = 0; i < c.n; i += 1500) { yield; some(c.f, c.vis, i, Math.min(c.n, i + 1500)); } }
}

// flat 变量只取三角形的「主导顶点」，让它总是 0 号，光照就只需在它上面算一次
let first = false;
export function setupGL(gl) { const e = gl.getExtension('WEBGL_provoking_vertex'); if (e) { e.provokingVertexWEBGL(e.FIRST_VERTEX_CONVENTION_WEBGL); first = true; } return first; }
// 按 3.5 米一格切块，记下它在 (u, y, v) 里的盒子，屏幕外的整块不画；硬表面再按朝向分组，背对镜头的整组不画（见 main.js 的 cull）。一次给出一块
export function* toTiles(c, mat, layer, mixUp) {
  mixUp = 0; const map = new Map(), f = c.f, Q = .7071068;
  for (let i = 0; i < c.n; i++) {
    if (i % 20000 === 0) yield null;
    const o = i * S, k = f[o + 15]; let id = -1; if (k === K.STEAM && !f[o + 14]) continue;
    if (k < K.MOTE || k > K.TENT) { const nx = f[o + 3], ny = f[o + 4], nz = f[o + 5], ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz), solid = k === K.HARD || k === K.GLOW || k === K.GROUND; id = (Math.floor(((f[o] - f[o + 2]) * Q - V0 + 7) / 3.5) * 16 + Math.floor(((f[o] + f[o + 2]) * Q - U0 + 7) / 3.5)) * 8; }
    let l = map.get(id); if (!l) map.set(id, l = []); l.push(i);
  }
  const b = new THREE.Box3(), q = new THREE.Vector3();
  for (const [id, l] of map) { const B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; let pad = .16;
    if (mixUp) for (let i = l.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; }
    const ax = new THREE.Vector3(); b.makeEmpty(); for (const i of l) { const o = i * S; b.expandByPoint(q.set(f[o], f[o + 1], f[o + 2])); ax.x += f[o + 3]; ax.y += f[o + 4]; ax.z += f[o + 5]; [(f[o] + f[o + 2]) * Q, f[o + 1], (f[o] - f[o + 2]) * Q].forEach((v, j) => { B[j] = Math.min(B[j], v); B[j + 3] = Math.max(B[j + 3], v); }); const k = f[o + 15]; if (k === K.LEAF || k === K.GRASS) pad = Math.max(pad, f[o + 14] === 3 ? 1.8 : .5); else if (k > K.TENT) pad = Math.max(pad, k === K.STEAM ? f[o + 16] * 3 + .5 : .6); } // 会摆的草木、会升会淌的水汽，多留一点余地
    const m = toMesh(c, mat, l, b); if (id >= 0) { m.frustumCulled = true; m.userData.box = [(B[0] + B[3]) / 2, (B[1] + B[4]) / 2, (B[2] + B[5]) / 2, (B[3] - B[0]) / 2 + pad, (B[4] - B[1]) / 2 + pad, (B[5] - B[2]) / 2 + pad, B[1]]; }
    if (id >= 0 && id % 8) { ax.normalize(); let c0 = 1; for (const i of l) { const o = i * S; c0 = Math.min(c0, ax.x * f[o + 3] + ax.y * f[o + 4] + ax.z * f[o + 5]); } m.userData.cone = [ax, Math.acos(Math.max(-1, Math.min(1, c0)))]; }
    m.layers.set(layer); yield m;
  }
}
// 一块方块只画朝着镜头的三个面，每面两个三角形，颜色都从 0 号角来
let tri, idx; const shape = g => { if (!tri) { const p = [], ix = []; for (let f = 0; f < 3; f++) { for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) p.push(a, b, f); const n = f * 4; ix.push(...(first ? [n, n + 1, n + 2, n, n + 2, n + 3] : [n + 1, n + 2, n, n + 2, n + 3, n])); } tri = new THREE.BufferAttribute(new Float32Array(p), 3); idx = new THREE.BufferAttribute(new Uint16Array(ix), 1); } g.setAttribute('position', tri); g.setIndex(idx); };
// 会动的东西直接用浮点数存位置。铺好的地多得多（list 是只取哪些片，box 是它们的盒子），位置压成 16 位：存的是离盒子中心多远，占满 -1 到 1，
// 再靠网格自己的矩阵放大、挪回去，误差不到一毫米；第四个数里装着这块地的两盏灯各照得到几分。这样一片只要 24 字节
export function toMesh(c, mat, list, box) {
  const g = new THREE.InstancedBufferGeometry(), n = list ? list.length : c.n, f = c.f;
  shape(g); const at = new THREE.Vector3(), half = new THREE.Vector3(); let R = 1; if (list) { box.getCenter(at); box.getSize(half); R = Math.max(half.x, half.y, half.z, .02) / 2; }
  const P = list ? new Int16Array(n * 4) : new Float32Array(n * 3), N = new Int8Array(n * 4), T = new Int8Array(n * 4), Z = new Uint8Array(n * 4), C = new Uint8Array(n * 4), M = new Uint8Array(n * 4), u8 = v => Math.max(0, Math.min(255, Math.round(v))), q = v => Math.round(Math.max(-1, Math.min(1, v / R)) * 32767);
  for (let i = 0; i < n; i++) {
    const s = list ? list[i] : i, o = s * S, a = i * 4; if (list) { P[a] = q(f[o] - at.x); P[a + 1] = q(f[o + 1] - at.y); P[a + 2] = q(f[o + 2] - at.z); P[a + 3] = c.vis[s * 2] | c.vis[s * 2 + 1] >> 1 << 8; } else { P[i * 3] = f[o]; P[i * 3 + 1] = f[o + 1]; P[i * 3 + 2] = f[o + 2]; }
    for (let k = 0; k < 3; k++) { N[a + k] = Math.round(f[o + 3 + k] * 127); T[a + k] = Math.round(f[o + 6 + k] * 127); C[a + k] = u8(f[o + 11 + k]); }
    N[a + 3] = f[o + 18] > 0 ? Math.max(1, Math.round(Math.min(1, f[o + 18]) * 127)) : 0; T[a + 3] = Math.round(f[o + 16] * 127); Z[a] = u8(f[o + 9] / SIZE_MAX * 255); Z[a + 1] = u8(f[o + 10] / SIZE_MAX * 255); Z[a + 2] = u8(f[o + 17] * 255); Z[a + 3] = f[o + 15]; M[a] = c.mask ? c.mask[s] : 63; { const k = f[o + 15], box = c.t && f[o + 3] === 0 && f[o + 4] === 1 && f[o + 9] === f[o + 10] && k !== K.SCREEN; M[a + 1] = u8((box ? f[o + 9] : Math.min(f[o + 9], f[o + 10]) * (k === K.SCREEN || k === K.FLOW ? .3 : .8)) / SIZE_MAX * 255); } C[a + 3] = (f[o + 14] & 15) | (f[o + 19] > 0 && f[o + 19] < 1 ? Math.max(1, Math.round(f[o + 19] * 15)) << 4 : 0);
  }
  // 传给显卡以后，内存里这份就不要了
  const free = function () { this.array = null; }, A = (k, arr, s, norm = true) => { const b = new THREE.InstancedBufferAttribute(arr, s, norm); if (list) b.onUpload(free); g.setAttribute(k, b); };
  A('aPos', P, list ? 4 : 3, !!list); A('aN', N, 4); A('aT', T, 4); A('aS', Z, 4); A('aC', C, 4); A('aM', M, 4);
  g.instanceCount = n; const m = new THREE.Mesh(g, mat); m.frustumCulled = false;
  if (list) { g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), (half.length() / 2 + .3) / R); m.matrixAutoUpdate = false; m.matrix.makeScale(R, R, R).setPosition(at); m.matrixWorld.copy(m.matrix); m.matrixWorldNeedsUpdate = true; }
  return m;
}

/* ---------- 着色器 ---------- */
const BAYER = `
float bayer(ivec2 p){ p&=7; int x=p.x^p.y, y=p.y, v=0;
  v|=(x&1)<<5; v|=(y&1)<<4; v|=(x&2)<<2; v|=(y&2)<<1; v|=(x&4)>>1; v|=(y&4)>>2; return (float(v)+.5)/64.; }`;
const NOISE = `
float sst(float a,float b,float x){ x=clamp((x-a)/(b-a),0.,1.); return x*x*(3.-2.*x); } // 允许 a>b，自带的 smoothstep 没定义这种写法
float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }`;
export const GL = { BAYER, NOISE };

// 水位：海面（带浪，漫到岸后面就平了）和池子的水位取高的那个。贴图里红色存池水位，绿色存石头高度，横着是 u，竖着是 v
const f1 = x => Number.isInteger(x) ? x + '.' : x.toFixed(4);
// 水上有没有浪：0 是静水。四条边哪几条要化进雾里
const OPEN = CFG.wave.amp ? `${f1(CFG.wave.amp)}*clamp((u-(${f1(CFG.wave.from)}))*.18,0.,1.)` : '0.';
const EDGE = (() => { const e = CFG.edges, L = []; if (e.back.includes('fog')) L.push(`sst(${f1(U0 + 2.4)},${f1(U0 + .5)},U)`); if (e.front.includes('fog')) L.push(`sst(${f1(U1 - 2.4)},${f1(U1 - .5)},U)`); if (e.left.includes('fog')) L.push(`sst(${f1(V0 + 2.4)},${f1(V0 + .5)},V)`); if (e.right.includes('fog')) L.push(`sst(${f1(V1 - 2.4)},${f1(V1 - .5)},V)`); return `bool cutoff(vec2 p){ vec2 q=vec2(p.x+p.y,p.x-p.y)*.7071068; return q.x<${f1(U0 + .7)}||q.x>${f1(U1 - .7)}||q.y<${f1(V0 + .7)}||q.y>${f1(V1 - .7)}; } float edge(vec2 p){ float U=(p.x+p.y)*.7071068, V=(p.x-p.y)*.7071068; return ${L.length ? L.reduce((a, b) => `max(${a},${b})`) : '0.'}; }`; })();
// 手里那盏灯照得到的一圈：圈外的「太阳」就没了
const SPOT = `uniform vec4 uSpot; float spot(vec2 p){ return uSpot.w<=0.?1.:mix(1.,sst(uSpot.z,uSpot.z*.35,length(p-uSpot.xy)),uSpot.w); }`;
const v3 = a => `vec3(${(Array.isArray(a) ? a : [a, a, a]).map(f1)})`;
const CELLS = `vec2 cell(vec2 p){ return vec2((p.x+p.y)*.7071068-(${f1(U0)}),(p.x-p.y)*.7071068-(${f1(V0)}))/${CELL}; }`;
const WATER = `
uniform float uSea,uChop; uniform sampler2D uLev; ${CELLS}
float wv(vec2 p){ float u=(p.x+p.y)*.7071, v=(p.x-p.y)*.7071; return uChop*${OPEN}*(.030*sin(u*1.5+uTime*1.05+sin(v*.7)*.9)+.016*sin(u*3.1-v*1.2+uTime*1.7)+.009*sin(u*4.6+v*2.9+uTime*2.4)); }
float lvl(vec2 p){ float s=uSea+wv(p); ivec2 q=ivec2(floor(cell(p))); if(q.x>=0&&q.y>=0&&q.x<${NU}&&q.y<${NV}) s=max(s,texelFetch(uLev,q,0).r); return s; }`;

const VERT = `
precision highp float; precision highp int; precision highp sampler2D;
in vec4 aPos,aN,aT,aS,aC,aM;
uniform vec3 uView,uViewW,uRight,uUp,uSun,uSunC,uSky,uGnd,uBg,uBend; uniform float uTime,uPx,uScale,uIntro,uGobo,uNight,uWet,uK,uOpen,uWag,uCau,uFat,uDive,uMi;
uniform float uPw[4]; uniform vec3 uLp[6],uLc[6]; uniform float uLr[6]; uniform float uGrow,uTop,uWide,uFwd; uniform vec2 uEye; uniform vec4 uWho; uniform int uPair;
uniform mat4 uSM,uSD; uniform sampler2D uShS,uShD,uScr; uniform int uMode; uniform float uDial,uUV;
uniform float uJoy; flat out vec3 vC; flat out float vSoft; out vec2 vQ; flat out float vLn;
${NOISE}${WATER}${EDGE}${SPOT}
float shade1(sampler2D t,mat4 m,vec3 p,float e,float b){ vec3 q=(m*vec4(p,1.)).xyz*.5+.5; if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998)))) return 1.;
  float s=0.; s+=step(q.z-b,textureLod(t,q.xy+vec2(e,e*.4),0.).r); s+=step(q.z-b,textureLod(t,q.xy+vec2(-e*.4,e),0.).r); s+=step(q.z-b,textureLod(t,q.xy+vec2(-e,-e*.4),0.).r); s+=step(q.z-b,textureLod(t,q.xy+vec2(e*.4,-e),0.).r); return s*.25; }
void main(){
  int k=int(aS.w*255.+.5), cb=int(aC.a*255.+.5), ch=cb&15; mat3 R=mat3(modelMatrix); vec3 p0=aPos.xyz; int bits=int(aM.x*255.+.5), fc=int(position.z); float ms=uPair<0?length(R[1]):1.;
#ifdef SHADOW
  ms=min(ms,${f1(CFG.cube?.cast ?? 99)});
#endif
   vQ=position.xy; vC=vec3(0); vSoft=0.; vLn=1.;
  float sd=fract(sin(dot(aPos.xyz,vec3(12.9898,78.233,37.719)))*43758.5453), sway=aT.w, sz=1.;
  if(k==8){ float s=max(sway,0.); p0=mix(p0*vec3(mix(1.,.30,step(.001,s)),.62,mix(1.,.30,step(.001,s))),p0,uOpen); sz=mix(mix(1.,.6,step(.001,s)),1.,uOpen);
    p0.xz+=vec2(sin(uTime*1.3+atan(aPos.z,aPos.x)*2.),cos(uTime*1.1+atan(aPos.z,aPos.x)*3.))*uWag*s*uOpen; p0+=uBend*s*s; }
  float rise=0.; if(k==9){ rise=fract(uTime*.55*(.75+.5*sd)/max(sway*3.,.06)+sd*7.); sz=.7+.5*rise; }
  if(k==10){ rise=fract(uTime*.6/max(sway,.06)+sd*7.)-.5; sz=1.-4.*rise*rise; }
  vec3 N=normalize(R*aN.xyz), T=normalize(R*aT.xyz), P=(modelMatrix*vec4(p0,1.)).xyz;
  if(k==9){ float h=rise*sway*3., d=rise*rise*.1; P+=vec3(T.x*d+sin(uTime*.9+sd*40.+h*3.)*.05*(.25+rise),h,T.z*d+cos(uTime*.8+sd*60.+h*2.6)*.05*(.25+rise)); }
  if(k==10) P+=T*rise*sway;
  float hide=step(aS.x,.002), su=aS.x*${SIZE_MAX}*sz*ms*1.004, sv=aS.y*${SIZE_MAX}*sz*ms*1.004, sw=aM.y*${SIZE_MAX}*sz*ms*1.004, lv=lvl(P.xz); vec3 B=normalize(cross(N,T));
  if(k==9&&P.y>lv-.02) hide=1.; if(k==10&&abs(T.y)<.6){ if(abs(lv-P.y)>.3) hide=1.; P.y=lv+.005; } // 气泡到水面就破；淌着的水纹总是贴着水面，水干了就没有
  // 海藻：有水就站起来随浪摆，没水就塌下去
  if(k==1||k==2){ float g=sway*.5;
    if(ch==3){ // 大海带：一直长到水面，多出来的顺着水流平躺在水面上
      float q=sway*2.6, fa=.35+.6*sin(P.x*.5+P.z*.7); P.xz+=vec2(.75,.65)*(sin(uTime*.55+(P.x+P.z)*.35-q*.7)*.7+sin(uTime*1.3+P.x*1.1-q*1.3)*.3)*q*.13;
      float ov=P.y-(lv+.012-.05*sd); if(ov>0.){ vec2 d=vec2(cos(fa),sin(fa)); P.y-=ov; P.xz+=d*ov; T=normalize(vec3(d.x+T.x*.6,0.,d.y+T.z*.6)); N=vec3(0,1,0); } }
    else if(ch==1){ P.xz+=vec2(.8,.5)*(sin(uTime*1.3+P.x*.9+P.z*.6)*.6+sin(uTime*3.1+P.x*2.)*.4)*g*.10; }
    else { float root=P.y-g, sub=sst(.0,.10,lv-root); P.y-=g*.74*(1.-sub); P.y=mix(P.y,min(P.y,max(lv-.012,root)),sub); P.xz+=vec2(.75,.65)*(sin(uTime*.95+(P.x+P.z)*.9)*.7+sin(uTime*2.1+P.x*2.3-P.z)*.3)*g*.34*sub; } }
  if(k==7){ if(sin(uTime*(.5+sd)+sd*60.)<.25) hide=1.; float t=uTime*(.05+.07*sd); P+=vec3(sin(t*3.+sd*40.),sin(t*2.3+sd*70.)*.4,cos(t*2.7+sd*90.))*.8; }
  float far=length(P.xz-uEye), g=clamp(uGrow*(1.4+far*.07)-far*.07-sd*.4,0.,1.), gi=(1.-g)*(1.-g); P+=vec3(sin(sd*91.)*.8,1.2*sd+.3,cos(sd*57.)*.8)*gi;
  float sc=uScale*g; if(k==3||k==4) sc=max(uScale,.7)*g;
  if(aN.w>.004) sc*=sst(aN.w-.035,aN.w+.012,uDial-sd*.02); if(cb>15){ float dd=float(cb>>4)/15.; sc*=sst(dd+.03,dd-.02,uDial+sd*.02); } if(sc<.004) hide=1.; // 跟着 dial 长出来、又没了
  float mn=.40*uPx*step(.01,sc)*min(1.,sc*2.2); su=max(su*sc,mn); sv=max(sv*sc,mn); sw=max(min(aM.y>0.?sw*sc:min(su,sv)*.6,max(su,sv)),mn*.5);
  float dep=lv-P.y, awash=0.; vec3 P1=P;
#ifndef SHADOW
  // 潜下去以后，刚露出水面的石柱顶（ch 是 8）压到水面上，看着像盖着薄薄一层水；不压的话会被水面切成一个平洞
  if(uDive>.2+sd*.6&&k==0&&ch==8&&dep<.02&&dep>-.7+.02*step(N.y,.93)){ P.y=lv+.016; dep=.035; awash=1.; }
#endif
  vec3 Vw=dep>0.?uViewW:uView;
#ifdef SHADOW
  vec3 Ey=uSun; if(k==7||k>8) hide=1.;
#else
  vec3 Ey=Vw; if(k==7||k==9||ch==9){ N=vec3(0.,1.,0.); T=vec3(.70711,0.,.70711); B=vec3(.70711,0.,-.70711); sw=max(su,sv); su=sv=sw; } // 9：扬起来的沙、墨，总是朝着镜头，光照按朝上算
  // 潜下去以后，水面以上的不画，人自己除外
  if(uDive>.2+sd*.6&&awash<.5&&P.y>uSea+wv(P.xz)&&k!=6) hide=1.;
  // 挡在人和镜头中间的东西（石拱、船、栈桥）让开一个洞
  if(uWho.w>0.&&k!=6&&ch!=14&&P.y>uWho.y-mix(.35,.55,uDive)){ vec3 d=P-uWho.xyz; float a=dot(d,uView); if(a>.6&&length(d-uView*a)+sd*.4<uWho.w) hide=1.; }${CFG.cube?.clear?` if(uWho.w>0.&&k==1&&ch!=14&&uDive<.5){ vec3 d=P-uWho.xyz; float a=dot(d,uView); if(a>1.&&length(d-uView*a)<uWho.w*${f1(CFG.cube.clear/.55)}) hide=1.; }`:""}
#endif
  if(ch==9) vSoft=2.+max(sway,0.); if(ch!=14&&k!=6&&k!=8&&(cutoff(P.xz)||(uTop>0.&&P.y>uTop+sd*.25&&k!=3))) hide=1.;
  // 这个面朝哪边：三条轴各取朝着镜头的那一头。被旁边的方块挡住的面不画
  vec3 X0=fc==0?N:fc==1?T:B, X1=fc==0?T:fc==1?B:N, X2=fc==0?B:fc==1?N:T; float h0=fc==0?sw:fc==1?su:sv, h1=fc==0?su:fc==1?sv:sw, h2=fc==0?sv:fc==1?sw:su, sg=dot(X0,Ey)<0.?-1.:1.;
  { int b=fc==0?(sg>0.?4:8):fc==1?(sg>0.?1:2):(sg>0.?16:32); if((bits&b)==0) hide=1.; }
  vec3 W=P+X0*sg*h0+X1*(position.x*2.-1.)*h1+X2*(position.y*2.-1.)*h2; vec3 Nb=N; N=X0*sg; vLn=min(h1,h2)*2./uPx;
#ifndef SHADOW
  // 折射：从水面上斜看，水下的东西显得更浅。直接把它们往水面压
  if(dep>0.) W.y=lv-(lv-W.y)*uK;
#endif
  gl_Position=hide>.5?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(W,1.); gl_Position.z-=uFwd;
#ifndef SHADOW
  vC=vec3(0); if((gl_VertexID&3)!=0||hide>.5) return; { vec3 c=P; if(dep>0.) c.y=lv-dep*uK; vec4 q=projectionMatrix*viewMatrix*vec4(c,1.); float m=1.02+2.*max(max(su,sv),sw)*max(projectionMatrix[0][0],projectionMatrix[1][1]); if(abs(q.x)>m||abs(q.y)>m) return; } // 整片都在屏幕外
  vec3 al=pow(aC.rgb,vec3(2.2)); { float g=dot(al,vec3(.3,.59,.11)); al=max(mix(vec3(g),al,1.+(k==6?-.12:.08)*uJoy),0.)*(1.+(k==6?.05:.32)*uJoy); if(k<3||k==5) al*=.80+.10*floor(sd*4.99); } float ao=aS.z, leafy=(k==1||k==2)?1.:0.; vec3 em=vec3(0);
  if(k==3){ vec3 s=texelFetch(uScr,ivec2(aC.rg*255.+.5),0).rgb; em=pow(s,vec3(2.2))*2.6; al=vec3(.012,.018,.018); }
  if(k==4){ em=al*uPw[ch]*3.; al*=.45; }
  if(uMode==3) al=vec3(.26,.26,.29);
  // 潮水退下去以后，岩石还是湿的：颜色深，迎光发亮
  float jag=(vn(P.xz*5.)-.5)*.16, wet=k==3||k==4||k>8?0.:max(sst(uWet+.10,uWet-.03,P.y+jag),sst(lv+.075,lv+.015,P.y));
  if(leafy<.5||ch!=1) al*=mix(1.,k==6||k==8?.86:.56,wet);
  float nl=dot(N,uSun); vec3 Ps=P1+N*(h0+.012)+uSun*(leafy>.5?.06:.02); float sh=shade1(uShS,uSM,Ps,.0006,.0011)*shade1(uShD,uSD,P1+N*h0+(Ps-P1-N*h0)*uMi,.0026,.003*uMi*uMi); // uMi：蹲得近，会动的影子画得细，偏移也跟着收小
  vec2 q=P.xz-uSun.xz/max(uSun.y,.2)*P.y; sh*=mix(1.,.30+.70*sst(.34,.60,vn(q*.24+vec2(uTime*.022,uTime*.012))),uGobo);
  float dif=leafy>.5?.16+.84*max(nl,0.)+.12*max(-nl,0.):(k==8?.18+.82*max(nl,0.):max(nl,0.));
  vec3 L=uSunC*(dif*sh+.13*uJoy*(1.-abs(N.y))*(.4+.6*ao))*spot(P.xz);
  if(dep>0.){ // 水下：红光先被吃掉，水面把阳光聚成网
    vec2 c=P.xz*mix(5.2,2.7,uDive)+uSun.xz*dep*4.; float a=vn(c+vec2(uTime*.42,uTime*.31)), b=vn(c*1.37-vec2(uTime*.36,-uTime*.27)+4.); float w=max(1.-abs(a-b)*2.6,0.); w=mix(w*w*w*w*w,w*w*w*.62,uDive);
    L*=exp(-dep*mix(${v3(CFG.water.sunk)},${v3(CFG.water.sunk.map(x => x * .47))},uDive)*${v3(CFG.water.att)})*mix(1.,.62+1.55*w,uCau*sst(0.,.05,dep)); }
  L+=mix(uGnd,uSky,N.y*.5+.5)*(1.+.30*uJoy*N.y)*mix(mix(.12,.34,uJoy),1.,ao*ao)*(1.+.35*max(dot(N,uView),0.))*(dep>0.?exp(-dep*mix(${v3(CFG.water.dim)},${v3(CFG.water.dim.map(x => x * .4))},uDive)*${v3(CFG.water.att)}):vec3(1));
  int lb=int(aPos.w*32767.+.5); vec2 lit=vec2(lb&255,lb>>8)/vec2(255.,127.); // 这块地的两盏灯各照得到几分。uPair 是它用的哪一对格子，-1 是会动的东西，一律算照得到
  for(int i=0;i<6;i++){ vec3 d=uLp[i]-P; float r=length(d), w=clamp(1.-r/uLr[i],0.,1.); if(w<=0.) continue;
    float v=i>3?mix(.35,1.,ao):uPair<0?1.:i>>1==uPair?lit[i&1]:0.; float c=dot(N,d/max(r,.01)); c=leafy>.5?.35+.65*max(c,0.):max(c*.85+.15,0.); L+=uLc[i]*w*w/(1.+r*r*.8)*v*c; }
  if(ch==12&&k!=3&&k!=4) em+=al*uUV*4.2*(.35+.65*spot(P.xz)); // 紫外灯底下会亮的
  vec3 col=al*L+em;
  if(k==6||k==8) col+=al*uSky*pow(1.-max(dot(N,uView),0.),2.)*1.5;
  if(dep<=0.&&wet>.01&&leafy<.5){ vec3 h=normalize(uSun+uView); float s=pow(max(dot(N,h),0.),26.); col+=wet*(uSunC*s*sh*spot(P.xz)*.09+uSky*pow(1.-max(dot(N,uView),0.),2.)*.05); }
  if(k==7){ float bl=sst(.2,1.,sin(uTime*(.5+sd)+sd*60.)); col=(uSunC*.12*sh*spot(P.xz)+uLc[5]*.10*sst(uLr[5],0.,length(P-uLp[5])))*al*4.*bl; }
  float fog=0., gf=0.; vec3 bg=uBg; /* 最里面那一排的背后是一片雾 */ if(uDive>0.){ fog=mix(fog,sst(1.8,8.5,far/(1.+uWide*40.))*.96*(1.-uWide),uDive); gf=mix(gf,fog*.6,uDive); bg*=mix(1.,mix(.62,1.42,clamp(gl_Position.y*.5+.5,0.,1.)),uDive); } col=mix(col,bg,k!=4?fog:gf);
  if(uMode==2) col=pow(N*.5+.5,vec3(2.2));
  if(uMode==3) col=mix(col,em,.5);
  vC=col;
#endif
}`;
const FRAG = `
precision highp float; precision highp int;
flat in vec3 vC; flat in float vSoft,vLn; in vec2 vQ; uniform ivec2 uPix; out vec4 o; ${BAYER}
void main(){
#ifdef SHADOW
  o=vec4(1);
#else
  if(vSoft>1.5&&vSoft-2.<bayer(ivec2(gl_FragCoord.xy)+uPix)) discard;
  vec2 e=min(vQ,1.-vQ), w=vec2(.9)/max(vLn,1.)+.0; float ln=1.-min(smoothstep(0.,.05+w.x,e.x),smoothstep(0.,.05+w.y,e.y)); o=vec4(vC,1);
#endif
}`;
export function splatMaterial(uniforms, shadow) {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, defines: shadow ? { SHADOW: 1 } : {} });
}

/* ---------- 水面：先画好水下的一切，再透过水面去看 ---------- */
export function waterMaterial(u, sea) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, defines: sea ? { SEA: 1 } : {}, side: THREE.DoubleSide,
    vertexShader: `precision highp float; precision highp sampler2D; uniform float uTime; ${WATER} out vec3 vP;
#ifndef SEA
    in vec4 dye; out vec4 vDye;
#endif
    void main(){ vP=(modelMatrix*vec4(position,1.)).xyz;
#ifdef SEA
      vP.y=uSea+wv(vP.xz);
#else
      vDye=dye;
#endif
      gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    fragmentShader: `precision highp float; precision highp int; precision highp sampler2D; in vec3 vP; out vec4 o;
#ifndef SEA
    in vec4 vDye;
#endif
    uniform sampler2D uCol,uDep,uLev; uniform vec2 uRes; uniform vec3 uBg,uSky,uSunC,uSun,uView,uRight,uUp,uDeep,uHor; uniform float uTime,uPx,uK,uRng,uIntro,uNight,uChop,uDive; uniform vec2 uEye; uniform vec4 uRip[10],uInk; uniform ivec2 uPix; uniform int uMode; ${BAYER}${NOISE}
    ${CELLS}${EDGE}${SPOT}
    float dz(ivec2 q){ return texelFetch(uDep,clamp(q,ivec2(0),ivec2(uRes)-1),0).r; }
    void main(){ ivec2 px=ivec2(gl_FragCoord.xy); float zw=gl_FragCoord.z, zs=dz(px), by=bayer(px+uPix); vec2 pc=vP.xz; float ws=uPx>.03?.175:uPx>.0045?.05:.025; { vec2 a=vec2(pc.x+pc.y,pc.x-pc.y)*.7071068; a=(floor(a/ws)+.5)*ws; pc=vec2(a.x+a.y,a.x-a.y)*.7071068; } vec2 p=pc; float R=length(vP.xz-uEye);
      if(zs<zw||uIntro<.55+by*.3) discard; vec3 SC=uSunC*spot(p); float t=uTime, sn=uView.y, ground=-3.; vec2 hq=cell(pc)-.5; ivec2 h0=ivec2(floor(hq)); vec2 hf=hq-vec2(h0); if(h0.x>=0&&h0.y>=0&&h0.x<${NU - 1}&&h0.y<${NV - 1}){ float ha=mix(texelFetch(uLev,h0,0).g,texelFetch(uLev,h0+ivec2(1,0),0).g,hf.x), hb=mix(texelFetch(uLev,h0+ivec2(0,1),0).g,texelFetch(uLev,h0+ivec2(1,1),0).g,hf.x); ground=mix(ha,hb,hf.y); }
      // 潜下去：水面化开，露在水上的石头齐水面切平
      if(uDive*1.1>by){
#ifdef SEA
        if(ground>vP.y-.01){ vec3 bg=uBg*mix(.62,1.42,gl_FragCoord.y/uRes.y), c=vec3(.050,.058,.060)*(uSky*1.6+uSunC*.10)+(uSky*.5+uSunC*.05)*sst(.05,.0,ground-vP.y)*vec3(.5,.9,1.); o=vec4(mix(c,bg,sst(1.4,7.5,R)*.96),1.); return; }
#endif
        discard; }
      if(cutoff(vP.xz)||ground>vP.y-.004) discard; // 从片与片的缝里漏进来的，补成石头色
#ifdef SEA
      float u=(p.x+p.y)*.7071, v=(p.x-p.y)*.7071, open=${OPEN}, amp=.20+.35*open; // open：漫到岸后面的水没有浪，也没有白沫
      vec2 g=vec2(vn(p*3.1+vec2(t*.5,t*.6))-vn(p*3.1+vec2(7.,3.)-t*.35), vn(p*3.3+vec2(4.,9.)+t*.45)-vn(p*3.4-vec2(5.,2.)+t*.5))*amp;
#else
      vec2 g=vec2(vn(p*4.6+t*.35)-vn(p*4.6+vec2(7.,3.)-t*.3), vn(p*4.9+vec2(4.,9.)+t*.33)-vn(p*4.7-vec2(5.,2.)-t*.31))*.16;
#endif
      float ring=0., lum=0.; for(int i=0;i<10;i++){ vec4 r=uRip[i]; float a=t-r.z; if(r.w<=0.||a<0.||a>3.) continue; vec2 e=p-r.xy; float d=length(e), x=(d-.02-a*.34)*52.; float w=exp(-x*x*.16)*cos(x*1.15)*exp(-a*2.1)*r.w*sst(.0,.12,a); ring+=w; g+=e/max(d,.02)*w*1.1; lum+=exp(-d*d*24.)*exp(-a*1.5)*sst(0.,.10,a)*min(r.w*1.6,1.1); }
      // 折射：看过去的位置被水面的起伏推开一点
      float d0=zs>.9999?3.:(zs-zw)*uRng*sn/uK; vec2 of=vec2(dot(vec3(g.x,0,g.y),uRight),dot(vec3(g.x,0,g.y),uUp))*.055*min(d0*5.,1.);
      ivec2 q=px+ivec2(floor(of/uPx+.5)); float zq=dz(q); if(zq<zw){ q=px; zq=zs; } float d=zq>.9999?3.:(zq-zw)*uRng*sn/uK; vec3 sc=texelFetch(uCol,clamp(q,ivec2(0),ivec2(uRes)-1),0).rgb;
#ifdef SEA
      vec3 T=exp(-d*${v3(CFG.water.clear)})*sst(${f1(CFG.floor + .05)},${f1(CFG.floor + .70)},vP.y-d); // 海底只铺到 floor，到那里之前先暗下去，看不出边
#else
      vec3 T=exp(-d*${v3(CFG.water.pool)});
#endif
      vec3 c=sc*T+uDeep*(uSky*1.1+.25)*(1.-T); { float L=dot(c,vec3(.3,.59,.11)); c=mix(c,(L*1.15+dot(uSky,vec3(.33))*.045)*${v3(CFG.water.tint)},${f1(CFG.water.k)}*sst(-.03,.008,d)); }
#ifndef SEA
      if(vDye.a>.004){ float st=vn(p*.85+vec2(t*.03,0.))*.62+vn(p*2.6-vec2(t*.05,t*.03))*.38; c=mix(c,pow(vDye.rgb,vec3(2.2))*(uSky*1.9+SC*.26)*(.66+.62*st),1.-exp(-d*vDye.a*${f1(14 * (CFG.water.dye ?? 1))})); } // 盐池的水有颜色，深一块浅一块
#endif
      if(uInk.w>.01){ float k=uInk.w*sst(1.2,.72,length(p-uInk.xy)/max(uInk.z,.01)+(vn(p*8.+t*.5)*.65+vn(p*19.-t*.4)*.35-.5)*.9); c=mix(c,vec3(.010,.008,.014),k*.96); }
      // 倒影：正交镜头下，反射光线在屏幕上笔直向上，沿这一列找碰到的东西
      float fr=sn>.72?0.:.6*pow(1.-sn,1.6); vec3 rf=mix(uSky*${f1(1.25 * (CFG.water.mirror ?? 1))}+uBg*.2,uHor,sst(.10,.55,g.x*1.3+g.y*.9+uChop*.02)); float upR=2.*sn*uUp.y, zr=(1.-2.*sn*sn)/uRng, s=.02+by*.03; int qx=px.x+int(floor(g.x*7.+.5));
      if(fr>0.) for(int i=0;i<18;i++){ ivec2 h=ivec2(qx,px.y+int(s*upR/uPx)); if(h.y>=int(uRes.y)||h.x<0||h.x>=int(uRes.x)) break; float a=texelFetch(uDep,h,0).r, b=zw+s*zr; if(a<b-.0002&&a>b-(.10+s*.35)/uRng){ rf=texelFetch(uCol,h,0).rgb; break; } s*=1.24; s+=.012; }
      c=mix(c,rf,fr);
      // 太阳的碎光
      float gv=(p.x-p.y)*.7071, gu=(p.x+p.y)*.7071; vec2 gk=floor(vec2(gu,gv)/ws); c*=.955+.09*hh(mod(gk,vec2(83.,97.))); // 水面也是一格一格的，零星几条白光慢慢地漂
      float wk=max(ws,.05), gr=floor(gu/wk), gq=gv/(wk*4.)+hh(vec2(mod(gr,89.),3.))*7.+t*.10, gi=hh(vec2(mod(gr,89.),mod(floor(gq),97.))), gg=step(.986,gi)*step(.35,sin(t*.7+gi*900.))*sst(.35,.6,vn(p*.5+t*.05)); c=mix(c,(uSky*1.5+SC*.22),gg*.85*sst(.02,.06,d));
#ifdef SEA
      // 海面：一道道往岸上推的浪脊，亮的一侧朝天，暗的一侧看进水里
      float wn=vn(vec2(u*.9+t*.2,v*.55)), sw=sin(u*6.4+t*1.05+wn*7.+sin(v*1.1)*.8), s2=vn(vec2(u*9.+t*1.1,v*2.3+wn*3.)); float far=mix(.22,1.,sst(.0035,.011,uPx)), cr=open*far*sst(.55,.95,sw*.62+s2*.75-.12), lo=open*sst(.2,-.8,sw); c*=1.-.30*lo; c+=(uHor*.26+uSky*.26)*cr; c+=(uSky*.7+uHor*.45)*sst(1.02,1.12,sw*.62+s2*.75)*.7*far*open;
      d=max(vP.y-ground,0.); // 泡沫看真实水深，不看海带
      float n=vn(p*4.2+vec2(t*.15,0.)), n2=vn(p*13.-t*.2), ed=d+(n-.5)*.10; float lace=1.-abs(vn(p*7.+vec2(t*.3,-t*.2))-vn(p*8.3-t*.25+5.))*3.4; float band=open*sst(.72,.95,sin(d*19.+t*1.25+n*5.))*sst(.55,.12,d)*sst(.35,.75,lace); float fo=max(max(sst(.018,.006,ed),sst(.07,.02,ed)*sst(.62,.9,lace))*step(.2,n2),band*.85); fo*=open; // 没有浪的地方，水边只留细细一道
      vec3 fc=(uSky*1.7+SC*.30)*vec3(.95,1.,1.); c=mix(c,fc,fo*mix(.25,.85,open)); c+=uNight*vec3(.03,.34,.62)*(band*.9+sst(.05,.02,ed)*.7)*step(.5,n2);
      
#else
      float gd=vP.y-ground; c+=(uSky*.9+SC*.05)*0.; // 水边一道亮线，坡再缓也只有两三个像素宽
#endif
      ring=max(ring,0.); c+=ring*(uSky*.75+SC*.03)+uNight*ring*step(.35,by)*vec3(.02,.24,.42);
      // 夜里被搅动的水会发光：一团蓝，里面有细碎的亮点
      if(uNight>.01&&lum>.01){ lum=min(lum,1.4); c+=uNight*lum*vec3(.02,.40,.80)*(.22+1.5*step(.70-.28*lum,vn(p*30.+vec2(t*1.3,-t))*.75+by*.25)); }
      if(uMode==2) c=vec3(.21,.8,.21)*.6+vec3(g.x,0.,g.y)*.3; if(uMode==3) c=mix(sc,vec3(.05,.06,.08),.5); o=vec4(c,1.); }`
  });
}

/* ---------- 热气：别的片只有「画」和「不画」，做不出薄雾，所以热气另外画：等水面画完，再一团一团半透明地盖上去，前后自己比 ---------- */
export function steamMaterial(u) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, uniforms: u, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `precision highp float; in vec3 aPos; in vec4 aD,aE; in vec3 aW; uniform float uTime,uNight,uGrow,uDial,uDive; uniform vec2 uEye; uniform vec3 uRight,uUp,uSky,uSunC,uLp[6],uLc[6]; uniform float uLr[6]; out vec2 q; out vec4 c; flat out float sd; ${NOISE}${SPOT}
    void main(){ sd=fract(sin(dot(aPos,vec3(12.9898,78.233,37.719)))*43758.5453); float H=aD.w, r=fract(uTime*(.20+.10*sd)*(1.+aW.z*5.)/max(H,.3)+sd*7.), h=r*H; q=position.xy;
      vec3 P=aPos+vec3(aD.x*r*h*.5+sin(uTime*.7+sd*40.+h*1.9)*.10*(.3+r),h,aD.y*r*h*.5+cos(uTime*.6+sd*60.+h*1.7)*.10*(.3+r)); float s=aD.z*(.8+1.7*r);
      float on=1.; if(aW.x>.004) on*=sst(aW.x-.035,aW.x+.012,uDial-sd*.02); if(aW.y>.004) on*=sst(aW.y+.03,aW.y-.02,uDial+sd*.02); s*=on; on*=1.-uDive*.96*sst(1.8,8.5,length(P.xz-uEye));
      vec3 L=uSky*1.15+uSunC*.30*spot(P.xz); for(int i=0;i<6;i++){ vec3 d=uLp[i]-P; float w=clamp(1.-length(d)/uLr[i],0.,1.); L+=uLc[i]*w*w*.16; } c=vec4(L*pow(aE.rgb,vec3(2.2))*1.2,min(r*5.,1.)*pow(1.-r,mix(1.3,.7,aE.a))*uGrow*on*mix(mix(.50,.42,uNight),1.35,aE.a)); gl_Position=projectionMatrix*viewMatrix*vec4(P+uRight*position.x*s+uUp*position.y*s,1.); }`,
    fragmentShader: `precision highp float; precision highp int; precision highp sampler2D; in vec2 q; in vec4 c; flat in float sd; out vec4 o; uniform sampler2D uDep; uniform float uTime,uRng; ${NOISE}
    void main(){ float r=dot(q,q); if(r>1.) discard; float g=(texelFetch(uDep,ivec2(gl_FragCoord.xy),0).r-gl_FragCoord.z)*uRng; if(g<=0.) discard; float n=vn(q*1.6+sd*40.+vec2(0.,-uTime*.30))*.62+vn(q*3.7+sd*90.-vec2(0.,uTime*.55))*.38, a=(1.-r)*sst(.24,.72,n)*c.a*min(g*4.,1.); o=vec4(c.rgb*a,a); }`
  });
}
// 从做好的一块地里把热气那些片挑出来，做成一个网格；没有就返回空
export function steam(clouds, mat) {
  const P = [], D = [], E = [], W = []; for (const c of clouds) for (let i = 0; i < c.n; i++) { const o = i * S, f = c.f; if (f[o + 15] === K.STEAM && !f[o + 14]) { P.push(f[o], f[o + 1], f[o + 2]); D.push(f[o + 6], f[o + 8], f[o + 9], f[o + 16] * 3); E.push(f[o + 11] / 255, f[o + 12] / 255, f[o + 13] / 255, Math.max(0, f[o + 3])); W.push(f[o + 18], f[o + 19], Math.max(0, f[o + 5])); } } if (!P.length) return null;
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aPos', new THREE.InstancedBufferAttribute(new Float32Array(P), 3)); g.setAttribute('aD', new THREE.InstancedBufferAttribute(new Float32Array(D), 4)); g.setAttribute('aE', new THREE.InstancedBufferAttribute(new Float32Array(E), 4)); g.setAttribute('aW', new THREE.InstancedBufferAttribute(new Float32Array(W), 3)); g.instanceCount = P.length / 3; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 2; return m;
}
