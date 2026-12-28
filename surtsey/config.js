import { setup, SKY } from '../engine/cfg.js';
import { START, at, text } from './years.js';
const { day, dusk, night } = SKY;
export default setup({
  id: 'surtsey', name: '叙尔特塞岛', title: '叙尔特塞岛', start: 'colony', desc: '冰岛外海的一座新岛，一九六三年十一月从海里喷出来。拨年份，看海浪把它啃小，看绿地从一小块扩开。',
  rows: ['高处', '半腰', '海边'], seaRows: [], floor: -2.6, thin: -99, bake: [[1.0, 7.0], [.2, 5.2], [-2.6, 4.0]],
  dial: { label: '年份', auto: '年份自己走', sea: () => 0, low: 0, high: 0, period: 420, range: [0, 1], start: START, autoOn: false, rate: .10, text },
  moods: [{ ...day, label: '白天' },
    { ...day, id: 'storm', label: '风雨', bg: '#a9b7bf', sun: [1.55, 1.6, 1.65], sky: [.70, .80, .90], gnd: [.26, .27, .29], hor: [.66, .74, .80], cau: .2, gobo: .7 },
    dusk, night], mood: 'day', moodLabel: '天光',
  wave: { amp: .55, from: 7 }, water: { clear: [1.5, .60, .40], att: .5 }, sound: [[180, .16, .07, .14], [520, .09, .11, .08], [2400, .025, .15, .03]],
  cube: { top: 9, years: [at(1967), at(1985.2), at(2001)], water: { deep: [.010, .085, .25], clear: [1.55, .66, .40], tint: [.36, .84, 1.42], k: .84, mirror: .6, att: .30, dye: .1 }, earth: [[92, 84, 86], [58, 54, 62]], joy: 1.05 }
});
