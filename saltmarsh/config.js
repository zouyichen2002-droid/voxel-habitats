import { setup, SKY } from '../engine/cfg.js';
// 滑杆是潮位：0 是大潮的最低，1 是大潮的最高，差两米三。盐滩在九成三以上才淹得到
const { dawn, day, dusk, night } = SKY;
export default setup({
  id: 'saltmarsh', name: '盐沼', title: '盐沼', start: 'bend', desc: '佐治亚的萨佩洛岛，一天两回潮水顺着弯沟灌进草里，又流出去。',
  rows: ['岛边', '草面', '潮沟'], seaRows: [], floor: -2.62, thin: -99, bake: [[.4, 6.2], [-1.4, 3.6], [-2.6, 2.6]],
  dial: { label: '潮位', auto: '自己涨落', low: -1.3, high: 1.0, period: 260, range: [0, 1], start: .36, autoOn: false, rate: .10, text: s => s < .12 ? '低潮' : s < .55 ? '水在沟里' : s < .84 ? '快漫出沟了' : s < .93 ? '漫过了草' : '大潮，淹到盐滩' },
  moods: [dawn, { ...day, label: '午后' }, dusk, night], mood: 'day', moodLabel: '天光',
  wave: { amp: .22, from: 12 }, water: { clear: [1.4, .62, .80], att: .7 }, sound: [[340, .10, .07, .14], [2400, .022, .17, .03]],
  cube: { water: { deep: [.05, .25, .29], clear: [1.15, .42, .46], tint: [.54, 1.12, 1.10], k: .60, att: .4, dye: .05 }, earth: [[122, 104, 86], [70, 64, 66]], joy: 1.05 }
});
