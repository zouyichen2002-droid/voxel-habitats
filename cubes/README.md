# 小方块版

照《潮池》方块版（[tidepool-voxel](https://github.com/zouyichen2002-droid/tidepool-voxel)）做的：地、水、动物、手全是小方块，没有人，打开先看到整片地，再凑近用手碰。手记和动物和别的版本一样。六处都有：红树林、泥炭沼泽、地下河溶洞、两千五百米、莫诺湖、后湾沼泽公园。

双击 `dist/` 里的网页就能玩，不用联网。

```
node cubes/scripts/serve.mjs          边改边看 http://127.0.0.1:8753/fens/
node cubes/scripts/tour.mjs fens      拍一圈图，存到 cubes/shots/（先开着 serve）
node cubes/scripts/shots.mjs fens     像人一样玩一遍；后面加 file 测打包好的
node cubes/scripts/test.mjs fens      手记测试；fens 换成 mangrove、bog、cave、vent、mono 就是别的几处
node cubes/scripts/build.mjs fens     打包到 cubes/dist/
node cubes/scripts/bake.mjs fens      地形或摆的东西改过，重算全景和小地图
```

- `gen.mjs` 从 `../voxel/` 生成 `main.js`、`splat.js`、`vox.js`，这三个别直接改；`voxel/` 或 `engine/` 改过就重跑。
- `far.js` 画全景的大方块和地图边上的土；`cubes.js` 管天光、水色、镜头；`page.mjs` 管界面；`hand.js` 是手。
