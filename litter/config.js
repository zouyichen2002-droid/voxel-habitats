import { setup, SKY } from '../engine/cfg.js';
// 滑杆是一年：从十一月一日落叶落得差不多开始，到第二年十月三十一日
const ML = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const date = s => { let n = Math.round(305 + s * 364), m = 1; if (n > 365) n -= 365; while (n > ML[m]) n -= ML[m++]; return `${m} 月${n < 11 ? '上旬' : n < 21 ? '中旬' : '下旬'}`; };
const { dawn, day, dusk, night } = SKY;
export default setup({
  id: 'litter', name: '落叶层', title: '落叶层', start: 'acorn', desc: '大雾山里一平方米的林地，放大一百倍。落叶有屋顶那么大，跳虫有猫那么大。',
  rows: ['落叶面上', '烂叶子里', '土里'], seaRows: [], floor: -2.3, thin: -99,
  edges: { back: 'fog', front: 'fog', left: 'fog', right: 'fog' }, bake: [[-.4, 11], [-1.2, 8], [-2.3, 4]],
  dial: { label: '日子', auto: '日子自己过', low: -9, high: -9, period: 420, range: [0, 1], start: .045, autoOn: false, rate: .10, text: date },
  moods: [{ ...dawn, label: '雨后' }, { ...day, label: '午后' }, { ...dusk, label: '傍晚' }, { ...night, label: '夜里' }], mood: 'day', moodLabel: '天气', walkAt: [.045],
  wave: { amp: 0 }, water: { clear: [1.5, 1.2, 1.4], pool: [1.0, .8, .9], att: .5 },
  sound: [[260, .08, .06, .08], [2400, .018, .09, .02]],
  cube: { earth: [[134, 98, 66], [186, 132, 80]], water: { deep: [.10, .20, .24], tint: [.64, 1.0, 1.12], clear: [.9, .6, .6], k: .5, att: .35 } }
});
