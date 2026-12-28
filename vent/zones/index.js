import { join } from '../../engine/coast.js';
import { noise, sm, lerp, rr, stones, crust, bits, normal, XZ } from '../base.js';
import { NOTES } from '../notes.js';
import fissure from './fissure.js'; import * as fissureL from '../life/fissure.js';
import drain from './drain.js'; import * as drainL from '../life/drain.js';
import pillars from './pillars.js'; import * as pillarsL from '../life/pillars.js';
import cavity from './cavity.js'; import * as cavityL from '../life/cavity.js';
import pit from './pit.js'; import * as pitL from '../life/pit.js';
import wall from './wall.js'; import * as wallL from '../life/wall.js';
import channel from './channel.js'; import * as channelL from '../life/channel.js';
import smoker from './smoker.js'; import * as smokerL from '../life/smoker.js';
import pompeii from './pompeii.js'; import * as pompeiiL from '../life/pompeii.js';
import snow from './snow.js'; import * as snowL from '../life/snow.js';
import tevnia from './tevnia.js'; import * as tevniaL from '../life/tevnia.js';
import riftia from './riftia.js'; import * as riftiaL from '../life/riftia.js';
import mussel from './mussel.js'; import * as musselL from '../life/mussel.js';
import dead from './dead.js'; import * as deadL from '../life/dead.js';
import rubble from './rubble.js'; import * as rubbleL from '../life/rubble.js';
import clam from './clam.js'; import * as clamL from '../life/clam.js';
import filter from './filter.js'; import * as filterL from '../life/filter.js';
import pillow from './pillow.js'; import * as pillowL from '../life/pillow.js';
import rise from './rise.js'; import * as riseL from '../life/rise.js';
import lucky from './lucky.js'; import * as luckyL from '../life/lucky.js';
import spire from './spire.js'; import * as spireL from '../life/spire.js';

const ALL = [[fissure, fissureL], [drain, drainL], [pillars, pillarsL], [cavity, cavityL], [pit, pitL], [wall, wallL], [channel, channelL], [smoker, smokerL], [pompeii, pompeiiL], [snow, snowL], [tevnia, tevniaL], [riftia, riftiaL], [mussel, musselL], [dead, deadL], [rubble, rubbleL], [clam, clamL], [filter, filterL], [pillow, pillowL], [rise, riseL], [lucky, luckyL], [spire, spireL]];
export const HOW = {};
for (const [z, l] of ALL) { z.life = l.life; z.notes = NOTES[z.id].filter(n => l.how[n[0]] || globalThis.process?.env.ALLNOTES); z.rock = 1; z.smoky = 1; z.fine ||= .030; Object.assign(HOW, l.how); }
const Z = ALL.map(a => a[0]);
// 前后两排、左右两块的交界。引擎接得比较直，这里再咬一遍：交界线自己弯来弯去，前后能差一两米，两边的地势和颜色都按同一张图来
// 有的地方不能咬太深：庞贝虫那面墙的墙头、雪片口往前伸的缝
const BITE = { '-7': [1, .2, 1, 1, 1, .8, 1], 7: [1, 1, .8, 1, 1, 1, 1] }, bite = (x, z, at) => { const f = Math.max(0, Math.min(5.999, ((x - z) * .70711 + 42) / 14)), i = f | 0, B = BITE[at]; return lerp(B[i], B[i + 1], sm(.3, .7, f - i)); };
const edge = (x, z, u, at) => u - at + bite(x, z, at) * (1.5 * Math.sin((x - z) * .70711 * .85) * sm(9, 4, Math.abs((x - z) * .70711 + 14)) * (at > 0) + Math.max(-2, Math.min(2, (noise(x * .42 + at, 31, z * .42) - .5) * 8.5)) + (noise(x * 1.3, 33 + at, z * 1.3) - .5) * 1.6);
for (const [i, z] of Z.entries()) {
  const r = i / 7 | 0, c = i % 7, raw = z.raw0 = z.raw, tint = z.tint0 = z.tint, up = Z[i - 7], dn = Z[i + 7];
  // 这里归不归前后那一排：返回 [哪块地, 占几成]
  const who = (x, z, u, a, b) => { if (up && u < r * 14 - 21 + 3.7) return [up, sm(a, b, -edge(x, z, u, r * 14 - 21))]; if (dn && u > r * 14 - 7 - 3.7) return [dn, sm(a, b, edge(x, z, u, r * 14 - 7))]; return [0, 0]; };
  z.raw = (x, z, u, v) => { const [o, k] = who(x, z, u, -.75, .75); if (k <= 0) return raw(x, z, u, v); const h = (o.raw0 || o.raw)(x, z, u, v); return k >= 1 ? h : lerp(raw(x, z, u, v), h, k); };
  z.tint = (x, y, z, ny, l, u, v) => { const [o, k] = who(x, z, (x + z) * .70711, -.8, .8); if (k > .02) { const f = k + (noise(x * 1.7, 35, z * 1.7) - .5) * 1.1 + (noise(x * 5, 36, z * 5) - .5) * .5; if (f > .5) return (o.tint0 || o.tint)(x, y, z, ny, l, u, v); } return tint(x, y, z, ny, l, u, v); };
}
// 太空的几个近景各添几样小东西
const BITS = { cnew: [{ star: 1, silk: 2, glass: 20 }], dmid: [{ star: 1, silk: 2, glass: 18 }], pitlip: [{ star: 1, silk: 1, glass: 18, r: [.2, .8] }], hbait: [{ star: 2, silk: 1, glass: 10, r: [.55, .95] }], rcut: [{ star: 1, silk: 3, glass: 16, r: [.35, .8] }], medge: [{ star: 0, silk: 2, glass: 10 }], tboard: [{ star: 1, silk: 1, glass: 10 }] };
for (const z of Z) { const S = z.spots.filter(s => BITS[s.id]), build = z.build; if (S.length) z.build = function* (g, h, w) { yield* build.call(this, g, h, w); for (const s of S) { bits(h, s.u, s.v, BITS[s.id][0]); yield; } }; }
// 每块地的摆设都离边半米，交界上就空出一道。这里沿着右边和前边再撒一遍石头和碎壳，两边的颜色都有
for (const [i, z] of Z.entries()) { const build = z.build, r = i / 7 | 0, c = i % 7; z.build = function* (g, h, w) { yield* build.call(this, g, h, w); const S = []; if (r < 2) S.push([z.u1 - 1.3, z.u1 + 1.2, z.v0 + .2, z.v1 - .2]); if (c < 6) S.push([z.u0 + .2, z.u1 - .2, z.v1 - 1.2, z.v1 + 1.2]); for (const R of S) { yield* stones(g, R, 1500, 38, (x, z, y, u, v) => normal(x, z).y > .8 && noise(u * .9, 6, v * .9) > .44, .03, .17, .35); for (let q = 0; q < 5; q++) { const u = rr(R[0], R[1]), v = rr(R[2], R[3]), [x, y] = XZ(u, v); if (normal(x, y).y < .9) continue; crust(g, u, v, rr(.35, .8), rr(.3, .6), rr(.03, .06), { yaw: rr(0, 6), rx: rr(-.2, .2), rz: rr(-.2, .2), dy: .02, age: .25 }); yield; } } }; }
// 前后三排，各七块；后面那串是做出来的先后，随机数跟着它走
join([Z.slice(0, 7), Z.slice(7, 14), Z.slice(14)], ['riftia', 'smoker', 'tevnia', 'mussel', 'snow', 'pompeii', 'dead', 'fissure', 'drain', 'pillars', 'cavity', 'pit', 'wall', 'channel', 'rubble', 'clam', 'filter', 'pillow', 'rise', 'lucky', 'spire']);
