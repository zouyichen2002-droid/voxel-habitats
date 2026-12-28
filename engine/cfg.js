// 每个场景的 config.js 第一件事就是调 setup({...})。引擎的其他文件在它之后才加载，读到的就是这个场景的数。
// 只放数字、文字和小函数，不要在 config.js 里 import 引擎的别的文件（顺序会乱）。
export const CFG = {};

// 四档天光。场景里可以 { ...SKY.day, label: '正午', sun: [...] } 改着用
export const SKY = {
  dawn: { id: 'dawn', label: '清晨', bg: '#4b5a60', sun: [2.7, 1.75, 1.2], sky: [.27, .35, .41], gnd: [.10, .10, .10], dir: [-.95, .60, -.10], hor: [.86, .60, .50], deep: [.030, .095, .100], gobo: .5, night: .1, cau: .6, wat: '#235a68', ray: .7 },
  day: { id: 'day', label: '午后', bg: '#2f5057', sun: [4.3, 3.6, 2.65], sky: [.21, .31, .37], gnd: [.10, .10, .08], dir: [-.72, .92, .30], hor: [.42, .62, .66], deep: [.012, .110, .120], gobo: .35, night: 0, cau: 1, wat: '#17697a', ray: 1 },
  dusk: { id: 'dusk', label: '傍晚', bg: '#28334f', sun: [3.0, 1.12, .52], sky: [.19, .27, .56], gnd: [.10, .10, .16], dir: [-.90, .40, -.34], hor: [1.9, .74, .30], deep: [.016, .045, .100], gobo: .4, night: .35, cau: .5, wat: '#283f68', ray: .8 },
  night: { id: 'night', label: '夜', bg: '#0d1720', sun: [.28, .46, .80], sky: [.050, .085, .150], gnd: [.02, .03, .045], dir: [-.55, .85, -.12], hor: [.15, .25, .36], deep: [.004, .020, .032], gobo: .5, night: 1, cau: .35, wat: '#07202f', ray: .55, lamp: [3.0, 2.5, 1.7], lampR: 2.3 }
};
// 没有天光的地方（洞里、深海）用灯。spot：光圈半径（米），圈外的「太阳」就没了，所以 sun 在这里就是手里那盏灯，照样有影子；uv：荧光片亮多少
export const LAMP = {
  head: { id: 'head', label: '头灯', bg: '#050607', sun: [3.4, 3.1, 2.6], sky: [.055, .060, .070], gnd: [.030, .028, .026], dir: [-.45, .95, .30], hor: [.05, .06, .07], deep: [.004, .008, .010], gobo: 0, night: 0, cau: .25, wat: '#04090c', ray: 0, spot: 5.2, lamp: [1.1, 1.0, .85], lampR: 3.4, uv: 0 },
  red: { id: 'red', label: '红灯', bg: '#040303', sun: [1.15, .16, .08], sky: [.040, .014, .012], gnd: [.02, .008, .006], dir: [-.45, .95, .30], hor: [.04, .01, .01], deep: [.006, .002, .002], gobo: 0, night: 0, cau: .1, wat: '#070303', ray: 0, spot: 4.6, lamp: [.55, .06, .03], lampR: 3.0, uv: 0 },
  uv: { id: 'uv', label: '紫外灯', bg: '#030208', sun: [.34, .12, 1.25], sky: [.022, .014, .070], gnd: [.008, .004, .020], dir: [-.45, .95, .30], hor: [.02, .01, .06], deep: [.002, .001, .010], gobo: 0, night: 0, cau: .1, wat: '#04030c', ray: 0, spot: 4.6, lamp: [.10, .03, .42], lampR: 3.0, uv: 1 },
  off: { id: 'off', label: '关灯', bg: '#010203', sun: [0, 0, 0], sky: [.016, .021, .030], gnd: [.006, .008, .012], dir: [-.45, .95, .30], hor: [.01, .012, .02], deep: [.001, .002, .004], gobo: 0, night: 0, cau: 0, wat: '#010305', ray: 0, spot: 4.6, lamp: [0, 0, 0], lampR: 2.3, uv: 0 }
};

export function setup(o) {
  const d = {
    id: 'demo', name: '样板', title: null, desc: '', start: null,
    rows: ['里面', '中间', '外面'],            // 地名表里三排的名字，从里到外
    seaRows: [2],                             // 哪几排一直泡在水里（不算池子水位，镜头和检查都按水下来）
    deep: false,                              // true：整个场景都在水底，永远潜着，没有水面
    floor: -2.35,                             // 比这低的地面不铺
    thin: -1.75,                              // 比这低的地面片大一倍、少一半（隔着水看不出来）。没有水的场景设成 -99
    edges: { back: 'sink+fog', front: 'sink', left: 'sink', right: 'sink' }, // 四条边：sink 沉到水里，fog 化进雾里
    bake: [[-1.9, 5.1], [-1.9, 7.7], [-2.4, 1.0]], // 每一排算光的盒子从多低到多高（米）；树、烟囱比它高，超出去的部分就没有遮蔽
    dial: {},
    moods: [SKY.dawn, SKY.day, SKY.dusk, SKY.night], mood: 'day', moodLabel: '天光',
    wave: { amp: 1, from: -10 },              // amp 0 是一点浪都没有的静水；from：u 小于它的地方没有浪
    water: { clear: [2.3, .95, .80], pool: [.80, .26, .24], att: 1, mirror: 1, sunk: [.85, .30, .26], dim: [.9, .25, .2], beam: [.20, .50, .52] }, // sunk 水里的日光、dim 水里的天光，红绿蓝各多快变暗（茶色的水蓝光先没）；beam 水下光柱的颜色； // mirror 水面映天光乘几，洞里要小；clear 水面往下看，红绿蓝各多快变暗；pool 是池子的；att 水里的光衰减乘几
    biolum: false,                            // 夜里搅动水会不会发蓝光（只有海里才对）
    hover: [.44, -1.14],                      // 游泳时离底多高、最低到多低
    look: { h: 7.4, el: .64, elDive: .47, hDive: .74 },
    body: 'person', person: {},               // 'person' 或 'rov'
    words: {}, sound: [[320, .20, .085, .13], [1500, .05, .11, .045]], // [频率, 音量, 每秒起伏几次, 起伏多大]
    walkAt: null,                             // 测试走路时用哪几个 dial 值；不写就用 dial.start
    book: [0, 1, 2],                          // 手记本里三排的先后
    ui: {}, screen: null, power: null
  };
  Object.assign(CFG, d, o);
  CFG.edges = { ...d.edges, ...o.edges }; CFG.wave = { ...d.wave, ...o.wave }; CFG.water = { ...d.water, ...o.water }; CFG.look = { ...d.look, ...o.look };
  CFG.words = { squat: '蹲下看', stand: '站起来', near: '凑近看', away: '游开', dived: '潜下去了。往岸边游，水浅了自己会站起来。', open: '点一下就是碰。', walk: '点地面走路，走进水里能潜下去，点亮着名字的地方蹲下看，滚轮凑近，拖动转镜头', ...o.words };
  CFG.ui = { bg: '#2f5057', ink: '#ece6d2', dim: '#a8b8b4', hot: '#f0a860', pan: 'rgba(16,32,36,.82)', panel: '#10262b', line: '#294247', dark: '#132a2f', wait: '#8ea3a0', ...o.ui };
  // dial：0 到 1 的那根滑杆。sea(s) 是水面高度（米），不写就从 low 到 high；没有水就写 low: -9, high: -9
  const q = { label: '潮位', auto: '自己涨落', low: -.62, high: .52, period: 260, range: [.12, .92], start: .12, autoOn: true, rate: .12, text: null, ...o.dial }; q.sea ||= s => q.low + (q.high - q.low) * s; CFG.dial = q;
  if (CFG.deep) { q.sea = () => 40; q.low = q.high = 40; CFG.seaRows = [0, 1, 2]; CFG.water.att = o.water?.att ?? 0; if (!o.hover) CFG.hover = [.5, -99]; if (!o.thin) CFG.thin = -99; }
  CFG.moods = CFG.moods.map(m => ({ lamp: [0, 0, 0], lampR: 2.3, spot: 0, uv: 0, ...m })); if (!CFG.moods.some(m => m.id === CFG.mood)) CFG.mood = CFG.moods[0].id;
  return CFG;
}
