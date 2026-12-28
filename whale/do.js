// 每条手记照着做一遍，测试用。做法记在 life/tool.js 的 META 里，这里不用一条条写。
import { play } from './life/tool.js';
export default new Proxy({}, { get: (_, k) => typeof k === 'string' ? S => play(S, k) : undefined });
export const WHERE = {};
