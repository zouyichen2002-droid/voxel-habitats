import { join } from '../../engine/coast.js';
import * as Z from './all.js'; import { NOTES } from '../notes.js'; import { LIFE } from '../life/index.js'; import { deco } from '../life/tool.js'; import { tide } from '../base.js';
const rows = [[Z.spring, Z.leaf, Z.fallow, Z.pondz, Z.bank, Z.rack, Z.rapid], [Z.cold, Z.ez, Z.mirror, Z.ridge, Z.winter, Z.rice, Z.canalz], [Z.nook, Z.speck, Z.slice, Z.root, Z.crack, Z.low, Z.riverz]];
for (const z of rows.flat()) { z.notes = NOTES[z.id] || []; const f = LIFE[z.id]; z.life = function* (L) { const c = deco(L, z.spots[0].id, [z.spots[0].u, z.spots[0].v - z.c], () => { }); c.wide = 999; c.tick = tide; if (f) yield* f(L); }; }
join(rows, ['mirror', 'slice', 'root', 'low', 'e', 'pond', 'fallow', 'winter', 'ridge', 'rice', 'canal', 'cold', 'spring', 'leaf', 'nook', 'speck', 'crack', 'bank', 'rack', 'rapid', 'river']);
