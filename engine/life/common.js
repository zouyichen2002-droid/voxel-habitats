// 好几块地都有的动物：海葵、海星、寄居蟹和空壳、杜父鱼、帽贝、藤壶、滨螺。
// 用法：const { anemone, star } = common(L)，再给出「哪个观察点、偏多少」就行。行为只登记一次。
import { Cloud, K, rnd, rr, sm, noise } from '../splat.js';
import { XZ, normal, clamp, lerp } from '../coast.js';
import { V, G, damp, turn, any, anemone as flower, star as body5, snail, strand, crabParts } from './kit.js';

function fishBody() { // 杜父鱼：大头，细尾，身上几道鞍形的斑
  const c = new Cloud(1024), sp = .0062, L = .125; for (let s = sp / 2; s < L; s += sp) { const f = s / L, w = .0195 * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + f * .86)), .8) * (1 - f * .42), h = w * .82, n = Math.max(4, Math.round(6.283 * w / sp)); for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = Math.cos(a), y = Math.sin(a), bar = Math.sin(f * 21 + 1) > .25 && y > -.3, k = rr(.88, 1.1); const C = y < -.55 ? [196, 178, 148] : bar ? [78, 62, 48] : [156, 128, 88]; c.push(x * w, h + y * h, .045 - s, x, y, .1, 0, 0, 1, sp * .62, sp * .62, C[0] * k, C[1] * k, C[2] * k, 0, K.BODY); } }
  for (const q of [-1, 1]) { c.push(q * .0095, .027, .026, q * .6, .7, .3, 1, 0, 0, .0042, .0042, 226, 188, 92, 0, K.BODY); c.push(q * .0105, .0295, .0275, q * .6, .7, .3, 1, 0, 0, .0024, .0024, 14, 14, 16, 0, K.BODY); for (let i = 0; i < 6; i++) { const a = -.5 + i * .3, l = .034; strand(c, [[q * .016, .010, .012], [q * (.016 + Math.cos(a) * l), .007, .012 - Math.sin(a) * l * .9]], .0044, i % 2 ? [190, 156, 104] : [120, 92, 62]); } }
  for (let i = 0; i < 8; i++) c.push(0, .034 - i * .0012, .012 - i * .009, 1, 0, 0, 0, 1, 0, .0075, .0038, 142, 112, 78, 0, K.BODY); return c;
}
// 一朵「菜花」：光溜溜的柱子，顶上一大团细密的触手
function plumose(R, H, col, crown) {
  const c = new Cloud(2048), T = K.TENT, sp = .0088, ph = rr(0, 6);
  for (let y = sp / 2; y < H; y += sp) { const f = y / H, r = R * (.56 + .34 * (1 - f) ** 4 + .03 * Math.sin(f * 9) + .18 * sm(.84, 1, f)), n = Math.max(6, Math.round(6.283 * r / sp)); for (let i = 0; i < n; i++) { const a = (i + rnd() * .3) / n * 6.283, x = Math.cos(a), z = Math.sin(a), k = (.62 + .44 * f) * (i % 3 ? 1.03 : .93); c.push(x * r, y, z * r, x, .1, z, -z, 0, x, sp * .70, sp * .70, col[0] * k, col[1] * k, col[2] * k, 0, T, 0); } }
  // 一小簇一小簇地堆，每簇中间亮、边上暗，才像菜花
  for (let q = 0; q < 46; q++) { const t = Math.sqrt((q + .5) / 46), a = q * 2.39996 + rr(-.25, .25), lb = 1 + .5 * t * (noise(Math.cos(a) * 1.3 + ph, 3, Math.sin(a) * 1.3) - .5) * 2, r = R * (.06 + 1.24 * t) * lb, x = Math.cos(a) * r, z = Math.sin(a) * r, y = H + R * (.62 * (1 - t ** 2.6) - .16 * t ** 5 + rr(-.10, .10)), f = R * rr(.22, .31); for (let i = 0; i < 15; i++) { const e = Math.sqrt((i + .3) / 15), w = i * 2.39996 + q, k = (1.08 - .52 * e * e) * (.84 + .16 * t) * rr(.95, 1.05); c.push(x + Math.cos(w) * f * e, y + f * .62 * (1 - e * e), z + Math.sin(w) * f * e, Math.cos(a) * t * .6 + Math.cos(w) * e * .7, 1 - t * .4, Math.sin(a) * t * .6 + Math.sin(w) * e * .7, -Math.sin(w), 0, Math.cos(w), f * .42, f * .34, crown[0] * k, crown[1] * k, crown[2] * k, 0, T, .45 + .55 * t); } }
  for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283, x = Math.cos(a), z = Math.sin(a), r = R * 1.30 * (1 + (noise(x * 1.3 + ph, 3, z * 1.3) - .5)), l = R * rr(.24, .50); for (let j = 0; j < 3; j++) { const f = (j + .5) / 3; c.push(x * (r + l * f * .5), H - R * .20 - l * f * .8, z * (r + l * f * .5), x, .2, z, x * .5, -.8, z * .5, l / 3 * .8, .0030, crown[0] * .92, crown[1] * .92, crown[2] * .92, 0, T, 1); } }
  return c;
}
const tailFin = () => { const c = new Cloud(128); for (let i = 0; i < 5; i++) { const a = (i - 2) * .26; strand(c, [[0, .010, 0], [0, .010 + Math.sin(a) * .030, -Math.cos(a) * .030]], .0042, i % 2 ? [176, 142, 96] : [104, 82, 58]); } return c; };

const SH = [[[176, 132, 92], [108, 72, 58]], [[132, 120, 112], [78, 66, 74]], [[196, 168, 128], [150, 92, 62]], [[116, 98, 122], [196, 184, 168]]];
export function common(L) {
  if (L.make) return L.make;
  const { all, by, add, sit, find, floor, far, mesh, soft, scene, local, okFloor, step, flee, U, POKE } = L, free = [], wet = (lo, n = .84, r = .10) => (d, ny, y, x, z) => d > lo && ny > n && far(all, r)(x, z);
  const shellG = (r, i) => { const c = new Cloud(2048), g = G(); snail(c, r, ...SH[i]); g.add(mesh(c)); g.R = r; return g; };
  let limp, scar, cone, fan, wk;
  // 部件只做一次，后面的都共用
  function parts() {
    limp = new Cloud(1024); for (let i = 0; i < 260; i++) { const t = Math.sqrt((i + .5) / 260), a = i * 2.39996, R = .026, rib = Math.round(a / 6.283 * 17 % 17) % 2, k = (rib ? .84 : 1.08) * (.8 + .25 * t); limp.push(Math.cos(a) * R * t, .020 * (1 - Math.pow(t, 1.35)) + .001, Math.sin(a) * R * t * .86, Math.cos(a) * .55, .8, Math.sin(a) * .55, -Math.sin(a), 0, Math.cos(a), .0036, .0036, 170 * k, 146 * k, 112 * k, 0, K.BODY); }
    scar = new Cloud(256); for (let i = 0; i < 110; i++) { const t = Math.sqrt((i + .5) / 110), a = i * 2.39996; scar.push(Math.cos(a) * .031 * t, .0022, Math.sin(a) * .027 * t, 0, 1, 0, 1, 0, 0, .0042, .0042, t > .82 ? 206 : 92, t > .82 ? 190 : 78, t > .82 ? 160 : 70, 0, K.BODY); }
    cone = new Cloud(512); for (let q = 0; q < 6; q++) for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const a = (q + (i + .5) / 3 * .88) / 6 * 6.283, t = (j + .5) / 4, r = .021 * (1 - t * .55), x = Math.cos(a), z = Math.sin(a), k = (i === 1 ? 1.05 : .86) * (.84 + .2 * t); cone.push(x * r, t * .021, z * r, x * .8, .6, z * .8, -z, 0, x, .0046, .0040, 214 * k, 206 * k, 190 * k, 0, K.BODY); } for (let i = 0; i < 12; i++) cone.push(rr(-.007, .007), .017, rr(-.007, .007), 0, 1, 0, 1, 0, 0, .004, .004, 60, 52, 54, 0, K.BODY);
    fan = new Cloud(256); for (let q = 0; q < 7; q++) { const a = (q - 3) * .24; strand(fan, [[0, 0, 0], [Math.sin(a) * .018, .018, .002], [Math.sin(a) * .030, .030, .011]], .0024, q % 2 ? [150, 116, 96] : [196, 164, 138]); }
    wk = new Cloud(1024); snail(wk, .0155, [66, 62, 70], [92, 86, 90]); limp = mesh(limp); scar = mesh(scar); cone = mesh(cone); fan = mesh(fan); wk = mesh(wk);
  }
  const dry = (n = .8, r = .03) => (d, ny, y, x, z) => d < -1 && ny > n && far(all, r)(x, z);
  L.make = {
    wet, dry, shellG,
    anemone(p, a, b, R, C = [[104, 128, 70], [96, 178, 92], [226, 190, 214]], ok = wet(.13)) { const c = add('anemone', p, ...find(p, a, b, ok), R * 1.7, { shut: 0 }); c.R = R; c.m = soft(flower(R, R * .85, ...C, [[12, .54, .72, .80], [16, .60, .90, .45], [20, .66, .98, .12]])); c.root.add(c.m); return c; },
    star(p, a, b, L, C, D, ok) { const c = add('star', p, ...(ok || by[p].dep ? find(p, a, b, ok || wet(.08, .75)) : XZ(by[p].u + a * by[p].ru, by[p].v + b * by[p].rv)), L * .95, { up: 0 }); c.m = soft(body5(L, C, D)); c.root.add(c.m); return c; },
    hermit(p, a, b, r, i) { const c = add('hermit', p, ...find(p, a, b, floor(.05, 3, .6)), .06, { hide: 0, wait: rr(1, 4), home: null, ph: 0, wk: 0 }); c.home = [c.x, c.z]; c.sh = shellG(r, i); c.sh.rotation.set(-.55, 0, .35); c.sh.position.set(0, .004, -.012); const [b0, l0, l1] = crabParts(.62, [196, 112, 62], [150, 74, 46], [214, 124, 70]); c.legs = [mesh(l0), mesh(l1)]; c.crab = G(); c.crab.add(mesh(b0), ...c.legs); c.crab.position.z = .018; c.root.add(c.crab, c.sh); return c; },
    empty(p, a, b, r, i) { const c = add('empty', p, ...find(p, a, b, wet(.06, .88, .05)), .05, { name: '空螺壳', offer: 0 }); c.sh = shellG(r, i); c.sh.rotation.set(1.25, 0, .3); c.root.add(c.sh); free.push(c); return c; },
    sculpin(p, a, b) { const c = add('sculpin', p, ...find(p, a, b, (d, ny, y, x, z) => d > .08 && ny > .88 && far(all.filter(c => c.type !== 'hermit'), .03)(x, z)), .08, { to: null, calm: 9, off: 0, wag: 0 }); c.home = [c.x, c.z]; c.hy = c.yaw; c.root.add(mesh(fishBody())); c.tail = G(); c.tail.position.set(0, .006, -.078); c.tail.add(mesh(tailFin())); c.root.add(c.tail); return c; },
    // 帽贝：身下有一圈自己磨出来的印子
    limpet(p, a, b) { limp || parts(); const c = add('limpet', p, ...find(p, a, b, dry()), .045, { clamp: 0, far: 0 }); c.home = [c.x, c.z]; const s = G(); s.position.copy(c.root.position); s.quaternion.copy(c.root.quaternion); s.add(scar.clone()); scene.add(s); c.extra = s; c.dir = rr(0, 6.28); c.body = G(); c.body.add(limp.clone()); c.root.add(c.body); return c; },
    // 羽状海葵。flower 是长在桩子侧面的：桩子中心 x z、粗 r，在 y 那么高，朝 a 那边
    plumose, flower(p, x, z, r, y, a, R, H, P) { const c = L.side(add('plumose', p, x, z, R * 2.1, { shut: 0 }), x, z, r, y, a, H); c.m = soft(plumose(R, H, ...P)); c.root.add(c.m); return c; },
    // 大藤壶：在水里会伸出扇子
    barnacle(p, a, b) { limp || parts(); const c = add('barnacle', p, ...find(p, a, b, (d, ny, y, x, z) => d > .028 && d < .10 && far(all, .022)(x, z)), .035, { shut: 0, k: 0, ph: rr(0, 6) }); c.fan = G(); c.fan.position.y = .014; c.fan.add(fan.clone()); c.root.add(cone.clone(), c.fan); return c; },
    winkle(p, a, b) { limp || parts(); const c = add('winkle', p, ...find(p, a, b, dry(-1, .02)), .03, { hide: 0, wob: 0 }); c.home = [c.x, c.z]; c.body = G(); c.body.add(wk.clone()); c.root.add(c.body); return c; }
  };
  Object.assign(U, {
    anemone(c, E) { const o = c.sub > .02 && E.t > c.shut ? 1 : 0, u = c.m.u; u.uOpen.value = lerp(u.uOpen.value, o, damp(o ? .9 : 7, E.dt)); const d = E.pt.on ? Math.hypot(E.pt.x - c.x, E.pt.z - c.z) : 9; const L = d < c.r * 2.2 && d > .01 ? local(c, (E.pt.x - c.x) / d, 0, (E.pt.z - c.z) / d).multiplyScalar(c.R * .5) : V(); u.uBend.value.lerp(L, damp(3, E.dt)); },
    star(c, E) { c.up = Math.max(0, c.up - E.dt * .5); const L = E.sea > c.y - .2 ? .004 : 0; c.m.u.uBend.value.y = lerp(c.m.u.uBend.value.y, sm(0, .6, c.up) * .055 + L * Math.sin(E.t * .8 + c.x), damp(5, E.dt)); },
    hermit(c, E) {
      c.hide = Math.max(0, c.hide - E.dt); const h = c.hide > 0 ? 1 : 0; c.in = lerp(c.in || 0, h, damp(h ? 16 : 3, E.dt)); c.crab.position.z = lerp(.018, -.014, c.in); c.crab.scale.setScalar(lerp(1, .35, c.in)); let mv = 0;
      const off = !h && free.find(f => f.offer && f.pid === c.pid && f.sh.R > c.sh.R + .001 && !all.some(o => o.type === 'hermit' && o !== c && o.want === f)); if (off) { c.want = off; c.go = [off.x - Math.sin(c.yaw) * .035, off.z - Math.cos(c.yaw) * .035]; } else c.want = null;
      if (!h) { if (c.go) { mv = 1; if (step(c, c.go, off ? .085 : .038, E.dt)) { c.go = null; c.wait = any(2, 6); if (off) { if ((c.fit = (c.fit || 0) + 1) > 1) { const a = c.sh, b = off.sh; c.root.remove(a); off.root.remove(b); c.root.add(b); off.root.add(a); [a.rotation, b.rotation].forEach((r, i) => i ? r.set(-.55, 0, .35) : r.set(1.25, 0, .3)); b.position.copy(a.position); a.position.set(0, 0, 0); c.sh = b; off.sh = a; off.offer = 0; c.fit = 0; c.wait = 3; c.hide = .5; E.blip(520, .1, 780); E.rip(c.x, c.z, .5); E.note('hermit'); } } } } else if ((c.wait -= E.dt) < 0) { for (let i = 0; i < 8; i++) { const a = Math.random() * 6.28, r = .1 + Math.random() * .22, x = c.home[0] + Math.cos(a) * r, z = c.home[1] + Math.sin(a) * r; if (okFloor(x, z, c.y)) { c.go = [x, z]; break; } } c.wait = 3; } }
      c.ph += mv * E.dt * 16; c.legs.forEach((l, i) => { l.position.y = mv * Math.max(0, Math.sin(c.ph + i * 3.14)) * .005; l.rotation.y = mv * Math.sin(c.ph + i * 3.14) * .16; }); sit(c, .3); c.root.rotateZ(mv * Math.sin(c.ph * .5) * .06);
    },
    empty(c, E) { sit(c, .4); },
    sculpin(c, E) {
      const d = E.pt.on ? Math.hypot(E.pt.x - c.x, E.pt.z - c.z) : 9; if (d < .22 && E.pt.v > .9 && !c.to && c.calm > .8) flee(c, E);
      if (c.to) { c.off = lerp(c.off, .04, damp(10, E.dt)); c.wag = 1; if (step(c, c.to, c.fast ? 1.25 : .16, E.dt)) { if (!c.fast) { c.yaw = c.hy; E.note('sculpin'); c.gone = 0; } c.to = null; c.calm = 0; } } else { c.calm += E.dt; c.off = lerp(c.off, 0, damp(4, E.dt)); c.wag = lerp(c.wag, .08, damp(3, E.dt)); if (c.gone && c.calm > 5 && d > .3) { c.to = c.home; c.fast = 0; } }
      c.lift = c.off; sit(c, .5); c.tail.rotation.y = Math.sin(E.t * (c.fast && c.to ? 38 : 9) + c.x * 9) * .7 * c.wag;
    },
    limpet(c, E) { c.clamp = Math.max(0, c.clamp - E.dt); const out = E.sea > c.y + .03 && !c.clamp ? 1 : 0; c.far = clamp(c.far + (out ? .05 : -.09) * E.dt, 0, 1); const s = c.far * 6.283, r = .085 * Math.sin(Math.PI * c.far); c.x = c.home[0] + Math.cos(c.dir + s * .3) * r; c.z = c.home[1] + Math.sin(c.dir + s * .3) * r; if (r > .001) sit(c); c.body.position.y = lerp(c.body.position.y, c.clamp > 0 ? -.0035 : .0035 + .001 * Math.sin(E.t * .9 + c.dir), damp(c.clamp > 0 ? 20 : 2, E.dt)); },
    plumose(c, E) { const w = E.lvl(c.x, c.z) > c.y + .02, o = w && E.t > c.shut ? 1 : 0, u = c.m.u; u.uOpen.value = lerp(u.uOpen.value, o, damp(o ? .55 : 5, E.dt)); c.m.scale.y = lerp(.78, 1, u.uOpen.value); u.uWag.value = .004; u.uBend.value.set(.006 * Math.sin(E.t * .7 + c.x * 3), 0, .006 * Math.cos(E.t * .6 + c.z * 3)); },
    barnacle(c, E) { const d = E.pt.on ? Math.hypot(E.pt.x - c.x, E.pt.z - c.z) : 9; if (d < .13) { if (c.k > .5) E.note('barnacle'); c.shut = E.t + 2 + (c.ph % 1.3); } const o = c.sub > .02 && E.t > c.shut ? 1 : 0; c.k = lerp(c.k, o, damp(o ? 2 : 18, E.dt)); const s = .5 + .5 * Math.sin(E.t * 2.6 + c.ph); c.fan.scale.setScalar(Math.max(.001, c.k * (.25 + .85 * sm(.2, .8, s)))); c.fan.rotation.x = (s - .5) * 1.1; },
    winkle(c, E) { c.hide = Math.max(0, c.hide - E.dt); c.wob = Math.max(0, c.wob - E.dt); const w = E.lvl(c.x, c.z); if (w > c.y - .005 && !c.hide) { const n = normal(c.x, c.z, .1), l = Math.hypot(n.x, n.z) || 1; c.x -= n.x / l * .012 * E.dt; c.z -= n.z / l * .012 * E.dt; c.yaw = turn(c.yaw, Math.atan2(-n.x, -n.z), damp(1, E.dt)); sit(c); } c.body.position.y = lerp(c.body.position.y, c.hide ? -.005 : 0, damp(9, E.dt)); c.body.rotation.z = Math.sin(E.t * 22) * .35 * c.wob; }
  });
  Object.assign(POKE, {
    anemone(c, E) { c.shut = E.t + 5; E.blip(240, .25, 120); E.note('anemone'); },
    star(c, E) { c.up = 1.6; E.blip(180, .3, 150); E.note('star'); },
    hermit(c, E) { c.hide = 3.2; c.go = null; E.blip(700, .05); E.say('一缩，整个身子都进了壳。给它一个大点的空壳试试？'); },
    empty(c, E) { const h = all.filter(o => o.type === 'hermit' && o.pid === c.pid && o.sh.R < c.sh.R).sort((a, b) => b.sh.R - a.sh.R)[0]; if (!h) return E.say('这只壳太小了，附近没有谁会想要。'); const a = Math.atan2(c.x - h.x, c.z - h.z); for (const r of [.10, .13, .07]) { const x = h.x + Math.sin(a) * r, z = h.z + Math.cos(a) * r; if (okFloor(x, z, h.y)) { c.x = x; c.z = z; break; } } sit(c, .4); c.offer = 1; h.hide = 0; h.go = null; h.fit = 0; E.rip(c.x, c.z, .7); E.blip(300, .1, 420); E.say('空壳推到了寄居蟹旁边。别动，看它怎么办。'); },
    sculpin(c, E) { if (!c.to) flee(c, E); E.say('嗖地没影了。手拿开，等一等。'); },
    limpet(c, E) { c.clamp = 6; E.blip(140, .06); E.note('limpet'); },
    plumose(c, E) { c.shut = E.t + 5; E.blip(150, .14, 105); E.note('plumose'); },
    barnacle(c, E) { c.shut = E.t + 4; E.note('barnacle'); },
    winkle(c, E) { c.hide = 5; c.wob = .8; E.blip(620, .05); E.note('winkle'); }
  });
  return L.make;
}
