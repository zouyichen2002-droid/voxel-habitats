// 贴着水面摊平的雾。引擎里的热气是一团团往上冒的，这里要的是平平一层：把那块网格换成几张叠起来的薄片，跟着水位走，花纹顺着河慢慢挪。
import * as THREE from 'three';
import { XZ } from '../engine/coast.js';
const LAY = [.05, .11, .17, .23, .28]; // 离水面多高；最上面那张收得最齐
export function fog(Z, [du, dv], hole = [9, 9, .1]) {
  const m = Z.steam, old = m.material, [cu, cv] = Z.C, P = [], Q = [], I = [], N = 18; LAY.forEach((y, n) => { const o = P.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const a = -6.9 + 13.8 * i / N, b = -6.9 + 13.8 * j / N, [x, z] = XZ(cu + a, cv + b); P.push(x, y, z); Q.push(a, b, n / (LAY.length - 1)); if (i < N && j < N) { const k = o + i * (N + 1) + j; I.push(k, k + 1, k + N + 2, k, k + N + 2, k + N + 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I);
  const vs = old.vertexShader, fs = old.fragmentShader, head = s => s.slice(0, s.indexOf('void main()')), l = Math.hypot(du, dv), f = v => v.toFixed(4); m.geometry = g; m.material = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: old.uniforms, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: old.blending, blendSrc: old.blendSrc, blendDst: old.blendDst, blendSrcAlpha: old.blendSrcAlpha, blendDstAlpha: old.blendDstAlpha });
  m.material.vertexShader = head(vs).replace('uniform float uTime', 'in vec3 aQ; out vec3 vQ; uniform float uSea; uniform float uTime') + `void main(){ vQ=aQ; sd=0.; q=aQ.xy; vec3 P=vec3(position.x,position.y+uSea,position.z), L=uSky*1.0+uSunC*.30*spot(P.xz); for(int i=0;i<6;i++){ vec3 d=uLp[i]-P; float w=clamp(1.-length(d)/uLr[i],0.,1.); L+=uLc[i]*w*w*.13; } c=vec4(L*vec3(.42,.47,.48),uGrow*(1.-uDive)); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
  // 一缕缕：沿着水流拉长四倍的噪声，两层错开走；top 是最上面那张，边上收成一道
  m.material.fragmentShader = head(fs).replace('in vec2 q;', 'in vec3 vQ; in vec2 q;') + `void main(){ float g=(texelFetch(uDep,ivec2(gl_FragCoord.xy),0).r-gl_FragCoord.z)*uRng; if(g<=0.) discard; vec2 F=vec2(${f(du / l)},${f(dv / l)}), p=vQ.xy; float s=dot(p,F), t=dot(p,vec2(-F.y,F.x)), T=uTime*.055, h=vQ.z;
      t+=.35*(vn(vec2(s*.35-T*.35,3.)+7.)-.5); float a=vn(vec2(s*.28-T*.28,t*.75)+11.), b=vn(vec2(s*.62-T*.75,t*1.7+h*.5)+31.), e=vn(vec2(s*1.5-T*2.2,t*4.5+h*1.3)+57.), n=a*.58+b*.30+e*.12;
      float k=sst(.40+.05*h,.50+.02*h,n), rim=sst(.40,.46,n)*sst(.56,.47,n), A=k*mix(.06,.095,h)*(.45+.55*sst(.30,.70,b*.6+e*.4))+rim*h*h*.12; A*=sst(6.9,5.4,max(abs(p.x),abs(p.y)))*sst(${f(hole[2])},${f(hole[2] + .7)},length(p-vec2(${f(hole[0])},${f(hole[1])})))*min(g*5.,1.)*c.a; o=vec4(c.rgb*A,A); }`;
}
