// 由 gen.mjs 从 voxel/main.js 生成，别直接改
// 由 gen-main.mjs 从 engine/main.js 生成，别直接改
import * as THREE from 'three';
import { CFG } from '../engine/cfg.js';
import { S, splatMaterial, waterMaterial, steamMaterial, steam, toMesh, toTiles, setupGL, GL, Cloud, K } from './splat.js';
import { hand as makeHand } from './hand.js';
import { cube } from './settings.js';
import { FAR, load as loadFar, use as farUse, ground as farH, levels as farLevels, zoneFar, skirt, pools, W as FW, L as FL } from './far.js';
import { voxZone, voxModel, rawModel } from './vox.js';
import { LOOK } from '../voxel/look.js';
import { NU, NV, NR } from '../engine/grid.js';
import { ZONES, GRID, SPOTS, SOLID, FLOOR, BACK, SHORE, buildZone, poolGeometry, relevel, height, pool, zoneAt, away, matAt, H, LEV, XZ, UV, LOW, HIGH } from '../engine/coast.js';
import { blocked as shut, foot, level, route, deckAt, SWIM } from '../engine/walk.js';
import { makeLife } from '../engine/life/kit.js';
import { buildPerson } from '../engine/person.js';
import { buildRov } from '../engine/rov.js';

{ const only = new URLSearchParams(location.search).get('only')?.split(','); if (only) for (let i = ZONES.length - 1; i >= 0; i--) if (!only.includes(ZONES[i].id)) ZONES.splice(i, 1); } // 调试用：?only=a,b 只铺这几块
const NOTES = ZONES.flatMap(z => z.notes.map(([k, name, how, a, s]) => ({ k, name, how, a, s, zone: z })));
const $ = id => document.getElementById(id), V = (...a) => new THREE.Vector3(...a);
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), damp = (r, dt) => 1 - Math.exp(-r * dt), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 天光 ---------- */
// wat：潜下去以后四周的水色；ray：一道道光柱有多亮
const lin = h => new THREE.Color(h).toArray().map(v => -Math.log(1 - Math.min(.98, v)));   // 预先抵消色调映射，让底色准确
const MOOD = Object.fromEntries(CFG.moods.map(m => [m.id, { ...m, ...LOOK.moods?.[m.id], bg: lin(LOOK.moods?.[m.id]?.bg || m.bg), wat: lin(LOOK.moods?.[m.id]?.wat || m.wat) }]));
let mood = CFG.mood, cur = structuredClone(MOOD[mood]), view = 0;

/* ---------- 渲染器与共享参数 ---------- */
const canvas = $('c'), R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
setupGL(R.getContext()); R.autoClear = false; R.outputColorSpace = THREE.LinearSRGBColorSpace;
const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, ...o }), LIN = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
const depthT = (w, h) => new THREE.DepthTexture(w, h, THREE.UnsignedIntType), shRT = s => rt(s, s, { type: THREE.UnsignedByteType, depthTexture: depthT(s, s) });
const RT = { main: rt(4, 4, { depthTexture: depthT(4, 4), samples: 4 }), wet: rt(4, 4), b1: rt(4, 4, LIN), b2: rt(4, 4, LIN), shS: shRT(2048), shD: shRT(512), tiny: rt(4, 4) };
const scr = document.createElement('canvas'); scr.width = 40; scr.height = 24; const sg = scr.getContext('2d'), scrT = new THREE.CanvasTexture(scr); scrT.flipY = false; scrT.generateMipmaps = false; scrT.minFilter = THREE.LinearFilter;
const levT = new THREE.DataTexture(new Float32Array(NU * NV * 2).fill(-9), NU, NV, THREE.RGFormat, THREE.FloatType), RNG = 190;
const U = Object.fromEntries(Object.entries({
  uView: V(), uViewW: V(), uRight: V(), uUp: V(), uSun: V(), uSunC: V(), uSky: V(), uGnd: V(), uBg: V(), uDeep: V(), uHor: V(), uBend: V(), uOpen: 1, uWag: 0, uTime: 0, uPx: .03, uScale: 1, uIntro: 1, uDive: 0, uGobo: 1, uNight: 0, uSea: LOW, uChop: 1, uWet: .4, uK: .6, uCau: 1, uFat: 1, uGrow: 0, uPair: -1, uMi: 1, uEye: new THREE.Vector2(), uWho: new THREE.Vector4(), uRng: RNG,
  uPw: new Float32Array(4), uLp: Array.from({ length: 6 }, () => V()), uLc: Array.from({ length: 6 }, () => V()), uLr: [1, 1, 1, 1, 1, 2.3], uSM: new THREE.Matrix4(), uSD: new THREE.Matrix4(),
  uShS: RT.shS.depthTexture, uShD: RT.shD.depthTexture, uScr: scrT, uLev: levT, uCol: RT.main.texture, uDep: RT.main.depthTexture, uMode: 0, uPix: new THREE.Vector2(), uRes: new THREE.Vector2(), uRip: Array.from({ length: 10 }, () => new THREE.Vector4()), uInk: new THREE.Vector4(), uDial: 0, uUV: 0, uTop: 0, uWide: 0, uFwd: 0, uJoy: LOOK.joy, uSpot: new THREE.Vector4()
}).map(([k, value]) => [k, { value }]));
const mat = splatMaterial(U), shMat = splatMaterial(U, true), scene = new THREE.Scene(), water = new THREE.Scene(); scene.matrixAutoUpdate = scene.matrixWorldAutoUpdate = false;
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 10, 10 + RNG), SH = 9, lcS = new THREE.OrthographicCamera(-SH, SH, SH, -SH, 1, 56), lcD = new THREE.OrthographicCamera(-1.9, 1.9, 1.9, -1.9, 1, 40);
lcS.layers.set(0); lcD.layers.set(1); cam.layers.enable(1);

// 灯塔的光柱：朝着镜头的两片长三角，加在画面上。哪块地有 beam 就在哪儿亮
const BEAM = { uDep: { value: RT.main.depthTexture }, uView: U.uView, uFrom: { value: V() }, uDir: { value: V(1, 0, 0) }, uAmp: { value: 0 } }, beam = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide, uniforms: BEAM,
  vertexShader: 'uniform vec3 uView,uFrom,uDir; out vec2 v; void main(){ float s=position.x, q=position.y; vec3 d=uDir*position.z, w=normalize(cross(d,uView)); v=vec2(s,q); gl_Position=projectionMatrix*viewMatrix*vec4(uFrom+d*(.30+s*15.)+w*q*mix(.13,1.15,s),1.); }',
  fragmentShader: 'precision highp float; precision highp sampler2D; uniform sampler2D uDep; uniform float uAmp; in vec2 v; out vec4 o; void main(){ if(texelFetch(uDep,ivec2(gl_FragCoord.xy),0).r<gl_FragCoord.z) discard; float e=1.-v.y*v.y, k=pow(1.-v.x,1.7); o=vec4(vec3(1.,.84,.55)*uAmp*e*e*k,0.); }' }));
beam.geometry.setAttribute('position', new THREE.Float32BufferAttribute([1, -1].flatMap(d => [0, -1, d, 1, -1, d, 1, 1, d, 0, -1, d, 1, 1, d, 0, 1, d]), 3)); beam.frustumCulled = false; beam.visible = false; water.add(beam);

// 全屏后期
const fsC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsM = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), fsS = new THREE.Scene(); fsM.frustumCulled = false; fsS.add(fsM);
const pass = (u, body) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'out vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `precision highp float; precision highp int; in vec2 v; out vec4 o; ${GL.BAYER}${body}` });
const CP = pass({ t: { value: RT.main.texture } }, 'uniform sampler2D t; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); o=texelFetch(t,p,0); if(o.a<.97) for(int r=1;r<7;r++){ vec4 a=texelFetch(t,p+ivec2(0,r),0), b=texelFetch(t,p-ivec2(0,r),0); if(a.a>.97&&b.a>.97){ o=b; return; } a=texelFetch(t,p+ivec2(r,0),0); b=texelFetch(t,p-ivec2(r,0),0); if(a.a>.97&&b.a>.97){ o=b; return; } } }');
// 潜在水里：代替 CP。远处化进水色里，再从水面斜着落下几道光。光柱是沿着视线取几个点，各自往太阳的方向找到水面，看那里亮不亮
const UW = pass({ t: { value: RT.main.texture }, d: { value: RT.main.depthTexture }, uCam: { value: V() }, uRay: { value: 1 }, ...Object.fromEntries(['uBg', 'uSunC', 'uSky', 'uSun', 'uView', 'uRight', 'uUp', 'uTime', 'uPx', 'uRng', 'uSea', 'uDive', 'uRes', 'uPix'].map(k => [k, U[k]])) }, `
uniform sampler2D t,d; uniform vec3 uCam,uBg,uSunC,uSky,uSun,uView,uRight,uUp; uniform float uTime,uPx,uRng,uSea,uDive,uRay; uniform vec2 uRes; uniform ivec2 uPix; ${GL.NOISE}
const ivec2 NB[8]=ivec2[8](ivec2(0,1),ivec2(0,-1),ivec2(1,0),ivec2(-1,0),ivec2(0,2),ivec2(0,-2),ivec2(2,0),ivec2(-2,0));
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 C=texelFetch(t,p,0); float z=texelFetch(d,p,0).r, by=bayer(p+uPix); vec2 s=(vec2(p)+.5-uRes*.5)*uPx, q=gl_FragCoord.xy/uRes;
  if(C.a<.5) for(int i=0;i<8;i++){ vec4 N=texelFetch(t,p+NB[i],0); if(N.a>.5){ C=N; z=texelFetch(d,p+NB[i],0).r; break; } } // 片与片之间漏出来的针眼，拿旁边的补上
  vec3 o0=uCam+uRight*s.x+uUp*s.y, bg=uBg*mix(.62,1.42,q.y); float l0=max((o0.y-uSea)/uView.y,0.), l=C.a<.5?1e3:10.+z*uRng, l1=min(l,l0+4.6), w=max(l1-l0,0.);
  vec3 c=C.a<.5?bg:C.rgb; if(uRay<.004){ o=mix(C,vec4(c,1.),uDive); return; } float b=0.; vec2 k=uSun.xz/max(uSun.y,.35); for(int i=0;i<5;i++){ vec3 P=o0-uView*(l0+w*(float(i)+by)/5.); float dp=uSea-P.y; vec2 e=P.xz+k*dp; float n=vn(e*1.25+vec2(uTime*.11,-uTime*.08))*.72+vn(e*3.1-vec2(uTime*.17,uTime*.05))*.28; b+=sst(.56,.86,n)*exp(-dp*.62); }
  c+=(uSunC*vec3(${CFG.water.beam.map(x => x.toFixed(3))})+uSky*vec3(${CFG.water.beam.map(x => (x * 1.9).toFixed(3))}))*b*w*.018*uRay; o=mix(C,vec4(c,1.),uDive); }`);
const BR = pass({ t: { value: RT.wet.texture } }, 'uniform sampler2D t; void main(){ vec3 s=vec3(0); vec2 e=1./vec2(textureSize(t,0)); for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){ vec3 c=min(texture(t,v+vec2(i,j)*e*1.3).rgb,vec3(3.5)); float l=max(c.r,max(c.g,c.b)); s+=c*smoothstep(1.15,2.6,l);} o=vec4(s/9.,1.); }');
const BL = pass({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; void main(){ vec3 s=vec3(0); float w=0.; for(int i=-6;i<=6;i++){ float k=exp(-float(i*i)/14.); s+=texture(t,v+d*float(i)).rgb*k; w+=k; } o=vec4(s/w,1.); }');
const FN = pass({ t: { value: RT.wet.texture }, b: { value: RT.b1.texture }, uS: { value: 3 }, uF: { value: new THREE.Vector2() }, uPix: U.uPix, uMode: U.uMode, uBg: U.uBg, uLev: { value: 255 }, uP0: { value: V() }, uP1: { value: V() } }, `
uniform sampler2D t,b; uniform vec3 uBg; uniform float uS,uLev; uniform vec3 uP0,uP1; uniform vec2 uF; uniform ivec2 uPix; uniform int uMode;
void main(){ ivec2 p=ivec2(floor(gl_FragCoord.xy/uS+uF+1.)); vec2 sz=vec2(textureSize(t,0)); vec4 C=texelFetch(t,p,0); vec3 c=C.rgb; vec2 q=(vec2(p)+.5)/sz;
  if(uMode==2){ if(C.a<.5) c=vec3(.21,.21,.9); o=vec4(pow(max(c,0.),vec3(1./2.2)),1.); return; }
  float ca=clamp(C.a,0.,1.); c/=max(ca,.01); c+=texture(b,q).rgb*(uP0.b<.3?.4:.10)*ca; c=1.-exp(-c);
  float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.10); c=pow(max(c,0.),vec3(1./2.2));
  vec2 k=(q-.5)*vec2(1.,.9); c*=1.-(uLev>300.?0.:.12)*smoothstep(.3,.8,dot(k,k)*2.)*0.; c=mix(mix(uP1,uP0,gl_FragCoord.y/(float(textureSize(t,0).y)*uS)),c,ca);
  float by=bayer(p+uPix); c=floor(c*uLev+by)/uLev; o=vec4(c,1.); }`);
function blit(m, target) { fsM.material = m; R.setRenderTarget(target); R.render(fsS, fsC); }

/* ---------- 画面尺寸与镜头 ---------- */
const AZ = LOOK.az, LK = CFG.look, C = { az: Math.PI / 4 + AZ, azT: Math.PI / 4 + AZ, el: LK.el, h: LK.h, hT: LK.h, fz: 1, ox: 0, oz: 0, at: V(0, .4, 0), S: 3, W: 0, H: 0 };
let slow = 0; function resize() {
  const d = Math.min(devicePixelRatio || 1, 3), w = Math.max(2, innerWidth * d | 0), h = Math.max(2, innerHeight * d | 0); R.setPixelRatio(1); R.setSize(w, h, false);
  C.S = Math.max(slow ? 2 : 1, Math.round(Math.sqrt(w * h / 3.4e6))); C.W = Math.ceil(w / C.S) + 3; C.H = Math.ceil(h / C.S) + 3; RT.main.setSize(C.W, C.H); RT.wet.setSize(C.W, C.H); RT.b1.setSize(C.W >> 1, C.H >> 1); RT.b2.setSize(C.W >> 1, C.H >> 1); U.uRes.value.set(C.W, C.H);
}
addEventListener('resize', resize);
function setCam() {
  const ce = Math.cos(C.el), sn = Math.sin(C.el), sa = Math.sin(C.az), ca = Math.cos(C.az), D = U.uView.value.set(ce * sa, sn, ce * ca), Rt = U.uRight.value.set(ca, 0, -sa), Up = U.uUp.value.crossVectors(D, Rt), port = innerWidth < innerHeight ? (focus ? 1.0 : 1.35) : 1, px = C.h / C.H * port;
  // 水的折射率 1.33：斜着看下去，水里的视线更陡，东西显得更浅
  const sw = ce / lerp(1.33, 1, U.uDive.value), cw = Math.sqrt(1 - sw * sw); U.uViewW.value.set(sw * sa, cw, sw * ca); U.uK.value = (sw / cw) / (ce / sn);
  const a = C.at.dot(Rt) / px, b = C.at.dot(Up) / px, ia = Math.round(a), ib = Math.round(b), t = C.at.clone().addScaledVector(Rt, (ia - a) * px).addScaledVector(Up, (ib - b) * px);
  U.uPx.value = px; U.uPix.value.set(ia, ib); FN.uniforms.uF.value.set(a - ia, b - ib); FN.uniforms.uS.value = C.S;
  cam.left = -(cam.right = C.W * px / 2); cam.bottom = -(cam.top = C.H * px / 2); cam.position.copy(t).addScaledVector(D, 105); UW.uniforms.uCam.value.copy(cam.position); cam.up.set(0, 1, 0); cam.lookAt(t); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
// 影子相机跟着镜头走，每次只挪整数个影子像素，影子边才不会爬
const X3 = V(), Y3 = V();
const lightCam = (lc, at, m, tex) => { lc.position.copy(at).addScaledVector(U.uSun.value, lc === lcD ? 18 : lc.right > 20 ? 95 : 40); lc.lookAt(at); lc.updateMatrixWorld(); if (tex) { lc.matrixWorld.extractBasis(X3, Y3, D3); const a = at.dot(X3), b = at.dot(Y3); lc.position.addScaledVector(X3, Math.round(a / tex) * tex - a).addScaledVector(Y3, Math.round(b / tex) * tex - b); lc.updateMatrixWorld(); } m.multiplyMatrices(lc.projectionMatrix, lc.matrixWorldInverse); }, D3 = V();
// 先看整块地在不在屏幕里，再看它的每一小块片：屏幕外的跳过；法线都落在一个圆锥里，连最偏的那片也背对镜头的，也跳过（水下的视线更陡，两种都要算）。
// 屏幕内外用 (u, y, v) 里的盒子来比，比包住它的球紧得多。水下的东西看着会浮起来一点，盒子往上放宽；还没长好的地块，片是从四周和头顶上飘下来的，盒子放大一圈（e）
let noCull = false;
const seen = (a, t, D) => Math.cos(Math.max(0, Math.acos(clamp(a.dot(D), -1, 1)) - t)) > -.12;
const cull = on => {
  const all = !on || noCull || view === 1 || U.uScale.value < .96, r = U.uRight.value, p = U.uUp.value, [ru, rv] = UV(r.x, r.z), [pu, pv] = UV(p.x, p.z), [au, av] = UV(C.at.x, C.at.z), ay = C.at.y, w = cam.right, h = cam.top, k = Math.max(0, 1 - U.uK.value) / 2, top = CFG.deep ? -9 : sea() + .15;
  const inside = (b, e) => { const up = Math.max(.5, top - b[6]) * k + e * 1.4, du = b[0] - au, dy = b[1] + up - ay, dv = b[2] - av; return Math.abs(du * ru + dv * rv) < w + Math.abs(ru) * (b[3] + e) + Math.abs(rv) * (b[5] + e) && Math.abs(du * pu + dy * p.y + dv * pv) < h + Math.abs(pu) * (b[3] + e) + Math.abs(p.y) * (b[4] + up) + Math.abs(pv) * (b[5] + e); };
  for (const z of ZONES) {
    if (!z.group?.visible) continue; const e = z.mat.uniforms.uGrow.value >= 1 ? 0 : 1.15; if (!all && !inside(z.box, e)) { z.group.visible = false; continue; }
    for (const m of z.tiles) { const { box, cone } = m.userData; m.visible = all || (!(cone && !seen(...cone, U.uView.value) && !seen(...cone, U.uViewW.value)) && inside(box, e)); }
  }
};
const FARH = 17, FY = { sets: [], i: 0, it: null }; // 远景的几个年份：拨到离哪一年最近，就换成那一年的样子。第一次用到才搭，每帧搭一点
function years() { const m = LOOK.more; if (!m?.length || !FY.mat) return; if (!FY.it) { const D = [DL.start, ...m.map(q => q[0])]; let w = FY.i; D.forEach((q, i) => { if (Math.abs(q - U.uDial.value) < Math.abs(D[w] - U.uDial.value) - 1e-6) w = i; }); if (w === FY.i) return; FY.to = w; farUse(w); FY.it = FY.sets[w] ? [].values() : function* () { const a = []; for (const z of ZONES) { const g = yield* zoneFar(z, FY.mat); g.visible = false; scene.add(g); a.push(g); } FY.sets[w] = a; }(); }
  const t0 = performance.now(); let r; while (!(r = FY.it.next()).done) if (performance.now() - t0 > 10) return; FY.it = null; FY.i = FY.to; ZONES.forEach((z, i) => { z.far.visible = false; z.far = FY.sets[FY.i][i]; }); shDirty = 1; }
let rim = null, inside = false, shDirty = 1, shT = 0, ema = .016, ground = []; const shAt = V(99, 0, 99);
// 慢机器：岩石少画近三成，每片放大一点补上（同一块里的片是打乱的，截断就是均匀变稀）
function lite(v) { slow = v ? 1 : 0; U.uFat.value = v ? 1.28 : 1; resize(); }
function draw() { inside = true; try { paint(); } finally { inside = false; } }
function paint() {
  setCam(); const F = focus ? U.uPl : pl.pos, [eu, ev] = eye(), dive = U.uDive.value; for (const z of ZONES) if (z.group) { z.group.visible = C.h <= FARH && z.mat.uniforms.uGrow.value > 0 && away(z, eu, ev) < 18; const on = z.group.visible && dive < .99; if (z.water) { z.water.visible = on; if (z.steam) z.steam.visible = on || (z.group.visible && z.smoky); } } years(); for (const z of ZONES) if (z.far) { const f = !z.group?.visible && !(focus && dive > .5); z.far.visible = f; z.farW.visible = f && dive < .99; } if (rim) rim.visible = !(focus && dive > .5);
  for (const o of scene.children) if (o.visible && !o.still) o.updateMatrixWorld(); // 只算这一次，后面几遍画的时候不再重算。看不见的不算，铺好的地从来不动，也不算
  scene.overrideMaterial = shMat; R.setClearColor(0xffffff, 1);
  const e = U.uEye.value, big = C.h > FARH, sh = big ? 56 : C.h < 9 ? 9 : 15; if (lcS.right !== sh) { lcS.left = lcS.bottom = -sh; lcS.right = lcS.top = sh; lcS.far = big ? 190 : 80; lcS.updateProjectionMatrix(); shDirty = 1; } if (Math.hypot(e.x - shAt.x, e.y - shAt.z) > (big ? 9 : 1.3)) shDirty = 1; else if (!shDirty && shT && T - shT > 1) shDirty = 2; // 停下来一秒后补画一次：万一刚才那次没画好，不会一直留着
  if (shDirty) { cull(false); shAt.set(e.x, clamp(height(e.x, e.y), -2.2, 4), e.y); lightCam(lcS, shAt, U.uSM.value, sh / 1024); const hid = ZONES.filter(z => z.group?.visible && z.mat.uniforms.uGrow.value < .45); for (const z of hid) z.group.visible = false; R.setRenderTarget(RT.shS); R.clear(); R.render(scene, lcS); for (const z of hid) z.group.visible = true; shT = shDirty === 1 ? T : 0; shDirty = 0; }
  { const s = focus ? clamp(focus.h * C.fz * 1.15, .55, 1.9) : clamp(C.h * .85, 1.9, 6); if (Math.abs(lcD.right - s) > .01) { lcD.left = lcD.bottom = -s; lcD.right = lcD.top = s; lcD.updateProjectionMatrix(); } U.uMi.value = s / 1.9; }
  lightCam(lcD, V(F.x, F.y + (focus ? 0 : .7 * (1 - pl.dv)), F.z), U.uSD.value); R.setRenderTarget(RT.shD); R.clear(); R.render(scene, lcD); scene.overrideMaterial = null; cull(true);
  R.setClearColor(0, 0); R.setRenderTarget(RT.main); R.clear(); R.render(scene, cam);
  R.setRenderTarget(RT.wet); R.clear(); blit(dive > 0 ? UW : CP, RT.wet); R.render(water, cam);
  blit(BR, RT.b1); const d = BL.uniforms; d.t.value = RT.b1.texture; d.d.value.set(1.5 / RT.b1.width, 0); blit(BL, RT.b2); d.t.value = RT.b2.texture; d.d.value.set(0, 1.5 / RT.b1.height); blit(BL, RT.b1);
  blit(FN, null);
}
U.uPl = V();

/* ---------- 声音：浪、水滴 ---------- */
const snd = { on: true, ctx: null };
function audio() {
  if (snd.ctx || !snd.on) return; const A = snd.ctx = new (window.AudioContext || window.webkitAudioContext)(), out = snd.out = A.createGain(); out.gain.value = .5; const lp = snd.lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2e4; out.connect(lp).connect(A.destination);
  const nb = snd.nb = A.createBuffer(1, A.sampleRate * 4, A.sampleRate), d = nb.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .9 + (Math.random() * 2 - 1) * .1; d[i] = l * 3; }
  for (const [f, g0, r, dep] of CFG.sound) { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(), o = A.createOscillator(), og = A.createGain(); s.buffer = nb; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .5; g.gain.value = g0; o.frequency.value = r; og.gain.value = dep; o.connect(og).connect(g.gain); o.start(); s.connect(b).connect(g).connect(out); s.start(); }
}
// 一个音：从 f 滑到 f2，响 t 秒，v 多大声，d 秒以后再响；fm 是 [每秒抖几次, 抖多宽]
function blip(f, t = .1, f2, v = 1, d = 0, fm) { const A = snd.ctx; if (!A || !snd.on) return; const o = A.createOscillator(), g = A.createGain(), n = A.currentTime + d; if (fm) { const l = A.createOscillator(), q = A.createGain(); l.frequency.value = fm[0]; q.gain.value = fm[1]; l.connect(q).connect(o.frequency); l.start(n); l.stop(n + t + .06); } o.type = 'sine'; o.frequency.setValueAtTime(f, n); if (f2) o.frequency.exponentialRampToValueAtTime(f2, n + t); v < .5 ? (g.gain.setValueAtTime(.0001, n), g.gain.exponentialRampToValueAtTime(.16 * v, n + t * .3)) : g.gain.setValueAtTime(.16 * v, n); g.gain.exponentialRampToValueAtTime(.0001, n + t + .05); o.connect(g).connect(snd.out); o.start(n); o.stop(n + t + .06); }
function splash(v, f = 900, t = .25) { const A = snd.ctx; if (!A || !snd.on) return; const s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(), n = A.currentTime; s.buffer = snd.nb; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); s.connect(b).connect(g).connect(snd.out); s.start(n, Math.random() * 3, t); }

/* ---------- 手记 ---------- */
const KEY = 'habitats5c-' + CFG.id; let got = new Set(), sayT = 0, lastN = {}; try { got = new Set(JSON.parse(localStorage.getItem(KEY) || '[]').filter(k => NOTES.some(n => n.k === k))); } catch { /* 沙盒里没有存储，就只记这一次 */ }
// 人站在哪儿也记着，下次打开还在那里；没动就不写
const SPOT = KEY + '-at'; let keepT = 2, kept; try { kept = localStorage.getItem(SPOT); } catch { /* 同上 */ }
const last = () => { try { const p = JSON.parse(kept); return p?.length === 2 && p.every(Number.isFinite) ? p : null; } catch { return null; } };
function keep(dt) { if (C.hT > FARH || document.body.classList.contains('in') || (keepT -= dt) > 0) return; keepT = 2; const s = JSON.stringify([+me.u.toFixed(2), +me.v.toFixed(2)]); if (s !== kept) try { localStorage.setItem(SPOT, kept = s); } catch { /* 同上 */ } }
const say = (s, t = 5) => { $('say').textContent = s; $('say').classList.add('on'); sayT = t; };
function note(k) {
  const n = NOTES.find(n => n.k === k); if (T - (lastN[k] ?? -99) < 6) return; lastN[k] = T; if (got.has(k)) return say(n.a, 5);
  got.add(k); try { localStorage.setItem(KEY, JSON.stringify([...got])); } catch { /* 同上 */ } $('ct').textContent = n.name; $('ca').textContent = n.a; $('cs').textContent = n.s; $('card').classList.add('on'); cardT = 16; $('say').classList.remove('on'); sayT = 0; blip(660, .12, 880); setTimeout(() => blip(990, .2), 130); count(); book();
}
let cardT = 0; let askN = null; const count = () => { $('prog').textContent = `看到了 ${got.size} / ${NOTES.length} 件事`; if (!askN || got.has(askN.k)) nextAsk(); }, nextAsk = () => { const L = NOTES.filter(n => !got.has(n.k)), i = askN ? NOTES.indexOf(askN) : -1; askN = L.find(n => NOTES.indexOf(n) > i) || L[0] || null; $('ask').textContent = askN ? askN.how : '这里你都看过了。'; $('wlk').hidden = !askN; if (askN) $('wlk').textContent = '去' + askN.zone.name; };
function book() {
  const el = (t, x, c) => { const e = document.createElement(t); if (x) e.textContent = x; if (c) e.className = c; return e; };
  $('list').replaceChildren(...CFG.book.flatMap(r => GRID[r]).filter(z => z && ZONES.includes(z)).flatMap(z => { const L = NOTES.filter(n => n.zone === z), h = el('li', '', 'place'); h.append(el('h3', z.name), el('span', `${L.filter(n => got.has(n.k)).length} / ${L.length}`)); return [h, ...L.map(n => { const has = got.has(n.k), li = el('li', '', has ? 'has' : ''); li.append(el('h3', has ? n.name : '还没见到'), el('p', has ? n.a + n.s : n.how)); return li; })]; }));
}

/* ---------- 那根滑杆：潮位、年份、季节…… ---------- */
const DL = CFG.dial, [D0, D1] = DL.range, phOf = s => Math.acos(clamp(1 - 2 * (s - D0) / (D1 - D0), -1, 1)) / 6.2832, curve = p => ss2(D0, D1, .5 - .5 * Math.cos(p * 6.2832));
function ss2(a, b, t) { return a + (b - a) * (t * t * (3 - 2 * t)); }
const tide = { s: DL.start, auto: DL.autoOn, ph: 0, man: DL.start }; { let lo = 0, hi = .5; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; curve(m) < tide.s ? lo = m : hi = m; } tide.ph = lo; }
const syncPh = () => { let lo = 0, hi = .5; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; curve(m) < tide.s ? lo = m : hi = m; } tide.ph = lo; };
function doTide(dt) { if (tide.auto) { tide.ph += dt / DL.period; const q = curve(tide.ph); tide.s += clamp(q - tide.s, -DL.rate * dt, DL.rate * dt); $('tide').value = Math.round(tide.s * 100); } else tide.s += clamp(tide.man - tide.s, -DL.rate * dt, DL.rate * dt); U.uDial.value = tide.s; U.uSea.value = DL.sea(tide.s); U.uWet.value = Math.max(U.uWet.value - dt * .012, U.uSea.value + .04); if (DL.text) { const w = DL.text(tide.s); if ($('dv').textContent !== w) $('dv').textContent = w; } }
const WA = CFG.wave.amp, sea = () => U.uSea.value, wv = (x, z) => { if (!WA || CFG.deep) return 0; const [u, v] = UV(x, z), t = U.uTime.value; return WA * clamp((u - CFG.wave.from) * .18) * (.030 * Math.sin(u * 1.5 + t * 1.05 + Math.sin(v * .7) * .9) + .016 * Math.sin(u * 3.1 - v * 1.2 + t * 1.7) + .009 * Math.sin(u * 4.6 + v * 2.9 + t * 2.4)); }, lvl = (x, z) => Math.max(pool(x, z), sea() + wv(x, z));
// 岸上的屏幕画潮位；水里的接着水听器，画声音
const wave = new Float32Array(38); let wi = 0, wt = 0;
function drawScreen(t) { const g = sg; if (CFG.screen) { CFG.screen(g, t, E); scrT.needsUpdate = true; return; } g.fillStyle = '#04140f'; g.fillRect(0, 0, 40, 24); if (U.uDive.value > .5) { if (t > wt) { wt = t + .045; wi++; wave[wi % 38] = Math.random() < .12 ? .10 + Math.random() * .22 : Math.random() * .07; } g.fillStyle = '#7fe8b4'; for (let i = 0; i < 38; i++) { const h = Math.max(1, Math.round(wave[(wi + 1 + i) % 38] * 22)); g.fillRect(1 + i, 12 - (h >> 1), 1, h); } g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < 24; y += 2) g.fillRect(0, y, 40, 1); scrT.needsUpdate = true; return; } g.fillStyle = '#2c7a5c'; for (let x = 1; x < 39; x += 3) g.fillRect(x, 17, 1, 1); g.fillStyle = '#7fe8b4'; for (let x = 2; x < 38; x++) { const s = tide.auto ? curve(tide.ph + (x - 12) / 40) : tide.s; g.globalAlpha = x > 12 ? .4 : 1; g.fillRect(x, 19 - Math.round(s * 13), 1, 1); } g.globalAlpha = 1; if (t % 1 < .6) g.fillRect(11, 18 - Math.round(tide.s * 13), 3, 3); g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < 24; y += 2) g.fillRect(0, y, 40, 1); scrT.needsUpdate = true; }

/* ---------- 走路、游泳 ---------- */
// swim：脚离了地；dv：画面潜下去多少；low：在板子底下；up：要去的地方在板子上
const sx = 0, sz = 0, pl = { pos: V(sx, 0, sz), yaw: .9, sp: 0, ph: 0, step: 0, to: null, way: [], far: 0, still: 0, stuck: 0, cr: 0, swim: 0, dv: 0, low: false, up: false, breath: 2 }, keys = {}; const pan = [0, 0]; let hand, man, life, focus = null, going = null;
// 镜头盯着的地方。岸上那条线是固定的，下了水就跟着人往外走，到了岸的后面也跟着人往里走
const out = u => Math.max(ss(2.6, 8.4, u), ss(-2.6, -7.6, u)), eye = () => { const [u, v] = UV(C.at.x, C.at.z); return [u - .2, v]; }, depthAt = (x, z) => Math.max(pool(x, z), sea()) - foot(x, z, pl.low), blocked = (x, z) => shut(x, z, sea(), pl.low);
// 走路时镜头看哪儿：跟着人，往上抬一点。树高、烟囱高的地方，zone 上写 lift（米）抬得更多，人就在画面偏下
let liftNow = .5; const aim = w => { const z = here || zoneAt(me.u, me.v); liftNow = z?.lift ?? .5; const [a, b] = XZ(me.u, me.v); return [a, (CFG.deep ? pl.pos.y : Math.max(pl.pos.y, sea())) + .1, b]; }, gH = (x, z) => zoneAt(...UV(x, z)).ready ? height(x, z) : farH(x, z), gF = (x, z, l) => zoneAt(...UV(x, z)).ready ? foot(x, z, l) : farH(x, z);
// 游着的时候离海底一臂高，不贴水面；到了外面的深处就不再往下
const hover = (x, z) => Math.min(Math.max(height(x, z) + CFG.hover[0], CFG.hover[1]), sea() - .20);
function shift(x, z) { let [u, v] = UV(pl.pos.x + x, pl.pos.z + z); u = clamp(u, GU0 + 1.5, GU1 - 1.5); v = clamp(v, GV0 + 2, GV1 - 2); [pl.pos.x, pl.pos.z] = XZ(u, v); }
const GU0 = -21, GU1 = 21, GV0 = -49, GV1 = 49;
function walkTo(x, z, up) { pl.up = up; if (up) pl.low = false; const w = route(pl.pos.x, pl.pos.z, x, z, sea(), pl.low); let a = [pl.pos.x, pl.pos.z]; pl.far = 0; for (const b of w) { pl.far += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; } pl.way = w; pl.to = w.length ? w.shift() : null; pl.stuck = 0; }
const poolAt = (x, z, m) => { let b = null, bd = m; const [u, v] = UV(x, z); for (const p of SPOTS) { if (!p.zone.ready) continue; const d = Math.hypot(u - p.u, v - p.v) - (p.ru + p.rv) / 2; if (d < bd) { bd = d; b = p; } } return b; };
function enter(p) { if (focus) leave(); if (C.hT > 9) C.hT = LK.h; const [x, z] = XZ(...p.stand); if (p.dry) pl.low = pl.swim = 0; pl.pos.set(x, foot(x, z), z); going = p; arrive(); }
function arrive() { focus = going; going = null; C.fz = 1; C.ox = C.oz = 0; { const a = Math.PI / 4 + (focus.az ?? (focus.el < .42 ? 0 : LOOK.near)); C.back = C.azT; C.azT = Math.round((C.azT - a) / 6.28319) * 6.28319 + a; } pt.near = null; ui(); if (!got.size) say(`${CFG.words.open}${matchMedia('(pointer: coarse)').matches ? '两指张开凑近' : '滚轮凑近'}，拖动换个地方看。`, 7); }
function leave() { if (focus) C.azT = C.back; if (focus) { [pl.pos.x, pl.pos.z] = XZ(focus.u, focus.v); } focus = null; going = null; $('tip').hidden = true; ui(); }
let near = null; const ui = () => { const p = focus || near; $('act').hidden = !p || !!going || (!focus && C.hT > FARH); if (p) $('act').textContent = pl.swim ? (focus ? `${CFG.words.away}（F）` : `${CFG.words.near}${p.name}（F）`) : p.up ? (focus ? '退回去（F）' : `凑近看${p.name}（F）`) : focus ? `${CFG.words.stand}（F）` : `${CFG.words.squat}${p.name}（F）`; document.body.classList.toggle('crouch', !!focus); };
const act = () => { audio(); if (focus) leave(); else if (near) enter(near); };

/* ---------- 手指 ---------- */
const pt = { on: false, x: 0, z: 0, v: 0, sx: 0, sy: 0, near: null, lx: 0, lz: 0, rx: 0, rz: 0 }; let ripI = 0;
const rip = (x, z, a) => { U.uRip.value[ripI++ % 10].set(x, z, U.uTime.value, a); };
const ray = (cx, cy) => cam.position.clone().addScaledVector(U.uRight.value, (cx / innerWidth * 2 - 1) * cam.right).addScaledVector(U.uUp.value, (1 - cy / innerHeight * 2) * cam.top);
const onPlane = (cx, cy, y) => { const o = ray(cx, cy), D = U.uView.value, k = (o.y - y) / D.y; return [o.x - D.x * k, o.z - D.z * k]; };
const me = { x: 0, z: 0, u: 0, v: 0, still: 0, focus: null }, touchable = { on: false, x: 0, z: 0, v: 0 }; // 站着的时候手指不算碰到东西
const who = { x: 0, y: 0, z: 0, u: 0, v: 0, still: 0, focus: null }, E = { pt: touchable, me: who, rip, note, see: k => got.has(k) || note(k), say, blip, lvl, foot, splash: (v, f, t) => splash(v, f, t), now: () => T, rising: 0, ink(x, z) { U.uInk.value.set(x, z, .16, 1); }, puff: (...a) => puff(...a), beat(v) { wave[wi % 38] = Math.max(wave[wi % 38], v); },
  refill(z) { relevel(z); levels(z); z.water.geometry.dispose(); z.water.geometry = poolGeometry(z); } }; // 这块地的水面高低变了
// 生物在屏幕上的位置：水下的要按折射抬高
const scr2 = c => { const l = lvl(c.x, c.z), y = c.y + (c.h || .02), yy = y < l ? l - (l - y) * U.uK.value : y, d = V(c.x, yy, c.z).sub(cam.position); return [d.dot(U.uRight.value), d.dot(U.uUp.value)]; };
// 蹲下时能碰到池子里的；站着时只能指远处的大家伙（鸟、海豹）。weak 是手指探头，指着哪儿都算，但让别的动物先
function pickAt(cx, cy) { const o = ray(cx, cy).sub(cam.position), a = o.dot(U.uRight.value), b = o.dot(U.uUp.value); let best = null, bd = 1; for (const c of life.all) { if (c.hidden || !c.root.visible || (pl.dv > .5 && c.y > sea() + .1) || (focus ? c.pid !== focus.id && !c.any : !c.far)) continue; const [x, y] = scr2(c), d = c.weak ? .999 : Math.hypot(x - a, y - b) / (c.r * .9 + .018); if (d < bd) { bd = d; best = c; } } return best; }
const under = (cx, cy) => { let L = sea(), x, z; if (CFG.deep) L = CFG.floor; for (let i = 0; i < 6; i++) { [x, z] = onPlane(cx, cy, L); L = Math.max(gH(x, z), pool(x, z), CFG.deep ? -99 : sea()); } return [x, z, L]; };
function finger(dt) {
  if (!pt.on || (C.h > FARH && !focus)) { pt.v = 0; $('tip').hidden = true; return; }
  if (focus) {
    const L = pl.swim ? focus.rim : Math.max(pool(...XZ(focus.u, focus.v)), sea(), focus.dep ? -9 : focus.rim - .12), [x, z] = onPlane(pt.sx, pt.sy, L); pt.y = L; pt.v = lerp(pt.v, Math.hypot(x - pt.x, z - pt.z) / Math.max(dt, .004), .35); pt.x = x; pt.z = z;
    if (Math.hypot(x - pt.rx, z - pt.rz) > .16 && lvl(x, z) > height(x, z) + .01) { pt.rx = x; pt.rz = z; pl.swim ? stirred(x, L, z, 2) : rip(x, z, .32); }
  }
  else [pt.x, pt.z, pt.y] = under(pt.sx, pt.sy);
  const c = pickAt(pt.sx, pt.sy) || (focus ? null : highAt(pt.sx, pt.sy) || poolAt(pt.x, pt.z, -.12)); if (c !== pt.near) { pt.near = c;  } $('tip').hidden = !c?.name; if (c) { $('tip').textContent = c.name; $('tip').style.transform = `translate(${clamp(pt.sx + 16, 0, innerWidth - 150)}px,${Math.max(8, pt.sy - 40)}px)`; }
}
function touch(cx, cy) { pt.on = true; pt.sx = cx; pt.sy = cy; finger(.016); const c = pickAt(cx, cy); if (pl.swim) stirred(pt.x, pt.y, pt.z, 3); else if (lvl(pt.x, pt.z) > height(pt.x, pt.z)) { rip(pt.x, pt.z, 1); splash(.18, 1400, .12); } if (c) life.poke(c, E); }

const mk = new Map(); function marks() { for (const p of SPOTS) { let e = mk.get(p); const on = p.zone.shown && !focus && C.h < 13 && Math.abs(p.u - me.u) < 14 && Math.abs(p.v - me.v) < 14; if (!on) { if (e) e.hidden = true; continue; } if (!e) { e = document.createElement('button'); e.className = 'mk'; e.setAttribute('aria-label', '凑近看' + p.name); e.onclick = () => { audio(); enter(p); e.blur(); }; e.onpointerenter = () => { pt.on = false; $('tip').hidden = false; $('tip').textContent = p.name; const b = e.getBoundingClientRect(); $('tip').style.transform = `translate(${clamp(b.right + 6, 0, innerWidth - 150)}px,${b.top}px)`; }; e.onpointerleave = v => { $('tip').hidden = true; if (v.pointerType === 'mouse') { pt.on = true; pt.sx = v.clientX; pt.sy = v.clientY; } }; document.body.append(e); mk.set(p, e); } const [x, z] = XZ(p.u, p.v), [a, b] = scr2({ x, y: p.rim, z, h: .1 }); e.hidden = false; e.style.transform = `translate(${Math.round((a / cam.right + 1) / 2 * innerWidth) - 22}px,${Math.round((1 - b / cam.top) / 2 * innerHeight) - 22}px)`; } }
// 全景有多高：整张地图正好装下
const OVER = () => { const a = Math.abs(Math.sin(LOOK.az)), c = Math.cos(LOOK.az), w = 98 * c + 42 * a, h = (98 * a + 42 * c) * Math.sin(LK.el) + 4; return Math.max(h * 1.12, w * 1.06 * innerHeight / innerWidth); };
function fly(u, v, h = 7) { if (focus) leave(); going = null; pan[0] = pan[1] = 0; [pl.pos.x, pl.pos.z] = XZ(clamp(u, -19.5, 19.5), clamp(v, -47, 47)); C.hT = h; const z = zoneAt(u, v); if (!z.ready) wish = z; }
const over = () => { fly(0, 0, OVER()); C.azT = Math.PI / 4 + LOOK.az; TILT = LK.el; };
let mcI = null, mcT = 0; function chart(dt) { if ((mcT -= dt) > 0) return; mcT = .1; const c = $('mc'), g = c.getContext('2d'), w = c.width = FL, h = c.height = FW; if (!mcI || mcI.s !== Math.round(sea() * 50)) { mcI = g.createImageData(w, h); const tops = new Int32Array(w * h).fill(-1); for (const [q, c] of FAR.x) tops[Math.floor(q / 256)] = c; mcI.s = Math.round(sea() * 50); const s = CFG.deep ? -99 : sea(), D = CFG.moods.find(m => m.id === CFG.mood).deep.map(v => Math.pow(Math.min(1, v * 1.5), 1 / 2.2) * 255); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = i * FW + j, o = (j * w + i) * 4, L = Math.max(s, FAR.l[a] / 100), d = L - FAR.t[a] / 100, tp = tops[a], k = d > 0 && tp < 0 ? Math.min(.85, .45 + d * .35) : 0; for (let q = 0; q < 3; q++) mcI.data[o + q] = FAR.t[a] < -9000 ? D[q] : tp >= 0 ? (tp >> [10, 5, 0][q] & 31) * 9 : FAR.c[q][a] * 1.2 * (1 - k) + D[q] * k; mcI.data[o + 3] = 255; } } g.putImageData(mcI, 0, 0); const x = (me.v + 49) / 98 * w, y = (me.u + 21) / 42 * h; if (C.h <= FARH) { g.fillStyle = '#1d2530'; g.fillRect(x - 9, y - 9, 18, 18); g.fillStyle = '#fffdf5'; g.fillRect(x - 5, y - 5, 10, 10); } const t = C.h > FARH ? '整个' + CFG.name : zoneAt(me.u, me.v).name; if ($('pl').textContent !== t) $('pl').textContent = t; }
$('mc').onclick = e => { const b = $('mc').getBoundingClientRect(); audio(); fly((e.clientY - b.top) / b.height * 42 - 21, (e.clientX - b.left) / b.width * 98 - 49); }; $('ov').onclick = () => { audio(); over(); };
/* ---------- 每一步 ---------- */
const WIDE = cube(CFG).wide || 1.6; const TOP = cube(CFG).top ?? 2.3; let TILT = LK.el, T = 0, dived = 1; const any = (a, b) => a + (b - a) * Math.random();
function sim(dt, t) {
  U.uTime.value = t; E.t = t; E.dt = dt; E.night = cur.night; E.sky = E.mood = mood; E.uv = cur.uv; const s0 = sea(); doTide(dt); E.sea = sea(); E.dial = tide.s; E.rising = lerp(E.rising, (E.sea - s0) / dt, damp(2, dt)); life.dial?.(E); for (const p of SPOTS) if (p.move && p.zone.ready && p !== focus && p !== going) p.move(p, E.sea);
  const P = pl.pos, ix = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), iy = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0); let mx = 0, mz = 0;
  if (ix || iy) { if (focus) leave(); going = pl.to = null; stay(); const c = Math.cos(C.az), s = Math.sin(C.az), l = Math.hypot(ix, iy); mx = (c * ix - s * iy) / l; mz = (-s * ix - c * iy) / l; }
  else if (pl.to) { const dx = pl.to[0] - P.x, dz = pl.to[1] - P.z, l = Math.hypot(dx, dz); if (pl.stuck > .5) { pl.to = null; if (going) arrive(); } else if (l < .06) { pl.to = pl.way.shift() || null; if (!pl.to && going) arrive(); } else { mx = dx / l; mz = dz / l; } }
  if (pl.cr > .25) mx = mz = 0;
  { const f = Math.min(C.h, 40) * (keys.shift ? 1.6 : .8), q = damp(9, dt); pan[0] = lerp(pan[0], mx * f, q); pan[1] = lerp(pan[1], mz * f, q); if (!focus) shift(pan[0] * dt, pan[1] * dt); pl.sp = focus ? 0 : Math.hypot(...pan) / C.h; }
  // 水没过腰就游起来，退到大腿又站住
  { if (deckAt(P.x, P.z) < -5) pl.low = !!pl.swim && !(pl.to && pl.up); const was = pl.swim, dep = sea() - foot(P.x, P.z, pl.low); pl.swim = (focus || CFG.deep) && dep > (was ? SWIM - .1 : SWIM) ? 1 : 0; if (was !== pl.swim) { splash(.5, 520, .5); if (pl.swim) { puff(P.x, P.y + .5, P.z, 14, 0, .22); if (!dived && !CFG.deep) { dived = 1; say(CFG.words.dived, 6); } } ui(); } pl.dv = Math.abs(pl.swim - pl.dv) < .004 ? pl.swim : lerp(pl.dv, pl.swim, damp(pl.swim ? 2.6 : 3.4, dt)); U.uDive.value = ss(0, 1, pl.dv); if (snd.lp) snd.lp.frequency.value = 2e4 * Math.pow(.028, U.uDive.value); }
  P.y = lerp(P.y, pl.swim ? hover(P.x, P.z) + .025 * Math.sin(t * 1.2) : gF(P.x, P.z, pl.low), damp(pl.swim || pl.dv > .1 ? 4 : 12, dt)); pl.still = pl.sp > .08 ? 0 : pl.still + dt; [me.u, me.v] = UV(P.x, P.z); me.x = P.x; me.z = P.z; me.y = P.y; me.still = pl.still; me.focus = focus; E.pt = focus ? pt : touchable; pl.sp = 0; pl.cr = lerp(pl.cr, focus && !focus.up ? 1 : 0, damp(5, dt)); pl.hi = lerp(pl.hi || 0, focus?.up && pt.on ? 1 : 0, damp(5, dt)); pl.ph += pl.swim ? (1.3 + pl.sp * 2.9) * dt : pl.sp * dt * 4.4; const wk = clamp(pl.sp / 1.4), sn = Math.sin(pl.ph), st = Math.floor(pl.ph / Math.PI);
  if (st !== pl.step && pl.sp > .4) { pl.step = st; if (pl.swim) { splash(.10, 260, .35); E.wade = t; const q = -.85; if (cur.night > .6 && CFG.biolum) stirred(P.x + Math.sin(pl.yaw) * q, P.y, P.z + Math.cos(pl.yaw) * q, 5); } else if (lvl(P.x, P.z) > P.y + .01) { rip(P.x, P.z, .8); splash(.3, 700, .22); E.wade = t; } else { splash(.13, 1700, .06); print(st); } }
  // 隔几秒吐一口气
  if (pl.swim && !man.mute && (pl.breath -= dt) < 0) { pl.breath = any(2.8, 4.2); const q = lerp(.25, .62, wk); puff(P.x + Math.sin(pl.yaw) * q, P.y + .12, P.z + Math.cos(pl.yaw) * q, 7, 0, .05); for (let i = 0; i < 4; i++) setTimeout(() => blip(any(260, 520), .07, any(600, 900), .45), i * 90); }
  // 姿势
  if (man.pose) man.pose({ P, yaw: pl.yaw, t, dt, wk, cr: pl.cr, focus, pt, mood, cur }); else {
  const m = man, c = pl.cr, k = ss(0, 1, c), w = U.uDive.value; pl.tilt = lerp(pl.tilt || 1, focus ? 1.24 : lerp(.86, 1.46, wk), damp(3.5, dt)); m.root.position.copy(P); m.root.rotation.set(pl.tilt * w, pl.yaw, 0, 'YXZ'); m.hip.position.y = lerp(lerp(.8 - .02 * wk + Math.abs(Math.cos(pl.ph)) * .03 * wk, .31, k), 0, w); m.torso.rotation.x = lerp(lerp(.05, .52, k), -.05, w) + Math.sin(t * 1.4) * .008; m.torso.rotation.y = sn * .09 * wk; for (const g of m.gear) g.visible = w > .35;
  m.legs.forEach(([a, b], i) => { const s = i ? -sn : sn, q = i ? -Math.cos(pl.ph) : Math.cos(pl.ph); a.rotation.x = lerp(lerp(-s * .5 * wk, -1.75 - i * .12, k), .10 - .22 * (1 - wk) + s * (.10 + .20 * wk), w); b.rotation.x = lerp(lerp(Math.max(0, q) * .75 * wk + .03, 2.33 + i * .05, k), .16 + .24 * (1 - wk) + Math.max(0, q) * (.16 + .22 * wk), w); a.rotation.z = (i ? 1 : -1) * .10 * k * -1; m.feet[i].rotation.x = w * (1.05 - s * .30); });
  let ay = 0; if (focus && pt.on) ay = clamp(((Math.atan2(pt.x - P.x, pt.z - P.z) - pl.yaw + Math.PI * 5) % 6.28319) - Math.PI, -.8, .8); m.arms.forEach(([a, b], i) => { const s = i ? sn : -sn, r = i ? 1 : 0; const f = k * w, sc = Math.sin(t * 1.3 + i * 2); a.rotation.x = lerp(lerp(-s * .4 * wk, r ? -1.25 - .1 * Math.sin(t * .9) : -.75, k), lerp(lerp(-.75 + .16 * sc, .22, wk), r ? -2.15 - .08 * sc : -.95 + .14 * sc, f), w); b.rotation.x = lerp(lerp(-.18 - .12 * wk, r ? -.12 : -1.1, k), lerp(lerp(-.55, -.12, wk), r ? -.16 : -.7, f), w); a.rotation.y = lerp(a.rotation.y, r ? ay * k : 0, damp(7, dt)); if (r && pl.hi > .01) { a.rotation.x = lerp(a.rotation.x, -2.6, pl.hi); b.rotation.x = lerp(b.rotation.x, -.12, pl.hi); } });
  m.head.rotation.y = lerp(m.head.rotation.y, ay * .7, damp(5, dt)); m.head.rotation.x = lerp(m.head.rotation.x, lerp(focus?.up ? -.58 : k * .12, focus ? -.30 : lerp(-.5, -.95, wk), w), damp(5, dt)); }
  const w = U.uDive.value;
  // 天光过渡
  const M = MOOD[mood], q = damp(1.8, dt); let mv = 0; for (const f of ['bg', 'sun', 'sky', 'gnd', 'dir', 'hor', 'deep', 'wat']) for (let i = 0; i < 3; i++) { const e = M[f][i] - cur[f][i]; cur[f][i] += e * q; if (f === 'dir') mv += Math.abs(e); } for (const f of ['gobo', 'night', 'cau', 'ray', 'lampR', 'spot', 'uv']) cur[f] = lerp(cur[f], M[f], q); for (let i = 0; i < 3; i++) cur.lamp[i] += (M.lamp[i] - cur.lamp[i]) * q; { const f = focus ? XZ(focus.u, focus.v) : [P.x + Math.sin(pl.yaw) * cur.spot * .28, P.z + Math.cos(pl.yaw) * cur.spot * .28], a = U.uSpot.value, k = a.w ? damp(6, dt) : 1; a.x = lerp(a.x, f[0], k); a.y = lerp(a.y, f[1], k); a.z = Math.max(.1, cur.spot) * (1 + U.uWide.value * 11); a.w = cur.spot > .05 ? 1 : 0; } U.uUV.value = cur.uv; if (mv > .002) shDirty = 1;
  U.uSun.value.set(...cur.dir).normalize(); for (const [n, f] of [['uSunC', 'sun'], ['uSky', 'sky'], ['uGnd', 'gnd'], ['uBg', 'bg'], ['uHor', 'hor'], ['uDeep', 'deep']]) U[n].value.set(...cur[f]); if (CFG.dark) { const k = U.uWide.value = focus ? 0 : ss(9, FARH, C.h); U.uSky.value.multiplyScalar(1 + k * WIDE); U.uGnd.value.multiplyScalar(1 + k * WIDE); } U.uGobo.value = cur.gobo; U.uNight.value = CFG.biolum ? cur.night : 0; U.uCau.value = cur.cau; { const w = U.uDive.value; UW.uniforms.uRay.value = lerp(UW.uniforms.uRay.value, cur.ray * (focus ? .4 : 1), q); if (w) for (let i = 0; i < 3; i++) U.uBg.value.setComponent(i, lerp(cur.bg[i], cur.wat[i], w)); }
  const flick = .94 + .06 * Math.sin(t * 9) * Math.sin(t * 5.3), lamp = clamp(cur.night * 1.3) * flick, [eu, ev] = eye(); U.uPw.value.set([t % 2.4 < .9 ? 1.2 : .1, .12 + lamp, .5 + .5 * flick, .35 + .8 * lamp]); if (cur.spot > .05) U.uPw.value[3] = clamp(Math.max(...cur.sun) * .5); if (CFG.power) U.uPw.value.set(CFG.power(t, E, cur));
  // 相邻两块地的灯用不同的格子，所以站在交界处两边都亮着。同一个格子归离得最近的那块地
  for (let s = 0; s < 4; s++) { let l = null, bd = 16; for (const z of ZONES) if (z.ready) { const q = z.lights.find(l => l.slot === s), d = q ? Math.hypot(z.cu - eu, z.c - ev) : 99; if (d < bd) { bd = d; l = q; } } if (!l) continue; const p = l.lamp ? lamp : l.on(cur.night, t, E); U.uLp.value[s].set(...l.p); U.uLr.value[s] = l.r; U.uLc.value[s].set(...l.c.map(x => x * p)); }
  { const z = ZONES.find(z => z.beam && z.shown && away(z, eu, ev) < 9); beam.visible = !!z && cur.night > .2 && !U.uDive.value; if (beam.visible) { const a = z.beam.turn(t); BEAM.uFrom.value.set(...z.beam.p); BEAM.uDir.value.set(Math.sin(a), -.045, Math.cos(a)).normalize(); BEAM.uAmp.value = .62 * ss(.2, .9, cur.night); } }
  U.uLc.value[4].set(.1, .7, 1.1).multiplyScalar(CFG.biolum ? cur.night * (pt.on && focus ? .8 : 0) : 0); U.uLc.value[5].set(...cur.lamp); U.uLr.value[5] = cur.lampR;
  const fp = focus ? V(...[XZ(focus.u, focus.v)].flatMap(([x, z]) => [x, focus.rim + .72, z])) : V(P.x + Math.sin(pl.yaw) * .7, P.y + lerp(1.35, .5, U.uDive.value), P.z + Math.cos(pl.yaw) * .7); U.uLp.value[5].lerp(fp, damp(4, dt)); U.uLp.value[4].set(pt.x, (pl.swim ? pt.y || 0 : lvl(pt.x, pt.z)) + .12, pt.z);
  if (U.uIntro.value < 1) { U.uIntro.value = Math.min(1, U.uIntro.value + dt / (calm ? .01 : swift ? 1.7 : 3)); if (U.uIntro.value === 1) shDirty = 1; } U.uGrow.value = U.uIntro.value; /* 影子跟着它长，要和 grow() 一样快：不然地长满了，影子还是花的 */ grow(dt, eu, ev); U.uMode.value = view; U.uScale.value = lerp(U.uScale.value, view === 1 ? .32 : 1, damp(5, dt)); const ink = U.uInk.value; if (ink.w > 0) { ink.z = Math.min(.55, ink.z + dt * .55); ink.w = Math.max(0, ink.w - dt * .15); }
  // 镜头：走路时看眼前这一片，蹲下时贴近水面
  C.az = lerp(C.az, C.azT, damp(6, dt)); const kk = damp(focus ? 3 : 2.6, dt); let tx, ty, tz, th, te; if (focus) { [tx, tz] = XZ(focus.u - (focus.dep ? .14 : 0), focus.v); const q = clamp((1.25 - C.fz) * 1.4), l = Math.hypot(C.ox, C.oz), mx = focus.rv * q; if (l > mx) { C.ox *= mx / l; C.oz *= mx / l; } tx += C.ox; tz += C.oz; ty = focus.rim; th = focus.h * C.fz; te = focus.el; } else { [tx, ty, tz] = aim(w); th = C.hT * lerp(1, LK.hDive, w); te = TILT; } C.at.lerp(V(tx, ty, tz), kk); C.h = lerp(C.h, th, kk); C.el = lerp(C.el, te, kk);
  U.uPl.set(tx, focus ? focus.rim : P.y, tz); { const [x, z] = XZ(...eye()), dy = lerp(.95, .12, U.uDive.value), w = U.uWho.value; U.uEye.value.set(x, z); if (focus) w.set(tx, focus.rim + .55, tz, lerp(w.w, focus.h * .55, damp(4, dt))); else w.w = lerp(w.w, 0, damp(5, dt)); }
  finger(dt); { const h = !focus && pt.on, x = h ? pt.x : me.x, z = h ? pt.z : me.z, d = Math.hypot(x - who.x, z - who.z); who.still = focus ? pl.still : d > .3 * dt ? 0 : who.still + dt; who.x = x; who.z = z; who.y = me.y; [who.u, who.v] = UV(x, z); who.focus = focus; E.dive = focus ? pl.swim : CFG.deep || sea() - gF(x, z) > SWIM ? 1 : 0; } U.uTop.value = focus || C.h > 13 ? 0 : C.at.y + TOP;
  { hand.visible = pt.on && (!!focus || C.h <= FARH) && !document.body.classList.contains('in'); if (hand.visible) { const s = C.h * .050, e = hand.position, y = (focus && pl.swim ? pt.y : Math.max(pt.y, gH(pt.x, pt.z))) + (pt.dn ? 0 : s * .35); e.set(pt.x, lerp(e.y, y, damp(12, dt)), pt.z); hand.scale.setScalar(s); hand.rotation.set(0, C.az, 0); } canvas.style.cursor = hand.visible ? 'none' : C.h > FARH ? 'pointer' : ''; }
  marks(); chart(dt); life.update(E, ...eye()); { const z = zoneAt(me.u, me.v); if (z) arriveAt(z); } for (const z of ZONES) if (z.sound && z.shown && away(z, me.u, me.v) < 2) z.sound(E, z);
  if (!focus && !going) { const b = C.hT > FARH ? null : poolAt(P.x, P.z, .75); if (b !== near) { near = b; ui(); } }
  wash(); bubble(dt, t); if (titleT > 0 && (titleT -= dt) <= 0) $('place').classList.remove('on'); if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('on'); if (cardT > 0 && (cardT -= dt) <= 0) $('card').classList.remove('on'); drawScreen(t);
}

/* ---------- 输入 ---------- */
const setMood = m => { mood = m; { const n = CFG.dark || m === 'night', P = n ? [[.055, .078, .141], [.09, .11, .17]] : { dawn: [[.93, .87, .84], [.97, .95, .91]], dusk: [[.80, .72, .78], [.95, .86, .78]] }[m] || [[.863, .925, .937], [.969, .957, .918]]; FN.uniforms.uP0.value.set(...P[0]); FN.uniforms.uP1.value.set(...P[1]); document.body.classList.toggle('nt', n); } for (const b of $('moods').children) b.setAttribute('aria-pressed', b.dataset.m === m); };
const autoTide = v => { tide.auto = v; $('auto').setAttribute('aria-pressed', v); if (v) syncPh(); };
$('moods').onclick = e => { const m = e.target.dataset.m; if (m) { audio(); setMood(m); } }; $('act').onclick = act; $('auto').onclick = () => { tide.man = tide.s; autoTide(!tide.auto); }; $('tide').oninput = e => { audio(); autoTide(false); tide.man = e.target.value / 100; };
$('ask').onclick = nextAsk; $('wlk').onclick = () => { audio(); if (askN) visit(askN.zone); }; $('go').onclick = () => { audio(); document.body.classList.remove('in'); const at = last(); fly(...(at || (ZONES.find(z => z.id === CFG.start) || ZONES[0]).start), LK.h); if (!got.size) say('按住地面拖着走，点白色的小方块凑近看', 7); }; $('rl').onclick = () => { C.azT -= Math.PI / 4; }; $('rr').onclick = () => { C.azT += Math.PI / 4; };
$('snd').onclick = () => { snd.on = !snd.on; $('snd').setAttribute('aria-pressed', snd.on); audio(); if (snd.out) snd.out.gain.value = snd.on ? .5 : 0; };
const openBook = v => { $('book').hidden = !v; if (v) { book(); $('close').focus(); } else $('nb').focus(); }; $('nb').onclick = () => openBook($('book').hidden); $('wb').onclick = () => { audio(); showMap($('map').hidden); }; $('close').onclick = () => openBook(false); $('card').onclick = () => { cardT = 0; $('card').classList.remove('on'); };
addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), tg = e.target.tagName; if (k === 'escape') { if (!$('book').hidden) openBook(false); else if (focus) leave(); return; } if (tg === 'INPUT' || (tg === 'BUTTON' && (k === ' ' || k === 'enter'))) return; keys[k] = 1; audio(); if (e.repeat) return; if (k === 'f' || k === ' ' || k === 'enter') { e.preventDefault(); act(); } if (k === 'm') showMap($('map').hidden); if (k === 'q') C.azT -= Math.PI / 4; if (k === 'e') C.azT += Math.PI / 4; if (k >= '1' && k <= '4') view = k - 1; if (k.startsWith('arrow')) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
const ptr = new Map(); let drag = 0, btn = 0; const zoom = f => { if (focus) C.fz = clamp(C.fz * f, .45, 1.5); else C.hT = clamp(C.hT * f, 2.2, OVER()); };
canvas.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); drag = 0; btn = e.button; pt.dn = 1; canvas.setPointerCapture(e.pointerId); audio(); openMap(false); document.activeElement?.blur?.(); });
canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || ptr.size) { pt.on = true; pt.sx = e.clientX; pt.sy = e.clientY; } const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (btn === 2) { drag = 99; C.az = C.azT -= dx * .006; TILT = clamp(TILT + dy * .003, .5, 1.35); p[0] = e.clientX; p[1] = e.clientY; return; } if (ptr.size === 2) { const [a, b] = [...ptr.values()], o = Math.hypot(a[0] - b[0], a[1] - b[1]); p[0] = e.clientX; p[1] = e.clientY; zoom(o / Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), 1)); drag = 99; return; } drag += Math.abs(dx) + Math.abs(e.clientY - p[1]); if (drag > 8) { if (focus) { const s = cam.right * 2 / innerWidth, a = -dx * s, b = -dy * s / Math.sin(C.el), sa = Math.sin(C.az), ca = Math.cos(C.az); C.ox += ca * a + sa * b; C.oz += -sa * a + ca * b; } else { const s = cam.right * 2 / innerWidth, a = -dx * s, b = -dy * s / Math.sin(C.el), sa = Math.sin(C.az), ca = Math.cos(C.az); shift(ca * a + sa * b, -sa * a + ca * b); const [x, y, z] = aim(0); C.at.set(x, C.at.y, z); } } p[0] = e.clientX; p[1] = e.clientY; });
const up = e => { pt.dn = 0; if (!ptr.delete(e.pointerId)) return; if (e.pointerType === 'touch') setTimeout(() => { if (!ptr.size) { pt.on = false; $('tip').hidden = true; } }, 900); if (drag > 8 || e.type === 'pointercancel' || e.button) return; tap(e.clientX, e.clientY); };
// 点哪走哪：沿视线从高到低找第一个碰到的地面
// 长在高处的观察点（树冠、墙头）：点的是它自己，不是它后面的地
function highAt(cx, cy) { const o = ray(cx, cy).sub(cam.position), a = o.dot(U.uRight.value), b = o.dot(U.uUp.value); let best = null, bd = .42; for (const p of SPOTS) { if (!p.zone.shown || (pl.dv > .5 && p.rim > sea() + .1)) continue; const [x, z] = XZ(p.u, p.v); if (p.rim < Math.max(height(x, z), pl.dv > .5 ? -9 : sea()) + .35) continue; const [q, r] = scr2({ x, y: p.rim, z, h: .1 }), d = Math.hypot(q - a, r - b); if (d < bd) { bd = d; best = p; } } return best; }
function tap(cx, cy) { stay(); if (focus) return touch(cx, cy); if (C.h > FARH) { const [x, z] = under(cx, cy); fly(...UV(x, z)); return; } const far = pickAt(cx, cy); if (far) { life.poke(far, E); return; } let hit = null, up = false; for (let y = pl.swim ? Math.min(sea(), 4.8) : 4.8; y > FLOOR - .4; y -= .02) { const [x, z] = onPlane(cx, cy, y); if (Math.max(foot(x, z, pl.low), pool(x, z), pl.swim ? -9 : sea()) >= y) { hit = [x, z]; up = deckAt(x, z) > Math.max(height(x, z), sea() - .1) && Math.abs(deckAt(x, z) - y) < .05; break; } } if (!hit) return; const p = highAt(cx, cy) || poolAt(...hit, -.12); if (p) enter(p); else { pt.sx = cx; pt.sy = cy; finger(.016); if (lvl(pt.x, pt.z) > height(pt.x, pt.z)) { rip(pt.x, pt.z, 1.4); splash(.18, 1400, .12); } } ui(); }
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', () => { if (!ptr.size) { pt.on = false; $('tip').hidden = true; } }); canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .001)); }, { passive: false });

/* ---------- 一块地一块地往外铺 ---------- */
// 先铺脚下这一块，其余的在画面的空当里一小段一小段地做，走近了再长出来
const fresh = [], warm = new THREE.Scene(), queue = []; let job = null, wish = null, total = 0, here = null, poolMat; // wish：点了还没铺好的地方，先铺它，铺好就过去
const upload = m => { const f = m.frustumCulled; m.frustumCulled = false; warm.add(m); R.setRenderTarget(RT.tiny); R.render(warm, cam); warm.remove(m); m.frustumCulled = f; };
// 这块地的水位和高度，只传它自己那一格，不用整张重传
function levels(z) {
  const n = NU / NR, i0 = z.row * n, j0 = z.col * n, b = new Float32Array(n * n * 2), D = levT.image.data; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const s = (j0 + j) * NU + i0 + i, o = (j * n + i) * 2; D[s * 2] = b[o] = LEV[s]; D[s * 2 + 1] = b[o + 1] = H[s]; }
  const g = R.getContext(), tx = R.properties.get(levT).__webglTexture; if (!tx) { levT.needsUpdate = true; return; } R.state.activeTexture(g.TEXTURE0); R.state.bindTexture(g.TEXTURE_2D, tx); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, i0, j0, n, n, g.RG, g.FLOAT, b);
}
const dist = z => Math.max(z.u0 - me.u, me.u - z.u1, 0) * .7 + Math.max(z.v0 - me.v, me.v - z.v1, 0) + .02 * Math.abs(z.c - me.v); // 先铺近的。海里那一排露在画面底边，算近一点
function* raise(z) {
  if (!z.voxed) { const b = z.build; z.voxed = 1; z.build = function (g, h, w) { g.nt = g.n; return b.call(z, g, h, w) || []; }; } const src = yield* buildZone(z); const w = { ground: yield* voxZone(z, src) }; z.mat = splatMaterial({ ...U, uGrow: { value: 0 }, uPair: { value: z.pair } }); z.group = new THREE.Group(); z.group.still = true; z.group.visible = false; z.tiles = []; if (z.steam = steam([src.hard, src.veg], steamMaterial({ ...U, uGrow: z.mat.uniforms.uGrow }))) { z.steam.visible = false; water.add(z.steam); } const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  yield '动物们各就各位'; src.ground = src.hard = src.veg = null; for (const k of ['ground']) { total += w[k].n; for (const m of toTiles(w[k], z.mat, 0, k === 'ground')) { if (m) { if (k === 'ground') ground.push(m); const b = m.userData.box; if (b) { z.tiles.push(m); for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], b[i] - b[i + 3]); hi[i] = Math.max(hi[i], b[i] + b[i + 3]); } } upload(m); z.group.add(m); } yield; } w[k] = null; } z.box = [...lo.map((v, i) => (v + hi[i]) / 2), ...lo.map((v, i) => (hi[i] - v) / 2), lo[1]];
  z.water = new THREE.Mesh(poolGeometry(z), poolMat); z.water.visible = false; water.add(z.water); yield; yield* life.populate(z); scene.add(z.group); for (const m of fresh.splice(0)) { inside = true; m.geometry; inside = false; yield; }
  yield; levels(z);
}
function work(ms) { const t0 = performance.now(); do { if (!job) { if (!queue.length) return; queue.sort((a, b) => (b === wish) - (a === wish) || dist(a) - dist(b)); const z = queue.shift(); job = { z, it: raise(z) }; } if (job.it.next().done) { const z = job.z; z.ready = true; job = null; strip(); if (z === wish) wish = null; } } while (performance.now() - t0 < ms); }
function grow(dt, eu, ev) { for (const z of ZONES) { if (!z.ready) continue; const g = z.mat.uniforms.uGrow, a = g.value; if (a >= 1 || false) continue; g.value = 1; z.shown = true; if ((a < .45 && g.value >= .45) || g.value === 1) shDirty = 1; } }

/* ---------- 去哪儿 ---------- */
let swift = 0, titleT = 0;
const openMap = () => {}, showMap = v => { $('map').hidden = !v; $('wb').setAttribute('aria-pressed', v); };
function strip() { $('count').textContent = `${(total / 1e4).toFixed(0)} 万块小方块`; }
function arriveAt(z) { if (z === here || !z.ready || (here && (Math.abs(me.v - z.c) > 6.5 || Math.min(Math.abs(me.u - SHORE), Math.abs(me.u - BACK)) < .5))) return; const first = !here; here = z; strip(); if (first || C.h > FARH) return; $('place').textContent = z.name; $('place').classList.add('on'); titleT = 3; }
// 直接过去：眼前的片散开，在那边重新拼起来
function travel(z, to = z.start) { if (!z.ready || z === here) return; if (focus) leave(); going = null; pl.to = null; swift = 1; put(...to); U.uIntro.value = 0; for (const q of ZONES) if (q.ready) { q.mat.uniforms.uGrow.value = 0; q.shown = false; } splash(.5, 500, 1); arriveAt(z); }
function visit(z) { fly(...z.start); }
function stay() {  } // 自己走开了，铺好也不用过去
function put(u, v) { const [x, z] = XZ(u, v), s = CFG.deep ? 1 : 0; pl.swim = pl.dv = U.uDive.value = s; pl.low = !!s; pl.pos.set(x, s ? hover(x, z) : foot(x, z), z); pl.sp = 0; [me.u, me.v] = [u, v]; C.at.set(...aim(s)); if (s) { C.h = C.hT * LK.hDive; C.el = LK.elDive; } shDirty = 1; }

/* ---------- 沙子上的脚印 ---------- */
const PN = 80, prints = new THREE.Group(); let foots, pi = 0; prints.layers.set(2); cam.layers.enable(2);
function print(side) {
  const P = pl.pos, col = matAt(P.x, P.z).soft; if (!col || man.mute || foot(P.x, P.z) > height(P.x, P.z)) return; const g = foots.geometry.attributes, s = Math.sin(pl.yaw), c = Math.cos(pl.yaw), q = side % 2 ? .075 : -.075, wet = clamp((U.uWet.value + .1 - P.y) * 4), i0 = pi++ % PN * 5;
  for (let k = 0; k < 5; k++) { const a = [-.085, -.03, .03, .075, .1][k], b = q + (k === 4 ? .012 * Math.sign(q) : 0), x = P.x + s * a + c * b, z = P.z + c * a - s * b, i = i0 + k; g.aPos.setXYZ(i, x, height(x, z) + .006, z); g.aT.setXYZW(i, s, 0, c, 0); g.aS.setXYZW(i, .19, k < 2 ? .16 : .19, 1, K.GROUND / 255); g.aC.setXYZW(i, ...col.map(v => v / 255 * (.86 - .1 * wet) * (k === 0 || k === 3 ? .92 : 1)), 0); }
  for (const k of ['aPos', 'aT', 'aS', 'aC']) g[k].needsUpdate = true;
}
// 水一漫过来，脚印就平了
function wash() { const g = foots.geometry.attributes; let hit = 0; for (let k = 0; k < 3; k++) { const i = (T * 60 + k | 0) % PN * 5; if (g.aS.getX(i) > 0 && lvl(g.aPos.getX(i), g.aPos.getZ(i)) > g.aPos.getY(i)) { for (let j = 0; j < 5; j++) g.aS.setX(i + j, 0); hit = 1; } } if (hit) g.aS.needsUpdate = true; }

/* ---------- 水里的气泡、夜里被搅亮的点、扬起来的沙 ---------- */
const BN = 170, bub = Array.from({ length: BN }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, l: 0, m: 1, s: 0, k: 0 })); let bubs, bi = 0;
// k：0 气泡，往上冒；1 夜光，慢慢散掉；2 沙，落回去；3 墨，慢慢化开。沙和墨越散越大、越散越淡，还剩多浓写在 aT 的第四个数里
function puff(x, y, z, n, k = 0, r = .06, col) { const a = bubs.geometry.attributes; for (let i = 0; i < n; i++) { const j = bi++ % BN, b = bub[j], c = col || [[170, 206, 214], [30, 150, 230], [146, 134, 104], [104, 40, 128]][k]; b.k = k; b.x = x + any(-r, r); b.y = y + any(-r, r) * .7; b.z = z + any(-r, r); const sp = [.05, .16, .16, .19][k], rr = (a, b) => any(a, b), D = U.uView.value, Rt = U.uRight.value, q = k === 3 ? any(.75, 1.15) : 1; b.vx = rr(-1, 1) * sp; b.vz = rr(-1, 1) * sp; b.vy = [rr(.28, .46), rr(-.03, .08), rr(.05, .30), rr(-.01, .12)][k]; b.m = b.l = [6, rr(.7, 1.6), rr(.9, 1.8), rr(4.2, 6.8)][k]; b.s = [rr(.008, .020), rr(.007, .014), rr(.026, .060) * clamp(r / .05, .45, 1.6), rr(.045, .080)][k]; b.o = k === 3 || r < .05 ? .96 : .58; a.aC.setXYZW(j, c[0] * q / 255, c[1] * q / 255, c[2] * q / 255, (k > 1 ? 9 : 2) / 255); k > 1 ? a.aN.setXYZW(j, 0, 1, 0, 0) : a.aN.setXYZW(j, D.x, D.y, D.z, 0); a.aT.setXYZW(j, Rt.x, Rt.y, Rt.z, 0); } for (const n of ['aC', 'aN', 'aT']) a[n].needsUpdate = true; }
const stirred = (x, y, z, n) => cur.night > .6 && CFG.biolum ? puff(x, y, z, n * 2, 1) : puff(x, y, z, n > 2 ? 2 : 0);
function bubble(dt, t) { const a = bubs.geometry.attributes, top = sea() - .02; let on = 0; bub.forEach((b, i) => { if (b.l <= 0) { if (a.aS.getX(i)) { a.aS.setX(i, 0); on = 1; } return; } on = 1; b.l -= dt; if (b.k) { const q = Math.exp((b.k === 3 ? -1.1 : -2.2) * dt); b.vx *= q; b.vz *= q; b.vy = b.vy * q - (b.k === 2 ? .22 : 0) * dt; } else { b.vx += Math.cos(t * 7 + i) * dt * .5; b.vz += Math.sin(t * 6 + i * 2) * dt * .5; b.vx *= .97; b.vz *= .97; if (b.y > top) { b.l = 0; if (i % 3 === 0) rip(b.x, b.z, .3); } } b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const f = b.l / b.m, s = b.s * (b.k > 1 ? 1 + (b.k === 3 ? 2.4 : 1.6) * (1 - f) : b.k ? Math.min(1, f * 1.6) : 1) / .2, k = (b.k > 1 ? K.GROUND : K.GLOW) / 255; a.aPos.setXYZ(i, b.x, b.y, b.z); a.aS.setXYZW(i, Math.max(0, s), Math.max(0, s), 1, k); if (b.k > 1) a.aT.setW(i, Math.min(b.o, f * (b.k === 3 ? 1.2 : 1.6))); }); if (on) { a.aPos.needsUpdate = true; a.aS.needsUpdate = true; a.aT.needsUpdate = true; } bubs.visible = !!on; }

/* ---------- 启动 ---------- */
async function start(d = {}) {
  resize(); setCam(); await loadFar(LOOK.far); for (const m of LOOK.more || []) await loadFar(m[1]); farLevels(levT.image.data); levT.needsUpdate = true; const link = ZONES.find(z => z.id === location.hash.slice(1)), at = !link && !d.pos && last(), z0 = link || (d.pos ? zoneAt(...UV(d.pos[0], d.pos[2])) : at ? zoneAt(...at) : ZONES.find(z => z.id === CFG.start) || ZONES[0]);
  const VG = new WeakMap(), sph = (g, c) => { let r = 0; for (let i = 0; i < c.n; i++) r = Math.max(r, Math.hypot(c.f[i * S], c.f[i * S + 1], c.f[i * S + 2])); g.boundingSphere = new THREE.Sphere(V(), r + .1); return g; };
  // 动物的模型：第一次画的时候才切成方块。要是它自己的代码伸手来拿每一片的位置、大小，就换成一片一个小盒子，那边的下标才对得上
  const live = (c, mt) => { let g = null, raw = false; const m = new THREE.Mesh(undefined, mt); m.geometry.dispose(); Object.defineProperty(m, 'geometry', { configurable: true, get() { if (inside) { if (!g) { g = VG.get(c); if (!g) { const v = voxModel(c); total += v.n; VG.set(c, g = sph(toMesh(v, mt).geometry, c)); } } } else if (!raw) { raw = true; g = sph(toMesh(rawModel(c), mt).geometry, c); } return g; }, set(v) { g = v; } }); m.frustumCulled = true; m.layers.set(1); m.clone = function (r) { return THREE.Object3D.prototype.copy.call(live(c, m.material), this, r); }; fresh.push(m); return m; };
  life = makeLife({ scene, mesh: c => live(c, mat), soft: c => { const u = { uOpen: { value: 1 }, uBend: { value: V() }, uWag: { value: .006 } }, m = live(c, splatMaterial({ ...U, ...u })); m.u = u; return m; } }, Object.fromEntries(NOTES.map(n => [n.k, n.name])));
  man = (CFG.body === 'rov' ? buildRov : buildPerson)(c => live(c, mat), CFG.person); $('tide').value = Math.round(tide.s * 100); $('auto').setAttribute('aria-pressed', tide.auto); setMood(mood); man.mute = true; man.root.visible = false; scene.add(man.root); { hand = makeHand(CFG.deep, splatMaterial({ ...mat.uniforms, uFwd: { value: .032 } })); hand.visible = false; scene.add(hand); } { const c = new Cloud(PN * 5); for (let i = 0; i < PN * 5; i++) c.push(0, -9, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, K.GROUND, 0); foots = toMesh(c, mat); foots.layers.set(2); scene.add(foots); } { const c = new Cloud(BN); for (let i = 0; i < BN; i++) c.push(0, -9, 0, 0, 1, 0, 1, 0, 0, 0, 0, 200, 220, 224, 2, K.GLOW, 0); bubs = toMesh(c, mat); bubs.layers.set(2); bubs.visible = false; scene.add(bubs); }
  const g = new THREE.PlaneGeometry(34, 34, 150, 150).rotateX(-Math.PI / 2), sm = new THREE.Mesh(g, waterMaterial(U, true)); sm.frustumCulled = false; sm.visible = !CFG.deep && Math.max(LOW, HIGH) > -8; water.add(sm); poolMat = waterMaterial(U, false);
  $('load').textContent = '一块一块摆好……'; { const all = function* () { const fm = splatMaterial({ ...U, uPair: { value: 0 } }); for (const z of ZONES) { z.far = yield* zoneFar(z, fm); z.farW = pools(z, poolMat); scene.add(z.far); water.add(z.farW); } rim = yield* skirt(fm); scene.add(rim); FY.mat = fm; FY.sets[0] = ZONES.map(z => z.far); }, it = all(); let t0 = performance.now(); while (!it.next().done) if (performance.now() - t0 > 40 && !document.hidden) { await new Promise(f => setTimeout(f)); t0 = performance.now(); } }
  wish = z0; if (!CFG.lazy) queue.push(...ZONES); C.h = C.hT = OVER(); if (d.pos) { setMood(d.mood); got = new Set(d.got); put(...UV(d.pos[0], d.pos[2])); } else { put(0, 0); } if (link || d.pos) document.body.classList.remove('in'); count(); book(); strip(); sim(.016, 0); draw(); document.body.classList.add('ready'); window.__ready = true; $('go').disabled = false;
  const seaAt = () => { const f = C.h > 12 ? 4 : 1, k = 34 / 150 * f, e = U.uEye.value; sm.scale.set(f, 1, f); sm.position.set(Math.round(e.x / k) * k, 0, Math.round(e.y / k) * k); };
  window.__G = { sim(fr, dt = 1 / 60) { for (let i = 0; i < fr; i++) sim(dt, T += dt); seaAt(); draw(); }, finish() { while (job || queue.length) work(1e3); }, work, pl, me, C, U, R, keys, tide, dial(s) { tide.auto = false; tide.man = tide.s = s; $('tide').value = Math.round(s * 100); $('auto').setAttribute('aria-pressed', false); }, got, pt, CFG, NOTES, POOLS: SPOTS, ZONES, SOLID, setMood, autoTide, puff, eye, walkTo, enter, leave, tap, touch, pickAt, travel, put, blocked, foot, height, pool, scr2, XZ, UV, get total() { return total; }, get life() { return life; }, get focus() { return focus; }, scene, water, set view(v) { view = v; }, set noCull(v) { noCull = v; },
    at(c) { const [a, b] = scr2(c); setCam(); return [(a / cam.right + 1) / 2 * innerWidth, (1 - b / cam.top) / 2 * innerHeight]; },
    // 测试用：直接蹲到一个地方跟前
    fly, over, get hand() { return hand; }, snap(p) { if (focus) leave(); put(...p.stand); going = p; arrive(); pl.cr = 1; }, look(u, v, h) { put(u, v); if (h) C.h = C.hT = h; },
    slice: () => ({ vox: 1 }), lite, perf(k = 40, dirty = 0) { const g = R.getContext(), b = new Uint8Array(4), t0 = performance.now(); for (let i = 0; i < k; i++) { sim(1 / 60, T += 1 / 60); if (dirty) shDirty = 1; draw(); } g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); return (performance.now() - t0) / k; }, auto: true };
  // 画完一帧还剩多少空当，就铺多久。每两百帧里有十二帧少铺一点，量一量不铺的时候一帧要多久（free）：显卡慢的，等它画的工夫本来就闲着，能多铺一些
  let was = 0, busy = 4, free = .016, nth = 0; const loop = now => { requestAnimationFrame(loop); const t0 = performance.now(), dt = Math.min(.05, (now - was) / 1000 || .016); was = now; ema = lerp(ema, dt, .02); if (ema > .036 && U.uFat.value === 1 && !job) lite(true); if (__G.auto) { sim(dt, T += dt); seaAt(); draw(); keep(dt); busy = lerp(busy, performance.now() - t0, .05); if (job || queue.length) { const k = nth++ % 200; if (k > 3 && k < 12) free = lerp(free, dt, .3); work(wish ? 24 : k < 12 ? 4 : clamp(free * 800 - busy, 5, 16)); } } }; requestAnimationFrame(loop);
}
// 放在 Claude 的网页里改代码时，用它接着上次的位置和手记；别处没有这个对象，直接开始
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ pos: pl.pos.toArray(), mood, got: [...got] }));
const go = d => start(d).catch(e => { console.error(e); $('load').textContent = '这台设备没能启动 WebGL 2，换个浏览器或打开硬件加速再试。'; });
hot?.ready ? hot.ready(go) : go(hot?.data ?? {});
