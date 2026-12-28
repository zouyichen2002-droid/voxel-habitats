// 红树林：伯利兹，双子礁。滑杆是潮位，天光里的清晨是下过一夜大雨的清晨。
import { setup, SKY } from '../engine/cfg.js';
export default setup({
  id: 'mangrove', name: '红树林', title: '红树林 · 双子礁', desc: '伯利兹的一座红树林岛：满地呼吸根、泥里的蟹、挂满海绵的树根。蹲下来，用手指去量、去翻、去等。', start: "prop",
  rows: ['林子里面', '潮沟边', '水底下'], seaRows: [2],
  edges: { back: 'fog', front: 'sink', left: 'fog', right: 'fog' }, floor: -2.45, thin: -2.2,
  bake: [[-1.9, 6.1], [-1.9, 6.1], [-2.5, 1.2]],
  // 真的潮差平时只有十五到二十厘米，这里放大到大约三倍半
  dial: { label: '潮位', auto: '自己涨落', low: -.36, high: .40, period: 240, range: [.06, .58], start: .30, text: s => s < .2 ? '低潮' : s > .8 ? '高潮' : (s * 100).toFixed(0) + '%' },
  moods: [
    { ...SKY.dawn, label: '雨后清晨', bg: '#46564f', hor: [.62, .62, .56], deep: [.030, .095, .070], wat: '#2b5c50', ray: .4, sun: [1.9, 1.55, 1.2], sky: [.31, .38, .40] },
    { ...SKY.day, bg: '#33564a', deep: [.030, .120, .080], hor: [.46, .66, .56], wat: '#2a6b58', ray: .5, sun: [4.5, 3.8, 2.7] },
    { ...SKY.dusk, deep: [.022, .050, .070], wat: '#2f4458', ray: .4 }, { ...SKY.night, deep: [.004, .020, .022], wat: '#0a231f', ray: .3 }
  ],
  wave: { amp: .35, from: -4 }, water: { clear: [1.55, .62, .92], pool: [.62, .40, .62], att: .8 }, biolum: true,
  look: { h: 7.0, el: .66, elDive: .50, hDive: .80 }, hover: [.40, -1.05],
  person: { helmet: [214, 176, 92] },
  sound: [[360, .15, .07, .10], [2600, .035, .23, .03]],
  ui: { bg: '#2f5044', pan: 'rgba(18,34,28,.84)', panel: '#13291f', line: '#2c463a', dark: '#152f25', dim: '#a6b8aa', wait: '#8ba394' }
});
