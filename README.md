# 生境六处 Voxel Habitats

六处真实的地方，全用小方块搭成：红树林、泥炭沼泽、地下河溶洞、深海喷口、莫诺湖，还有波士顿市中心的一座沼泽公园。先看到整片地，像切下来的一块，再凑近，用手去碰、量、翻、等。没有人，也没有分数和时限。看明白一件事，手记就添上一条，六处一共 906 条。

**在线玩：<https://zouyichen2002-droid.github.io/voxel-habitats/>** · **[下载 Windows 版](https://github.com/zouyichen2002-droid/voxel-habitats/releases/latest)**

| 红树林 | 泥炭沼泽 |
| --- | --- |
| [![红树林](docs/screenshots/mangrove.jpg)](https://zouyichen2002-droid.github.io/voxel-habitats/mangrove.html) | [![泥炭沼泽](docs/screenshots/bog.jpg)](https://zouyichen2002-droid.github.io/voxel-habitats/bog.html) |
| **地下河溶洞** | **两千五百米** |
| [![地下河溶洞](docs/screenshots/cave.jpg)](https://zouyichen2002-droid.github.io/voxel-habitats/cave.html) | [![两千五百米](docs/screenshots/vent.jpg)](https://zouyichen2002-droid.github.io/voxel-habitats/vent.html) |
| **莫诺湖** | **后湾沼泽公园** |
| [![莫诺湖](docs/screenshots/mono.jpg)](https://zouyichen2002-droid.github.io/voxel-habitats/mono.html) | [![后湾沼泽公园](docs/screenshots/fens.jpg)](https://zouyichen2002-droid.github.io/voxel-habitats/fens.html) |
| **凑近看：后湾的泥滩** | **凑近看：后湾的玫瑰园** |
| ![泥滩](docs/screenshots/mudflat.jpg) | ![玫瑰园](docs/screenshots/rose.jpg) |

## 开始玩

- **Windows 桌面版**：到 [Releases](https://github.com/zouyichen2002-droid/voxel-habitats/releases/latest) 下载 `VoxelHabitats.exe`（约 10 MB），六处都在里面。双击就能玩，不用安装，不用联网，F11 全屏。要 Windows 10 或 11。exe 没有数字签名，第一次打开时 Windows 可能提示「已保护你的电脑」，点「更多信息」→「仍要运行」。
- **在线玩**：上面的链接，每处约 2.5 MB。

exe 和在线版的进度各存各的。exe 的存在 `%LOCALAPPDATA%\VoxelHabitats`，删掉这个文件夹就从头开始。

## 六处

每处 98 米 × 42 米，分成二十一块地。

| | 在哪儿 | 滑杆管什么 | 手记 | 资料 |
| --- | --- | --- | --- | --- |
| 红树林 | 伯利兹，双子礁 | 潮位 | 153 | [说明](mangrove/README.md) · [出处](mangrove/DESIGN.md) |
| 泥炭沼泽 | 美国佛蒙特，莫莉沼泽 | 四月到十一月 | 150 | [说明](bog/README.md) · [出处](bog/DESIGN.md) |
| 地下河溶洞 | 斯洛文尼亚，波斯托伊纳到普拉尼纳 | 地下河水位 | 155 | [说明](cave/README.md) · [出处](cave/DESIGN.md) |
| 两千五百米 | 东太平洋海隆，北纬 9°50′ | 火山喷完以后过了多久 | 152 | [说明](vent/README.md) · [出处](vent/DESIGN.md) |
| 莫诺湖 | 美国加州 | 1941 到 2026 年，湖面照实测涨落 | 149 | [说明](mono/README.md) · [出处](mono/DESIGN.md) |
| 后湾沼泽公园 | 波士顿市中心 | 三月到十二月 | 147 | [说明](fens/README.md) · [出处](fens/DESIGN.md) |

每条手记的出处写在各处的 `DESIGN.md`；哪些是真的、哪些简化了、哪些是猜的，写在各处的 `README.md`。那几份 `README.md` 里讲走路、蹲下的操作，是有人在走的老版本；小方块版只有一只手，操作看下面这张表。

## 怎么玩

| 动作 | 结果 |
| --- | --- |
| 移动鼠标 | 手跟着走；停着不动，有的动物会过来 |
| 按住拖动、W A S D、点小地图 | 去别的地方 |
| 点白色小方块 | 凑近看，再点动物就是碰它；按 F 退回来 |
| 右键拖动、滚轮 | 换角度、拉近拉远；拉到最远就是全景 |
| 右边的滑杆和按钮 | 换水位、日子或年份，换天光或灯 |
| 右上角的「换一处」 | 回首页，去另外五处 |
| 左上角的提示 | 告诉你下一件能做的事，点「去……」就过去 |

要一个支持 WebGL2 的电脑浏览器。独立显卡很顺；集成显卡会卡，后湾在 1570×880 下量到每秒 10 到 15 帧。手机还没有试过。进度存在你自己的浏览器里，不上传。

## 自己跑

要 Node.js 24。

```
npm install
npm run build        # 打包到 cubes/dist/，六个网页，双击就能玩，不用联网
npm run build:exe    # 再打包 dist/VoxelHabitats.exe（只能在 Windows 上，第一次会从 NuGet 下载 WebView2 组件）
npm start            # 边改边看 http://127.0.0.1:8753/fens/
npm test             # 二十一块地逐块查，每条手记都照做一遍；后面加 -- bog 只跑一处
```

- 每一处一个文件夹：`config.js`（水、光、滑杆），`zones/`（地形和摆设），`life/`（动物植物），`notes.js`（手记），`do.js`（测试里每条手记怎么做出来）。`demo/` 是最小的例子，想加一处从它改起。
- `engine/` 是六处共用的底子，最早是[泼溅画法](engine/README.md)；`voxel/` 把它切成小方块；`cubes/` 是现在玩的这一版，说明在 [cubes/README.md](cubes/README.md)。
- `cubes/` 和 `voxel/` 里的 `main.js`、`splat.js`、`vox.js` 有几个是生成的，文件头写着，别直接改。
- `exe/` 是 Windows 桌面版的外壳（C#），把首页和六个网页装进一个窗口；图标由 `exe/make-icon.py` 画。
- 截图和试玩的脚本用的是 Windows 上的 Edge。

全部画面都由代码生成，没有图片和模型文件；声音也是合成的。

## 许可

代码、文字用 [MIT](LICENSE)。用到的 three.js 和 Fusion Pixel 字体，还有 exe 里带的微软 WebView2 组件，见 [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt)。

---

*Six real habitats rebuilt entirely from small cubes: a Belizean mangrove island, a Vermont peat bog, a Slovenian river cave, an East Pacific hydrothermal vent field, Mono Lake, and Boston's Back Bay Fens. You explore with one hand: touch, measure, turn over, wait. 906 sourced field notes. Interface in Chinese. WebGL2, MIT.*
