import { join } from '../../engine/coast.js';
import { NOTES } from '../notes.js';
import flat from './flat.js';
import * as flatLife from '../life/flat.js';
import mats from './mats.js';
import * as matsLife from '../life/mats.js';
import dwarf from './dwarf.js';
import * as dwarfLife from '../life/dwarf.js';
import pond from './pond.js';
import * as pondLife from '../life/pond.js';
import peat from './peat.js';
import * as peatLife from '../life/peat.js';
import black from './black.js';
import * as blackLife from '../life/black.js';
import mixed from './mixed.js';
import * as mixedLife from '../life/mixed.js';
import mud from './mud.js';
import * as mudLife from '../life/mud.js';
import prop from './prop.js';
import * as propLife from '../life/prop.js';
import gap from './gap.js';
import * as gapLife from '../life/gap.js';
import creek from './creek.js';
import * as creekLife from '../life/creek.js';
import shafts from './shafts.js';
import * as shaftsLife from '../life/shafts.js';
import oyster from './oyster.js';
import * as oysterLife from '../life/oyster.js';
import edge from './edge.js';
import * as edgeLife from '../life/edge.js';
import jelly from './jelly.js';
import * as jellyLife from '../life/jelly.js';
import avra from './avra.js';
import * as avraLife from '../life/avra.js';
import wall from './wall.js';
import * as wallLife from '../life/wall.js';
import cave from './cave.js';
import * as caveLife from '../life/cave.js';
import hang from './hang.js';
import * as hangLife from '../life/hang.js';
import bottom from './bottom.js';
import * as bottomLife from '../life/bottom.js';
import grass from './grass.js';
import * as grassLife from '../life/grass.js';

const all = (z, l) => ({ ...z, life: l.life, notes: NOTES[z.id] });
// 三排，从里到外；每排七块，从最闷的一头到最通海的一头
join([
  [all(flat, flatLife), all(mats, matsLife), all(dwarf, dwarfLife), all(pond, pondLife), all(peat, peatLife), all(black, blackLife), all(mixed, mixedLife)],
  [all(mud, mudLife), all(prop, propLife), all(gap, gapLife), all(creek, creekLife), all(shafts, shaftsLife), all(oyster, oysterLife), all(edge, edgeLife)],
  [all(jelly, jellyLife), all(avra, avraLife), all(wall, wallLife), all(cave, caveLife), all(hang, hangLife), all(bottom, bottomLife), all(grass, grassLife)]
], 'flat mats dwarf pond peat black mixed mud prop gap creek shafts oyster edge jelly avra wall cave hang bottom grass'.split(' '));
