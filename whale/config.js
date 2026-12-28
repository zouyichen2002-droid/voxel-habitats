// 一千六百七十五米：加州近海圣克鲁兹海盆底下的一头灰鲸。没有天光，只有潜器自己的灯。
import { setup, LAMP } from '../engine/cfg.js';
let last = 0, back = 0;
// 滑杆是鲸沉到海底以后过了多久。前几年事情多，拉得长一些。[滑杆, 年]
export const T = [[0, 0], [.04, .115], [.133, 1.5], [.333, 4.5], [.467, 7], [.8, 50], [1, 100]];
export const year = s => { for (let i = 1; i < T.length; i++) if (s <= T[i][0]) { const [a, b] = T[i - 1], [c, d] = T[i]; return b + (d - b) * (s - a) / (c - a); } return 100; };
const say = s => { const y = year(s), w = Math.round(y * 52), n = Math.floor(y), m = Math.floor((y - n) * 12); return s < .004 ? '刚落到海底' : y < .3 ? `第 ${Math.max(1, w)} 周` : y < 10 ? (n ? `${n} 年` : '') + (m ? `${n ? '零 ' : ''}${m} 个月` : '') : `大约 ${Math.round(y / 5) * 5} 年`; };
const who = s => s < .11 ? '吃肉的' : s < .30 ? '趁机暴发的' : s < .80 ? '靠硫的' : '只剩礁石';
const text = s => { if (s < last - 1e-5) back = 30; else if (back) back--; last = s; return (back ? '倒带　' : '') + say(s) + '，' + who(s); };
const H = LAMP.head, R = LAMP.red, B = LAMP.uv, O = LAMP.off;
export default setup({
  id: 'whale', name: '鲸落', title: '鲸落', desc: '一头灰鲸躺在一千六百七十五米深的海底。肉、油、骨头，一样一样地养活了好几批住户。',
  deep: true, body: 'rov', start: 'vert', rows: ['后面的泥坡', '骨架', '被油浸过的泥'], book: [1, 0, 2],
  edges: { back: 'fog', front: 'fog', left: 'fog', right: 'fog' }, bake: [[-2.4, 5.6], [-1.6, 5.2], [-2.6, 4.2]],
  moods: [
    { ...H, id: 'head', label: '大灯', bg: '#0a141b', sun: [3.7, 3.45, 3.0], sky: [.19, .225, .26], gnd: [.07, .07, .074], spot: 11, dir: [-.18, .85, .88], lamp: [.85, .78, .66], lampR: 4.2 },
    { ...R, id: 'red', label: '红灯', bg: '#0a0505', sun: [2.3, .30, .15], sky: [.10, .026, .022], gnd: [.03, .010, .008], spot: 7.5, lamp: [.95, .11, .05], lampR: 3.6, dir: [-.18, .85, .88] },
    { ...B, id: 'blue', label: '蓝光', bg: '#04050f', sun: [.10, .22, 1.5], sky: [.022, .036, .12], gnd: [.008, .010, .03], spot: 7.5, lamp: [.05, .10, .60], lampR: 3.6, uv: 1 },
    { ...O, id: 'off', label: '关灯', bg: '#02040a', sky: [.040, .052, .078], gnd: [.014, .017, .026], dir: [-.18, .85, .88] }
  ], mood: 'head', moodLabel: '灯',
  dial: { label: '鲸落下以后', auto: '让它自己走', text, start: .40, range: [0, 1], autoOn: false, period: 560, rate: .16 },
  wave: { amp: 0 }, walkAt: [.40], look: { hDive: .80, elDive: .50 },
  words: { near: '凑近看', squat: '凑近看', away: '退开', stand: '退开', open: '点一下，机械手就碰一下。手指停着不动，就是探头。', walk: '点海底就开过去，亮着名字的地方可以凑近看，滚轮推近，拖动转镜头' },
  sound: [[70, .28, .05, .09], [300, .05, .09, .05]],
  ui: { bg: '#0a141b', ink: '#efe9da', dim: '#93a5aa', hot: '#e8584a', pan: 'rgba(8,16,22,.84)', panel: '#0a151b', line: '#22363f', dark: '#0d1a21', wait: '#7c9098' },
  cube: { dark: true, wide: 3.0, joy: .88, earth: [[124, 118, 98], [72, 68, 62]], years: [.04, .2, .93] }
});
