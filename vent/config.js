// 两千五百米：东太平洋海隆北纬 9°50′ 的热液喷口。没有天光，只有潜器自己的灯。
import { setup, LAMP } from '../engine/cfg.js';
let last = 0, back = 0;
// 那根滑杆是喷发以后的年份：0 刚喷完，1 是第十二年。往回走的时候写「倒带」，免得以为群落会倒着长
export const YEARS = 12, year = s => { const m = Math.round(s * YEARS * 12), y = Math.floor(m / 12); return m === 0 ? '刚喷完' : y ? `第 ${y + 1} 年，过了 ${y} 年 ${m % 12} 个月` : `过了 ${m} 个月`; };
const text = s => { if (s < last - 1e-5) back = 30; else if (back) back--; last = s; return (back ? '倒带　' : '') + year(s); };
const H = LAMP.head, R = LAMP.red, B = LAMP.uv, O = LAMP.off;
export default setup({
  id: 'vent', name: '两千五百米', title: '两千五百米：深海热液喷口', desc: '东太平洋海隆的谷底，火山刚喷过。开着小潜器，看什么先来、什么后来。',
  deep: true, body: 'rov', start: 'riftia', rows: ['轴谷', '喷口', '外围'], book: [1, 0, 2],
  edges: { back: 'fog', front: 'fog', left: 'fog', right: 'fog' }, bake: [[-2.4, 4.2], [-1.6, 4.2], [-2.6, 4.2]],
  moods: [
    { ...H, id: 'head', label: '大灯', bg: '#0b1418', sun: [4.2, 3.8, 3.2], sky: [.17, .20, .235], gnd: [.06, .06, .066], spot: 11, dir: [-.18, .85, .88], lamp: [1.5, 1.35, 1.1], lampR: 4.2 },
    { ...R, id: 'red', label: '红灯', bg: '#0a0505', sun: [2.3, .30, .15], sky: [.10, .026, .022], gnd: [.03, .010, .008], spot: 7.5, lamp: [.95, .11, .05], lampR: 3.6, dir: [-.18, .85, .88] },
    { ...B, id: 'blue', label: '蓝光', bg: '#04050f', sun: [.10, .22, 1.5], sky: [.022, .036, .12], gnd: [.008, .010, .03], spot: 7.5, lamp: [.05, .10, .60], lampR: 3.6, uv: 1 },
    { ...O, id: 'off', label: '关灯', bg: '#02040a', sky: [.040, .052, .078], gnd: [.014, .017, .026], dir: [-.18, .85, .88] }
  ], mood: 'head', moodLabel: '灯',
  dial: { label: '喷发以后', auto: '让它自己走', text, start: .42, range: [0, 1], autoOn: false, period: 560, rate: .16 },
  wave: { amp: 0 }, walkAt: [.42], look: { hDive: .80, elDive: .50 },
  words: { near: '凑近看', squat: '凑近看', away: '退开', stand: '退开', open: '点一下，机械手就碰一下。手指停着不动，就是探头。', walk: '点海底就开过去，亮着名字的地方可以凑近看，滚轮推近，拖动转镜头' },
  sound: [[90, .26, .06, .10], [340, .05, .10, .05]],
  ui: { bg: '#0b1418', ink: '#e8e4d8', dim: '#93a5aa', hot: '#f08a4a', pan: 'rgba(8,16,20,.84)', panel: '#0a151a', line: '#22363e', dark: '#0d1a20', wait: '#7c9098' }
});
