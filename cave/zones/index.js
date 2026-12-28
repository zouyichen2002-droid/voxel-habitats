// 三排七列。每块地的地形在这个文件夹，动物和手记在 ../life/ 里同名的文件，手记的文字在 ../notes.js。
import { join } from '../../engine/coast.js';
import { NOTES } from '../notes.js';
const ROWS = [['mouth', 'twilight', 'guano', 'tour', 'gours', 'drip', 'column'], ['ponor', 'logjam', 'sandbar', 'mudbank', 'tiha', 'confluence', 'mystery'], ['sinkpool', 'cobble', 'sponge', 'shrimp', 'siphon', 'nursery', 'tubes']];
import mouth from './mouth.js'; import twilight from './twilight.js'; import guano from './guano.js'; import tour from './tour.js'; import gours from './gours.js'; import drip from './drip.js'; import column from './column.js';
import ponor from './ponor.js'; import logjam from './logjam.js'; import sandbar from './sandbar.js'; import mudbank from './mudbank.js'; import tiha from './tiha.js'; import confluence from './confluence.js'; import mystery from './mystery.js';
import sinkpool from './sinkpool.js'; import cobble from './cobble.js'; import sponge from './sponge.js'; import shrimp from './shrimp.js'; import siphon from './siphon.js'; import nursery from './nursery.js'; import tubes from './tubes.js';
import * as LIFE from '../life/index.js';
const Z = { mouth, twilight, guano, tour, gours, drip, column, ponor, logjam, sandbar, mudbank, tiha, confluence, mystery, sinkpool, cobble, sponge, shrimp, siphon, nursery, tubes };
for (const k in Z) { Z[k].notes = NOTES[k]; Z[k].life = LIFE[k] || function* () { }; }
join(ROWS.map(r => r.map(k => Z[k])), ROWS.flat());
