// 塘水切开来的那一面：一格格青绿的方块，水退多少就少多少。剖面和水里的东西都摆在它前头
import { XZ, FRONT, DAM, wl, K, height, mix, clamp, rnd3 } from '../base.js';
import { deco, part } from './tool.js';
export function face(L, z) {
  const S = .175, P = [], c = deco(L, z.spots[0].id, [FRONT + S / 2, 0], (g, c) => { c.m = part(L, g, q => { for (let b = -7 + S / 2; b < 7; b += S) { const v = z.c + b; if (v > DAM.c - .9 || v < -40 || Math.abs(v) < 3.2) continue; const [x, w] = XZ(FRONT + S, v), h = height(x, w); for (let y = -S / 2 - .01; y > h - S; y -= S) { const t = clamp(-y / 1.4), k = .95 + .10 * rnd3(Math.round(v / S), Math.round(y / S), 3), C = mix([126, 204, 206], [52, 122, 138], Math.sqrt(t)); P.push(y + S / 2); q.push(b, y, 0, 0, 0, 1, 1, 0, 0, S / 2, S / 2, C[0] * k, C[1] * k, C[2] * k, 0, K.HARD, 0); } } }, 2048); }, 0);
  c.wide = 999; let last = 9; c.tick = E => { const p = wl(E); if (!P.length || Math.abs(p - last) < .02) return; last = p; const a = c.m.geometry.attributes.aS, s0 = c.s0 ||= a.array.slice(); P.forEach((t, i) => { const k = t > p + .10 ? 0 : 1; a.array[i * 4] = s0[i * 4] * k; a.array[i * 4 + 1] = s0[i * 4 + 1] * k; }); a.needsUpdate = true; };
}
