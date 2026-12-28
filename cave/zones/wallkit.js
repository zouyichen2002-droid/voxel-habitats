// 水下的一面石壁：后面高，往前直落下去。海绵墙和管虫墙都从这里起头。
import { sm, noise, lerp } from '../base.js';
export const edge = (x, z, v, cu, cv, a) => cu + a + .5 * Math.sin((v - cv) * .62 + a) + (noise(x * .7, 5, z * .7) - .5) * .7;
export const cliff = (h, x, z, u, v, cu, cv, { a = -3.6, top = -.42, low = -1.95, w = 1.25, half = 5.6 } = {}) => { const t = u - edge(x, z, v, cu, cv, a), k = sm(half + .9, half - .6, Math.abs(v - cv)); let y = lerp(top - .14 * noise(x * .9, 2, z * .9), low, sm(-.1, w, t)); y += .10 * Math.sin(y * 13 + noise(x, 2, z) * 4) * sm(0, .3, t) * sm(w, w - .4, t); return lerp(h, y, k * sm(-3.2, -2.0, t) * sm(w + 3.6, w + 2, t)); };
