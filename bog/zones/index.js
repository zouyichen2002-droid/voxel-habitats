import { join } from '../../engine/coast.js';
import { NOTES } from '../notes.js';
const ids = [['lagg', 'larch', 'spruce', 'snag', 'core', 'frost', 'orchid'], ['sedge', 'heath', 'hummock', 'sundew', 'cranberry', 'pitcher', 'jar'], ['lilies', 'edge', 'under', 'bladder', 'nymph', 'logs', 'deep']];
import lagg from './lagg.js'; import larch from './larch.js'; import spruce from './spruce.js'; import snag from './snag.js'; import core from './core.js'; import frost from './frost.js'; import orchid from './orchid.js';
import sedge from './sedge.js'; import heath from './heath.js'; import hummock from './hummock.js'; import sundew from './sundew.js'; import cranberry from './cranberry.js'; import pitcher from './pitcher.js'; import jar from './jar.js';
import lilies from './lilies.js'; import edge from './edge.js'; import under from './under.js'; import bladder from './bladder.js'; import nymph from './nymph.js'; import logs from './logs.js'; import deep from './deep.js';
import * as life from '../life/index.js';
const Z = { lagg, larch, spruce, snag, core, frost, orchid, sedge, heath, hummock, sundew, cranberry, pitcher, jar, lilies, edge, under, bladder, nymph, logs, deep };
for (const k in Z) { Z[k].notes = NOTES[k].map(n => n.slice(0, 5)); Z[k].life = life[k] || function* () { }; }
join(ids.map(r => r.map(k => Z[k])), ['hummock', 'jar', 'pitcher', 'sundew', 'heath', 'sedge', 'cranberry', 'core', 'spruce', 'larch', 'frost', 'snag', 'lagg', 'orchid', 'under', 'edge', 'bladder', 'nymph', 'logs', 'lilies', 'deep']);
