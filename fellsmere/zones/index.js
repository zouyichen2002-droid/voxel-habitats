import { join } from '../../engine/coast.js';
import * as dam_ from './dam.js';
import * as cove_ from './cove.js';
import * as slope_ from './slope.js';
import * as ledge_ from './ledge.js';
import * as woods_ from './woods.js';
import * as ditch_ from './ditch.js';
import * as inlet_ from './inlet.js';
import * as south_ from './south.js';
import * as fount_ from './fount.js';
import * as open_ from './open.js';
import * as tip_ from './tip.js';
import * as float_ from './float.js';
import * as basin_ from './basin.js';
import * as lawn_ from './lawn.js';
import * as road_ from './road.js';
import * as goose_ from './goose.js';
import * as stem_ from './stem.js';
import * as wall_ from './wall.js';
import * as step_ from './step.js';
import * as reed_ from './reed.js';
import * as stand_ from './stand.js';
const mk = L => L.map(q => { q.Z.notes = q.notes.map(n => n.slice(0, 5)); q.Z.life = q.life; return q.Z; });
join([mk([dam_, cove_, slope_, ledge_, woods_, ditch_, inlet_]), mk([south_, fount_, open_, tip_, stem_, basin_, stand_]), mk([road_, goose_, float_, wall_, step_, reed_, lawn_])], ['south']);

// 池塘和小路的形状来自 OpenStreetMap，照授权要写出处
if (typeof document !== 'undefined' && document.body) {
  const by = document.createElement('a');
  by.href = 'https://www.openstreetmap.org/copyright'; by.target = '_blank'; by.rel = 'noopener';
  by.textContent = '地图数据 © OpenStreetMap 贡献者';
  by.style.cssText = 'position:fixed;left:8px;bottom:6px;z-index:3;font-size:12px;color:#1c2733;opacity:.6;text-decoration:none';
  document.body.append(by);
}
