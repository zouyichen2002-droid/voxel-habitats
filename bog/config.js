import { setup, SKY } from '../engine/cfg.js';
// 水位跟着日子走：雪化时最高，九月最低，秋雨后涨回来一半。真的一年差三十厘米，这里画了六十
const W = [[0, 1], [.15, .8], [.30, .62], [.45, .42], [.60, .15], [.70, 0], [.85, .55], [1, .70]];
const water = s => { for (let i = 1; i < W.length; i++) if (s <= W[i][0]) { const [a, b] = W[i - 1], [c, d] = W[i], t = (s - a) / (c - a), k = t * t * (3 - 2 * t) * .5 + t * .5; return -.30 + .60 * (b + (d - b) * k); } return .12; };
const DAY = [[0, 4, 22], [.15, 5, 14], [.30, 6, 6], [.45, 7, 6], [.60, 8, 12], [.70, 9, 6], [.85, 10, 16], [1, 11, 8]], ML = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const doy = (m, d) => { let n = d; for (let i = 1; i < m; i++) n += ML[i]; return n; };
const date = s => { let n = doy(11, 8); for (let i = 1; i < DAY.length; i++) if (s <= DAY[i][0]) { const [a, m, d] = DAY[i - 1], [b, p, q] = DAY[i], t = (s - a) / (b - a); n = doy(m, d) + t * (doy(p, q) - doy(m, d)); break; } let m = 1; while (n > ML[m]) n -= ML[m++]; return `${m} 月${n < 11 ? '上旬' : n < 21 ? '中旬' : '下旬'}`; };
const { dawn, day, dusk, night } = SKY;
export default setup({
  id: 'bog', name: '泥炭沼泽', title: '泥炭沼泽', start: 'hummock', desc: '一口黑水塘，围着一圈浮在水上的苔藓。',
  rows: ['林子边', '苔毯', '黑水塘'], seaRows: [2], floor: -2.75, thin: -2.4,
  edges: { back: 'fog', front: 'fog', left: 'fog', right: 'fog' }, bake: [[-1.0, 6.0], [-1.4, 4.4], [-2.8, 1.0]],
  dial: { label: '日子', auto: '日子自己过', sea: water, low: -.30, high: .30, period: 420, range: [0, 1], start: .36, autoOn: false, rate: .10, text: date },
  moods: [
    { ...dawn, bg: '#57584f', hor: [.62, .48, .38], sky: [.30, .34, .36], deep: [.105, .046, .014], wat: '#5a2f14', cau: .3, ray: .45 },
    { ...day, bg: '#4a4f3c', hor: [.30, .33, .29], deep: [.150, .062, .016], wat: '#6a3614', cau: .45, ray: .5, sun: [4.1, 3.55, 2.7] },
    { ...dusk, bg: '#3a3240', hor: [1.15, .52, .26], deep: [.085, .032, .014], wat: '#46210f', cau: .25, ray: .4 },
    { ...night, bg: '#141b21', sun: [.36, .56, .92], sky: [.075, .115, .185], deep: [.020, .011, .007], wat: '#160c08', cau: .15, ray: .2 }
  ], mood: 'day', moodLabel: '天光', walkAt: [.36],
  wave: { amp: 0 }, water: { clear: [1.0, 2.0, 3.9], pool: [.9, 1.9, 3.6], att: .55, sunk: [.26, .56, 1.5], dim: [.22, .50, 1.3], beam: [.50, .27, .07], mirror: .45 }, hover: [.44, -1.05],
  person: { coat: [196, 92, 52], pant: [58, 62, 52], boot: [64, 78, 60], pack: [96, 88, 62] }, sound: [[260, .13, .06, .10], [2100, .03, .09, .03]],
  words: { walk: '点地面走路，走进塘里能潜下去，点亮着名字的地方蹲下看，滚轮凑近，拖动转镜头', dived: '潜到茶色的水里了。往岸边游，水浅了自己会站起来。' },
  ui: { bg: '#4a4f3c', ink: '#efe6d0', dim: '#b8b49a', hot: '#f0a860', pan: 'rgba(38,28,18,.84)', panel: '#2a2016', line: '#4c3c28', dark: '#2c2218', wait: '#a39a80' }
});
