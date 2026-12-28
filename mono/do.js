// 每条手记怎么做出来。[u, v] 都是场景里的坐标
import { dialOf } from './config.js';
import { height } from '../engine/coast.js';
const at = (S, u, v) => S.XZ(u, v), c0 = S => S.z.c;
const hold = (S, u, v, t) => S.hold(...at(S, u, v), t), drag = (S, a, b, t) => S.drag(at(S, ...a), at(S, ...b), t);
const lens = (S, k, a, b) => { const c = S.one(k); return at(S, ...c.aim(a, b, S.E.me.focus.rim)); };
const see = (S, k, a, b, t = .3) => { S.hold(...lens(S, k, a, b), t); return S.one(k); };
// 在圆玻璃上来回扫一遍；top 是扫到多高为止
const sweepLens = (S, k, R = .2, top = R, st = .06) => { for (let y = -R, i = 0; y <= top + .001; y += st, i++) { const w = Math.sqrt(Math.max(0, R * R - y * y)) + .01, s = i % 2 ? 1 : -1; S.drag(lens(S, k, -w * s, y), lens(S, k, w * s, y), .7); } };
const tapAt = (S, k, a, b) => S.poke(see(S, k, a, b));
// 手指在屏幕上正对着 c 时，落在 rim 那个平面上的哪一点
const onto = (S, c) => { const p = S.E.me.focus, [u, v] = S.UV(c.x, c.z); return at(S, u + (p.rim - c.y - (c.h || 0)) / Math.tan(p.el), v); };
const track = (S, c, t, stop) => { for (let i = 0; i < t * 30 && !stop?.(); i++) S.point(...onto(S, typeof c === 'function' ? c() : c)); };
const rub = (S, c, t, r = .1) => { for (let i = 0; i < t * 30; i++) { const [x, z] = onto(S, c); S.point(x + Math.sin(i * .7) * r, z + Math.cos(i * .5) * r); } };
export const WHERE = {};
export default {
  /* 塔林 */
  swimtower(S) { const C = c0(S); S.stand(2.2, C + .5); S.stand(1.5, C - 2.9); S.stand(-2.2, C - .6); S.not('swimtower', '现在是干的，不该记'); S.dial(0); S.stand(2.2, C + .5); S.stand(1.5, C - 2.9); S.not('swimtower', '还没游完'); S.stand(-2.2, C - .6); },
  pipe(S) { S.crouch('pipe'); const c = S.one('tubelight'); S.hold(c.x, c.z, .8); S.not('pipe', '光还没照到底'); S.hold(c.x, c.z, 1.4); },
  foot(S) { S.crouch('seep'); const c = S.one('spring'); hold(S, c.u, c.v, 1.5); S.not('foot', '还没量过湖水'); hold(S, c.u - .1, c.v + .7, .5); drag(S, [c.u - .1, c.v + .7], [c.u, c.v], .8); hold(S, c.u, c.v, 1.4); },
  stopped(S) { S.crouch('flank'); const c = S.one('powder'); S.dial(0); S.stir(c, 3, .1); S.not('stopped', '还泡在水里'); S.dial(1); S.crouch('flank'); S.stir(c, 3, .1); },
  swallow(S) { S.crouch('holes'); S.run(10); S.not('swallow', '还不是清晨'); S.mood('dawn'); S.run(4); S.not('swallow', '还没飞回去'); S.until('swallow', 12); },
  osprey(S) { S.crouch('nest'); S.run(3); S.not('osprey', '还没落下来'); S.until('osprey', 6); },
  thinolite(S) { S.crouch('old'); const a = S.all('thino'), c = a[0]; drag(S, [c.u, c0(S) + 4.6 - .4], [c.u, c0(S) + 4.6 + .1], 1); S.not('thinolite', '才摸了几根'); drag(S, [c.u, c0(S) + 4.6 - .4], [c.u, c0(S) + 4.6 + .45], 2); },
  /* 黑带 */
  part(S) { const C = c0(S); S.stand(2.7, C - 1.4); S.run(4); S.not('part', '站着没走'); for (let v = -1.4; v < 2.6; v += .8) S.stand(2.75, C + v); },
  walkdown(S) { S.crouch('step'); S.run(20); S.not('walkdown', '没跟着'); const c = S.all('walker')[0]; S.poke(c); S.run(3); track(S, c, 20, () => S.got.has('walkdown')); },
  goggles(S) { S.crouch('step'); const c = S.one('goggles'); for (let i = 0; i < 600 && !S.all('walker').some(q => q.sub2); i++) S.frame(); S.poke(c); S.not('goggles', '还没看清'); S.run(3); },
  bowls(S) { S.crouch('bowls'); S.poke(S.one('bowlfresh')); S.run(2); S.not('bowls', '才看了一碗'); S.poke(S.one('bowlbrineb')); S.run(4); },
  oil(S) { S.crouch('bowls'); const c = S.one('oil'); S.poke(c); S.poke(c); S.run(3); S.not('oil', '还没捞起来'); S.poke(c); S.run(2); },
  windrow(S) { S.crouch('windrow'); S.poke(S.one('husks')); S.run(1); S.not('windrow', '刚捧起来'); S.run(4); },
  kootsabe(S) { S.crouch('tray'); const c = S.one('tray'); S.poke(c); S.run(2); S.not('kootsabe', '还没搓'); rub(S, c, 4); },
  beachwolf(S) { S.crouch('dark'); S.run(1); S.mood('night'); const a = S.all('wolf'); track(S, a[0], .8); S.not('beachwolf', '才照到一只'); track(S, a[1], .8); track(S, a[2], .8); },
  /* 浮石阵 */
  budge(S) { S.crouch('bigrock'); const c = S.one('heavy'); rub(S, c, .8, .12); S.not('budge', '才推了一下'); rub(S, c, 3, .12); },
  drift(S) { S.crouch('raft'); S.poke(S.one('floatstone')); S.run(3); S.not('drift', '还在漂'); S.run(5); },
  onelevel(S) { const C = c0(S); S.stand(1.75, C - 5.4); S.stand(1.55, C - 3.6); S.not('onelevel', '才走了一半'); S.stand(1.55, C + .1); S.stand(1.75, C + 2); S.stand(1.75, C + 5); },
  sunken(S) { const C = c0(S), w = () => { S.stand(3.4, C + .1); S.stand(4.4, C + .6); S.stand(5.6, C - .2); }; w(); S.not('sunken', '今天没淹着'); S.dial(0); w(); },
  coat(S) { S.crouch('crusted'); S.poke(S.one('uppart')); S.not('coat', '只敲了一截'); S.poke(S.one('lowpart')); },
  underside(S) { S.crouch('beneath'); const c = S.one('underlens'); S.dial(.47); rub(S, c, 4, .16); S.not('underside', '水没淹着石头脚'); S.dial(1); S.crouch('beneath'); for (let y = -.18; y <= .18; y += .05) S.drag(lens(S, 'underlens', -.2, y), lens(S, 'underlens', .2, y), .5); },
  pioneer(S) { S.crouch('patch'); S.dial(dialOf(1981)); S.run(2); S.not('pioneer', '没从头看'); S.dial(dialOf(1960)); S.run(1); S.slide(dialOf(1960), dialOf(1981), 4); S.run(2); },
  /* 沙塔 */
  sweep(S) { S.crouch('dig'); const c = S.one('buried'); rub(S, c, 1.5); S.not('sweep', '才拨开一点'); rub(S, c, 4); },
  upbranch(S) { S.crouch('forks'); S.poke(S.one('rootbit')); S.run(3); S.not('upbranch', '才看了一样'); S.poke(S.one('tubebit')); S.run(3); },
  grain(S) { S.crouch('forks'); S.poke(S.one('grainlens')); S.run(.5); S.not('grain', '还没对清楚'); S.run(2.5); },
  capstone(S) { S.crouch('cap'); S.poke(S.one('caprock')); S.run(1); S.not('capstone', '还没看塌了的'); S.poke(S.one('fallen')); },
  tank(S) { S.crouch('tank'); S.poke(S.one('tank')); S.run(4); S.not('tank', '还没长成'); S.run(5); },
  fragile(S) { S.crouch('thin'); S.poke(S.one('flake')); S.run(3); },
  unearth(S) { S.crouch('town'); S.dial(1); S.run(2); S.not('unearth', '没从头看'); S.dial(0); S.run(1); S.slide(0, dialOf(1982), 4); S.run(2); },
  /* 老湖底 */
  eightworms(S) { S.crouch('spoon'); sweepLens(S, 'worms8', .22, .1); S.not('eightworms', '才推了半边'); sweepLens(S, 'worms8', .22); },
  threesex(S) { S.crouch('scope'); tapAt(S, 'sexes', -.10, .10); tapAt(S, 'sexes', .07, -.03); S.not('threesex', '才找到两条'); tapAt(S, 'sexes', -.07, -.13); },
  livebirth(S) { S.crouch('scope'); see(S, 'sexes', .07, -.03, 2); S.not('livebirth', '还没生'); see(S, 'sexes', .07, -.03, 7); },
  arsenic(S) { S.crouch('scope'); tapAt(S, 'drops', -.11, 0); S.run(6); S.not('arsenic', '只点了一滴'); tapAt(S, 'drops', .11, 0); S.run(7); },
  blackmud(S) { S.crouch('black'); S.poke(S.one('finger')); S.run(4); },
  bridge(S) { const C = c0(S), w = () => { S.stand(1.8, C + 2.7); S.stand(3.9, C + 2.2); S.stand(6.3, C + 1.75); }; w(); S.not('bridge', '今天的湖面太高，走不过去'); S.dial(dialOf(1979)); w(); },
  gfaj(S) { S.crouch('tubes3'); const a = S.all('vial'); S.poke(a[0]); S.poke(a[1]); S.run(6); S.not('gfaj', '还有一支没摇'); S.poke(a[2]); S.run(6); },
  retract(S) { S.crouch('paper'); const c = S.one('folder'); S.poke(c); S.poke(c); S.poke(c); S.run(3); S.not('retract', '还没翻到底'); S.poke(c); S.run(3); },
  /* 卤虫群 */
  cloud(S) { S.crouch('cloud'); const c = S.one('swarmcloud'); track(S, c, 1); S.not('cloud', '才伸进去一下'); track(S, c, 3); },
  yearcrank(S) { S.crouch('winch'); const c = S.one('mcrank'); rub(S, c, 1.5, .12); S.not('yearcrank', '才摇了几个月'); rub(S, c, 14, .12); },
  secchi(S) { S.crouch('buoy'); const c = S.one('disk'), t = S.all('monthtag').find(q => q.pid === 'buoy'), down = () => { for (let i = 0; i < 300; i++) S.point(...onto(S, c)); (S.away(), S.run(2.5)); }; down(); S.not('secchi', '才放了一回'); S.poke(t); down(); },
  pico(S) { S.crouch('drops'); const t = S.all('monthtag').find(q => q.pid === 'drops'); S.poke(S.one('picolens')); S.run(3); S.not('pico', '夏天的水太清'); S.poke(t); S.poke(t); S.poke(S.one('picolens')); S.run(3); },
  broodpouch(S) { S.crouch('drops'); const t = S.all('monthtag').find(q => q.pid === 'drops'); see(S, 'pouchlens', .04, -.05, 2.5); S.not('broodpouch', '才看了夏天'); S.poke(t); see(S, 'pouchlens', .04, -.05, 2.5); },
  saltybrood(S) { S.crouch('brines'); const a = S.all('brinejar'); S.poke(a[0]); S.poke(a[1]); S.not('saltybrood', '还有一瓶没看'); S.poke(a[2]); },
  pee(S) { S.crouch('drops'); see(S, 'peelens', 0, -.1, 2); S.not('pee', '才看了一会儿'); see(S, 'peelens', 0, -.1, 5); },
  grebe(S) { S.crouch('autumn'); S.run(9); S.not('grebe', '夏天它没来'); S.poke(S.all('monthtag').find(q => q.pid === 'autumn')); (S.away(), S.run(1)); S.run(9); S.not('grebe', '还不是傍晚'); S.mood('dusk'); (S.away(), S.run(1)); S.until('grebe', 12); },
  /* 湖底的泉 */
  shimmer(S) { S.crouch('mouth'); const p = S.E.me.focus; hold(S, p.u + .5, p.v, 1); S.not('shimmer', '手不在口子上'); hold(S, p.u, p.v, 3); },
  film(S) { S.crouch('mouth'); sweepLens(S, 'filmlens', .18, -.06); S.not('film', '才照了一半'); sweepLens(S, 'filmlens', .18); },
  whitetip(S) { S.crouch('whitetop'); S.stir(S.one('frost'), 5, .15); S.not('whitetip', '手一直在搅'); S.away(); S.run(9); },
  missing(S) { S.crouch('mixing'); S.poke(S.one('lakedrop')); S.run(3); S.not('missing', '还没滴泉水'); S.poke(S.one('springdrop')); S.run(5); },
  ikaite(S) { S.crouch('cold'); S.poke(S.one('icejar')); S.run(3); S.not('ikaite', '还没长出来'); S.run(4); },
  melt(S) { S.crouch('cold'); const c = S.one('icejar'); track(S, c, 5); S.not('melt', '还没有晶体'); if (!c.on) S.poke(c); S.run(7); track(S, c, 5); },
  coatbottle(S) { S.crouch('seabed'); const c = S.one('sunkbottle'); S.poke(c); S.run(1); S.poke(c); S.run(2); S.not('coatbottle', '一年都没过'); S.slide(1, .8, 3); S.crouch('seabed'); S.poke(c); S.run(3); },
  /* 幼虫石 */
  turnover(S) { S.crouch('flip'); const c = S.one('flipstone'); S.poke(c); S.run(3); S.not('turnover', '还没放回去'); S.poke(c); S.run(2.5); },
  quadrats(S) { S.crouch('quads'); const a = S.all('quad'); for (const c of a.slice(0, 3)) S.poke(c); S.not('quadrats', '还差一只框'); S.poke(a[3]); },
  eggs(S) { S.crouch('eggs'); sweepLens(S, 'egglens', .18, -.08); S.not('eggs', '才找到一两粒'); sweepLens(S, 'egglens', .19); },
  limegland(S) { S.crouch('eggs'); S.poke(S.one('limelens')); S.run(1); S.not('limegland', '还没看清'); S.run(3); },
  hatch(S) { S.crouch('hatch'); S.stir(S.one('ripe'), 5, .12); S.not('hatch', '手指一直在动'); S.away(); S.run(7); S.until('hatch', 6); },
  deeper(S) { const C = c0(S); S.crouch('ropeline'); drag(S, [14.6, C + 1.4], [16.4, C + 1.4], 2); S.not('deeper', '还没到底'); drag(S, [16.4, C + 1.4], [18.4, C + 1.4], 2); hold(S, 18.4, C + 1.4, .5); },
  threesizes(S) { S.crouch('saltjars'); const a = S.all('pupajar'); S.poke(a[0]); S.poke(a[1]); S.not('threesizes', '还有一瓶'); S.poke(a[2]); },
  /* 藻毯和绿球 */
  ball(S) { S.crouch('greenballs'); S.poke(S.all('ballroll')[0]); S.run(1); S.not('ball', '还在滚'); S.run(2.5); },
  inside(S) { S.crouch('greenballs'); S.poke(S.one('halfball')); S.run(3); },
  floc(S) { S.crouch('flocmud'); S.poke(S.one('flocpoke')); S.run(2); S.not('floc', '还没落下来'); S.run(4); },
  tracks(S) { S.crouch('grazed'); S.run(4); S.not('tracks', '才走了一小段'); S.run(7); },
  menu(S) { S.crouch('grazed'); S.poke(S.one('foodbrown')); S.run(6); S.not('menu', '只放了一样'); S.poke(S.one('foodgreen')); S.run(20); },
  tanks(S) { S.crouch('fourtanks'); const a = S.all('algtank'); for (const c of a.slice(0, 3)) S.poke(c); S.not('tanks', '还有一箱'); S.poke(a[3]); },
  darkball(S) { S.crouch('algbench'); const c = S.one('nball'); track(S, c, 3); S.not('darkball', '手还没拿开'); S.away(); S.run(2.5); },
  rosette(S) { S.crouch('algbench'); const c = S.one('rosettelens'); see(S, 'rosettelens', -.2, -.2, 1); S.not('rosette', '没跟住'); for (let i = 0; i < 260 && !S.got.has('rosette'); i++) { const t = S.E.t * .55; let b = [.13 * Math.cos(t) + .04 * Math.sin(t * 2.7), .11 * Math.sin(t * 1.3)]; const f = Math.min(1, i / 100); const s = f < .3 ? 0 : (f - .3) / .7; b = b.map(v => v * (1 - s * s * (3 - 2 * s))); S.point(...lens(S, 'rosettelens', ...b)); } },
  /* 没有氧气的深水 */
  rope(S) { S.crouch('cutwall'); const c = S.one('o2lamp'); track(S, c, 2.5); S.not('rope', '灯还亮着'); track(S, c, 4); },
  bottles(S) { S.crouch('rack'); const a = S.all('samplejar'); S.poke(a[4]); S.run(1); for (const i of [0, 1, 2, 3, 4]) { S.poke(a[i]); S.run(1.5); } S.not('bottles', '还没拔塞子'); S.poke(a[4]); S.run(2.5); },
  sink(S) { S.crouch('eggmud'); S.poke(S.one('pinch')); S.run(1); S.not('sink', '还没落到底'); S.run(3); },
  ninety(S) { S.crouch('eggmud'); S.poke(S.one('eggwarm')); S.run(4); S.not('ninety', '只试了一撮'); S.poke(S.one('eggcold')); S.run(8); },
  mudlamp(S) { S.crouch('mudlamp'); const a = S.all('wire'); S.poke(a[0]); S.run(4); S.not('mudlamp', '只接了一根'); S.poke(a[1]); S.run(3); },
  lidoff(S) { S.crouch('lid'); const c = S.one('lidplate'); rub(S, c, 3, .15); S.not('lidoff', '今年还盖着'); S.dial(dialOf(1988.9)); S.crouch('lid'); rub(S, c, 3, .15); S.away(); S.run(7); },
  virus(S) { S.crouch('inward'); const c = S.one('zoomlens'); for (let i = 0; i < 3; i++) { S.poke(c); S.run(.5); } S.run(2); S.not('virus', '还没拧到头'); S.poke(c); S.run(2); },
  relay(S) { S.crouch('inward'); S.poke(S.one('deepdrop')); S.run(5); S.not('relay', '还缺一样'); S.poke(S.one('sulfdrop')); S.run(5); },
  /* 红膜热泉 */
  probe(S) { const C = c0(S); S.crouch('greenpool'); hold(S, 1.95, C + .5, 1); S.not('probe', '没从湖边量起'); hold(S, 3.95, C + .5, .4); drag(S, [3.95, C + .5], [1.95, C + .5], 2); hold(S, 1.95, C + .5, .4); },
  redstone(S) { S.crouch('redpool'); const c = S.one('redrock'); S.poke(c); S.run(2.5); S.not('redstone', '还没放回去'); S.poke(c); S.run(2); },
  shade(S) { S.crouch('redpool'); const c = S.one('redfilm'); track(S, c, 3); S.not('shade', '手还没拿开'); S.away(); S.run(3); },
  bubble(S) { S.crouch('boilpool'); S.poke(S.one('gasjar')); S.run(3); S.not('bubble', '还没装满'); S.run(3.5); },
  egg(S) { S.crouch('boilpool'); const c = S.one('eggnet'); S.poke(c); S.run(7); S.not('egg', '还没敲开'); S.poke(c); S.run(1.5); },
  uplift(S) { S.crouch('strata'); const p = S.E.me.focus, a = S.one('layerline').PT.map(([u, v, y]) => [u + (p.rim - y) / Math.tan(p.el), v]); drag(S, a[0], a[24], 1.5); S.not('uplift', '才摸了一半'); drag(S, a[24], a[60], 2); },
  hopsage(S) { S.crouch('clifftop'); S.poke(S.one('hopsage')); S.run(2); },
  thermophile(S) { S.crouch('warmmud'); const c = S.E.me.focus; hold(S, c.u, c.v - .5, 2); S.not('thermophile', '太凉'); hold(S, c.u, c.v + .5, 2); S.not('thermophile', '太烫'); hold(S, c.u, c.v + .05, 2.4); },
  /* 淡水盖子底下 */
  ceiling(S) { S.crouch('interface'); const c = S.one('halocline'); S.hold(c.x, c.z, 1); S.not('ceiling', '手才伸过去'); S.hold(c.x, c.z, 2); },
  nofish(S) { S.crouch('troutline'); S.run(12); S.not('nofish', '没跟着它'); const c = S.one('trout'); track(S, c, 14, () => S.got.has('nofish')); },
  fallout(S) { S.crouch('siltfall'); S.run(8); S.not('fallout', '今年溪水不大'); S.dial(dialOf(2023)); S.run(3); S.not('fallout', '还没等够'); S.run(5); },
  soap(S) { S.crouch('logend'); const p = S.E.me.focus; hold(S, p.u, p.v, 2); S.not('soap', '还没搓手'); S.stir({ x: at(S, p.u, p.v)[0], z: at(S, p.u, p.v)[1] }, 2, .08); hold(S, p.u, p.v, 2.5); },
  cork(S) { S.crouch('waterbag'); S.poke(S.one('waterbag')); S.run(2); S.not('cork', '还没浮到水面'); S.run(9); },
  threejars(S) { S.crouch('vials'); const a = S.all('diatvial'); S.poke(a[0]); S.poke(a[1]); S.run(5); S.not('threejars', '还有一瓶没点'); S.poke(a[2]); S.run(5); },
  /* 淹掉的盐草地 */
  mat(S) { S.crouch('deadmat'); const c = S.one('matpull'); rub(S, c, 1, .1); S.not('mat', '才拽了一下'); rub(S, c, 3, .1); },
  updown(S) { S.crouch('deadmat'); S.dial(dialOf(1992)); S.run(2); S.not('updown', '没从头看'); S.dial(dialOf(1981)); S.run(1); S.slide(dialOf(1981), dialOf(1992), 4); S.run(2); },
  clamp(S) { S.crouch('stems'); S.poke(S.one('clamped')); S.run(3); },
  adrift(S) { S.crouch('stems'); S.poke(S.one('loosepupa')); S.run(1); S.not('adrift', '还在往上浮'); S.run(6); },
  stalk(S) { S.crouch('stems'); S.poke(S.one('stalkbreak')); S.run(2.5); },
  foamline(S) { const C = c0(S), F = b => 14.9 + .7 * Math.sin(b * .55 + 1) - .12 * b - .1, w = () => { for (const b of [-5, -1.8, 1.4, 4.6]) S.stand(F(b), C + b); }; S.mood('dawn'); w(); S.not('foamline', '清早还没聚起来'); S.mood('day'); w(); },
  onlyshrimp(S) { S.crouch('surface'); S.poke(S.one('castshrimp')); S.run(7); S.not('onlyshrimp', '才撒了一边'); S.poke(S.one('castfly')); S.run(8); },
  /* 溪口 */
  incise(S) { S.crouch('terrace'); S.dial(dialOf(1982)); S.run(2); S.not('incise', '没从头看'); S.dial(0); S.run(1); S.slide(0, dialOf(1982), 4); S.run(2); },
  dry(S) { S.crouch('bed'); const p = S.E.me.focus; hold(S, p.u, p.v, 2.5); S.not('dry', '溪里还有水'); S.away(); S.dial(dialOf(1965)); hold(S, p.u, p.v, 2.5); },
  stump(S) { S.crouch('stumps'); for (const c of S.all('oldstump')) S.poke(c); S.not('stump', '还没数柳'); for (const c of S.all('youngwillow')) S.poke(c); },
  coyote(S) { S.crouch('willow'); S.poke(S.one('bendwillow')); S.run(3); },
  mayfly(S) { S.crouch('riffle'); S.poke(S.one('flatstone')); S.run(1); S.not('mayfly', '刚翻开'); S.run(3); },
  salty(S) { const v = u => -42.4 + 1.35 * Math.sin(u * .30 + .5); for (const u of [-10.5, -6.5, -2, 1.6]) S.stand(u, v(u)); S.not('salty', '还没进湖'); S.stand(4.6, c0(S) - .4); },
  tetra(S) { S.crouch('web'); const c = S.one('orbweb'); track(S, c, 3); S.not('tetra', '天还没黑'); S.away(); S.mood('night'); track(S, c, 3); },
  /* 溪水漂在湖上 */
  twolayer(S) { S.crouch('twowaters'); S.drag(lens(S, 'watercut', 0, .18), lens(S, 'watercut', 0, .12), 1); S.not('twolayer', '只伸了一点点'); S.drag(lens(S, 'watercut', 0, .12), lens(S, 'watercut', 0, -.16), 2); },
  quiver(S) { S.crouch('twowaters'); S.hold(...lens(S, 'watercut', 0, .07), 2); S.not('quiver', '手没动'); for (let i = 0; i < 5; i++) S.drag(lens(S, 'watercut', -.15 * (i % 2 ? -1 : 1), .07), lens(S, 'watercut', .15 * (i % 2 ? -1 : 1), .07), .5); },
  plume(S) { S.crouch('plumespot'); const c = S.one('muddy'); S.poke(c); S.run(6); S.not('plume', '今年水不浑'); S.dial(dialOf(2023)); S.poke(c); S.run(5); },
  bath(S) { S.crouch('ducks'); S.run(4); S.not('bath', '还没等够'); S.run(5); },
  lid(S) { S.crouch('twowaters'); S.dial(dialOf(1983.6)); S.run(2); S.not('lid', '没从低处看起'); S.dial(dialOf(1981.9)); S.run(1); S.slide(dialOf(1981.9), dialOf(1983.6), 3); S.run(2); },
  tiger(S) { const C = c0(S), T = [[-1.6, 2.2], [-.2, 3.3], [1.1, 2.3], [2.0, 3.6], [1.0, 4.9]], w = () => { for (let i = 0; i < 3; i++) { S.stand(T[i][0] - .7, C + T[i][1] - .4); S.run(1.5); } }; S.mood('night'); w(); S.not('tiger', '不是午后'); S.mood('day'); S.stand(-2.6, C + 1.5); w(); w(); },
  /* 裂缝 */
  squeeze(S) { const C = c0(S), m = u => .3 + .34 * Math.sin(u * .85 + 2.2); S.stand(-9.2, C + m(-9.2)); S.stand(-10.9, C + m(-10.9)); S.not('squeeze', '还没到最窄的地方'); S.stand(-12.6, C + m(-12.6)); },
  ash(S) { S.crouch('layers'); const p = S.E.me.focus, C = c0(S), f = y => { let u = -8.4; for (; u > -10.6; u -= .02) if (height(...at(S, u, C + 1.95)) > y) break; return [u + (p.rim - y) / Math.tan(p.el), C + 1.95]; }; drag(S, f(2.3), f(2.9), 2); S.not('ash', '才摸了一半'); drag(S, f(2.9), f(3.65), 2); },
  above(S) { S.crouch('slotfloor'); S.run(5); S.not('above', '光还没升过山顶'); S.run(5); },
  crust(S) { S.crouch('whitewall'); const c = S.one('scrape'); rub(S, c, 1, .1); S.not('crust', '才刮了一下'); rub(S, c, 3, .1); },
  fit(S) { S.crouch('twowalls'); const a = S.all('otherband'); S.poke(a[1]); S.not('fit', '还没看左边那道'); S.poke(S.one('halfband')); S.poke(a[0]); S.not('fit', '挑错了'); S.poke(a[1]); },
  blacksand(S) { S.crouch('twosands'); const a = S.all('sandpile'); S.poke(a[0]); S.run(3); S.not('blacksand', '只抓了一把'); S.poke(a[1]); S.run(3); },
  /* 浮石滩 */
  floats(S) { S.crouch('basin'); const a = S.all('tubstone'); S.poke(a[0]); S.run(3); S.not('floats', '还差一块黑的'); S.poke(a[1]); S.run(4); },
  lupine(S) { S.crouch('lupine'); const c = S.one('lupin'); rub(S, c, .8, .1); S.not('lupine', '才拨开一点'); rub(S, c, 2, .1); },
  sticky(S) { S.crouch('starflower'); S.poke(S.one('stickleaf')); S.run(3); },
  scorpion(S) { S.crouch('flatrock'); S.poke(S.one('rockslab')); S.run(4); S.not('scorpion', '天还亮着'); S.mood('night'); S.poke(S.one('rockslab')); S.run(4); },
  hopper(S) { const C = c0(S), H = [[-11.4, -.4], [-9.6, .5], [-11.0, 2.6]], w = () => { for (const [u, b] of H) { S.stand(u + .5, C + b - .4); S.run(2); } }; S.mood('dusk'); w(); S.not('hopper', '不是午后'); S.mood('day'); S.stand(-11.2, C + 5); w(); w(); },
  panum(S) { S.crouch('cutface'); const p = S.E.me.focus, C = c0(S), top = height(...at(S, -15.65, C + 2.4)), f = y => [-15.36 + (p.rim - y) / Math.tan(p.el), C + 2.4]; drag(S, f(top), f(top - .22), 1.5); S.not('panum', '还没数到白的那层'); drag(S, f(top - .22), f(top - .5), 1.5); },
  hawk(S) { S.crouch('starflower'); S.run(9); S.not('hawk', '太阳还没落'); S.mood('dusk'); S.run(4); S.not('hawk', '还没等够'); S.run(5); },
  /* 蒿坡 */
  tooth(S) { S.crouch('sprig'); const c = S.one('sageleaf'); rub(S, c, 2, .1); S.not('tooth', '还没摘'); S.poke(c); rub(S, c, 2.5, .1); },
  sponge(S) { S.crouch('gall'); S.poke(S.one('sponge')); S.run(2); },
  harvest(S) { S.crouch('anthill'); const a = S.all('seedpile'); S.poke(a[0]); S.poke(a[1]); S.run(6); S.not('harvest', '才撒了两种'); S.poke(a[2]); S.until('harvest', 20); },
  line(S) { const C = c0(S), L = v => -11.5 + .35 * Math.sin(v * .7) + .2 * Math.sin(v * 1.9 + 1); for (const b of [-5, -1.8, 1.4]) S.stand(L(C + b) + .05, C + b); S.not('line', '还没走到头'); S.stand(L(C + 4.8) + .05, C + 4.8); },
  steps(S) { const C = c0(S), w = () => { S.stand(-7.25, C + .6); S.stand(-3.2, C + .7); S.stand(2, C + .5); S.stand(6.3, C + .3); }; w(); S.not('steps', '湖面还没退到底'); S.dial(dialOf(1982)); w(); },
  lizard(S) { S.crouch('lizardrock'); S.mood('dusk'); S.run(9); S.not('lizard', '不是午后'); S.mood('day'); S.run(4); S.not('lizard', '还没等够'); S.run(5); },
  snow(S) { S.crouch('snowbank'); S.poke(S.one('snowball')); S.run(2); S.not('snow', '还没化开'); S.run(4); },
  /* 草地 */
  spade(S) { S.crouch('softsoil'); S.poke(S.one('spadefoot')); S.run(7); S.not('spade', '天还亮着'); S.mood('night'); S.poke(S.one('spadefoot')); S.run(3); S.not('spade', '还没钻出来'); S.run(4); },
  saltdew(S) { S.crouch('saltleaf'); const c = S.one('dewgrass'); rub(S, c, 3, .1); S.not('saltdew', '不是清晨'); S.away(); S.mood('dawn'); rub(S, c, 3, .1); },
  rhizome(S) { S.crouch('sod'); S.poke(S.one('sodflap')); S.run(1); S.not('rhizome', '刚掀开'); S.run(3); },
  vivid(S) { S.crouch('rillspot'); const p = S.E.me.focus; hold(S, p.u, p.v, 2); S.not('vivid', '还没落下来'); hold(S, p.u, p.v, 4); },
  otherfly(S) { S.crouch('pondflies'); S.poke(S.one('springfly')); S.run(3); S.not('otherfly', '还没看湖边的'); S.poke(S.one('jarfly')); S.run(3); },
  boatman(S) { S.crouch('pondedge'); S.poke(S.one('boatmen')); S.run(3); },
  pit(S) { S.crouch('digpit'); const c = S.one('digging'); S.poke(c); S.run(4); S.not('pit', '才挖了一层'); S.poke(c); S.run(5); },
  /* 沙丘 */
  litter(S) { S.crouch('underbush'); const C = c0(S), a = [-11.65, C - 2.6], b = [-10.6, C - 2.0]; hold(S, ...a, 2); S.not('litter', '还没量空地'); drag(S, a, b, 1); hold(S, ...b, 1.6); drag(S, b, a, 1); hold(S, ...a, 1.6); },
  fleshy(S) { S.crouch('saltleaf2'); S.poke(S.one('fleshleaf')); S.run(4); },
  taproot(S) { S.crouch('rootface'); const p = S.E.me.focus, C = c0(S), top = height(...at(S, -12.0, C + 3.7)), f = y => [-11.65 + (p.rim - y) / Math.tan(p.el), C + 3.7 + .10 * Math.sin((top - y) / (top - 1.52) * 5) - .05], go = (a, b, t) => { for (let i = 0; i < t * 30; i++) S.point(...at(S, ...f(a + (b - a) * i / t / 30))); }; go(top - .1, 2.2, 3); S.not('taproot', '还没拖到湿沙'); go(2.2, 1.58, 3); },
  tenyears(S) { S.crouch('deadpatch'); S.dial(dialOf(1992)); S.run(2); S.not('tenyears', '没从头看'); S.dial(dialOf(1987)); S.run(1); S.slide(dialOf(1987), dialOf(1992), 4); S.run(2); },
  pouch(S) { S.crouch('burrow'); S.run(10); S.not('pouch', '天还亮着'); S.mood('night'); S.run(4); S.not('pouch', '还没等够'); S.run(6); },
  prints(S) { const C = c0(S), P = [[-8.6, -3.2], [-9.6, 1.0], [-12.6, .75], [-14.5, 1.35]], w = n => { for (const [u, b] of P.slice(0, n)) S.stand(u + .35, C + b - .2); }; w(4); S.not('prints', '不是清晨'); S.mood('dawn'); w(3); S.not('prints', '还没走到头'); w(4); S.stand(P[3][0] + .35, C + P[3][1] - .2); },
  /* 碱滩 */
  saltcrust(S) { S.crouch('crustedge'); S.poke(S.one('crustplate')); S.run(2); },
  storm(S) { S.crouch('dustground'); const p = S.E.me.focus; S.mood('dawn'); hold(S, p.u, p.v, 6); S.not('storm', '没有风'); S.mood('day'); hold(S, p.u, p.v, 3); S.not('storm', '墙还没立起来'); hold(S, p.u, p.v, 4); },
  wetdown(S) { S.crouch('wetspot'); S.poke(S.one('dryearth')); S.run(3); S.not('wetdown', '风还没来'); S.run(5); },
  seedslip(S) { S.crouch('seedrow'); S.poke(S.one('deadtwig')); S.poke(S.one('seedling')); S.run(5); S.not('seedslip', '还没放枯枝'); S.poke(S.one('deadtwig')); S.run(1); S.poke(S.one('seedling')); S.run(4); },
  well(S) { S.crouch('wellhole'); S.poke(S.one('tigerlarva')); S.run(1); S.not('well', '还没咬'); S.run(4); },
  plover(S) { S.crouch('pebblenest'); S.run(4); S.not('plover', '还没等够'); S.run(5); },
  stake(S) { const v = c0(S) - 5.9, w = () => { S.stand(-.6, v + .35); S.stand(.9, v + .1); S.stand(2.4, v); S.stand(3.5, v); }; S.dial(dialOf(2010)); w(); S.not('stake', '还没拖到 2026'); S.dial(1); w(); }
};
