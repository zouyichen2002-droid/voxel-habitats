// 五处各自的天光。露天的三处用方块版潮池那种明亮的白天；洞里和深海没有天光，只把颜色提亮
const day = { bg: '#dcebec', sun: [4.3, 3.75, 2.95], sky: [.62, .76, .86], gnd: [.30, .28, .24], hor: [.80, .92, .95] };
const dawn = { bg: '#ecdfd6', sun: [3.3, 2.35, 1.75], sky: [.58, .62, .70], gnd: [.26, .23, .22], hor: [1.0, .84, .76] };
const dusk = { bg: '#a893a8', sun: [3.7, 1.75, 1.0], sky: [.44, .44, .66], gnd: [.20, .18, .24], hor: [1.5, .82, .60] };
const night = { bg: '#16213a', sun: [.46, .66, 1.05], sky: [.13, .19, .32], gnd: [.05, .06, .09] };
export const LOOKS = {
  mangrove: { joy: 1, moods: { dawn, day: { ...day, bg: '#d9ebe4' }, dusk, night } },
  bog: { joy: 1, moods: { dawn, day: { ...day, bg: '#e6ebdc' }, dusk, night } },
  mono: { joy: 1, moods: { dawn, day, dusk, night } },
  fens: { joy: 1, moods: { dawn, day: { ...day, bg: '#dfebe0' }, dusk, night } },
  cave: { joy: .75, moods: {} }, vent: { joy: .85, moods: {} }, demo: { joy: 1, moods: { dawn, day, dusk, night } }
};
