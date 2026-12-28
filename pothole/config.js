import { setup, SKY } from '../engine/cfg.js';
// 滑杆是一场雨前后的六十天：0 还干着，.02 到 .08 下雨灌满，往后一天天浅下去。前几天事情多，拉得长一些。day() 和 base.js 里的同一条
const day = s => 60 * Math.pow(Math.max(0, (s - .08) / .92), 1.5);
const { dawn, day: noon, dusk, night } = SKY;
export default setup({
  id: 'pothole', name: '沙漠水洼', title: '沙漠水洼', start: 'mirror', desc: '石头上的坑，一场雨把它们全叫醒，两个月里又一个个干掉。',
  rows: ['石头顶', '坑群', '冲沟'], seaRows: [], floor: -2.3, thin: -99, bake: [[.4, 7.4], [-1.6, 5.6], [-1.4, 3.6]],
  dial: { label: '雨后', auto: '日子自己过', sea: () => -9, low: -9, high: -9, period: 420, range: [0, 1], start: .25, autoOn: false, rate: .10, text: s => s < .015 ? '还干着，等雨' : s < .08 ? '正下着雨' : `雨后第 ${Math.max(1, Math.round(day(s)))} 天` },
  moods: [dawn, { ...noon, label: '正午' }, dusk, night], mood: 'day', moodLabel: '天光',
  wave: { amp: 0 }, water: { mirror: 1.5 }, sound: [[420, .10, .06, .12], [2200, .02, .13, .02]],
  cube: { water: { deep: [.05, .32, .62], clear: [1.5, .42, .30], tint: [.46, 1.06, 1.60], k: .34, att: .3, dye: .1 }, earth: [[222, 142, 100], [184, 92, 62]], joy: 1.04 }
});
