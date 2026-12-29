// 每条手记怎么做出来，登记在 life/tool.js 的 META 里，这里照着做一遍：先做错、再做一半，都不该记下；最后做完整，才该记下。
import { play } from './life/tool.js';
export default new Proxy({}, { get: (_, k) => typeof k === 'string' ? S => play(S, k) : undefined });
export const WHERE = {};
