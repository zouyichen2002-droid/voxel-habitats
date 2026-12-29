import { setup, SKY } from '../engine/cfg.js';
// 滑杆是一年：0 是一月初，1 是十二月底。打开时是六月中
const { day, dusk, night } = SKY, M = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
const say = s => s < .16 ? '池面冻着' : s < .28 ? '冰化了，树还光着' : s < .37 ? '树在冒芽' : s < .54 ? '满池子新绿' : s < .73 ? '天热，藻花漂起来' : s < .86 ? '叶子红了黄了' : s < .96 ? '叶子落光了' : '又下雪了';
export default setup({
  id: 'fellsmere', name: 'Fellsmere 公园', title: 'Fellsmere 公园', start: 'south', desc: '美国波士顿北边 Malden 镇的一座小公园，中间是一口人挖人堵出来的池塘。水从街上的雨水管来，树从石崖上下来，一年四季各换一遍。',
  rows: ['西岸和林子', '池子里', '东岸'], seaRows: [], floor: -3.6, thin: -99, bake: [[-2.6, 5], [-3.2, 4.4], [-3.2, 4.4]],
  dial: { label: '一年', auto: '日子自己过', sea: () => -9, low: -9, high: -9, period: 420, range: [0, 1], start: .455, autoOn: false, rate: .10, text: s => M[Math.min(11, Math.floor(s * 12))] + '，' + say(s) },
  moods: [{ ...day, label: '晴天' }, dusk, night, { ...day, id: 'rain', label: '阴天', bg: '#aeb8bc', sun: [1.7, 1.75, 1.8], sky: [.62, .68, .74], gnd: [.24, .25, .25], hor: [.72, .76, .78], cau: .1 }], mood: 'day', moodLabel: '天光',
  wave: { amp: 0 }, water: { mirror: .7 }, sound: [[260, .08, .05, .10], [800, .04, .14, .05], [2400, .02, .2, .02]],
  cube: { top: 9, water: { deep: [.05, .13, .10], clear: [.60, .40, .34], tint: [.80, .96, .84], k: .34, att: .30, dye: 1 }, earth: [[122, 100, 76], [92, 76, 60]], joy: 1.08, years: [.08, .36, .46, .81] }
});
