# 泼溅画法的老版本

最早的六处是用几百万片泼溅画的，小方块版从它改来，地形、动物、手记都是同一份。现在玩的是 [小方块版](../README.md)，这里留着说明怎么跑老版本。

五个可以动手观察的地方，画法和《退潮以后》一样：几百万片泼溅拼成的小场景，全部由代码生成。
每处二十一块地，每块十四米见方，手记一百五十条上下。

| 打开 | 在哪儿 | 滑杆管什么 |
|---|---|---|
| `dist/mangrove.html` 红树林 | 伯利兹，双子礁 | 潮位 |
| `dist/bog.html` 泥炭沼泽 | 美国佛蒙特，莫莉沼泽 | 四月到十一月 |
| `dist/cave.html` 地下河溶洞 | 斯洛文尼亚，波斯托伊纳和普拉尼纳 | 地下河水位 |
| `dist/vent.html` 深海热液喷口 | 东太平洋海隆，北纬九度五十分 | 喷发以后过了多久 |
| `dist/mono.html` 莫诺湖 | 美国加州 | 年份，湖面照实测涨落 |

双击就能打开，不用联网。进度存在浏览器里，五处分开存。

## 怎么玩

点地面走路，走进水里能潜下去。点亮着名字的地方蹲下看，点一下就是碰，滚轮凑近，拖动转镜头，F 站起来。
上面中间的名字点开，可以直接去别的地块。

## 资料

每条手记的出处写在各处的 `DESIGN.md`。
哪些是真的、哪些简化了、哪些是猜的，写在各处的 `README.md`。

## 改

```
npm install
node engine/scripts/serve.mjs            # 本地看，端口 8750
node engine/scripts/build.mjs mangrove   # 打成一个网页
node engine/scripts/test.mjs mangrove    # 二十一块地逐块查，SEED=7 换一种摆法
node engine/scripts/play.mjs mangrove    # 开真网页，用鼠标走一遍
node engine/scripts/look.mjs mangrove prop spots=0   # 截图看一块地
```

五处共用 `engine/`，每处只有自己的 `config.js`（水、光、滑杆、地块表）、`zones/`（地形和摆设）、
`life/`（动物植物怎么画）、`do.js`（碰了会怎样）、`notes.js`（手记）。
