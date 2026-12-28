// 每条手记怎么做出来。做法都登记在 life/tool.js 的 META 里（点一下、停住、来回拨、手拿开等、夹过去、拉、拨日子、量两处……），
// 这里照着它做一遍：先在日子或天光不对的时候做、再只做一半，都不该记下；最后做完整，才该记下。
import { play } from './life/tool.js';
export default new Proxy({}, { get: (_, k) => typeof k === 'string' ? S => play(S, k) : undefined });
export const WHERE = {};
