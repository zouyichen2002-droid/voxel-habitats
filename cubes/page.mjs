// 纯方块版的网页，版面和字照《潮池》方块版：奶白纸片、点阵字、右上小地图、右下竖着的滑杆
import { cube } from './settings.js';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function page(cfg, local, font) {
  const d = cfg.dial, dark = !!cube(cfg).dark;
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>${esc(cfg.name)} · 小方块</title>
<meta name="claude:search" content="${esc(cfg.desc)}">
<link rel="icon" href="data:,">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
@font-face{font-family:"Fusion Pixel 10px Proportional SC";src:url(${font || '/font.woff2'}) format("woff2")}
:root{color-scheme:light;--sl:#fffdf5;--ln:#e8dfc8;--sd:#cfc3a6;--ink:#1d2530;--dim:#5f564a;--pk:#a5395f;--sf:#efe7d3}
*{box-sizing:border-box;min-width:0;border-radius:0}html,body{height:100%;margin:0;overflow:hidden}body{background:linear-gradient(#dcecef,#f7f4ea);font:20px/30px "Fusion Pixel 10px Proportional SC","SimSun","Songti SC",monospace;color:var(--ink);user-select:none;-webkit-user-select:none;-webkit-font-smoothing:none}body.nt{background:#0e1424;--sd:#060912}
button{font:inherit;color:inherit;background:none;border:0;padding:0 14px;min-height:44px;cursor:pointer}button:hover{background:var(--sf)}button:focus-visible,input:focus-visible{outline:4px solid #3f9fab;outline-offset:2px}h1,h2,h3,p,b{margin:0;font-weight:400}[hidden]{display:none!important}
#c{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none}
.sl,#intro>div{background:var(--sl);box-shadow:0 8px var(--sd)}.sl{position:fixed;z-index:1}[aria-pressed=true],[aria-pressed=true]:hover{background:var(--ink);color:#fff}
#ttl{left:20px;top:20px;padding:12px 16px;width:320px}#ttl h1{font-size:40px;line-height:44px}#prog{color:var(--dim)}#ask{display:block;padding:0;margin-top:4px;text-align:left;width:100%;color:var(--pk)}#ask:hover{background:none}
#wlk,#act,#go{background:var(--pk);color:#fff;box-shadow:inset 0 -6px #0004}#wlk:hover,#act:hover,#go:hover{background:#8a2f50}#wlk{margin-top:8px}
#top{right:20px;top:20px;display:flex}#top button{height:48px}
#map{right:20px;top:88px;width:322px;padding:8px}#mc{display:block;width:100%;image-rendering:pixelated;cursor:pointer}#map div{display:flex;justify-content:space-between;align-items:center;margin-top:8px}#ov{background:var(--sf)}#ov:hover{background:var(--ln)}
#dial{right:20px;bottom:20px;width:132px;display:grid;justify-items:center;padding-top:8px}#dial label{color:var(--dim)}#dv{text-align:center;padding:0 8px;line-height:24px;text-wrap:balance}#dv:empty{display:none}#auto{width:100%;border-top:2px solid var(--ln)}
#tide{writing-mode:vertical-lr;direction:rtl;width:44px;height:clamp(100px,22vh,190px);margin:6px 0;appearance:none;-webkit-appearance:none;background:repeating-linear-gradient(0deg,#0000 0 16px,#fff 16px 20px) center/12px 100% no-repeat,linear-gradient(0deg,#94dcd6 0 25%,#62bfc2 25% 50%,#3f9fab 50% 75%,#1f5d74 75%) center/20px 100% no-repeat;cursor:grab}#tide::-webkit-slider-thumb{-webkit-appearance:none;width:44px;height:20px;background:#d63a3a;border:4px solid var(--ink)}#tide::-moz-range-thumb{width:36px;height:12px;border-radius:0;background:#d63a3a;border:4px solid var(--ink)}
#moods{width:100%;display:grid;grid-template-columns:1fr 1fr;border-top:2px solid var(--ln)}#moods button{padding:0}
#card{left:20px;top:20px;width:min(450px,calc(100% - 40px));padding:14px 18px;text-align:left;opacity:0;visibility:hidden;z-index:4}#card.on{opacity:1;visibility:visible}#card:hover{background:var(--sl)}#card b{display:block;font-size:30px;line-height:36px;color:var(--pk)}#card span{display:block;margin-top:6px}#cs{color:var(--dim)}
#book{right:20px;top:88px;bottom:20px;width:min(440px,calc(100% - 40px));display:flex;flex-direction:column;z-index:4}#book>div{padding:10px 12px 10px 18px;border-bottom:2px solid var(--ln);display:flex;justify-content:space-between;align-items:center}#book h2,.place h3{font-size:30px;line-height:36px}#close{background:var(--sf)}#list{margin:0;padding:0 18px 20px;list-style:none;overflow:auto;scrollbar-width:thin;user-select:text;-webkit-user-select:text}#list li{padding:10px 0;border-bottom:2px solid var(--sf);color:var(--dim)}#list h3{font-size:inherit;color:var(--ink)}#list .place h3{font-size:30px}#list .place{display:flex;justify-content:space-between;align-items:baseline;border:0;padding-top:20px}#list .has{color:var(--ink)}#list .has h3{color:var(--pk)}
#say{left:50%;bottom:92px;transform:translateX(-50%);padding:6px 14px;width:max-content;max-width:calc(100% - 340px);text-align:center;pointer-events:none;opacity:0}#say.on{opacity:1}
#act{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);min-height:52px;padding:0 22px;z-index:2}
#place{position:fixed;left:50%;top:20px;transform:translateX(-50%);font-size:40px;line-height:56px;padding:0 20px;background:var(--sl);box-shadow:0 8px var(--sd);opacity:0;pointer-events:none;white-space:nowrap}#place.on{opacity:1}
#tip{position:fixed;left:0;top:0;padding:4px 12px;background:var(--ink);color:#fff;pointer-events:none;white-space:nowrap;z-index:3}
.mk{position:fixed;left:0;top:0;width:44px;height:44px;padding:0;background:none!important}.mk::after{content:"";position:absolute;left:14px;top:14px;width:16px;height:16px;background:var(--sl);box-shadow:0 0 0 4px var(--ink)}.mk:hover::after{background:var(--pk)}
#intro{position:fixed;inset:0;display:none;place-items:center start;padding:20px 20px 20px 4vw;z-index:8}.in #intro{display:grid}#intro>div{padding:26px 28px;width:min(440px,100%);max-height:100%;overflow:auto}#intro h1{font-size:${cfg.name.length > 4 ? 60 : 80}px;line-height:1.1}#intro p{margin-top:12px}#intro ul{margin:12px 0 0;padding:0;list-style:none;display:grid;gap:4px}#intro li{display:grid;grid-template-columns:100px 1fr;gap:10px;line-height:28px}#intro li b{color:var(--pk)}#go{margin-top:18px;height:56px;padding:0 26px;font-size:30px}#go:disabled{background:var(--dim)}
.in .sl,.in .mk,.in #act,.in #place{visibility:hidden}.x{display:none!important}
#load{position:fixed;inset:0;display:grid;place-items:center;font-size:30px;z-index:9;background:${dark ? '#0e1424;color:#e8dfc8' : '#eef3ee'}}.ready #load{display:none}
@media(max-height:760px){#ttl #ask{line-height:24px}#tide{height:90px}}
@media(max-width:1100px){#map{width:240px}#place{top:auto;bottom:150px}}
@media(max-width:700px){#ttl{left:12px;top:12px;width:calc(100% - 24px);padding:8px 12px}#ttl h1{font-size:30px;line-height:30px}#ask,#wlk{display:none}#top{right:12px;top:100px}#map{right:12px;top:160px;width:220px}#dial{right:12px;bottom:16px}#say{left:12px;right:156px;bottom:84px;width:auto;max-width:none;transform:none}#act{left:12px;transform:none;bottom:20px}#card,#book{left:12px;right:12px;top:12px;width:auto}#book{bottom:16px}#intro{align-items:end;padding:12px}#intro h1{font-size:40px}#intro>div{padding:16px 18px}#intro li{grid-template-columns:84px 1fr}}
</style>
</head>
<body class="in${dark ? ' nt' : ''}">
<canvas id="c" aria-label="${esc(cfg.name)}，用小方块搭成。拖动移动，点白色小方块凑近看"></canvas>
<section class="sl" id="ttl"><h1>${esc(cfg.name)}</h1><p id="prog"></p><button id="ask" title="换一件"></button><button id="wlk"></button></section>
<div class="sl" id="top"><button id="wb" aria-pressed="true">地图</button><button id="nb">手记</button><button id="snd" aria-pressed="true">声音</button></div>
<div class="sl" id="map"><canvas id="mc" aria-label="小地图，点一下过去"></canvas><div><span id="pl"></span><button id="ov">全景</button></div></div>
<div class="sl" id="dial"><label for="tide">${esc(d.label)}</label><output id="dv" for="tide">${d.text ? esc(d.text(d.start)) : ''}</output><input id="tide" type="range" min="0" max="100" value="0"><button id="auto" aria-pressed="true">${esc(d.auto)}</button><div id="moods" role="group" aria-label="${esc(cfg.moodLabel)}">${cfg.moods.map(m => `<button data-m="${m.id}" aria-pressed="${m.id === cfg.mood}">${esc(m.label)}</button>`).join('')}</div></div>
<p id="place" aria-live="polite"></p><p id="tip" hidden></p><p class="sl" id="say" role="status"></p><button id="act" hidden></button>
<button class="sl" id="card" aria-live="polite" aria-label="收起这条手记"><b id="ct"></b><span id="ca"></span><span id="cs"></span></button>
<section class="sl" id="book" hidden aria-label="手记"><div><h2>手记</h2><button id="close">合上</button></div><ul id="list"></ul></section>
<div class="x"><button id="rl"></button><button id="rr"></button><span id="count"></span></div>
<div id="intro"><div><h1>${esc(cfg.name)}</h1><p>${esc(cfg.desc)}整片地都是小方块搭的，分成二十一块，凑近了用手碰碰看。</p><ul><li><b>移动</b><span>${cfg.deep ? '机械手跟着鼠标走' : '手跟着鼠标走，停着不动，有的动物会过来'}</span></li><li><b>按住拖动</b><span>抓着地面走，也可以用 W A S D，或者点小地图</span></li><li><b>白色方块</b><span>点一下凑近看，再点动物就是碰它</span></li><li><b>右键、滚轮</b><span>换个角度，拉近拉远，拉到最远就是全景</span></li></ul><button id="go" disabled>凑近看</button></div></div>
<div id="load">${esc(cfg.name)}……</div>
<script type="module" src="main.js"></script>
</body>
</html>
`;
}
