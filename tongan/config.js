import { setup, SKY } from '../engine/cfg.js';
// 滑杆是潮位：0 是大潮的最低，1 是大潮的最高。真实的潮差四米左右，画里压成两米四
const { day, dusk, night } = SKY;
export default setup({
  id: 'tongan', name: '同安湾', title: '同安湾', start: 'skip', desc: '厦门北边的一个海湾。湾顶是红树林和细泥，湾口是粗沙，一天两回潮水漫上来又退下去。',
  rows: ['岸边', '中滩', '低滩'], seaRows: [], floor: -2.75, thin: -99, bake: [[.6, 6.4], [-1.4, 3.8], [-2.7, 2.6]],
  dial: { label: '潮位', auto: '自己涨落', low: -1.3, high: 1.1, period: 260, range: [0, 1], start: .24, autoOn: false, rate: .10, text: s => s < .12 ? '大潮的最低' : s < .36 ? '低潮，滩露着' : s < .62 ? '漫上滩了' : s < .82 ? '进了林子' : s < .94 ? '高潮' : '大潮的最高' },
  moods: [{ ...day, label: '夏天' }, { ...day, id: 'winter', label: '冬天', bg: '#cfdde4', sun: [3.3, 3.05, 2.75], sky: [.62, .76, .92], gnd: [.27, .27, .27], hor: [.78, .88, .98], cau: .7 }, dusk, night], mood: 'day', moodLabel: '天光',
  wave: { amp: .20, from: 12 }, water: { clear: [1.4, .60, .72], att: .7 }, sound: [[340, .10, .07, .14], [2400, .022, .17, .03]],
  cube: { water: { deep: [.05, .25, .30], clear: [1.15, .42, .46], tint: [.54, 1.12, 1.14], k: .62, att: .4, dye: .05 }, earth: [[134, 112, 96], [78, 74, 80]], joy: 1.05 }
});
