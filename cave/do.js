// 每条手记怎么做出来。大多数写在做它的那样东西旁边（tools.js 里的 L.how），这里只是照着做一遍。
import { NOTES } from './notes.js';
export default Object.fromEntries(Object.values(NOTES).flat().map(([k]) => [k, S => { const f = S.life.L.how[k]; if (!f) throw '还没有写怎么做'; f(S); }]));
