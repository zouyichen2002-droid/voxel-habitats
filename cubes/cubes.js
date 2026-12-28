// 纯方块版自己的设置：天光、水色、镜头、说明文字
import { CFG } from '../engine/cfg.js'; import { cube } from './settings.js'; import { reword } from './words.js'; import { SPOTS, ZONES } from '../engine/coast.js'; import { LOOKS } from '../voxel/looks.js'; import { LOOK } from '../voxel/look.js';
const Q = cube(CFG), dark = CFG.dark = !!Q.dark, look = LOOKS[CFG.id] || { joy: Q.joy ?? (dark ? .8 : 1), moods: dark ? {} : Object.fromEntries(Object.entries(LOOKS.demo.moods).map(([k, m]) => [k, { ...m, ...Q.moods?.[k] }])) };
Object.assign(LOOK, look, { az: .36, near: .2 }); if (CFG.cube) for (const e in CFG.edges) CFG.edges[e] = 'fog'; CFG.edges.front = 'fog'; // 四条边都不往下沉，水一直铺到切口
// 水比真的清、比真的蓝，隔着水面才看得见底下
CFG.water.tint = [.62, 1.06, 1.24]; CFG.water.k = .6; if (Q.water) { const { deep, ...w } = Q.water; Object.assign(CFG.water, w); if (w.clear) CFG.water.pool = w.clear; if (deep) for (const m of CFG.moods) m.deep = deep.map(v => v * (dark ? 1 : m.id === 'night' ? .16 : m.id === 'day' ? 1 : .7)); }
for (const p of SPOTS) if (p.el >= .42) p.el = .86;
if (!CFG.cube) for (const z of ZONES) for (const n of z.notes) n[2] = reword(n[2]); // 老场景的提示里有人在走
const own = CFG.cube?.words; Object.assign(CFG.words, { open: CFG.deep ? '机械手碰一下，停着不动就是探头。' : '手指碰碰看。', near: '凑近看', squat: '凑近看', stand: '退回去', away: '退回去', ...own });
CFG.look = { ...CFG.look, h: 5.4, el: .90, elDive: .90, hDive: 1 };
