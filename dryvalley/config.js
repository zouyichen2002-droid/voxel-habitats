import { setup, SKY, LAMP } from '../engine/cfg.js';
// 南极干谷的一个夏天：11 月 1 日到 2 月 28 日。水面十一月底涨起来，小溪就有水了；二月中落下去，小溪又干了
const W = [[0, -.13], [.20, -.11], [.30, .03], [.45, .06], [.62, .05], [.78, -.01], [.88, -.11], [1, -.13]];
const water = s => { for (let i = 1; i < W.length; i++) if (s <= W[i][0]) { const [a, b] = W[i - 1], [c, d] = W[i], t = (s - a) / (c - a); return b + (d - b) * t * t * (3 - 2 * t); } return -.13; };
const date = s => { let n = 1 + Math.round(s * 119), m = 0; const L = [[11, 30], [12, 31], [1, 31], [2, 28]]; while (n > L[m][1]) n -= L[m++][1]; return `${L[m][0]} 月 ${n} 日`; };
const { dawn, day, dusk } = SKY;
export default setup({
  id: 'dryvalley', name: '南极干谷', title: '南极干谷', start: 'blood', desc: '南极的泰勒谷。几乎不下雪，一年只有几个星期有一点点水。血红的盐水从冰川里流出来，生命躲在那几厘米里。',
  rows: ['高处', '谷底', '湖里'], seaRows: [2], floor: -2.4, thin: -1.95,
  edges: { back: 'fog', front: 'fog', left: 'fog', right: 'fog' }, bake: [[-.4, 7.6], [-1.2, 6.8], [-2.4, 1.0]],
  dial: { label: '日子', auto: '日子自己过', sea: water, low: -.13, high: .06, period: 360, range: [0, 1], start: .50, autoOn: false, rate: .10, text: date },
  moods: [
    { ...dawn, id: 'dawn', label: '低太阳' }, { ...day, id: 'day', label: '高太阳' }, { ...dusk, id: 'dusk', label: '阴天', dir: [-.4, .95, .2] },
    { ...LAMP.uv, id: 'night', label: '蓝紫灯', spot: 7.5, lampR: 4 }
  ], mood: 'day', moodLabel: '天光', walkAt: [.5],
  wave: { amp: 0 }, water: { clear: [1.0, .42, .34], att: .4, mirror: .7 }, sound: [[260, .13, .06, .14], [1500, .03, .08, .03]],
  words: {},
  cube: {
    water: { deep: [.16, .54, .66], clear: [.34, .08, .07], tint: [.74, 1.10, 1.16], k: .15, att: .085, dye: .5 }, earth: [[206, 176, 132], [150, 122, 96]], joy: 1.04,
    moods: {
      dawn: { bg: '#e9dcd2', sun: [4.0, 2.9, 1.9], sky: [.52, .62, .84], gnd: [.26, .25, .26], hor: [.95, .78, .66] },
      day: { bg: '#dceaf0', sun: [3.85, 3.5, 2.95], sky: [.60, .74, .90], gnd: [.30, .29, .27], hor: [.82, .92, .98] },
      dusk: { bg: '#cfd8dd', sun: [1.5, 1.55, 1.6], sky: [.92, 1.02, 1.14], gnd: [.36, .37, .38], hor: [.80, .86, .92] },
      night: { bg: '#171a30', sun: [.42, .40, 1.75], sky: [.10, .10, .30], gnd: [.05, .05, .12], hor: [.12, .12, .34] }
    }
  }
});
