// 《潮池》方块版的那只手：手、袖口、袖子三段，方块一段比一段大。指尖在原点，袖子朝屏幕下方。深海里换成潜器的机械手
import HAND from './data/hand.js'; import { K, S, Cloud, toMesh } from './splat.js'; import { voxModel } from './vox.js'; import * as THREE from 'three';
// 机械手：两片夹子，一截黄胳膊
const claw = () => { const c = new Cloud(6000), g = { c: [176, 182, 186], grain: .06 }, d = { c: [70, 76, 84], grain: .06 }, y = { c: [240, 186, 42], grain: .05 }; for (const s of [-1, 1]) { c.seg([s * .05, .05, .02], [s * .34, .3, .75], .12, .12, g, .07); c.seg([s * .34, .3, .75], [s * .16, .5, 1.35], .13, .13, d, .07); } c.seg([0, .5, 1.25], [0, .75, 1.75], .3, .3, d, .1, 1); let p = [0, .75, 1.75]; for (const [b, r, m] of [[[.3, 1.5, 3.2], .24, y], [[.35, 1.6, 3.5], .32, d], [[4.6, 7, 34], .28, y]]) { c.seg(p, b, r, r, m, .12, 1); p = b; } for (let i = 0; i < c.n; i++) { c.f[i * S + 9] /= 2; c.f[i * S + 10] /= 2; c.f[i * S + 15] = 6; } return c; };
export function hand(deep, mat) {
  const G = new THREE.Group(), add = c => { const m = toMesh(c, mat); m.layers.set(1); G.add(m); }; if (deep) { add(voxModel(claw())); return G; }
  for (const { s, d } of HAND) { const f = new Float32Array(d.length * S), mask = new Uint8Array(d.length); d.forEach(([x, y, z, r, g, b, m], i) => { const o = i * S, j = 1 + ((x * 7 + y * 13 + z * 5) % 5) * .02; f.set([(x + .5) * s, (y + .5) * s, (z + .5) * s, 0, 1, 0, 1, 0, 0, s / 2, s / 2, r * .9 * j, g * .9 * j, b * .9 * j, 0, K.BODY, 0, 1], o); mask[i] = m & 15 | (m & 32 ? 16 : 0) | (m & 16 ? 32 : 0); }); add({ f, n: d.length, t: [1, 0], mask }); }
  return G;
}
