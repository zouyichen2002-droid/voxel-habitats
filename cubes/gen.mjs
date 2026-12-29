// 从 ../voxel 的 main.js、splat.js 生成这里的两份：去掉人和雾，水变清，加上全景。引擎或 voxel 改过就重跑一次。
import { readFileSync, writeFileSync } from 'node:fs';
let s; const load = f => { s = readFileSync(new URL('../voxel/' + f, import.meta.url), 'utf8').replace(/\r\n/g, '\n'); };
const swap = (a, b, all) => { if (!s.includes(a)) throw new Error('上一层变了，找不到：' + a.slice(0, 110)); s = all ? s.replaceAll(a, () => b) : s.replace(a, () => b); }, cut = (a, b, to) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('找不到一段：' + a.slice(0, 60)); s = s.slice(0, i) + to + s.slice(j); };
const save = f => { writeFileSync(new URL('./' + f, import.meta.url), '// 由 gen.mjs 从 voxel/' + f + ' 生成，别直接改\n' + s); console.log(f, s.length); };

/* ---------- 方块 ---------- */
load('splat.js');
swap('float bk=edge(P.xz), fog=max(bk,max(sst(5.,9.5,far)*.7,sst(8.5,12.5,far))), gf=max(bk,sst(8.5,12.5,far));', 'float fog=0., gf=0.;');
swap('`float edge(vec2 p){', '`bool cutoff(vec2 p){ vec2 q=vec2(p.x+p.y,p.x-p.y)*.7071068; return q.x<${f1(U0 + .7)}||q.x>${f1(U1 - .7)}||q.y<${f1(V0 + .7)}||q.y>${f1(V1 - .7)}; } float edge(vec2 p){');
swap('if(ch==9) vSoft=2.+max(sway,0.);', 'if(ch==9) vSoft=2.+max(sway,0.); if(ch!=14&&k!=6&&k!=8&&(cutoff(P.xz)||(uTop>0.&&P.y>uTop+sd*.25&&k!=3))) hide=1.;');
swap('uniform float uGrow; uniform vec2 uEye;', 'uniform float uGrow,uTop; uniform vec2 uEye;');
// 投影子的方块会跟着所在那一格的高矮放大，楼太高时自己把自己遮住。cube.cast 给个上限，不写就照旧
swap('float ms=uPair<0?length(R[1]):1.;', 'float ms=uPair<0?length(R[1]):1.;\n#ifdef SHADOW\n  ms=min(ms,${f1(CFG.cube?.cast ?? 99)});\n#endif\n  ');
swap('if(uWho.w>0.&&P.y', 'if(uWho.w>0.&&k!=6&&ch!=14&&P.y'); swap('&&(k!=6||length(P.xz-uWho.xz)>1.1)) hide=1.;', '&&k!=6) hide=1.;');
// cube.clear：近景镜头前面，草木按画面高的几倍挖空，别的照旧
swap('if(a>.6&&length(d-uView*a)+sd*.4<uWho.w) hide=1.; }', 'if(a>.6&&length(d-uView*a)+sd*.4<uWho.w) hide=1.; }${CFG.cube?.clear?` if(uWho.w>0.&&k==1&&ch!=14&&uDive<.5){ vec3 d=P-uWho.xyz; float a=dot(d,uView); if(a>1.&&length(d-uView*a)<uWho.w*${f1(CFG.cube.clear/.55)}) hide=1.; }`:""}');
// 不描边；每一块深浅不同，一眼看得出是一块一块的
swap('o=vec4(vC*(1.-.30*ln*clamp((vLn-3.)*.16,0.,1.)),1);', 'o=vec4(vC,1);');
swap('al=max(mix(vec3(g),al,1.+.10*uJoy),0.)*(1.+.24*uJoy); }', 'al=max(mix(vec3(g),al,1.+(k==6?-.12:.08)*uJoy),0.)*(1.+(k==6?.05:.32)*uJoy); if(k<3||k==5) al*=.80+.10*floor(sd*4.99); }');
/* 水 */
swap('if(ground>vP.y+.05){ o=vec4(vec3(.050,.045,.043)*(uSky*1.2+uSunC*.06),1.); return; }', 'if(cutoff(vP.xz)||ground>vP.y-.004) discard;'); swap('vec2 hq=cell(vP.xz)-.5;', 'vec2 hq=cell(pc)-.5;'); // 水边也是一格一格的
swap('float ws=uPx>.0045?.05:.025;', 'float ws=uPx>.03?.175:uPx>.0045?.05:.025;');
swap('vec3 c=sc*T+uDeep*(1.-T);', 'vec3 c=sc*T+uDeep*(uSky*1.1+.25)*(1.-T); { float L=dot(c,vec3(.3,.59,.11)); c=mix(c,(L*1.15+dot(uSky,vec3(.33))*.045)*${v3(CFG.water.tint)},${f1(CFG.water.k)}*sst(-.03,.008,d)); }');
swap('float fr=.78*pow(1.-sn,1.6);', 'float fr=sn>.72?0.:.6*pow(1.-sn,1.6);'); swap('for(int i=0;i<18;i++){ ivec2 h', 'if(fr>0.) for(int i=0;i<18;i++){ ivec2 h');
cut('float gv=(p.x-p.y)*.7071, gu=(p.x+p.y)*.7071; vec2 gc', '#ifdef SEA\n      // 海面', `float gv=(p.x-p.y)*.7071, gu=(p.x+p.y)*.7071; vec2 gk=floor(vec2(gu,gv)/ws); c*=.955+.09*hh(mod(gk,vec2(83.,97.))); // 水面也是一格一格的，零星几条白光慢慢地漂
      float wk=max(ws,.05), gr=floor(gu/wk), gq=gv/(wk*4.)+hh(vec2(mod(gr,89.),3.))*7.+t*.10, gi=hh(vec2(mod(gr,89.),mod(floor(gq),97.))), gg=step(.986,gi)*step(.35,sin(t*.7+gi*900.))*sst(.35,.6,vn(p*.5+t*.05)); c=mix(c,(uSky*1.5+SC*.22),gg*.85*sst(.02,.06,d));
`);
swap('float fog=max(sst(4.5,11.5,R),edge(p)); c=mix(c,uBg,clamp(fog,0.,1.));', '');
swap('fo*=mix(sst(5.,2.,d/max(fwidth(d),1e-5)),1.,open);', 'fo*=open;'); swap('*min(sst(.016,.006,d),sst(3.2,1.4,gd/max(fwidth(gd),1e-5)))*.8;', '*0.;'); // 静水边上不描白线
swap('-d*vDye.a*14.', '-d*vDye.a*${f1(14 * (CFG.water.dye ?? 1))}');
// 没有天光的两处，拉到全景时灯照满整片地，水里也看得远
swap('fog=mix(fog,sst(1.8,8.5,far)*.96,uDive);','fog=mix(fog,sst(1.8,8.5,far/(1.+uWide*40.))*.96*(1.-uWide),uDive);'); swap('uniform float uGrow,uTop;', 'uniform float uGrow,uTop,uWide,uFwd;'); swap('projectionMatrix*viewMatrix*vec4(W,1.);', 'projectionMatrix*viewMatrix*vec4(W,1.); gl_Position.z-=uFwd;'); // uFwd：只有手用，深度往前挪三米，不会被塔和树根挡住
save('splat.js');

/* ---------- 切块：粗细方块接头的地方多往下砌一格，不然会漏缝 ---------- */
load('vox.js');
swap('const D = fineAt(z, u, v), s = C / D;', 'const D = fineAt(z, u, v), s = C / D, lap = [[C, 0], [-C, 0], [0, C], [0, -C]].map(([a, b]) => fineAt(z, u + a, v + b) !== D ? Math.ceil(C / s) : 0);');
swap('.map(q => Math.floor((q - O[1]) / s)), lo', '.map((q, i) => Math.floor((q - O[1]) / s) - lap[i]), lo');
save('vox.js');

/* ---------- 主程序 ---------- */
load('main.js'); s = s.replace("from './look.js'", "from '../voxel/look.js'").replace("from './splat.js';", "from './splat.js';\nimport { hand as makeHand } from './hand.js';\nimport { cube } from './settings.js';\nimport { FAR, load as loadFar, use as farUse, ground as farH, levels as farLevels, zoneFar, skirt, pools, W as FW, L as FL } from './far.js';");
swap('const E = { pt: touchable, me,', 'const who = { x: 0, y: 0, z: 0, u: 0, v: 0, still: 0, focus: null }, E = { pt: touchable, me: who,'); swap('uDial: 0, uUV: 0,', 'uDial: 0, uUV: 0, uTop: 0, uWide: 0, uFwd: 0,'); swap('a.z = Math.max(.1, cur.spot);', 'a.z = Math.max(.1, cur.spot) * (1 + U.uWide.value * 11);'); swap('U.uGobo.value = cur.gobo;', 'if (CFG.dark) { const k = U.uWide.value = focus ? 0 : ss(9, FARH, C.h); U.uSky.value.multiplyScalar(1 + k * WIDE); U.uGnd.value.multiplyScalar(1 + k * WIDE); } U.uGobo.value = cur.gobo;'); swap('let T = 0, dived', "const WIDE = cube(CFG).wide || 1.6; let T = 0, dived");
// 镜头退远一点，全景才装得下
swap('RNG = 60;', 'RNG = 190;'); swap('addScaledVector(D, 36)', 'addScaledVector(D, 105)');
swap('uLev: { value: 255 }', 'uLev: { value: 255 }, uP0: { value: V() }, uP1: { value: V() }'); swap('uniform float uS,uLev;', 'uniform float uS,uLev; uniform vec3 uP0,uP1;');
swap('if(C.a<.5) c+=uBg; c+=texture(b,q).rgb*.45; c=1.-exp(-c);', 'float ca=clamp(C.a,0.,1.); c/=max(ca,.01); c+=texture(b,q).rgb*(uP0.b<.3?.4:.10)*ca; c=1.-exp(-c);');
swap('smoothstep(.3,.8,dot(k,k)*2.);', 'smoothstep(.3,.8,dot(k,k)*2.)*0.; c=mix(mix(uP1,uP0,gl_FragCoord.y/(float(textureSize(t,0).y)*uS)),c,ca);');
// 粗细方块接头的地方会漏一道背景，拿两边的补上
swap("uniform sampler2D t; void main(){ o=texelFetch(t,ivec2(gl_FragCoord.xy),0); }');", "uniform sampler2D t; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); o=texelFetch(t,p,0); if(o.a<.97) for(int r=1;r<7;r++){ vec4 a=texelFetch(t,p+ivec2(0,r),0), b=texelFetch(t,p-ivec2(0,r),0); if(a.a>.97&&b.a>.97){ o=b; return; } a=texelFetch(t,p+ivec2(r,0),0); b=texelFetch(t,p-ivec2(r,0),0); if(a.a>.97&&b.a>.97){ o=b; return; } } }');");
// 影子：看得越远，影子图盖得越大
swap("const e = U.uEye.value; if (Math.hypot(e.x - shAt.x, e.y - shAt.z) > 1.3) shDirty = 1;", "const e = U.uEye.value, big = C.h > FARH, sh = big ? 56 : C.h < 9 ? 9 : 15; if (lcS.right !== sh) { lcS.left = lcS.bottom = -sh; lcS.right = lcS.top = sh; lcS.far = big ? 190 : 80; lcS.updateProjectionMatrix(); shDirty = 1; } if (Math.hypot(e.x - shAt.x, e.y - shAt.z) > (big ? 9 : 1.3)) shDirty = 1;");
swap("lightCam(lcS, shAt, U.uSM.value, SH / 1024)", "lightCam(lcS, shAt, U.uSM.value, sh / 1024)"); swap('lc === lcD ? 18 : 26', 'lc === lcD ? 18 : lc.right > 20 ? 95 : 40');
swap("z.group.visible = z.mat.uniforms.uGrow.value > 0 && away(z, eu, ev) < 13;", "z.group.visible = C.h <= FARH && z.mat.uniforms.uGrow.value > 0 && away(z, eu, ev) < 18;"); swap("// 正在铺的那一块，水面最后才有", "years(); for (const z of ZONES) if (z.far) { const f = !z.group?.visible && !(focus && dive > .5); z.far.visible = f; z.farW.visible = f && dive < .99; } if (rim) rim.visible = !(focus && dive > .5);");
swap('let inside = false,', `const FARH = 17, FY = { sets: [], i: 0, it: null }; // 远景的几个年份：拨到离哪一年最近，就换成那一年的样子。第一次用到才搭，每帧搭一点
function years() { const m = LOOK.more; if (!m?.length || !FY.mat) return; if (!FY.it) { const D = [DL.start, ...m.map(q => q[0])]; let w = FY.i; D.forEach((q, i) => { if (Math.abs(q - U.uDial.value) < Math.abs(D[w] - U.uDial.value) - 1e-6) w = i; }); if (w === FY.i) return; FY.to = w; farUse(w); FY.it = FY.sets[w] ? [].values() : function* () { const a = []; for (const z of ZONES) { const g = yield* zoneFar(z, FY.mat); g.visible = false; scene.add(g); a.push(g); } FY.sets[w] = a; }(); }
  const t0 = performance.now(); let r; while (!(r = FY.it.next()).done) if (performance.now() - t0 > 10) return; FY.it = null; FY.i = FY.to; ZONES.forEach((z, i) => { z.far.visible = false; z.far = FY.sets[FY.i][i]; }); shDirty = 1; }
let rim = null, inside = false,`);
/* 没有人：镜头自己在地面上方移动 */
swap('scene.add(man.root);', 'man.mute = true; man.root.visible = false; scene.add(man.root); { hand = makeHand(CFG.deep, splatMaterial({ ...mat.uniforms, uFwd: { value: .032 } })); hand.visible = false; scene.add(hand); }');
swap('let man, life,', 'const pan = [0, 0]; let hand, man, life,'); swap('dived = 0; const any', 'dived = 1; const any');
swap("return [a, pl.pos.y + lerp(liftNow, z?.liftDive ?? (CFG.deep ? z?.lift ?? .45 : .28), w), b]; };", "return [a, (CFG.deep ? pl.pos.y : Math.max(pl.pos.y, sea())) + .1, b]; }, gH = (x, z) => zoneAt(...UV(x, z)).ready ? height(x, z) : farH(x, z), gF = (x, z, l) => zoneAt(...UV(x, z)).ready ? foot(x, z, l) : farH(x, z);");
cut('const go = mx || mz, fast', '// 水没过腰就游起来', `{ const f = Math.min(C.h, 40) * (keys.shift ? 1.6 : .8), q = damp(9, dt); pan[0] = lerp(pan[0], mx * f, q); pan[1] = lerp(pan[1], mz * f, q); if (!focus) shift(pan[0] * dt, pan[1] * dt); pl.sp = focus ? 0 : Math.hypot(...pan) / C.h; }
  `);
swap('function walkTo(', "function shift(x, z) { let [u, v] = UV(pl.pos.x + x, pl.pos.z + z); u = clamp(u, GU0 + 1.5, GU1 - 1.5); v = clamp(v, GV0 + 2, GV1 - 2); [pl.pos.x, pl.pos.z] = XZ(u, v); }\nconst GU0 = -21, GU1 = 21, GV0 = -49, GV1 = 49;\nfunction walkTo(");
swap('pl.swim = dep > (was', 'pl.swim = (focus || CFG.deep) && dep > (was'); swap('pl.cr = lerp(pl.cr,', 'pl.sp = 0; pl.cr = lerp(pl.cr,');
swap(': foot(P.x, P.z, pl.low), damp(', ': gF(P.x, P.z, pl.low), damp(');
swap('function enter(p) { going = p; const [x, z] = XZ(...p.stand); walkTo(x, z); if (!pl.to) arrive(); }', 'function enter(p) { if (focus) leave(); if (C.hT > 9) C.hT = LK.h; const [x, z] = XZ(...p.stand); pl.pos.set(x, foot(x, z), z); going = p; arrive(); }');
swap('focus = null; going = null; pt.on = false;', 'if (focus) { [pl.pos.x, pl.pos.z] = XZ(focus.u, focus.v); } focus = null; going = null;'); swap("canvas.style.cursor = ''; ui(); }", 'ui(); }'); swap("canvas.style.cursor = c ? 'pointer' : '';", '');
swap('pt.on = false; pt.near = null; ui();', 'pt.near = null; ui();');
// 左键拖：抓着地走；右键拖：转镜头
swap('else C.azT -= dx * .006;', 'else { const s = cam.right * 2 / innerWidth, a = -dx * s, b = -dy * s / Math.sin(C.el), sa = Math.sin(C.az), ca = Math.cos(C.az); shift(ca * a + sa * b, -sa * a + ca * b); const [x, y, z] = aim(0); C.at.set(x, C.at.y, z); }');
swap("if (ptr.size === 2) {", "if (btn === 2) { drag = 99; C.az = C.azT -= dx * .006; TILT = clamp(TILT + dy * .003, .5, 1.35); p[0] = e.clientX; p[1] = e.clientY; return; } if (ptr.size === 2) {");
swap("ptr.set(e.pointerId, [e.clientX, e.clientY]); drag = 0;", "ptr.set(e.pointerId, [e.clientX, e.clientY]); drag = 0; btn = e.button; pt.dn = 1;"); swap("const up = e => {", "const up = e => { pt.dn = 0;"); swap('const ptr = new Map(); let drag = 0;', 'const ptr = new Map(); let drag = 0, btn = 0;');
swap('te = lerp(LK.el, LK.elDive, w);', 'te = TILT;'); swap('let T = 0, dived', 'const TOP = cube(CFG).top ?? 2.3; let TILT = LK.el, T = 0, dived');
swap('C.hT = clamp(C.hT * f, 2.4, 14);', 'C.hT = clamp(C.hT * f, 2.2, OVER());');
swap('const p = highAt(cx, cy) || poolAt(...hit, -.12); going = null; p ? enter(p) : walkTo(...hit, up); ui(); }', 'const p = highAt(cx, cy) || poolAt(...hit, -.12); if (p) enter(p); else { pt.sx = cx; pt.sy = cy; finger(.016); if (lvl(pt.x, pt.z) > height(pt.x, pt.z)) { rip(pt.x, pt.z, 1.4); splash(.18, 1400, .12); } } ui(); }');
swap("function tap(cx, cy) { stay(); if (focus) return touch(cx, cy);", "function tap(cx, cy) { stay(); if (focus) return touch(cx, cy); if (C.h > FARH) { const [x, z] = under(cx, cy); fly(...UV(x, z)); return; }");
swap('function finger(dt) {', 'const under = (cx, cy) => { let L = sea(), x, z; if (CFG.deep) L = CFG.floor; for (let i = 0; i < 6; i++) { [x, z] = onPlane(cx, cy, L); L = Math.max(gH(x, z), pool(x, z), CFG.deep ? -99 : sea()); } return [x, z, L]; };\nfunction finger(dt) {'); swap('if (!pt.on) { pt.v = 0; return; }', "if (!pt.on || (C.h > FARH && !focus)) { pt.v = 0; $('tip').hidden = true; return; }");
swap('  const c = pickAt(pt.sx, pt.sy); if (c !== pt.near)', '  else [pt.x, pt.z, pt.y] = under(pt.sx, pt.sy);\n  const c = pickAt(pt.sx, pt.sy) || (focus ? null : highAt(pt.sx, pt.sy) || poolAt(pt.x, pt.z, -.12)); if (c !== pt.near)');
swap('else w.set(P.x, P.y + dy, P.z, lerp(w.w, .85, damp(4, dt)));', 'else w.w = lerp(w.w, 0, damp(5, dt));');
swap('E.dive = pl.swim; finger(dt);', `finger(dt); { const h = !focus && pt.on, x = h ? pt.x : me.x, z = h ? pt.z : me.z, d = Math.hypot(x - who.x, z - who.z); who.still = focus ? pl.still : d > .3 * dt ? 0 : who.still + dt; who.x = x; who.z = z; who.y = me.y; [who.u, who.v] = UV(x, z); who.focus = focus; E.dive = focus ? pl.swim : CFG.deep || sea() - gF(x, z) > SWIM ? 1 : 0; } U.uTop.value = focus || C.h > 13 ? 0 : C.at.y + TOP;
  { hand.visible = pt.on && (!!focus || C.h <= FARH) && !document.body.classList.contains('in'); if (hand.visible) { const s = C.h * .050, e = hand.position, y = (focus && pl.swim ? pt.y : Math.max(pt.y, gH(pt.x, pt.z))) + (pt.dn ? 0 : s * .35); e.set(pt.x, lerp(e.y, y, damp(12, dt)), pt.z); hand.scale.setScalar(s); hand.rotation.set(0, C.az, 0); } canvas.style.cursor = hand.visible ? 'none' : C.h > FARH ? 'pointer' : ''; }
  marks(); chart(dt);`);
swap('const s = focus ? clamp(focus.h * C.fz * 1.15, .55, 1.9) : 1.9;', 'const s = focus ? clamp(focus.h * C.fz * 1.15, .55, 1.9) : clamp(C.h * .85, 1.9, 6);');
swap("e.pointerType === 'mouse' || (focus && ptr.size)", "e.pointerType === 'mouse' || ptr.size");
// 近处的地标、小地图、全景
swap('/* ---------- 每一步 ---------- */', `const mk = new Map(); function marks() { for (const p of SPOTS) { let e = mk.get(p); const on = p.zone.shown && !focus && C.h < 13 && Math.abs(p.u - me.u) < 14 && Math.abs(p.v - me.v) < 14; if (!on) { if (e) e.hidden = true; continue; } if (!e) { e = document.createElement('button'); e.className = 'mk'; e.setAttribute('aria-label', '凑近看' + p.name); e.onclick = () => { audio(); enter(p); e.blur(); }; e.onpointerenter = () => { pt.on = false; $('tip').hidden = false; $('tip').textContent = p.name; const b = e.getBoundingClientRect(); $('tip').style.transform = \`translate(\${clamp(b.right + 6, 0, innerWidth - 150)}px,\${b.top}px)\`; }; e.onpointerleave = v => { $('tip').hidden = true; if (v.pointerType === 'mouse') { pt.on = true; pt.sx = v.clientX; pt.sy = v.clientY; } }; document.body.append(e); mk.set(p, e); } const [x, z] = XZ(p.u, p.v), [a, b] = scr2({ x, y: p.rim, z, h: .1 }); e.hidden = false; e.style.transform = \`translate(\${Math.round((a / cam.right + 1) / 2 * innerWidth) - 22}px,\${Math.round((1 - b / cam.top) / 2 * innerHeight) - 22}px)\`; } }
// 全景有多高：整张地图正好装下
const OVER = () => { const a = Math.abs(Math.sin(LOOK.az)), c = Math.cos(LOOK.az), w = 98 * c + 42 * a, h = (98 * a + 42 * c) * Math.sin(LK.el) + 4; return Math.max(h * 1.12, w * 1.06 * innerHeight / innerWidth); };
function fly(u, v, h = 7) { if (focus) leave(); going = null; pan[0] = pan[1] = 0; [pl.pos.x, pl.pos.z] = XZ(clamp(u, -19.5, 19.5), clamp(v, -47, 47)); C.hT = h; const z = zoneAt(u, v); if (!z.ready) wish = z; }
const over = () => { fly(0, 0, OVER()); C.azT = Math.PI / 4 + LOOK.az; TILT = LK.el; };
let mcI = null, mcT = 0; function chart(dt) { if ((mcT -= dt) > 0) return; mcT = .1; const c = $('mc'), g = c.getContext('2d'), w = c.width = FL, h = c.height = FW; if (!mcI || mcI.s !== Math.round(sea() * 50)) { mcI = g.createImageData(w, h); const tops = new Int32Array(w * h).fill(-1); for (const [q, c] of FAR.x) tops[Math.floor(q / 256)] = c; mcI.s = Math.round(sea() * 50); const s = CFG.deep ? -99 : sea(), D = CFG.moods.find(m => m.id === CFG.mood).deep.map(v => Math.pow(Math.min(1, v * 1.5), 1 / 2.2) * 255); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = i * FW + j, o = (j * w + i) * 4, L = Math.max(s, FAR.l[a] / 100), d = L - FAR.t[a] / 100, tp = tops[a], k = d > 0 && tp < 0 ? Math.min(.85, .45 + d * .35) : 0; for (let q = 0; q < 3; q++) mcI.data[o + q] = FAR.t[a] < -9000 ? D[q] : tp >= 0 ? (tp >> [10, 5, 0][q] & 31) * 9 : FAR.c[q][a] * 1.2 * (1 - k) + D[q] * k; mcI.data[o + 3] = 255; } } g.putImageData(mcI, 0, 0); const x = (me.v + 49) / 98 * w, y = (me.u + 21) / 42 * h; if (C.h <= FARH) { g.fillStyle = '#1d2530'; g.fillRect(x - 9, y - 9, 18, 18); g.fillStyle = '#fffdf5'; g.fillRect(x - 5, y - 5, 10, 10); } const t = C.h > FARH ? '整个' + CFG.name : zoneAt(me.u, me.v).name; if ($('pl').textContent !== t) $('pl').textContent = t; }
$('mc').onclick = e => { const b = $('mc').getBoundingClientRect(); audio(); fly((e.clientY - b.top) / b.height * 42 - 21, (e.clientX - b.left) / b.width * 98 - 49); }; $('ov').onclick = () => { audio(); over(); };
/* ---------- 每一步 ---------- */`);
swap("const setMood = m => { mood = m;", "const setMood = m => { mood = m; { const n = CFG.dark || m === 'night', P = n ? [[.055, .078, .141], [.09, .11, .17]] : { dawn: [[.93, .87, .84], [.97, .95, .91]], dusk: [[.80, .72, .78], [.95, .86, .78]] }[m] || [[.863, .925, .937], [.969, .957, .918]]; FN.uniforms.uP0.value.set(...P[0]); FN.uniforms.uP1.value.set(...P[1]); document.body.classList.toggle('nt', n); }");
swap("'habitats5v-' + CFG.id", "'habitats5c-' + CFG.id"); swap("'低下头（F）'", "'退回去（F）'"); swap('抬头看${p.name}', '凑近看${p.name}');
// 铺好就直接换上，不用一片片飘下来
swap('g.value = Math.min(1, a + dt / (calm ? .01 : swift ? 1.7 : 3)); z.shown = g.value > .7;', 'g.value = 1; z.shown = true;'); swap('(!a && away(z, eu, ev) > 8)', 'false'); swap('uIntro: 0,', 'uIntro: 1,');
swap("window.__ready = true;", "window.__ready = true; $('go').disabled = false;");
/* 右上角的面板：小地图和地名 */
swap("const openMap = v => { $('map').hidden = !v; $('wb').setAttribute('aria-expanded', v); };", "const openMap = () => {}, showMap = v => { $('map').hidden = !v; $('wb').setAttribute('aria-pressed', v); };");
swap("openMap($('map').hidden); }; $('close')", "showMap($('map').hidden); }; $('close')"); swap("if (k === 'm') openMap($('map').hidden);", "if (k === 'm') showMap($('map').hidden);"); swap("else if (!$('map').hidden) openMap(false); ", '');
cut("function strip() {", 'function arriveAt(', "function strip() { $('count').textContent = `${(total / 1e4).toFixed(0)} 万块小方块`; }\n");
swap("if (first) return; $('place')", "if (first || C.h > FARH) return; $('place')");
cut('function visit(z) {', 'function stay()', 'function visit(z) { fly(...z.start); }\n'); swap('if (z === wish) { sayT = .01; visit(z); }', 'if (z === wish) wish = null;'); swap('if (wish) { wish = null; sayT = .01; }', '');
// 下一件可以看的事
swap("const count = () => { $('nb').textContent = `手记 ${got.size} / ${NOTES.length}`; };", "let askN = null; const count = () => { $('prog').textContent = `看到了 ${got.size} / ${NOTES.length} 件事`; if (!askN || got.has(askN.k)) nextAsk(); }, nextAsk = () => { const L = NOTES.filter(n => !got.has(n.k)), i = askN ? NOTES.indexOf(askN) : -1; askN = L.find(n => NOTES.indexOf(n) > i) || L[0] || null; $('ask').textContent = askN ? askN.how : '这里你都看过了。'; $('wlk').hidden = !askN; if (askN) $('wlk').textContent = '去' + askN.zone.name; };");
swap("$('rl').onclick", "$('ask').onclick = nextAsk; $('wlk').onclick = () => { audio(); if (askN) visit(askN.zone); }; $('go').onclick = () => { audio(); document.body.classList.remove('in'); const at = last(); fly(...(at || (ZONES.find(z => z.id === CFG.start) || ZONES[0]).start), LK.h); if (!got.size) say('按住地面拖着走，点白色的小方块凑近看', 7); }; $('rl').onclick");
swap('function keep(dt) { if (', "function keep(dt) { if (C.hT > FARH || document.body.classList.contains('in') || ");
/* 开场：先把远景摆出来，近处在后面慢慢铺 */
swap('resize(); setCam();', 'resize(); setCam(); await loadFar(LOOK.far); for (const m of LOOK.more || []) await loadFar(m[1]); farLevels(levT.image.data); levT.needsUpdate = true;');
cut("const it = raise(z0);", "if (d.pos)", `$('load').textContent = '一块一块摆好……'; { const all = function* () { const fm = splatMaterial({ ...U, uPair: { value: 0 } }); for (const z of ZONES) { z.far = yield* zoneFar(z, fm); z.farW = pools(z, poolMat); scene.add(z.far); water.add(z.farW); } rim = yield* skirt(fm); scene.add(rim); FY.mat = fm; FY.sets[0] = ZONES.map(z => z.far); }, it = all(); let t0 = performance.now(); while (!it.next().done) if (performance.now() - t0 > 40 && !document.hidden) { await new Promise(f => setTimeout(f)); t0 = performance.now(); } }
  wish = z0; if (!CFG.lazy) queue.push(...ZONES); C.h = C.hT = OVER(); `);
swap("else put(...(at && !blocked(...XZ(...at)) ? at : z0.start));", "else { put(0, 0); } if (link || d.pos) document.body.classList.remove('in');"); swap("s = sea() - foot(x, z) > SWIM ? 1 : 0;", "s = CFG.deep ? 1 : 0;");
swap('const k = 34 / 150, e = U.uEye.value; sm.position.set(', "const f = C.h > 12 ? 4 : 1, k = 34 / 150 * f, e = U.uEye.value; sm.scale.set(f, 1, f); sm.position.set(");
swap('snap(p) { if (focus) leave();', 'fly, over, get hand() { return hand; }, snap(p) { if (focus) leave();');
swap("$('act').hidden = !p || !!going;", "$('act').hidden = !p || !!going || (!focus && C.hT > FARH);"); swap("if (!focus && !going) { const b = poolAt(P.x, P.z, .75); if (b !== near)", "if (!focus && !going) { const b = C.hT > FARH ? null : poolAt(P.x, P.z, .75); if (b !== near)");
// 近景写了 dry 的，进去时把「在水下」的记号清掉（刚从水底那处直接跳过来时用得上）
{ const a = 'const [x, z] = XZ(...p.stand); pl.pos.set('; if (s.split(a).length !== 2) throw Error('enter'); s = s.replace(a, 'const [x, z] = XZ(...p.stand); if (p.dry) pl.low = pl.swim = 0; pl.pos.set('); }
save('main.js');
