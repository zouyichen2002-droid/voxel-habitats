// 水下拱根的摆设：一条根从上到下住满了，藤壶在水面线，往下扁树蚝，再往下海绵和海鞘，根尖一截光的。
import { root, lumpy, pipes, SP, m, K, rr, rnd, lerp, clamp, mix, height, XZ, C, THREE, ob, noise, red } from '../base.js';
export const HOT = { fire: [255, 92, 40], orange: [255, 140, 44], purple: [176, 96, 214], yellow: [255, 212, 60], pink: [250, 128, 168], blue: [84, 150, 220], cream: [250, 234, 196], green: [96, 190, 120] };
const B = K.BODY, bark = (y, a, f) => f > .93 ? [214, 112, 84] : y > .12 ? [168, 132, 104] : y > -.16 ? [128, 92, 86] : (noise(a * 3, y * 9, 5) > .5 ? [146, 116, 82] : [126, 98, 74]);
// 扁树蚝：薄薄一片，从根上斜着伸出来
export const flato = (h, x, y, z, a, s = .07, t = .5) => { const c = [[134, 112, 134], [158, 136, 142], [108, 90, 114]][rnd() * 3 | 0]; h.in(x + Math.cos(a) * s * .8, y + s * .25, z - Math.sin(a) * s * .8, a, 0, t).ball(s, s * .17, s * .72, 0, .0125, (X, Y, Z) => m(X > .82 ? [226, 212, 206] : Math.floor((X + 1) * 5) % 2 ? c : c.map(v => v * .85))).out(); };
export const barn = (h, x, y, z, a, s = .026) => { const X = x + Math.cos(a) * s * .5, Z = z - Math.sin(a) * s * .5; ob(h, X, y, Z, s, s * .9, s, [246, 242, 230], .0125); h.push(X + Math.cos(a) * s * .85, y + s * .2, Z - Math.sin(a) * s * .85, 0, 1, 0, 1, 0, 0, .009, .009, 74, 64, 66, 0, B, 0); };
// 一条根。pts 是 [u, v, y]。o.live 从上到下住几成满；o.sp 海绵的颜色；o.bare 光的
export function lived(h, pts, o = {}) {
  const P = pts.map(([u, v, y]) => { const [x, z] = XZ(u, v); return [x, y ?? height(x, z) - .05, z]; }), r0 = o.r || .036, r1 = r0 * .74; root(h, P, r0, r1, o.colr || bark, .022); if (o.bare) return;
  const cv = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), L = cv.getLength(), N = Math.round(L / .045), cs = o.sp || ['fire', 'yellow', 'purple', 'orange'], den = o.den ?? 1; let last = -9, ci = rnd() * cs.length | 0;
  for (let i = 0; i <= N; i++) { const f = i / N, p = cv.getPoint(f), a = rr(-2.6, 1.0), y = p.y, r = lerp(r0, r1, f), X = p.x + Math.cos(a) * r, Z = p.z - Math.sin(a) * r; if (f > .93) break;
    if (y < .10 && y > -.14) { for (let j = 0; j < 3 * den; j++) { const e = rr(0, 6.28); barn(h, p.x + Math.cos(e) * r, y + rr(-.02, .02), p.z - Math.sin(e) * r, e, rr(.016, .024)); } }
    else if (y <= -.14 && y > -.34) { if (rnd() < .85 * den) flato(h, X, y, Z, a, rr(.05, .08), rr(.2, .7)); }
    else if (y <= -.32 && i - last > 2 && rnd() < .8 * den) { last = i; const k = cs[ci++ % cs.length], s = rr(.055, .09), c = HOT[k]; if (k === 'purple' || (k === 'blue')) { lumpy(h, X, y, Z, s * .8, s * .6, s * .8, c, { sp: .016, k: B }); pipes(h, X, y + .02, Z, 5, s * .8, s * 1.5, c, { sp: .0125, k: B }); } else lumpy(h, X, y, Z, s, s * 1.15, s, c, { sp: .016, osc: 5, k: B }); }
  } return cv;
}
// 一棵好看的拱根树：树干在 (u, v)，往镜头这边拱出 n 条根，脚落在 feet 里
export function stand(h, w, u, v, feet, o = {}) { const Y = o.y ?? .62; for (const [fu, fv, q = {}] of feet) { const g = height(...XZ(fu, fv)); lived(h, [[u, v, Y + rr(-.08, .1)], [lerp(u, fu, .42), lerp(v, fv, .42), Y - .04], [lerp(u, fu, .84), lerp(v, fv, .84), lerp(g, Y, .52)], [fu, fv, g - .04]], { ...o, ...q }); } if (o.tree !== 0) red(h, w, u, v, o.H || 2.5, 1.0, 3); }
