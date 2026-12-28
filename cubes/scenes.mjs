// 有哪些场景：带 config.js 和 zones/index.js 的文件夹都算，样板 demo 除外。老的六处排在前面
import { readdirSync, existsSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), first = ['mangrove', 'bog', 'cave', 'vent', 'mono', 'fens'];
export const ALL = [...first, ...readdirSync(root).filter(s => !first.includes(s) && s !== 'demo' && existsSync(path.join(root, s, 'config.js')) && existsSync(path.join(root, s, 'zones/index.js'))).sort()];
