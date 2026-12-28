// 每个场景的网页都从这里长出来：文字和颜色来自它自己的 config.js。开发时由 serve.mjs 现写，打包时由 build.mjs 写成一个文件。
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function page(cfg, local) {
  const u = cfg.ui, d = cfg.dial;
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>${esc(cfg.title || cfg.name)}</title>
<meta name="claude:search" content="${esc(cfg.desc)}">
<link rel="icon" href="data:,">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{color-scheme:dark;--ink:${u.ink};--dim:${u.dim};--bg:${u.bg};--pan:${u.pan};--hot:${u.hot};--panel:${u.panel};--line:${u.line};--dark:${u.dark};--wait:${u.wait}}
*{box-sizing:border-box;min-width:0}
html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.6 "Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;overflow:hidden;-webkit-user-select:none;user-select:none}
canvas{position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated;touch-action:none;cursor:crosshair}
[hidden]{display:none!important}
header{position:fixed;left:20px;right:20px;top:16px;display:flex;justify-content:space-between;align-items:flex-start;pointer-events:none}
h1{margin:0;font-size:22px;font-weight:700;line-height:40px;text-shadow:0 1px 0 var(--panel)}
button{font:inherit;color:var(--ink);background:none;border:0;min-height:40px;padding:0 12px;cursor:pointer}
button:hover{color:#fff}
button:focus-visible,input:focus-visible{outline:2px solid var(--hot);outline-offset:-2px}
[aria-pressed=true]{background:var(--ink);color:var(--dark)}
[aria-pressed=true]:hover{color:var(--dark)}
#nb{background:var(--pan);pointer-events:auto}
#way{position:fixed;left:0;right:0;top:16px;width:max-content;margin:auto;z-index:2}
#wb{display:block;margin:auto;background:var(--pan);font-weight:700}#wb i{display:inline-block;margin-left:8px;font-style:normal;color:var(--dim)}#wb[aria-expanded=true] i{transform:rotate(180deg)}
#map{position:static;display:grid;grid-template-columns:max-content repeat(var(--n),auto);gap:1px 0;margin-top:6px;background:var(--line)}#map>div{display:contents}#map span{padding:0 6px 0 12px;color:var(--dim);font-size:13px;line-height:40px}
#map span,#map button{background:var(--panel);white-space:nowrap}#map [data-wait]{color:var(--wait)}#map [aria-current=true]{background:var(--ink);color:var(--dark)}
#place{position:fixed;left:50%;top:24%;transform:translateX(-50%);margin:0;font-size:40px;font-weight:700;letter-spacing:.2em;text-indent:.2em;white-space:nowrap;text-shadow:0 2px 0 var(--panel);opacity:0;transition:opacity .6s;pointer-events:none}#place.on{opacity:1}
.g{display:flex;align-items:center;background:var(--pan)}
nav{position:fixed;left:20px;right:20px;bottom:16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;pointer-events:none}
nav>*{pointer-events:auto}
.g label{padding:0 4px 0 12px;color:var(--dim);white-space:nowrap}
#dv{min-width:${d.text ? '6.5em' : 0};padding-right:4px;white-space:nowrap;font-variant-numeric:tabular-nums}
input[type=range]{width:130px;height:40px;margin:0 8px;accent-color:var(--ink);background:none;cursor:pointer}
#help{margin:0 0 0 auto;padding:0 12px;background:var(--pan);color:var(--dim);font-size:13px;line-height:40px;pointer-events:none}
#say{position:fixed;left:50%;bottom:19%;transform:translateX(-50%);width:max-content;max-width:min(560px,calc(100% - 32px));margin:0;padding:10px 18px;background:var(--pan);font-size:17px;text-align:center;opacity:0;transition:opacity .3s;pointer-events:none}
#say.on{opacity:1}
#act{position:fixed;left:50%;bottom:12%;transform:translateX(-50%);background:var(--hot);color:var(--dark);font-weight:700;min-height:44px}
#act:hover{color:#000}
#tip{position:fixed;left:0;top:0;margin:0;padding:3px 10px;background:var(--ink);color:var(--dark);font-weight:700;pointer-events:none;white-space:nowrap}
#card{position:fixed;left:20px;top:70px;width:min(340px,calc(100% - 40px));padding:14px 18px;background:var(--pan);text-align:left;opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s;display:block;min-height:0}
#card.on{opacity:1;visibility:visible}
#card b{display:block;font-size:18px;color:var(--hot)}#card span{display:block;margin-top:4px}#cs{color:var(--dim)}
#book{position:fixed;right:20px;top:16px;bottom:76px;width:min(400px,calc(100% - 40px));background:var(--panel);display:flex;flex-direction:column;z-index:3}
#book>div{display:flex;justify-content:space-between;align-items:center;padding:8px 8px 8px 20px}#book h2{margin:0;font-size:18px}
#list{margin:0;padding:0 20px 20px;list-style:none;overflow:auto;-webkit-user-select:text;user-select:text}
#list li{padding:12px 0;border-top:1px solid var(--line);color:var(--dim)}#list h3{margin:0;font-size:15px;font-weight:400}#list p{margin:2px 0 0;font-size:14px}
#list .place{display:flex;justify-content:space-between;align-items:baseline;color:var(--ink);border-top:0;padding:18px 0 6px}#list .place h3{font-size:18px;font-weight:700}
#list .has{color:var(--ink)}#list .has h3{font-weight:700;color:var(--hot)}
#load{position:fixed;inset:0;display:grid;place-items:center;font-size:17px;color:var(--dim);transition:opacity .5s;pointer-events:none}
.ready #load{opacity:0}
body:not(.ready) nav,body:not(.ready) header{visibility:hidden}
@media(max-width:1340px){#act{bottom:118px}#say{bottom:174px}}
@media(max-width:600px){#map{grid-template-columns:repeat(3,1fr);grid-template-rows:32px repeat(var(--n),44px);grid-auto-flow:column}#map span{padding:0;line-height:32px;text-align:center}}
@media(max-width:600px){nav>.g:first-child{flex-wrap:wrap;width:100%}nav>.g:first-child label{flex:none}#dv{flex:1 0 auto}#tide{flex:1 1 110px;width:auto}#auto{flex:none;white-space:nowrap}}
@media(max-height:480px){#help{display:none}#act{bottom:66px}#say{bottom:118px}}
@media(max-width:760px){header{left:12px;right:12px;top:10px}#way{top:10px}#map{position:fixed;left:10px;right:10px;top:54px;bottom:auto}#map button{padding:0 2px;min-height:44px}#map span{font-size:12px}#place{font-size:30px}nav{left:10px;right:10px;bottom:10px;gap:6px}#help{display:none}button{padding:0 9px;min-height:44px;font-size:14px}input[type=range]{width:104px;height:44px}#act{bottom:128px}#say{bottom:184px;font-size:16px}#card{left:10px;top:64px;width:calc(100% - 20px);font-size:14px;line-height:1.5}#book{right:10px;top:10px;bottom:10px;width:calc(100% - 20px)}}
</style>
<script type="importmap">{"imports":{"three":"${local ? "/node_modules/three/build/three.module.js" : "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js"}"}}</script>
</head>
<body>
<canvas id="c" aria-label="${esc(cfg.name)}的场景，点地面走过去，点能凑近看的地方就过去看"></canvas>
<header><h1>${esc(cfg.name)}</h1><button id="nb">手记</button></header>
<div id="way"><button id="wb" aria-label="去哪儿" aria-expanded="false" aria-controls="map"><span id="wn">去哪儿</span><i aria-hidden="true">▾</i></button><nav id="map" aria-label="去哪儿" hidden></nav></div>
<p id="place" aria-live="polite"></p>
<button id="card" aria-live="polite" aria-label="收起这条手记"><b id="ct"></b><span id="ca"></span><span id="cs"></span></button>
<p id="tip" hidden></p>
<p id="say" role="status"></p>
<button id="act" hidden></button>
<nav>
  <div class="g"><label for="tide">${esc(d.label)}</label><output id="dv" for="tide">${d.text ? esc(d.text(d.start)) : ''}</output><input id="tide" type="range" min="0" max="100" value="0"><button id="auto" aria-pressed="true">${esc(d.auto)}</button></div>
  <div class="g" id="moods" role="group" aria-label="${esc(cfg.moodLabel)}">${cfg.moods.map(m => `<button data-m="${m.id}" aria-pressed="${m.id === cfg.mood}">${esc(m.label)}</button>`).join('')}</div>
  <div class="g"><button id="rl" aria-label="向左转镜头">↺</button><button id="rr" aria-label="向右转镜头">↻</button><button id="snd" aria-pressed="true">声音</button></div>
  <p id="help">${esc(cfg.words.walk)}　<span id="count"></span></p>
</nav>
<section id="book" hidden aria-label="手记"><div><h2>手记</h2><button id="close">合上</button></div><ul id="list"></ul></section>
<div id="load">${esc(cfg.name)}……</div>
<script type="module" src="main.js" onerror="document.getElementById('load').textContent=location.protocol==='file:'?'源码不能直接双击打开，要先运行本地服务，或者打开打包好的单个网页。':'三维库没有加载出来，检查网络后刷新一次。'"></script>
</body>
</html>
`;
}
