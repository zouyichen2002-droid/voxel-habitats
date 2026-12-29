import { setup, SKY } from '../engine/cfg.js';
// 滑杆是潮位：0 是低潮，1 是高潮。Key West 的潮差只有几十厘米，画里照差不多的大小来
const { day, dusk, night } = SKY;
export default setup({
  id: 'keys', name: '倒立水母湾', title: '倒立水母湾', start: 'carpet', desc: '美国佛罗里达最南头，Key West 一带的红树林。清水只有一米来深，水底躺满了肚皮朝天的水母，一缩一放。',
  rows: ['岛上', '红树边', '水下'], seaRows: [2], floor: -3.2, thin: -99, bake: [[-2.2, 6.2], [-1.6, 4.6], [-3.1, 1.4]],
  dial: { label: '潮位', auto: '自己涨落', low: -.30, high: .26, period: 260, range: [0, 1], start: .42, autoOn: false, rate: .10, text: s => s < .15 ? '低潮' : s < .42 ? '水浅了一点' : s < .62 ? '不高不低' : s < .88 ? '涨上来一点' : '高潮' },
  moods: [{ ...day, label: '晴天' }, dusk, night, { ...day, id: 'cold', label: '冷空气', bg: '#c3ccd0', sun: [2.3, 2.35, 2.45], sky: [.66, .74, .82], gnd: [.27, .27, .28], hor: [.74, .80, .85], cau: .25 }], mood: 'day', moodLabel: '天光',
  wave: { amp: .14, from: 14 }, water: { clear: [.62, .22, .24], att: .45 }, sound: [[340, .10, .07, .14], [2400, .022, .17, .03]],
  cube: { water: { deep: [.04, .36, .44], clear: [.92, .11, .08], tint: [.50, 1.16, 1.24], k: .34, att: .14, dye: .05 }, earth: [[206, 194, 168], [168, 156, 138]], joy: 1.06 }
});
