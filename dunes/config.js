import { setup, SKY } from '../engine/cfg.js';
import { START, river, text } from './years.js';
const { day, dusk, night } = SKY;
export default setup({
  id: 'dunes', name: '沙丘与河', title: '沙丘与河', start: 'braid', desc: '加拿大萨斯喀彻温省北部，阿萨巴斯卡沙丘和穿过它的威廉河。沙子往林子里走，河把沙子往下搬。',
  rows: ['高处', '半腰', '河边'], seaRows: [], floor: -2.6, thin: -99, bake: [[.2, 9.0], [-1.6, 6.4], [-1.8, 5.2]],
  dial: { label: '一年', auto: '日子自己过', sea: river, low: river(0), high: 0, period: 420, range: [0, 1], start: START, autoOn: false, rate: .10, text },
  moods: [{ ...day, label: '午后' },
    { ...day, id: 'wind', label: '起风', bg: '#e6dcc4', sun: [4.1, 3.3, 2.3], sky: [.62, .66, .66], gnd: [.32, .28, .22], hor: [.92, .84, .70], cau: .7 },
    dusk, night], mood: 'day', moodLabel: '天光',
  wave: { amp: .05, from: -30 }, water: { clear: [1.5, .60, .62], att: .5 }, sound: [[260, .10, .06, .16], [620, .07, .11, .08], [2600, .025, .15, .03]],
  cube: { years: [.165, .63, .96], water: { deep: [.03, .36, .44], clear: [1.35, .40, .34], tint: [.42, 1.16, 1.24], k: .80, mirror: .7, att: .22, dye: .12 }, earth: [[226, 180, 108], [176, 128, 78]], joy: 1.06 }
});
