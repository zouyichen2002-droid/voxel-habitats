import { setup, SKY } from '../engine/cfg.js';
import { START, text } from './years.js';
const { dawn, day, dusk, night } = SKY;
export default setup({
  id: 'beaver', name: '河狸塘', title: '河狸塘', start: 'lily', desc: '阿迪朗达克山里的一口塘，河狸筑的坝撑着它。拨年份，看水涨起来，又退下去。',
  rows: ['岸上', '浅水', '塘底'], seaRows: [], floor: -2.5, thin: -2.4,
  edges: { back: 'fog', front: 'fog', left: 'fog', right: 'fog' }, bake: [[-1.6, 7.6], [-2.2, 6.8], [-2.5, 6.2]],
  dial: { label: '年份', auto: '年份自己走', sea: () => -9, low: -9, high: -9, period: 420, range: [0, 1], start: START, autoOn: false, rate: .10, text },
  moods: [
    { ...dawn, bg: '#8c9a94', hor: [.74, .60, .50], deep: [.060, .070, .036], wat: '#4d5a3c', cau: .4, ray: .5 },
    { ...day, bg: '#93a892', hor: [.40, .50, .48], deep: [.085, .100, .046], wat: '#5a6a42', cau: .6, ray: .6, sun: [4.2, 3.65, 2.8] },
    { ...dusk, bg: '#54506a', hor: [1.3, .66, .36], deep: [.050, .045, .034], wat: '#4a4a3c', cau: .3, ray: .5 },
    { ...night, bg: '#141c28', sun: [.36, .52, .84], sky: [.080, .115, .180], deep: [.012, .016, .012], wat: '#10170f', cau: .15, ray: .3 }
  ], mood: 'day', moodLabel: '天光', walkAt: [START],
  wave: { amp: 0 }, water: { clear: [1.5, 1.35, 2.4], pool: [1.2, 1.1, 2.0], att: .6, sunk: [.42, .34, .80], dim: [.40, .32, .74], beam: [.44, .46, .22], mirror: .6 }, hover: [.44, -1.05],
  cube: { years: [.05, .76, .96], water: { deep: [.06, .40, .52], clear: [1.15, .37, .25], tint: [.66, 1.24, 1.44], k: .78, att: .13 }, earth: [[134, 100, 66], [92, 70, 54]] },
  sound: [[300, .08, .07, .10], [1800, .035, .10, .03]]
});
