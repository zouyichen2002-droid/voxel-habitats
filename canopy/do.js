// 每条手记怎么做，都登记在 life/tool.js 的 META 里。这里照着做一遍：先在干湿或天光不对的时候做、再只做一半，都不该记下；最后做完整，才该记下。
import { play } from './life/tool.js';
export default new Proxy({}, { get: (_, k) => typeof k === 'string' ? S => play(S, k) : undefined });
export const WHERE = {};
