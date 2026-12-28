import { join } from '../../engine/coast.js';
import { NOTES0 } from '../notes0.js'; import { NOTES1 } from '../notes1.js'; import { NOTES2 } from '../notes2.js';
import * as A from './row0.js'; import * as B from './row1.js'; import * as D from './row2.js';
import { LIFE0 } from '../life/row0.js'; import { LIFE1 } from '../life/row1.js'; import { LIFE2 } from '../life/row2.js';
import { deco } from '../life/tool.js'; import { face } from '../life/face.js'; import { tide } from '../base.js';
const rows = [[A.fern, A.alderz, A.stumps, A.bank, A.hollow, A.shoulder, A.wood], [B.inlet, B.sedgez, B.frog, B.raft, B.snagz, B.damz, B.trickle], [D.delta, D.weed, D.lily, D.lodge, D.muck, D.core, D.riffle]], NOTES = { ...NOTES0, ...NOTES1, ...NOTES2 }, LIFE = { ...LIFE0, ...LIFE1, ...LIFE2 };
for (const z of rows.flat()) { z.notes = NOTES[z.id]; const f = LIFE[z.id]; z.life = function* (L) { const c = deco(L, z.spots[0].id, [z.spots[0].u, z.spots[0].v - z.c], () => { }); c.wide = 999; c.tick = tide; if (z.R[0] > 0) face(L, z); if (f) yield* f(L); }; }
join(rows, ['lily', 'lodge', 'core', 'muck', 'weed', 'raft', 'snag', 'dam', 'frog', 'sedge', 'trickle', 'riffle', 'delta', 'inlet', 'hollow', 'stumps', 'bank', 'shoulder', 'alder', 'fern', 'wood']);
