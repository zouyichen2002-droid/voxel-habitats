// 从 ../engine/main.js 生成 main.js：走路、手记、滑杆、动物都不动，只换画面。改了引擎就重跑一次。
import { readFileSync, writeFileSync } from 'node:fs';
let s = readFileSync(new URL('../engine/main.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const swap = (a, b, all) => { if (!s.includes(a)) throw new Error('引擎变了，找不到：' + a.slice(0, 100)); s = all ? s.replaceAll(a, () => b) : s.replace(a, () => b); }, cut = (a, b, to) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('找不到一段：' + a.slice(0, 60)); s = s.slice(0, i) + to + s.slice(j); };
s = '// 由 gen-main.mjs 从 engine/main.js 生成，别直接改\n' + s;
s = s.replace(/from '\.\/(cfg|grid|coast|walk|life\/kit|person|rov)\.js'/g, "from '../engine/$1.js'"); swap("from './splat.js';", "from './splat.js';\nimport { voxZone, voxModel, rawModel } from './vox.js';\nimport { LOOK } from './look.js';");
swap("...m, bg: lin(m.bg), wat: lin(m.wat) }]))", "...m, ...LOOK.moods?.[m.id], bg: lin(LOOK.moods?.[m.id]?.bg || m.bg), wat: lin(LOOK.moods?.[m.id]?.wat || m.wat) }]))");
swap("RT = { main: rt(4, 4, { depthTexture: depthT(4, 4) })", "RT = { main: rt(4, 4, { depthTexture: depthT(4, 4), samples: 4 })");
swap("uDial: 0, uUV: 0,", "uDial: 0, uUV: 0, uJoy: LOOK.joy,");
// 不再把画面放大成像素，直接画到屏幕分辨率；带不动的机器才降一半
swap("C.S = Math.max(h > 640 ? 2 : 1, Math.round(Math.min(h, w * 1.15) / 540));", "C.S = Math.max(slow ? 2 : 1, Math.round(Math.sqrt(w * h / 3.4e6)));"); swap("function resize() {", "let slow = 0; function resize() {");
swap("uLev: { value: 26 }", "uLev: { value: 255 }"); swap("c=mix(vec3(l),c,1.08);", "c=mix(vec3(l),c,1.10);"); swap("c*=1.-.34*smoothstep(.2,.66,dot(k,k)*2.);", "c*=1.-(uLev>300.?0.:.12)*smoothstep(.3,.8,dot(k,k)*2.);");
cut("const thin = m =>", "function draw()", "function lite(v) { slow = v ? 1 : 0; U.uFat.value = v ? 1.28 : 1; resize(); }\n");
swap("{ ground.push(m); thin(m); }", "ground.push(m);");
// 镜头默认斜一点，方块看得见顶和两个侧面
swap("az: Math.PI / 4, azT: Math.PI / 4,", "az: Math.PI / 4 + AZ, azT: Math.PI / 4 + AZ,"); swap("const LK = CFG.look,", "const AZ = LOOK.az, LK = CFG.look,");
swap("if (focus.az) { C.back = C.azT; C.azT = Math.round((C.azT - Math.PI / 4 - focus.az) / 6.28319) * 6.28319 + Math.PI / 4 + focus.az; }", "{ const a = Math.PI / 4 + (focus.az ?? (focus.el < .42 ? 0 : LOOK.near)); C.back = C.azT; C.azT = Math.round((C.azT - a) / 6.28319) * 6.28319 + a; }"); swap("if (focus?.az) C.azT = C.back;", "if (focus) C.azT = C.back;");
swap("function draw() {\n", "function draw() { inside = true; try { paint(); } finally { inside = false; } }\nfunction paint() {\n"); swap("let shDirty = 1,", "let inside = false, shDirty = 1,");
// 一块地：泼溅的片算好了光，再切成方块
swap("const w = yield* buildZone(z);", "if (!z.voxed) { const b = z.build; z.voxed = 1; z.build = function (g, h, w) { g.nt = g.n; return b.call(z, g, h, w) || []; }; } const src = yield* buildZone(z); const w = { ground: yield* voxZone(z, src) };");
swap("steam([w.hard, w.veg],", "steam([src.hard, src.veg],"); swap("for (const k of ['ground', 'hard', 'veg']) {", "src.ground = src.hard = src.veg = null; for (const k of ['ground']) {");
swap("yield* life.populate(z); scene.add(z.group);", "yield* life.populate(z); scene.add(z.group); for (const m of fresh.splice(0)) { inside = true; m.geometry; inside = false; yield; }");
cut("const live = (c, mt) =>", "life = makeLife(", `const VG = new WeakMap(), sph = (g, c) => { let r = 0; for (let i = 0; i < c.n; i++) r = Math.max(r, Math.hypot(c.f[i * S], c.f[i * S + 1], c.f[i * S + 2])); g.boundingSphere = new THREE.Sphere(V(), r + .1); return g; };
  // 动物的模型：第一次画的时候才切成方块。要是它自己的代码伸手来拿每一片的位置、大小，就换成一片一个小盒子，那边的下标才对得上
  const live = (c, mt) => { let g = null, raw = false; const m = new THREE.Mesh(undefined, mt); m.geometry.dispose(); Object.defineProperty(m, 'geometry', { configurable: true, get() { if (inside) { if (!g) { g = VG.get(c); if (!g) { const v = voxModel(c); total += v.n; VG.set(c, g = sph(toMesh(v, mt).geometry, c)); } } } else if (!raw) { raw = true; g = sph(toMesh(rawModel(c), mt).geometry, c); } return g; }, set(v) { g = v; } }); m.frustumCulled = true; m.layers.set(1); m.clone = function (r) { return THREE.Object3D.prototype.copy.call(live(c, m.material), this, r); }; fresh.push(m); return m; };
  `);
swap("const warm = new THREE.Scene(),", "const fresh = [], warm = new THREE.Scene(),");
swap("万片泼溅", "万块小方块"); swap("'habitats5-' + CFG.id", "'habitats5v-' + CFG.id");
swap("C.hT = clamp(C.hT * f, 3.4, 11);", "C.hT = clamp(C.hT * f, 2.4, 14);");
swap("lite, perf(", "slice: () => ({ vox: 1 }), lite, perf(");
writeFileSync(new URL('./main.js', import.meta.url), s); console.log('main.js 好了', s.length);
