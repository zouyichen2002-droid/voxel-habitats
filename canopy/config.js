import { setup, SKY } from '../engine/cfg.js';
// 滑杆是雾和雨：0 是旱季里连晴几天，1 是湿透。每个杯子退到哪儿，写在 base.js 的 level() 里
const text = s => s < .12 ? '旱季，好几天没有云' : s < .32 ? '有点潮' : s < .55 ? '起雾了' : s < .74 ? '雾很浓' : s < .92 ? '下着毛毛雨' : '湿透了';
const { dawn, day, dusk, night } = SKY;
export default setup({
  id: 'canopy', name: '树冠上的水杯', title: '树冠上的水杯', start: 'cut', desc: '哥斯达黎加云雾林，离地十几米的一根大树枝，放大五十倍。凤梨的叶子兜着雨水，每一杯都住着一家子。',
  rows: ['枝背', '叶杯', '枝侧'], seaRows: [], floor: -5.2, thin: -99,
  edges: { back: 'fog', front: 'fog', left: 'fog', right: 'fog' }, bake: [[-4.8, 9.5], [-4.8, 8.5], [-4.8, 7]],
  dial: { label: '雾和雨', auto: '天气自己变', sea: () => -9, low: -9, high: -9, period: 420, range: [0, 1], start: .60, autoOn: false, rate: .10, text },
  moods: [
    { ...dawn, bg: '#a8b8b4', hor: [.86, .74, .60] }, { ...day, bg: '#9cc0c4', hor: [.50, .66, .68] },
    { ...dusk, label: '起雾', bg: '#c2ccc8', sun: [1.9, 1.95, 1.9], sky: [.44, .50, .54], gnd: [.16, .18, .16], hor: [.80, .86, .86], dir: [-.40, .95, .20], night: 0, gobo: .1, ray: .3 },
    { ...night, bg: '#16222e', sun: [.36, .52, .84], sky: [.085, .120, .190] }
  ], mood: 'day', moodLabel: '天光', walkAt: [.60],
  wave: { amp: 0 }, water: { clear: [1.0, .6, .6], pool: [.6, .4, .4], att: .4, mirror: .9 },
  sound: [[300, .07, .06, .08], [2600, .03, .12, .03]],
  cube: { years: [.05, .95], earth: [[150, 108, 72], [112, 80, 60]], joy: 1.0, water: { deep: [.06, .34, .42], tint: [.62, 1.12, 1.26], clear: [.9, .40, .34], k: .5, att: .22, dye: .5 },
    moods: { dusk: { bg: '#c9d6d6', sun: [1.5, 1.62, 1.66], sky: [.62, .70, .74], gnd: [.30, .33, .32], hor: [.90, .95, .96] } } }
});
