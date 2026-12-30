import { setup, SKY } from '../engine/cfg.js';
// 滑杆是一个夏天：0 是 6 月 24 日，1 是 8 月 23 日。冰面上的苔藓球跟着日子挪
const { day, dusk, night } = SKY, date = s => { let n = 24 + Math.round(s * 60), m = 6; for (const L of [30, 31]) if (n > L) { n -= L; m++; } else break; return `${m} 月 ${n} 日`; };
export default setup({
  id: 'root', name: '鲁特冰川', title: '鲁特冰川', start: 'herd', desc: '阿拉斯加的一条冰川，夏天的冰面。一群毛茸茸的苔藓球在冰上慢慢挪，一天两三厘米，谁也没弄明白它们为什么朝那边走。',
  rows: ['上头', '冰面', '下头'], seaRows: [], floor: -3.6, thin: -99, bake: [[-2.6, 5], [-3.2, 4.4], [-3.2, 4.4]],
  dial: { label: '夏天', auto: '日子自己过', sea: () => -9, low: -9, high: -9, period: 300, range: [0, 1], start: .12, autoOn: false, rate: .10, text: date },
  moods: [{ ...day, label: '晴天' }, dusk, night, { ...day, id: 'rain', label: '阴天', bg: '#aeb8bc', sun: [1.7, 1.75, 1.8], sky: [.62, .68, .74], gnd: [.24, .25, .25], hor: [.72, .76, .78], cau: .1 }], mood: 'day', moodLabel: '天光',
  wave: { amp: 0 }, water: { clear: [1.0, .42, .34], att: .4, mirror: .7 }, sound: [[260, .10, .06, .12], [1100, .05, .10, .04], [2400, .02, .2, .02]],
  cube: { top: 9, water: { deep: [.06, .44, .74], clear: [.50, .10, .05], tint: [.62, 1.06, 1.24], k: .30, att: .12, dye: .4 }, earth: [[190, 222, 240], [104, 168, 212]], joy: 1.05 }
});
