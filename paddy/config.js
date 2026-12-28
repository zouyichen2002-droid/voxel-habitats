import { setup, SKY } from '../engine/cfg.js';
import { START, text } from './years.js';
const { dawn, day, dusk, night } = SKY;
export default setup({
  id: 'paddy', name: '里山稻田', title: '里山稻田', start: 'mirror', desc: '佐渡岛山脚的一条谷，泉水一级一级流过梯田。拨日子，看稻子的一年怎么变成一群水里动物的一年。',
  rows: ['山坡和林边', '梯田', '低处的田'], seaRows: [], floor: -2.5, thin: -2.4,
  edges: { back: 'fog', front: 'fog', left: 'fog', right: 'fog' }, bake: [[.4, 12.4], [-.6, 8.6], [-1.2, 6.6]],
  dial: { label: '日子', auto: '日子自己走', sea: () => -9, low: -9, high: -9, period: 420, range: [0, 1], start: START, autoOn: false, rate: .10, text },
  moods: [
    { ...dawn, bg: '#a4aca2', hor: [.92, .74, .62], deep: [.060, .085, .080], wat: '#6a7c7c', cau: .3, ray: .5 },
    { ...day, label: '正午', bg: '#a6bcae', hor: [.52, .66, .74], deep: [.080, .110, .100], wat: '#6f8f92', cau: .5, ray: .5, sun: [4.2, 3.65, 2.8] },
    { ...dusk, bg: '#5c5670', hor: [1.4, .74, .44], deep: [.055, .050, .050], wat: '#6a5c62', cau: .25, ray: .5 },
    { ...night, bg: '#141c28', sun: [.36, .52, .84], sky: [.080, .115, .180], deep: [.012, .016, .020], wat: '#141c24', cau: .12, ray: .3 }
  ], mood: 'day', moodLabel: '天光', walkAt: [START],
  wave: { amp: 0 }, water: { clear: [1.3, 1.15, 1.6], pool: [1.1, 1.0, 1.4], att: .5, sunk: [.42, .34, .60], dim: [.40, .32, .60], beam: [.40, .46, .34], mirror: 1.6 }, hover: [.44, -1.05],
  cube: { years: [.08, .72, .84], water: { deep: [.12, .42, .52], clear: [1.0, .40, .26], tint: [.9, 2.5, 3.9], k: .86, att: .13 }, earth: [[142, 104, 68], [104, 82, 64]] },
  sound: [[300, .08, .07, .10], [2300, .035, .12, .04]]
});
