import { setup, SKY } from '../engine/cfg.js';
// 真的河面一年到头只差二十来厘米：开春最高，八月底九月初最低，那时泥滩露出来。照实画
const W = [[0, .10], [.17, .06], [.32, .02], [.46, -.05], [.62, -.11], [.72, -.10], [.85, 0], [1, .05]];
const water = s => { for (let i = 1; i < W.length; i++) if (s <= W[i][0]) { const [a, b] = W[i - 1], [c, d] = W[i], t = (s - a) / (c - a); return b + (d - b) * t * t * (3 - 2 * t); } return .05; };
const ML = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const date = s => { let n = Math.round(74 + s * 265), m = 1; while (n > ML[m]) n -= ML[m++]; return `${m} 月${n < 11 ? '上旬' : n < 21 ? '中旬' : '下旬'}`; };
const { dawn, day, dusk, night } = SKY;
export default setup({
  id: 'fens', name: '后湾沼泽公园', title: '后湾沼泽公园', start: 'mudflat', desc: '波士顿市中心的一条河，换过三次水。',
  rows: ['岸上', '河边', '河底'], seaRows: [2], floor: -2.3, thin: -1.9,
  edges: { back: 'fog', front: 'fog', left: 'fog', right: 'fog' }, bake: [[-.6, 7.4], [-1.4, 6.4], [-2.2, 1.2]],
  dial: { label: '日子', auto: '日子自己过', sea: water, low: -.11, high: .10, period: 420, range: [0, 1], start: .52, autoOn: false, rate: .10, text: date },
  moods: [
    { ...dawn, bg: '#8c9a94', hor: [.74, .60, .50], deep: [.060, .070, .036], wat: '#4d5a3c', cau: .4, ray: .5 },
    { ...day, bg: '#93a892', hor: [.40, .50, .48], deep: [.085, .100, .046], wat: '#5a6a42', cau: .6, ray: .6, sun: [4.2, 3.65, 2.8] },
    { ...dusk, bg: '#54506a', hor: [1.3, .66, .36], deep: [.050, .045, .034], wat: '#4a4a3c', cau: .3, ray: .5 },
    { ...night, bg: '#141c28', sun: [.36, .52, .84], sky: [.080, .115, .180], deep: [.012, .016, .012], wat: '#10170f', cau: .15, ray: .3 }
  ], mood: 'day', moodLabel: '天光', walkAt: [.52],
  wave: { amp: 0 }, water: { clear: [1.5, 1.35, 2.4], pool: [1.2, 1.1, 2.0], att: .6, sunk: [.42, .34, .80], dim: [.40, .32, .74], beam: [.44, .46, .22], mirror: .6 }, hover: [.44, -1.05],
  person: { coat: [206, 74, 58], pant: [62, 74, 98], boot: [86, 66, 50], pack: [226, 178, 74] }, sound: [[300, .10, .07, .10], [1800, .035, .10, .03]],
  words: { walk: '点地面走路，走进河里能潜下去，点亮着名字的地方蹲下看，滚轮凑近，拖动转镜头', dived: '潜到河里了。往岸边游，水浅了自己会站起来。' },
  ui: { bg: '#93a892', ink: '#f2ecd8', dim: '#c0c6ac', hot: '#f2a858', pan: 'rgba(34,40,28,.84)', panel: '#262e20', line: '#46523a', dark: '#28301f', wait: '#a8ae94' }
});
