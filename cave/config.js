import { setup, LAMP } from '../engine/cfg.js';
// 四档灯。洞里一片黑，天光（sky）比引擎给的样子亮一点，灯圈外还认得出地形
const M = {
  head: { ...LAMP.head, hor: [.016, .024, .028], sun: [3.0, 2.72, 2.3], sky: [.17, .175, .19], gnd: [.075, .068, .06], spot: 6.6, lamp: [1.5, 1.3, 1.05], lampR: 4.2, bg: '#08090b', wat: '#0a1417' },
  red: { ...LAMP.red, sun: [2.6, .30, .15], sky: [.15, .040, .030], gnd: [.05, .016, .012], spot: 5.4, lamp: [1.2, .13, .07], lampR: 3.6 },
  uv: { ...LAMP.uv, sun: [.42, .34, 2.3], sky: [.060, .046, .20], gnd: [.02, .014, .06], spot: 5.8, lamp: [.16, .10, .9], lampR: 3.6, uv: .42 },
  off: { ...LAMP.off, sky: [.052, .070, .104], gnd: [.020, .027, .042], lamp: [.08, .115, .18], lampR: 2.4 }
};
export default setup({
  id: 'cave', name: '地下河溶洞', title: '地下河溶洞', desc: '斯洛文尼亚，一条河钻进山里，几十种没有眼睛的小动物住在里头。', start: 'twilight',
  rows: ['高处的干洞', '河边', '水下'],
  edges: { back: 'fog', front: 'fog', left: 'fog', right: 'fog' }, bake: [[.6, 6.2], [-1.7, 4.4], [-2.4, 1.0]],
  dial: { label: '地下河水位', auto: '自己涨落', low: -.55, high: .90, period: 360, range: [.06, .94], start: .35, rate: .10, text: s => s < .2 ? '枯水' : s < .5 ? '平水' : s < .75 ? '涨水' : '洪水' },
  moods: [M.head, M.red, M.uv, M.off], mood: 'head', moodLabel: '灯',
  wave: { amp: 0 }, water: { clear: [1.15, .50, .46], pool: [.55, .20, .18], mirror: .16 },
  person: { helmet: [226, 116, 40], coat: [196, 92, 44], pant: [58, 62, 74], boot: [60, 64, 60], pack: [92, 88, 70], scarf: [212, 196, 150] },
  look: { h: 7.0, el: .66, elDive: .52, hDive: .74 },
  words: { dived: '下水了。水浅的地方自己会站起来。', walk: '点地面走路，走进水里能潜下去，点亮着名字的地方蹲下看，滚轮凑近，拖动转镜头' },
  sound: [[150, .16, .05, .05], [420, .05, .09, .025], [2100, .006, .13, .004]],
  ui: { bg: '#0b0d0f', ink: '#ece4d0', dim: '#a89f8c', hot: '#e8a452', pan: 'rgba(20,18,17,.86)', panel: '#1b1917', line: '#3b352e', dark: '#141210', wait: '#8d8676' },
  // 自己会亮的片用哪一路：0 紫外灯下才亮，1 白天进来的光，2 一直亮，3 被头灯照到才闪
  power: (t, E, cur) => [cur.uv * 2.4, .8, 1, Math.max(...cur.sun) * .16 * (cur.uv > .1 ? .3 : 1)]
});
