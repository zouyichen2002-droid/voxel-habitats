import { setup, SKY } from '../engine/cfg.js';
// 滑杆是一年：0 是一月初，1 是十二月底。打开时是七月中
const { day, dusk, night } = SKY, M = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
const say = s => s < .20 ? '冷地上全是雪' : s < .30 ? '雪在化' : s < .42 ? '草返青了' : s < .70 ? '太阳最足，席子最红' : s < .85 ? '草黄了，席子慢慢变绿' : '雪又盖上了';
export default setup({
  id: 'prism', name: '大棱镜彩泉', title: '大棱镜彩泉', start: 'rim', desc: '美国黄石公园的大棱镜彩泉。水从中间滚烫地冒出来，往四周越流越凉，每凉几度就换一批住户，也换一种颜色。',
  rows: ['泉后面', '泉水边', '泉前面'], seaRows: [], floor: -4.6, thin: -99, bake: [[-3.2, 2.2], [-4.4, 1.6], [-4.4, .8]],
  dial: { label: '一年', auto: '日子自己过', sea: () => -9, low: -9, high: -9, period: 420, range: [0, 1], start: .54, autoOn: false, rate: .10, text: s => M[Math.min(11, Math.floor(s * 12))] + '，' + say(s) },
  moods: [{ ...day, label: '晴天' }, dusk, night, { ...day, id: 'frost', label: '冷早晨', bg: '#c3cedb', sun: [3.0, 2.6, 2.35], sky: [.52, .62, .78], gnd: [.20, .20, .24], dir: [-.92, .55, .10], hor: [.80, .80, .84], cau: .3 }], mood: 'day', moodLabel: '天光',
  wave: { amp: 0 }, water: { mirror: .8 }, sound: [[300, .10, .05, .10], [900, .05, .16, .06], [2600, .022, .21, .02]],
  cube: { water: { deep: [.02, .20, .56], clear: [.85, .20, .09], tint: [.62, 1.04, 1.22], k: .30, att: .14, dye: 1 }, earth: [[232, 222, 204], [196, 178, 152]], joy: 1.08, years: [.06, .27, .80] }
});
