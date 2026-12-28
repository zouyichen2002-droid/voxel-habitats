// 从 ../engine/splat.js 生成 splat.js：着色器里管光、水、长出来的那些都留着，只把「一片」换成「一块」。改了引擎就重跑一次。
import { readFileSync, writeFileSync } from 'node:fs';
let s = readFileSync(new URL('../engine/splat.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const swap = (a, b, all) => { if (!s.includes(a)) throw new Error('引擎变了，找不到：' + a.slice(0, 90)); s = all ? s.replaceAll(a, () => b) : s.replace(a, () => b); }, cut = (a, b, to) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('找不到一段：' + a.slice(0, 60)); s = s.slice(0, i) + to + s.slice(j); };
s = '// 由 gen-splat.mjs 从 engine/splat.js 生成，别直接改\n' + s;
swap("from './grid.js'", "from '../engine/grid.js'"); swap("from './cfg.js'", "from '../engine/cfg.js'");
// 切块：不再按朝向分组，方块的三个面由显卡挑
swap("id = (Math.floor(((f[o] - f[o + 2]) * Q - V0 + 7) / 3.5) * 16 + Math.floor(((f[o] + f[o + 2]) * Q - U0 + 7) / 3.5)) * 8 + (!solid ? 0 : ay >= ax && ay >= az ? (ny > 0 ? 1 : 2) : ax >= az ? (nx > 0 ? 3 : 4) : nz > 0 ? 5 : 6);", "id = (Math.floor(((f[o] - f[o + 2]) * Q - V0 + 7) / 3.5) * 16 + Math.floor(((f[o] + f[o + 2]) * Q - U0 + 7) / 3.5)) * 8;");
swap("export function* toTiles(c, mat, layer, mixUp) {\n  const map", "export function* toTiles(c, mat, layer, mixUp) {\n  mixUp = 0; const map");
// 一块方块：三个面，每面四个角。position = (角 a, 角 b, 哪个面)
cut('// 每一片是一个三角形，正好套住', '// 会动的东西直接用浮点数', `// 一块方块只画朝着镜头的三个面，每面两个三角形，颜色都从 0 号角来
let tri, idx; const shape = g => { if (!tri) { const p = [], ix = []; for (let f = 0; f < 3; f++) { for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) p.push(a, b, f); const n = f * 4; ix.push(...(first ? [n, n + 1, n + 2, n, n + 2, n + 3] : [n + 1, n + 2, n, n + 2, n + 3, n])); } tri = new THREE.BufferAttribute(new Float32Array(p), 3); idx = new THREE.BufferAttribute(new Uint16Array(ix), 1); } g.setAttribute('position', tri); g.setIndex(idx); };
`);
swap("C = new Uint8Array(n * 4), u8", "C = new Uint8Array(n * 4), M = new Uint8Array(n * 4), u8");
swap("Z[a + 3] = f[o + 15];", "Z[a + 3] = f[o + 15]; M[a] = c.mask ? c.mask[s] : 63; { const k = f[o + 15], box = c.t && f[o + 3] === 0 && f[o + 4] === 1 && f[o + 9] === f[o + 10] && k !== K.SCREEN; M[a + 1] = u8((box ? f[o + 9] : Math.min(f[o + 9], f[o + 10]) * (k === K.SCREEN || k === K.FLOW ? .3 : .8)) / SIZE_MAX * 255); }");
swap("A('aC', C, 4);", "A('aC', C, 4); A('aM', M, 4);");
// 顶点
swap("in vec4 aPos,aN,aT,aS,aC;", "in vec4 aPos,aN,aT,aS,aC,aM;");
swap("flat out vec3 vC; flat out float vSoft; out vec2 vQ;", "uniform float uJoy; flat out vec3 vC; flat out float vSoft; out vec2 vQ; flat out float vLn;");
swap("mat3 R=mat3(modelMatrix); vec3 p0=aPos.xyz;", "mat3 R=mat3(modelMatrix); vec3 p0=aPos.xyz; int bits=int(aM.x*255.+.5), fc=int(position.z); float ms=uPair<0?length(R[1]):1.; vQ=position.xy; vC=vec3(0); vSoft=0.; vLn=1.;");
swap("su=aS.x*${SIZE_MAX}*sz, sv=aS.y*${SIZE_MAX}*sz, lv=lvl(P.xz);", "su=aS.x*${SIZE_MAX}*sz*ms*1.004, sv=aS.y*${SIZE_MAX}*sz*ms*1.004, sw=aM.y*${SIZE_MAX}*sz*ms*1.004, lv=lvl(P.xz);");
swap("if(k==0) sc*=uFat; float mn=.52*uPx*step(.01,sc)*min(1.,sc*2.2); su=max(su*sc,mn); sv=max(sv*sc,mn);", "float mn=.40*uPx*step(.01,sc)*min(1.,sc*2.2); su=max(su*sc,mn); sv=max(sv*sc,mn); sw=max(min(aM.y>0.?sw*sc:min(su,sv)*.6,max(su,sv)),mn*.5);");
swap("if(k==2||(k==8&&ch==2)) B=normalize(cross(uSun,T)); if(k==7||k>8) hide=1.;", "vec3 Ey=uSun; if(k==7||k>8) hide=1.;");
swap("if(k==2||(k==8&&ch==2)) B=normalize(cross(uView,T)); if(k==7||k==9||ch==9){ T=uRight; B=uUp; }", "vec3 Ey=Vw; if(k==7||k==9||ch==9){ N=vec3(0.,1.,0.); T=vec3(.70711,0.,.70711); B=vec3(.70711,0.,-.70711); sw=max(su,sv); su=sv=sw; }");
swap("  if((k==0||k==4||k==5)&&dot(N,Vw)<-.12&&uScale>.95) hide=1.;\n", '');
cut("  vQ=position.xy; vSoft=k==1", "#ifndef SHADOW\n  // 折射", `  if(ch==9) vSoft=2.+max(sway,0.);
  // 这个面朝哪边：三条轴各取朝着镜头的那一头。被旁边的方块挡住的面不画
  vec3 X0=fc==0?N:fc==1?T:B, X1=fc==0?T:fc==1?B:N, X2=fc==0?B:fc==1?N:T; float h0=fc==0?sw:fc==1?su:sv, h1=fc==0?su:fc==1?sv:sw, h2=fc==0?sv:fc==1?sw:su, sg=dot(X0,Ey)<0.?-1.:1.;
  { int b=fc==0?(sg>0.?4:8):fc==1?(sg>0.?1:2):(sg>0.?16:32); if((bits&b)==0) hide=1.; }
  vec3 W=P+X0*sg*h0+X1*(position.x*2.-1.)*h1+X2*(position.y*2.-1.)*h2; vec3 Nb=N; N=X0*sg; vLn=min(h1,h2)*2./uPx;
`);
swap("if(gl_VertexID!=0||hide>.5) return;", "if((gl_VertexID&3)!=0||hide>.5) return;");
swap("float m=1.02+max(su,sv)*max(", "float m=1.02+2.*max(max(su,sv),sw)*max(");
swap("vec3 Ps=P1+N*.03+uSun*(leafy>.5?.08:.03);", "vec3 Ps=P1+N*(h0+.012)+uSun*(leafy>.5?.06:.02);");
swap("shade1(uShD,uSD,P1+(Ps-P1)*uMi,", "shade1(uShD,uSD,P1+N*h0+(Ps-P1-N*h0)*uMi,");
// 更像方块版潮池：白天明亮，颜色足，背光面偏冷但看得清
swap("vec3 al=pow(aC.rgb,vec3(2.2));", "vec3 al=pow(aC.rgb,vec3(2.2)); { float g=dot(al,vec3(.3,.59,.11)); al=max(mix(vec3(g),al,1.+.10*uJoy),0.)*(1.+.24*uJoy); }");
swap("L+=mix(uGnd,uSky,N.y*.5+.5)*mix(.12,1.,ao*ao)", "L+=mix(uGnd,uSky,N.y*.5+.5)*(1.+.30*uJoy*N.y)*mix(mix(.12,.34,uJoy),1.,ao*ao)");
swap("dif=leafy>.5?.22+.78*max(nl,0.)+.3*max(-nl,0.):", "dif=leafy>.5?.16+.84*max(nl,0.)+.12*max(-nl,0.):");
swap("vec3 L=uSunC*dif*sh*spot(P.xz);", "vec3 L=uSunC*(dif*sh+.13*uJoy*(1.-abs(N.y))*(.4+.6*ao))*spot(P.xz);"); // 台阶的侧面背着光时也给一点，不然地上全是黑线
// 片元：方块的边上有一道细细的暗线
cut("const FRAG = `", "export function splatMaterial", `const FRAG = \`
precision highp float; precision highp int;
flat in vec3 vC; flat in float vSoft,vLn; in vec2 vQ; uniform ivec2 uPix; out vec4 o; \${BAYER}
void main(){
#ifdef SHADOW
  o=vec4(1);
#else
  if(vSoft>1.5&&vSoft-2.<bayer(ivec2(gl_FragCoord.xy)+uPix)) discard;
  vec2 e=min(vQ,1.-vQ), w=vec2(.9)/max(vLn,1.)+.0; float ln=1.-min(smoothstep(0.,.05+w.x,e.x),smoothstep(0.,.05+w.y,e.y)); o=vec4(vC*(1.-.30*ln*clamp((vLn-3.)*.16,0.,1.)),1);
#endif
}\`;
`);
swap("side: THREE.DoubleSide, defines: shadow ?", "side: THREE.DoubleSide, defines: shadow ?");
/* ---------- 水面：也是一格一格的 ---------- */
swap("float zw=gl_FragCoord.z, zs=dz(px), by=bayer(px+uPix); vec2 p=vP.xz; float R=length(p-uEye);", "float zw=gl_FragCoord.z, zs=dz(px), by=bayer(px+uPix); vec2 pc=vP.xz; float ws=uPx>.0045?.05:.025; { vec2 a=vec2(pc.x+pc.y,pc.x-pc.y)*.7071068; a=(floor(a/ws)+.5)*ws; pc=vec2(a.x+a.y,a.x-a.y)*.7071068; } vec2 p=pc; float R=length(vP.xz-uEye);");
swap("vec2 hq=cell(p)-.5;", "vec2 hq=cell(vP.xz)-.5;");
writeFileSync(new URL('./splat.js', import.meta.url), s); console.log('splat.js 好了', s.length);
