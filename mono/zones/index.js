// 三排七列。左到右：从淡到咸、从湿到干、从凉到烫。后到前：老岸线、水边、水下。
import { join } from '../../engine/coast.js';
import creek from './creek.js'; import * as creekL from '../life/creek.js';
import meadow from './meadow.js'; import * as meadowL from '../life/meadow.js';
import sage from './sage.js'; import * as sageL from '../life/sage.js';
import slot from './slot.js'; import * as slotL from '../life/slot.js';
import pumice from './pumice.js'; import * as pumiceL from '../life/pumice.js';
import dune from './dune.js'; import * as duneL from '../life/dune.js';
import playa from './playa.js'; import * as playaL from '../life/playa.js';
import delta from './delta.js'; import * as deltaL from '../life/delta.js';
import blocks from './blocks.js'; import * as blocksL from '../life/blocks.js';
import grove from './grove.js'; import * as groveL from '../life/grove.js';
import band from './band.js'; import * as bandL from '../life/band.js';
import sandtufa from './sandtufa.js'; import * as sandtufaL from '../life/sandtufa.js';
import mud from './mud.js'; import * as mudL from '../life/mud.js';
import hot from './hot.js'; import * as hotL from '../life/hot.js';
import lens from './lens.js'; import * as lensL from '../life/lens.js';
import drown from './drown.js'; import * as drownL from '../life/drown.js';
import vent from './vent.js'; import * as ventL from '../life/vent.js';
import nursery from './nursery.js'; import * as nurseryL from '../life/nursery.js';
import algae from './algae.js'; import * as algaeL from '../life/algae.js';
import shrimp from './shrimp.js'; import * as shrimpL from '../life/shrimp.js';
import deep from './deep.js'; import * as deepL from '../life/deep.js';
const Z = (z, l) => Object.assign(z, { notes: l.notes, life: l.life }, l.sound && { sound: l.sound });
join([
  [Z(creek, creekL), Z(meadow, meadowL), Z(sage, sageL), Z(slot, slotL), Z(pumice, pumiceL), Z(dune, duneL), Z(playa, playaL)],
  [Z(delta, deltaL), Z(blocks, blocksL), Z(grove, groveL), Z(band, bandL), Z(sandtufa, sandtufaL), Z(mud, mudL), Z(hot, hotL)],
  [Z(lens, lensL), Z(drown, drownL), Z(vent, ventL), Z(nursery, nurseryL), Z(algae, algaeL), Z(shrimp, shrimpL), Z(deep, deepL)]
], ['grove', 'band', 'shrimp', 'vent', 'blocks', 'hot', 'sandtufa', 'mud', 'delta', 'nursery', 'algae', 'deep', 'lens', 'drown', 'slot', 'playa', 'sage', 'meadow', 'creek', 'pumice', 'dune']);
