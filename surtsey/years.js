// 年份滑杆：0 是 1963 年 11 月，1 是 2025 年。前面几年事情多，拉得长一些。这里只有数，config.js 也要用
export const T = [[0, 1963.87], [.10, 1965], [.20, 1967.5], [.333, 1975], [.467, 1985], [.60, 1995], [.78, 2008], [.93, 2020], [1, 2025.5]];
const walk = (P, a, b, x) => { for (let i = 1; i < P.length; i++) if (x <= P[i][a] || i === P.length - 1) { const p = P[i - 1], q = P[i], t = Math.min(1, Math.max(0, (x - p[a]) / (q[a] - p[a]))); return p[b] + (q[b] - p[b]) * t; } };
export const year = s => walk(T, 0, 1, s), at = y => +walk(T, 1, 0, y).toFixed(4); // year(滑杆) 是哪一年；at(年) 是滑杆上的哪儿，画东西用 w.when(at(1998))
export const step = y => Math.max(1, Math.round(at(y) * 15)) / 15; // 消失的时候按十五分之一取整，铺满一大片的东西用它
export const START = at(2020);
export const text = s => { const y = year(s), n = Math.floor(y); return (s >= .999 ? 2025 : n) + ' 年，' + (y < 1964.25 ? '还在喷' : y < 1965.8 ? '熔岩往海里流' : y < 1966.6 ? '西口停了' : y < 1967.45 ? '东口又流熔岩' : y < 1972 ? '刚安静下来' : y < 1984.8 ? '海浪在啃岛' : y < 1990 ? '海鸥来了' : y < 2003 ? '绿地在扩开' : y < 2015 ? '草长密了' : '岛只剩一半大'); };
