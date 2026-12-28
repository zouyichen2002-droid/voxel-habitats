import { join } from '../../engine/coast.js';
import { NOTES0 } from '../notes0.js'; import { NOTES1 } from '../notes1.js'; import { NOTES2 } from '../notes2.js';
import * as R0 from './high.js'; import * as R1 from './floor.js'; import * as R2 from './lake.js';
import * as L0 from '../life/high0.js'; import * as L1 from '../life/high1.js'; import * as L2 from '../life/floor0.js'; import * as L3 from '../life/floor1.js'; import * as L4 from '../life/lake0.js'; import * as L5 from '../life/lake1.js';
const Z = Object.fromEntries(Object.entries({ ...R0, ...R1, ...R2 }).filter(([, z]) => z.build)), LF = { ...L0, ...L1, ...L2, ...L3, ...L4, ...L5 }, N = { ...NOTES0, ...NOTES1, ...NOTES2 };
const ids = [['brine', 'cryo', 'cliff', 'snow', 'soil', 'sand', 'quartz'], ['blood', 'head', 'black', 'stream', 'oldbed', 'seal', 'moss'], ['halo', 'lid', 'moat', 'drift', 'lift', 'pinn', 'anox']];
for (const k in Z) { Z[k].notes = (N[k] || []).map(n => n.slice(0, 5)); Z[k].life = LF[k] || function* () {}; }
join(ids.map(r => r.map(k => Z[k])), ['blood', 'halo', 'head', 'brine', 'cryo', 'lid', 'stream', 'black', 'moat', 'cliff', 'drift', 'oldbed', 'lift', 'snow', 'seal', 'pinn', 'soil', 'sand', 'moss', 'anox', 'quartz']);
