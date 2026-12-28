// 每块地都有的：水位管家（拨日子的时候把坑里的水放高放低，全景里也跟着变），还有那场雨。
import { ZONES } from '../../engine/coast.js';
import { POOLS, level, rho, flood, bedY, washU, washW, DIAL, C, XZ, THREE, rr, K } from '../base.js';
import { part, grp, deco, show } from './tool.js';
const EGG = { c: [190, 100, 60], d: [160, 80, 50], k: K.BODY, grain: .1, f: 9 }, EGG2 = { ...EGG, c: [236, 176, 112], d: [206, 146, 90] }, B = .175, now = { t: 0, far: -9, ft: 0 };
// 全景里的水面：每个坑铺一片 17.5 厘米的格子，高低随时改
const farPool = z => {
  const p = [], ix = [], id = [], put = (u, v, k) => { const m = p.length / 3; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const [x, y] = XZ(u + a * B, v + b * B); p.push(x, -9, y); id.push(k); } ix.push(m, m + 1, m + 2, m, m + 2, m + 3); }, v0 = C(z.k) - 7;
  for (const k in POOLS) { const q = POOLS[k]; if (C(q.k) !== C(z.k) || q.r !== z.row) continue; const i0 = Math.floor((q.u - q.ru * 1.3 + 21) / B), j0 = Math.floor((q.v - q.rv * 1.3 + 49) / B); for (let j = 0; j < q.rv * 2.6 / B; j++) for (let i = 0; i < q.ru * 2.6 / B; i++) { const u = -21 + (i0 + i) * B, v = -49 + (j0 + j) * B; if (rho(q, u + B / 2, v + B / 2) < 1.10) put(u, v, k); } }
  if (z.row === 2) for (let j = 0; j < 80; j++) for (let i = 0; i < 80; i++) { const u = 7 + i * B, v = v0 + j * B; if (Math.abs(u - washU(v)) < washW(v) + .7 && v > -48.2 && v < 48.2) put(u, v, 'w' + v); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('dye', new THREE.Uint8BufferAttribute(new Uint8Array(id.length * 4), 4, true)); g.setIndex(ix); g.ids = id; return g;
};
const top = y => (Math.floor(y / B) + 1) * B + .015;
const farSet = (z, s) => { const g = z.farW.geometry, a = g.attributes.position, L = {}; g.ids.forEach((k, i) => { const y = L[k] ??= k[0] === 'w' ? (flood(s) > .02 ? Math.max(bedY(+k.slice(1)) + flood(s), top(bedY(+k.slice(1)))) : -9) : (l => l < -8 ? -9 : Math.max(l, Math.min(top(POOLS[k].y - POOLS[k].d), POOLS[k].y + .03)))(level(k, s)); a.array[i * 3 + 1] = y; }); a.needsUpdate = true; };
export function common(L, k) {
  const z = L.zone, mine = Object.values(POOLS).filter(q => q.k === z.k && q.r === z.row), [x, y] = XZ(z.row * 14 - 14, C(z.k)), c = L.add('tide', z.spots[0].id, x, y, .001, { weak: 1, free: 1, wide: 300, name: '' }); c.keep = mine; c.w = z.row === 2; c.sig = null; c.root.position.set(x, 0, y); c.root.rotation.set(0, Math.PI / 4, 0);
  c.rain = grp(c.root); c.fall = [0, 1].map(() => { const g = grp(c.rain); part(L, g, q => { for (let i = 0; i < 150; i++) q.push(rr(-7, 7), rr(0, 6), rr(-7, 7), 0, .2, 1, 0, 1, 0, .16, .012, 196, 224, 240, 0, K.BODY, 0); }, 256); return g; }); c.rain.visible = false;
  // 坑干了以后，凑近看的地方露出裂缝和一层休眠的卵
  for (const p of z.spots) { const q = mine.find(q => q.rate === .010 && rho(q, p.u, p.v) < .8); if (!q || p.id === 'pndry') continue; deco(L, p.id, [p.u, p.v - C(z.k)], (g0, d) => { const g = grp(g0);
    part(L, g, o => { for (let i = 0; i < 6; i++) { const a = i * 1.05 + p.v; let X = 0, Z = 0; for (let j = 0; j < 40; j++) { const b = a + .5 * Math.sin(j * .4 + i * 2); X += .017 * Math.cos(b); Z += .013 * Math.sin(b); if (Math.hypot(X / .7, Z / .5) > 1) break; o.push(X, d.gy(X, Z) + .020, Z, 0, 1, 0, 1, 0, 0, .013, .013, 128, 96, 74, 0, K.BODY, 0); } }
      for (let i = 0; i < 90; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 90) * rr(.8, 1.1), X = Math.cos(a) * r * .72, Z = Math.sin(a) * r * .48; o.in(X, d.gy(X, Z) + .022, Z).ball(.0135, .0135, .0135, i % 3 ? EGG : EGG2, .012).out(); } }, 2048);
    g.visible = false; d.tick = E => show(g, level(q.id, E.dial) < -8); }); }
  L.U.tide ||= (c, E) => {
    const s = E.dial, wet = s > .015 && s < .082; if (c.rain.visible !== wet) c.rain.visible = wet; if (wet) c.fall.forEach((g, i) => { g.position.y = 6 - ((E.t * 1.6 + i * .5) % 1) * 6; g.position.x = .4 * i; });
    if (E.t < now.t - 1) now.t = 0; // 测试里钟会从头走
    if (c.keep.length || c.w) { const sig = c.keep.map(q => level(q.id, s).toFixed(2)).join() + (c.w ? flood(s).toFixed(2) : ''); if (sig !== c.sig && (c.sig === null || E.t > now.t)) { c.sig = sig; now.t = E.t + .05; DIAL.s = s; E.refill(c.zone); } }
    if (typeof window !== 'undefined' && Math.abs(s - now.far) > .003 && E.t > now.ft && ZONES.every(z => z.farW)) { now.far = s; now.ft = E.t + .15; for (const z of ZONES) { if (!z.farW.mine) { z.farW.mine = 1; z.farW.geometry.dispose(); z.farW.geometry = farPool(z); } farSet(z, s); } }
  };
}
