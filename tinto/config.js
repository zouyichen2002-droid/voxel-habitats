import { setup, SKY } from '../engine/cfg.js';
// 滑杆是一个水文年：0 是十月一日，旱季刚完；头一场秋雨把盐冲掉，冬天水大，夏天水落、变浓、长盐；1 是第二年九月底
const M = ['十月', '十一月', '十二月', '一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月'], { dawn, day: noon, dusk, night } = SKY;
const say = s => s < .02 ? '旱季刚过完' : s < .09 ? '头几场秋雨' : s < .45 ? '雨季，水大' : s < .66 ? '水慢慢落' : s < .82 ? '盐长出来了' : '水最少，最浓';
export default setup({
  id: 'tinto', name: '红色酸河', title: '红色酸河', start: 'pool', desc: '西班牙力拓河的源头，水酸得能化铁，红得像酒，里头却住得满满的。',
  rows: ['岸上', '河岸', '河里'], seaRows: [], floor: -2.3, thin: -99, bake: [[.4, 7.4], [-1.6, 5.6], [-1.8, 3.6]],
  dial: { label: '一年', auto: '日子自己过', sea: () => -9, low: -9, high: -9, period: 420, range: [0, 1], start: .80, autoOn: false, rate: .10, text: s => M[Math.min(11, Math.floor(s * 12))] + '，' + say(s) },
  moods: [dawn, { ...noon, label: '午后' }, dusk, night], mood: 'day', moodLabel: '天光',
  wave: { amp: 0 }, water: { mirror: 1.2 }, sound: [[420, .10, .06, .12], [900, .06, .10, .05], [2200, .02, .13, .02]],
  cube: { water: { deep: [.26, .05, .05], clear: [.45, .85, .85], tint: [1.16, .96, .92], k: .22, att: .3, dye: 1 }, earth: [[222, 128, 62], [150, 58, 48]], joy: 1.04, years: [.3] }
});
