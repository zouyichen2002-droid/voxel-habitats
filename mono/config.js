import { setup, SKY } from '../engine/cfg.js';
/* ---------- 湖面：每年 10 月 1 日的实测（DESIGN.md S1），英尺。中间直着连 ---------- */
const LAKE = [[1941, 6417], [1950, 6410], [1960, 6398], [1970, 6388], [1976, 6378], [1979, 6373.4], [1981.9, 6372], [1983, 6378.6], [1986, 6380.2], [1992, 6373.7], [1999, 6384.4], [2006, 6384.5], [2016, 6377.3], [2023, 6383.2], [2026, 6382]];
const run = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const [a, b] = T[i - 1], [c, d] = T[i]; return b + (d - b) * (x - a) / (c - a); } return T[T.length - 1][1]; };
export const year = s => 1941 + 85 * s, dialOf = y => (y - 1941) / 85, feet = s => run(LAKE, year(s)), yOf = ft => (ft - 6382) * .0533, lake = s => yOf(feet(s));
// 盐度跟着湖面走，克/升（S3，6392 那一档来自 S6）
const SALT = [[6372, 99.4], [6392, 75], [6403, 60.2], [6410, 56.3], [6417, 51.3]];
export const salt = s => run(SALT, feet(s));
const green = { deep: [.022, .105, .088], wat: '#2c6f66' };
export default setup({
  id: 'mono', name: '莫诺湖', title: '莫诺湖', desc: '一个没有出口的湖，又咸又碱。拖动年份，湖面会照着 1941 年以来的实测涨落。', start: 'grove', rows: ['岸后', '湖岸', '湖里'],
  floor: -2.45, thin: -2.0, edges: { back: 'fog', front: 'sink', left: 'fog', right: 'fog' },
  bake: [[1.0, 6.2], [-1.0, 4.6], [-2.6, 1.2]],
  dial: { label: '年份', auto: '自己往前走', sea: lake, range: [0, 1], start: 1, autoOn: false, period: 300, rate: .10, text: s => `${Math.round(year(s))} 年　海拔 ${Math.round(feet(s)).toLocaleString('en-US')} 英尺` },
  moods: [{ ...SKY.dawn, ...green, ray: .5, wat: '#335f62' }, { ...SKY.day, ...green, ray: .5, bg: '#48696a', hor: [.55, .70, .68] }, { ...SKY.dusk, wat: '#33476a' }, SKY.night],
  wave: { amp: .30, from: -9 }, water: { clear: [1.75, .62, .78], pool: [.85, .30, .30], att: 1.15 },
  person: { coat: [196, 96, 62], scarf: [226, 190, 96], pack: [72, 92, 96] },
  words: { dived: '沉不下去，得使劲往下划。往岸边走，水浅了自己会站起来。' },
  sound: [[240, .16, .06, .09], [900, .05, .16, .04]], walkAt: [1, 0, .48],
  ui: { bg: '#48696a', hot: '#e8a878', pan: 'rgba(20,40,40,.84)', panel: '#14302f', line: '#335452', dark: '#173634', wait: '#96aca6' }
});
