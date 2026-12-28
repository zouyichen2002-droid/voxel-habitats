// 每块地都有的：水位管家。拨日子的时候把河、潭、台阶上的水放高放低、换颜色，全景里也跟着变；还有十月的雨。
import { ZONES } from '../../engine/coast.js';
import { flow, dye, land, DIAL, C, XZ, THREE, rr, K } from '../base.js';
import { part, grp } from './tool.js';
const B = .175, now = { t: 0, far: -9, ft: 0 }, top = y => (Math.floor(y / B) + 1) * B + .015;
// 全景里的水面：17.5 厘米一格，涨到最大时有水的格子都铺上，高低和颜色随时改
const farPool = z => {
  const s0 = DIAL.s, p = [], ix = [], id = [], u0 = -21 + 14 * z.row, v0 = C(z.k) - 7; DIAL.s = .34; for (let j = 0; j < 80; j++) for (let i = 0; i < 80; i++) { const u = u0 + (i + .5) * B, v = v0 + (j + .5) * B, y = z.fill(u, v); if (y < -8) continue; const h = z.raw(...XZ(u, v), u, v); if (h > y + .02) continue; const m = p.length / 3; id.push([u, v, h]); for (const [a, b] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) { const [x, q] = XZ(u + a * B, v + b * B); p.push(x, -9, q); } ix.push(m, m + 1, m + 2, m, m + 2, m + 3); }
  DIAL.s = s0; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('dye', new THREE.Uint8BufferAttribute(new Uint8Array(id.length * 16), 4, true)); g.setIndex(ix); g.ids = id; return g;
};
const farSet = (z, s) => { const g = z.farW.geometry, a = g.attributes.position, d = g.attributes.dye, s0 = DIAL.s; DIAL.s = s; g.ids.forEach(([u, v, h], i) => { const l = z.fill(u, v), y = h > l + .02 ? -9 : Math.max(l, top(h)), c = dye(u, v); for (let q = 0; q < 4; q++) { a.array[(i * 4 + q) * 3 + 1] = y; for (let e = 0; e < 4; e++) d.array[(i * 4 + q) * 4 + e] = c[e]; } }); DIAL.s = s0; a.needsUpdate = d.needsUpdate = true; };
export function common(L) {
  const z = L.zone, [x, y] = XZ(z.row * 14 - 14, C(z.k)), c = L.add('tide', z.spots[0].id, x, y, .001, { weak: 1, free: 1, wide: 300, name: '' }); c.w = z.row > 0 || z.k > 4; c.sig = null; c.root.position.set(x, 0, y); c.root.rotation.set(0, Math.PI / 4, 0);
  c.rain = grp(c.root); c.fall = [0, 1].map(() => { const g = grp(c.rain); part(L, g, q => { for (let i = 0; i < 130; i++) q.push(rr(-7, 7), rr(0, 6), rr(-7, 7), 0, .2, 1, 0, 1, 0, .16, .012, 196, 224, 240, 0, K.BODY, 0); }, 256); return g; }); c.rain.visible = false;
  L.U.tide ||= (c, E) => {
    const s = E.dial, wet = [.018, .042, .068].some(q => Math.abs(s - q) < .009); if (c.rain.visible !== wet) c.rain.visible = wet; if (wet) c.fall.forEach((g, i) => { g.position.y = 6 - ((E.t * 1.6 + i * .5) % 1) * 6; g.position.x = .4 * i; });
    if (E.t < now.t - 1) now.t = 0;
    if (c.w) { const sig = flow(s).toFixed(2); if (sig !== c.sig && (c.sig === null || E.t > now.t)) { c.sig = sig; now.t = E.t + .05; DIAL.s = s; E.refill(c.zone); } }
    if (typeof window !== 'undefined' && Math.abs(s - now.far) > .003 && E.t > now.ft && ZONES.every(z => z.farW)) { now.far = s; now.ft = E.t + .15; for (const z of ZONES) { if (!z.farW.mine) { z.farW.mine = 1; z.farW.geometry.dispose(); z.farW.geometry = farPool(z); } farSet(z, s); } }
  };
}
