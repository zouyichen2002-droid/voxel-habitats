import { join } from '../../engine/coast.js'; import { zone } from '../base.js';
import * as A from './moss.js'; import * as B from './ice.js';
const Q = { ...A, ...B }, N = [['side', '山边的石头'], ['snow', '老雪坡'], ['red'], ['crack'], ['upper', '溪的上头'], ['worm'], ['fall', '冰坎']], M = [['moraine', '石头脊'], ['inside'], ['herd'], ['pedes'], ['brook'], ['cryo'], ['pond', '蓝水塘']], F = [['debris', '石头坡'], ['table'], ['dust', '灰尘带'], ['edge', '脏冰'], ['moulin'], ['clean', '干净的冰'], ['foot', '冰边']];
const mk = (L, r) => L.map(([id, name], k) => { const q = Q[id], z = q ? q.Z : zone(id, name, r, k, { spots: [] }); z.notes = q ? q.notes : []; z.life = q ? q.life : function* () {}; return z; });
join([mk(N, 0), mk(M, 1), mk(F, 2)], ['herd', 'pedes', 'brook', 'moulin']);
