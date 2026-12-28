// 每块地都有的：水位管家（拨雾和雨的时候把叶杯里的水放高放低，全景里也跟着变），下雨的雨丝，飘过去的雾珠。
import { ZONES } from '../../engine/coast.js';
import { ROS, CUPS, level, cell, DIAL, C, XZ, THREE, rr, K } from '../base.js';
import { part, grp } from './tool.js';
const B = .175, now = { t: 0, far: -9, ft: 0 };
const farPool = z => {
  const p = [], ix = [], id = []; for (const k in ROS) { const q = ROS[k]; if (q.k !== z.k || q.r !== z.row) continue; const i0 = Math.floor((q.u - q.R + 21) / B), j0 = Math.floor((q.v - q.R + 49) / B), n = Math.ceil(q.R * 2 / B) + 1; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = -21 + (i0 + i) * B, v = -49 + (j0 + j) * B, c = cell(q, u + B / 2, v + B / 2); if (!c || c[1] < .1) continue; const m = p.length / 3; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const [x, y] = XZ(u + a * B, v + b * B); p.push(x, -9, y); id.push(q.id + c[0]); } ix.push(m, m + 1, m + 2, m, m + 2, m + 3); } }
  const g = new THREE.BufferGeometry(), dye = new Uint8Array(id.length * 4); id.forEach((k, i) => { const c = CUPS[k]; dye.set(c.ring === 2 || c.q.old ? [150, 92, 48, 110] : [90, 190, 190, 30], i * 4); }); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('dye', new THREE.Uint8BufferAttribute(dye, 4, true)); g.setIndex(ix); g.ids = id; return g;
};
const farSet = (z, s) => { const g = z.farW.geometry, a = g.attributes.position, L = {}; g.ids.forEach((k, i) => { const y = L[k] ??= level(k, s); a.array[i * 3 + 1] = y; }); a.needsUpdate = true; };
export function common(L) {
  const z = L.zone; if (!z.spots.length) return; const [x, y] = XZ(z.row * 14 - 14, C(z.k)), c = L.add('tide', z.spots[0].id, x, y, .001, { weak: 1, free: 1, wide: 300, name: '' }); c.keep = Object.values(CUPS).filter(q => q.q.k === z.k && q.q.r === z.row).map(q => q.id); c.sig = null; c.root.position.set(x, 0, y); c.root.rotation.set(0, Math.PI / 4, 0);
  c.rain = grp(c.root); c.fall = [0, 1].map(() => { const g = grp(c.rain); part(L, g, q => { for (let i = 0; i < 110; i++) q.push(rr(-7, 7), rr(0, 7), rr(-7, 7), 0, .2, 1, 0, 1, 0, .15, .014, 206, 230, 244, 0, K.BODY, 0); }, 256); return g; }); c.rain.visible = false;
  c.mist = grp(c.root); part(L, c.mist, q => { for (let i = 0; i < 44; i++) q.push(rr(-7, 7), rr(1.8, 5), rr(-7, 7), 0, 1, .3, 1, 0, 0, .016, .016, 244, 250, 252, 0, K.BODY, 0); }, 128); c.mist.visible = false;
  L.U.tide ||= (c, E) => {
    const s = E.dial, wet = s > .74, mist = s > .36 && !wet; if (c.rain.visible !== wet) c.rain.visible = wet; if (c.mist.visible !== mist) c.mist.visible = mist; if (wet) c.fall.forEach((g, i) => { g.position.y = 6 - ((E.t * 1.4 + i * .5) % 1) * 7; g.position.x = .4 * i; }); if (mist) { c.mist.position.x = ((E.t * .3) % 2) - 1; c.mist.position.y = .2 * Math.sin(E.t * .4); }
    if (E.t < now.t - 1) now.t = 0; // 测试里钟会从头走
    if (c.keep.length) { const sig = c.keep.map(q => level(q, s).toFixed(2)).join(); if (sig !== c.sig && (c.sig === null || E.t > now.t)) { c.sig = sig; now.t = E.t + .05; DIAL.s = s; E.refill(c.zone); } }
    if (typeof window !== 'undefined' && Math.abs(s - now.far) > .003 && E.t > now.ft && ZONES.every(z => z.farW)) { now.far = s; now.ft = E.t + .15; for (const z of ZONES) { if (!z.farW.mine) { z.farW.mine = 1; z.farW.geometry.dispose(); z.farW.geometry = farPool(z); } farSet(z, s); } }
  };
}
