// 方块版的网页：结构和按钮照 engine/page.mjs，换成方块版潮池的奶白纸片和点阵字。font 是内嵌的字体（打包时才有）
import { page as base } from '../engine/page.mjs';
export function page(cfg, local, font) {
  let h = base(cfg, local); const dark = cfg.id === 'cave' || cfg.id === 'vent', sw = (a, b) => { if (!(a instanceof RegExp ? a.test(h) : h.includes(a))) throw new Error('网页里找不到 ' + a); h = h.replace(a, () => b); };
  sw(/<title>.*?<\/title>/, `<title>${cfg.name} · 方块版</title>`); sw(/<script type="importmap">[\s\S]*?<\/script>\s*/, ''); sw(/ onerror="[^"]*"/, '');
  sw('</style>', `</style>
<style>
@font-face{font-family:"Fusion Pixel 10px Proportional SC";src:url(${font || '/font.woff2'}) format("woff2")}
:root{color-scheme:light;--ink:#1d2530;--dim:#5f564a;--pan:#fffdf5;--panel:#fffdf5;--line:#e8dfc8;--dark:#fffdf5;--hot:#a5395f;--wait:#a99f8c;--bg:${dark ? '#0b0f14' : '#dcebec'};--sd:${dark ? '#000' : '#cfc3a6'};--sf:#efe7d3}
body{font:20px/30px "Fusion Pixel 10px Proportional SC","SimSun","Songti SC",monospace;-webkit-font-smoothing:none;background:${dark ? '#0b0f14' : 'linear-gradient(#dcecef,#f7f4ea)'}}
canvas{image-rendering:auto}h1,h2,h3,b,#place,#act,#tip,#wb{font-weight:400!important}
h1{background:var(--pan);font-size:40px;line-height:40px;padding:12px 16px;text-shadow:none;box-shadow:0 8px var(--sd)}
button{min-height:44px;padding:0 14px}button:hover{color:var(--ink);background:var(--sf)}button:focus-visible,input:focus-visible{outline:4px solid #3f9fab;outline-offset:2px}
.g,#nb,#wb,#card,#book,#say,#map,#tip{box-shadow:0 8px var(--sd)}#wb i{color:var(--dim)}[aria-pressed=true],[aria-pressed=true]:hover{background:var(--ink);color:#fff}
#map{gap:2px 0}#map span{font-size:20px;line-height:44px}#map [aria-current=true]{background:var(--ink);color:#fff}
#place{font-size:60px;line-height:80px;letter-spacing:0;text-indent:0;background:var(--pan);padding:0 28px;text-shadow:none;box-shadow:0 8px var(--sd)}
#help{font-size:20px;line-height:44px;box-shadow:0 8px var(--sd)}#say{font-size:20px;padding:8px 16px}
#act{background:var(--hot);color:#fff;min-height:52px;padding:0 22px;box-shadow:inset 0 -6px #0004}#act:hover{background:var(--hot);color:#fff}#act:active{box-shadow:inset 0 6px #0004}
#tip{background:var(--ink);color:#fff;box-shadow:none;padding:4px 12px}
#card{top:104px;width:min(450px,calc(100% - 40px))}#card b{font-size:30px;line-height:36px}#card span{margin-top:6px}
#book{top:20px;bottom:90px;width:min(440px,calc(100% - 40px))}#book h2,#list .place h3{font-size:30px;line-height:36px}#list h3,#list p{font-size:20px;line-height:30px}#list li{border-top-width:2px}
input[type=range]{appearance:none;-webkit-appearance:none;height:44px;width:170px;background:repeating-linear-gradient(90deg,#0000 0 16px,#fff 16px 20px) center/100% 12px no-repeat,linear-gradient(90deg,#94dcd6 0 25%,#62bfc2 25% 50%,#3f9fab 50% 75%,#1f5d74 75%) center/100% 20px no-repeat}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:44px;background:#d63a3a;border:4px solid var(--ink)}input[type=range]::-moz-range-thumb{width:12px;height:36px;border-radius:0;background:#d63a3a;border:4px solid var(--ink)}
#load{font-size:30px;color:${dark ? '#e8dfc8' : 'var(--dim)'}}nav{bottom:24px}
@media(max-width:1500px){#help{display:none}}
@media(max-width:760px){h1{font-size:30px;line-height:30px;padding:8px 10px}#map span{font-size:20px}#map button{font-size:20px}button{font-size:20px;min-height:44px}#place{font-size:40px;line-height:56px}#card{top:76px;width:calc(100% - 20px);font-size:20px;line-height:26px}#say{font-size:20px;bottom:240px}#act{bottom:180px}input[type=range]{width:110px}nav{bottom:18px}#way{top:62px}#map{top:114px}}
</style>`);
  return h;
}
