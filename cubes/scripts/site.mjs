// 拼出 GitHub Pages 的网站：首页加二十三个打包好的网页。先跑 build.mjs，再跑这个  →  site/
import { mkdir, copyFile, writeFile, readFile } from 'node:fs/promises'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = path.join(root, 'site'), P = [
  ['mangrove', '红树林', '伯利兹的一座红树林岛，拖动潮位', '153 条手记'], ['bog', '泥炭沼泽', '美国佛蒙特的一口黑水塘，拖动日子', '150 条手记'], ['cave', '地下河溶洞', '斯洛文尼亚，河钻进了山里，换着灯看', '155 条手记'],
  ['vent', '两千五百米', '东太平洋海底的热液喷口，拖动年份', '152 条手记'], ['mono', '莫诺湖', '美国加州，又咸又碱的湖，拖动年份', '149 条手记'], ['fens', '后湾沼泽公园', '波士顿市中心真有的公园，拖动日子', '147 条手记'],
  ['whale', '鲸落', '加州外海 1675 米深，一头灰鲸，拖动年份', '147 条手记'],
  ['paddy', '里山稻田', '日本佐渡岛的一条谷，拖动日子', '147 条手记'],
  ['beaver', '河狸塘', '纽约州的山里，林子变成塘再变成草甸，拖动年份', '154 条手记'],
  ['litter', '落叶层', '大雾山不到一米宽的落叶，放大一百倍，拖动日子', '155 条手记'],
  ['canopy', '树冠上的水杯', '哥斯达黎加云雾林的一根树枝，拖动雾和雨', '147 条手记'],
  ['tinto', '红色酸河', '西班牙的力拓河，水酸得能化铁，拖动日子', '147 条手记'],
  ['saltmarsh', '盐沼', '美国佐治亚的萨佩洛岛，拖动潮位', '147 条手记'],
  ['dryvalley', '南极干谷', '泰勒谷的血瀑布和冰底下的湖，拖动日子', '147 条手记'],
  ['pothole', '沙漠水洼', '犹他州红砂岩上的坑，拖动雨后的日子', '147 条手记'],
  ['dunes', '沙丘与河', '加拿大北方，沙丘压着森林，河在沙上分岔，拖动日子', '153 条手记'],
  ['surtsey', '叙尔特塞岛', '冰岛外海 1963 年冒出来的火山岛，拖动年份', '169 条手记'],
  ['tongan', '同安湾', '厦门的海湾，红树林、泥滩、蚝田到沙底，拖动潮位', '168 条手记'],
  ['keys', '倒立水母湾', '佛罗里达 Key West 的红树林，浅水底躺满倒立水母', '168 条手记'],
  ['prism', '大棱镜彩泉', '黄石的热泉，水每凉几度就换一种颜色，拖动日子', '168 条手记'],
  ['fellsmere', 'Fellsmere 公园', '波士顿北边的池塘公园，拖动日子看一年四季', '168 条手记'],
  ['shoto', '沼东小学', '北海道一所泡在水里的圆形废校，拖动日子看一年', '168 条手记'],
  ['root', '鲁特冰川', '阿拉斯加的夏天冰面，会自己挪的苔藓球和冰虫', '44 条手记']];
await mkdir(out, { recursive: true });
// 单独一页时没有首页可回，放到网站和 exe 里才加上「换一处」
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('网页变了，找不到：' + a); return s.replace(a, () => b); };
for (const [id] of P) { let h = await readFile(path.join(root, 'cubes/dist', id + '.html'), 'utf8'); h = swap(h, '</style>', '.home{display:inline-flex;align-items:center;justify-content:center;color:inherit;text-decoration:none;padding:0 14px}.home:hover{background:var(--sf)}.home:focus-visible{outline:4px solid #3f9fab;outline-offset:2px}#go+.home{height:56px;margin:18px 0 0 12px;font-size:20px;vertical-align:top;background:var(--sf)}#top .home{height:48px}</style>'); h = swap(h, '<div class="sl" id="top">', '<div class="sl" id="top"><a class="home" href="index.html">换一处</a>'); h = swap(h, '<button id="go" disabled>凑近看</button>', '<button id="go" disabled>凑近看</button><a class="home" href="index.html">换一处</a>'); await writeFile(path.join(out, id + '.html'), h); await copyFile(path.join(root, 'docs/screenshots', id + '.jpg'), path.join(out, id + '.jpg')); }
await copyFile(path.join(root, 'node_modules/@fontsource/fusion-pixel-10px-proportional-sc/files/fusion-pixel-10px-proportional-sc-latin-400-normal.woff2'), path.join(out, 'font.woff2')); await copyFile(path.join(root, 'THIRD-PARTY-NOTICES.txt'), path.join(out, 'THIRD-PARTY-NOTICES.txt'));
await writeFile(path.join(out, 'index.html'), `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>生境二十三处 · 小方块</title>
<meta name="description" content="二十三处真实的生境，全用小方块搭成，凑近了用手碰碰看。">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:,">
<style>
@font-face{font-family:"Fusion Pixel 10px Proportional SC";src:url(font.woff2) format("woff2");font-display:swap}
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:linear-gradient(#dcecef,#f7f4ea) fixed;color:#1d2530;font:20px/30px "Fusion Pixel 10px Proportional SC","SimSun",monospace;-webkit-font-smoothing:none}
main{max-width:1240px;margin:0 auto;padding:48px 20px 64px}h1,h2,p{margin:0;font-weight:400}h1{font-size:60px;line-height:1.2}header p{margin-top:8px;max-width:44em}
ul{margin:32px 0;padding:0;list-style:none;display:grid;gap:32px 24px;grid-template-columns:repeat(auto-fill,minmax(min(340px,100%),1fr))}
li a{display:block;height:100%;background:#fffdf5;box-shadow:0 8px #cfc3a6;color:inherit;text-decoration:none}li a:hover{background:#efe7d3}a:focus-visible{outline:4px solid #3f9fab;outline-offset:2px}
img{display:block;width:100%;height:auto;aspect-ratio:157/88;object-fit:cover}li div{padding:12px 16px 16px}h2{font-size:30px;line-height:36px;color:#a5395f}li span,footer{color:#5f564a}footer a{color:#a5395f}
</style>
</head>
<body><main>
<header><h1>生境二十三处</h1><p>二十三处真实的地方，全用小方块搭成。先看到整片地，再凑近，用手碰、量、翻、等。没有分数，也没有时限。</p></header>
<ul>${P.map(([id, n, d, k]) => `<li><a href="${id}.html"><img src="${id}.jpg" alt="${n}的全景" width="1570" height="880"><div><h2>${n}</h2><p>${d}</p><span>${k}</span></div></a></li>`).join('\n')}</ul>
<footer><p>要用支持 WebGL2 的电脑浏览器，最好有独立显卡。每处 2 到 6 MB，打开后要铺一会儿。进度只存在你的浏览器里。</p><p><a href="https://github.com/zouyichen2002-droid/voxel-habitats" target="_blank" rel="noopener">源码和资料</a>　<a href="THIRD-PARTY-NOTICES.txt" target="_blank" rel="noopener">第三方许可</a></p></footer>
</main></body>
</html>
`); console.log('site/ 好了');
