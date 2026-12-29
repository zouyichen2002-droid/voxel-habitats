import { setup, SKY } from '../engine/cfg.js';
// 滑杆是一年：0 是一月初，1 是十二月底。水位跟着日子走：化雪的时候最高，夏末最低，冬天冻住
const { day, dusk, night } = SKY, M = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
const md = (a, b = 1) => (a - 1 + (b - 1) / 30.5) / 12, LV = [[0, -.06], [md(3, 26), -.06], [md(4, 20), .10], [md(5, 18), .10], [md(6, 20), -.14], [md(7, 25), -.40], [md(9, 8), -.50], [md(10, 12), -.38], [md(11, 14), -.12], [md(12, 8), -.06], [1, -.06]];
const sea = s => { let i = 1; while (i < LV.length - 1 && s > LV[i][0]) i++; const [a, p] = LV[i - 1], [b, q] = LV[i], t = Math.min(1, Math.max(0, (s - a) / (b - a))); return p + (q - p) * t * t * (3 - 2 * t); };
const say = s => s < .24 ? '一楼冻着' : s < .30 ? '雪在化' : s < .40 ? '水漫到窗台' : s < .50 ? '水慢慢退' : s < .74 ? '水退下去了' : s < .84 ? '叶子黄了' : s < .92 ? '水又上来一点' : '下雪了';
export default setup({
  id: 'shoto', name: '沼东小学', title: '沼东小学', start: 'flood', desc: '日本北海道美唄市山里的一座圆形小学，1974 年关了门。一楼泡在水里，楼顶长了草，住进去的是别的东西。',
  rows: ['靠里', '中间', '靠外'], seaRows: [], floor: -2.2, thin: -99, bake: [[-1.4, 12.4], [-1.4, 11.6], [-1.6, 4.4]],
  dial: { label: '一年', auto: '日子自己过', sea, low: -.50, high: .10, period: 420, range: [0, 1], start: md(5, 5), autoOn: false, rate: .10, text: s => M[Math.min(11, Math.floor(s * 12))] + '，' + say(s) },
  moods: [{ ...day, label: '晴天', wat: '#46603c', cau: .8, ray: .7 }, { ...dusk, wat: '#3f4634', cau: .3, ray: .5 }, { ...night, wat: '#0f1a14', cau: .15, ray: .3 }, { ...day, id: 'rain', label: '阴天', wat: '#3c4c38', ray: .3, bg: '#aeb8bc', sun: [1.7, 1.75, 1.8], sky: [.62, .68, .74], gnd: [.24, .25, .25], hor: [.72, .76, .78], cau: .1 }], mood: 'day', moodLabel: '天光',
  wave: { amp: 0 }, water: { mirror: .8, clear: [1.5, 1.05, 1.7], pool: [1.1, .8, 1.3], att: .5, sunk: [.42, .32, .66], dim: [.40, .30, .60], beam: [.42, .48, .24] }, sound: [[240, .07, .05, .10], [900, .03, .14, .05], [2400, .015, .2, .02]],
  cube: { top: 15, cast: 1.5, clear: 1.05, water: { deep: [.040, .215, .170], clear: [1.05, .58, .70], tint: [.60, 1.05, .92], k: .52, att: .26, dye: 1 }, earth: [[112, 92, 72], [78, 66, 56]], joy: 1.08, years: [.06, .52, .80] }
});
