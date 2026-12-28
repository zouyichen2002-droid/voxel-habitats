// 手记的字：每一排写在 life/a.js、b.js、c.js 里，跟它们的舞台放在一起
import { NOTES as A } from './life/a.js'; import { NOTES as B } from './life/b.js'; import { NOTES as D } from './life/c.js';
export const NOTES = { ...A, ...B, ...D };
