import { setup, SKY, LAMP } from '../engine/cfg.js';
const deep = globalThis.process?.env.DEEP || globalThis.location?.hash?.includes('deep') || globalThis.location?.search?.includes('deep');
export default setup(deep ? { id: 'demo', name: '样板深海', deep: true, body: 'rov', start: 'a10', edges: { back: 'fog', front: 'fog', left: 'fog', right: 'fog' }, moods: [LAMP.head, LAMP.red, LAMP.uv, LAMP.off], mood: 'head', dial: { label: '喷发后', auto: '自己往前走', text: s => (s * 10).toFixed(1) + ' 年', start: .1, range: [0, 1], autoOn: false } }
  : { id: 'demo', name: '样板', start: 'a10', edges: { back: 'fog', front: 'sink', left: 'fog', right: 'fog' }, person: { helmet: [230, 120, 40] } });
