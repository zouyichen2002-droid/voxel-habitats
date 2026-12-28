// 滑杆：稻子的一年，从十二月一日走到十一月三十日。数字卡在十五分之一和五十分之一的格子上，因为方块按这两种格子记「什么时候在」
const ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], doy = (m, d) => { let n = d; for (let i = 0; i < (m === 12 ? -1 : m - 1); i++) n += ML[i]; return m === 12 ? d - 31 : n; };
// [滑杆, 离元旦第几天]
const P = [[0, doy(12, 1)], [.2, doy(2, 28)], [.2667, doy(4, 20)], [.36, doy(5, 15)], [.5333, doy(6, 15)], [.62, doy(7, 5)], [.7, doy(8, 8)], [.8, doy(9, 5)], [.8667, doy(9, 28)], [.9333, doy(11, 1)], [1, doy(11, 30)]];
const walk = (x, a, b) => { for (let i = 1; i < P.length; i++) if (x <= P[i][a]) { const p = P[i - 1], q = P[i]; return p[b] + (q[b] - p[b]) * (x - p[a]) / (q[a] - p[a]); } return P[P.length - 1][b]; };
export const D = (month, day = 1) => walk(doy(month, day), 1, 0);
export const START = .40, MUD = .2667, SET = .36, DRY = [.54, .62], GOLD = .8, CUT = .8667;
// 田里的水有多深（米）：wet 冬天也泡着的田，dry 冬天放干的田。0 就是没有水
const line = Q => s => { for (let i = 1; i < Q.length; i++) if (s <= Q[i][0]) { const [a, b] = Q[i - 1], [c, d] = Q[i]; return b + (d - b) * (s - a) / (c - a || 1); } return Q[Q.length - 1][1]; };
export const DEEP = {
  wet: line([[0, .12], [.2, .12], [.25, .09], [.29, .13], [.36, .13], [.40, .12], [.52, .12], [.545, 0], [.62, 0], [.64, .12], [.79, .12], [.81, 0], [.91, 0], [.945, .12], [1, .12]]),
  dry: line([[0, 0], [.2667, 0], [.29, .13], [.36, .13], [.40, .12], [.52, .12], [.545, 0], [.62, 0], [.64, .12], [.79, .12], [.81, 0], [1, 0]]),
  pond: line([[0, 0], [.2667, .02], [.30, -.14], [.52, -.05], [.62, -.02], [.66, -.18], [.80, -.10], [1, 0]])
};
const TEN = ['上旬', '中旬', '下旬'], CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
export const date = s => { let n = Math.round(walk(s, 0, 1)); if (n < 1) return `十二月${TEN[Math.min(2, (n + 30) / 10 | 0)]}`; let m = 0; while (n > ML[m]) n -= ML[m++]; return `${CN[m]}月${TEN[Math.min(2, (n - 1) / 10 | 0)]}`; };
export const what = s => s < .2 ? '冬水田' : s < MUD ? '等着开耕' : s < SET ? '灌水耙田' : s < .46 ? '刚插完秧' : s < .5333 ? '分蘖' : s < .63 ? '中干，放水晒田' : s < .70 ? '长高了' : s < GOLD ? '抽穗灌浆' : s < CUT ? '黄了' : s < .9333 ? '割完了' : '又泡上水';
export const text = s => `${date(s)}，${what(s)}`;
export const fens = x => walk(74 + 265 * x, 1, 0); // 借来的灌木原来按三月到十二月记，换成这里的日子
