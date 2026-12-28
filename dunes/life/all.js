// 写一块地要用到的东西都从这儿拿
export * from '../base.js'; export * from './tool.js'; export * from './kits.js'; export * from './cast.js';
export { diver, watertiger, snail, mite, moth, bat, raven, tadpole } from './beasts.js';
export { along as walk, padf, logp, needled, sprucelet, tufty } from './props.js';
import { XZ as X0, height as H0, C as C0 } from '../base.js'; export const hy = (L, u, b) => H0(...X0(u, C0(L.zone.k) + b)); // 这块地 (u, b) 那儿的地面多高
