// 纯方块版自己的设置：天光、水色、镜头、说明文字
import { CFG } from '../engine/cfg.js'; import { reword } from './words.js'; import { SPOTS, ZONES } from '../engine/coast.js'; import { LOOKS } from '../voxel/looks.js'; import { LOOK } from '../voxel/look.js';
const id = CFG.id, dark = id === 'cave' || id === 'vent'; Object.assign(LOOK, LOOKS[id], { az: .36, near: .2 }); CFG.dark = dark; CFG.edges.front = 'fog'; // 前面那条边不往下沉，水一直铺到切口
// 水比真的清、比真的蓝，隔着水面才看得见底下。deep：深处的颜色；tint：水面偏向什么颜色；k：偏多少
const blue = [.62, 1.06, 1.24], W = {
  fens: { deep: [.070, .235, .37], clear: [1.15, .50, .46], tint: [.50, 1.06, 1.36], k: .80, att: .4 },
  mangrove: { deep: [.06, .27, .29], clear: [1.1, .38, .42], tint: [.52, 1.12, 1.16], k: .66, att: .4, dye: .05 },
  bog: { deep: [.040, .060, .090], clear: [1.0, 1.0, 1.15], tint: [.66, .90, 1.16], k: .66, att: .35 },
  mono: { deep: [.07, .26, .32], clear: [1.1, .38, .40], tint: [.58, 1.10, 1.20], k: .62, att: .4 },
  cave: { deep: [.012, .055, .075], clear: [.8, .32, .28], tint: [.56, 1.02, 1.26], k: .6, att: .4 }
}[id];
CFG.water.tint = blue; CFG.water.k = .6; if (W) { const { deep, ...w } = W; Object.assign(CFG.water, w, { pool: w.clear }); for (const m of CFG.moods) m.deep = deep.map(v => v * (dark ? 1 : m.id === 'night' ? .16 : m.id === 'day' ? 1 : .7)); }
for (const p of SPOTS) if (p.el >= .42) p.el = .86;
for (const z of ZONES) for (const n of z.notes) n[2] = reword(n[2]);
Object.assign(CFG.words, { open: CFG.deep ? '机械手碰一下，停着不动就是探头。' : '手指碰碰看。', near: '凑近看', squat: '凑近看', stand: '退回去', away: '退回去' });
CFG.look = { ...CFG.look, h: 5.4, el: .90, elDive: .90, hDive: 1 };
