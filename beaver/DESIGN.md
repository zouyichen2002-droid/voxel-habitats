# 河狸塘 设计

## 地点
亨廷顿野生林（Huntington Wildlife Forest），纽约州纽科姆，阿迪朗达克山区正中，北纬 44 度、西经 74 度 13 分，六千公顷，海拔 457 到 823 米，年平均四度多，一年下一米出头的水。归纽约州立大学环境与林业学院，河狸和河狸草甸在这里研究了几十年 [A1、A2、A3]。画的不是某一口真的塘，是照这一带的资料拼出来的一口。这片林子查不到数的，用别处的，手记里写明是哪里。

## 一句话
河狸只是工程师。它把一条小溪拦成一口塘，住进来的是别人：水黾、豉甲、水螅、蚬、龙虱、苔藓虫、蛙和龟。它走了，水退了，塘又变成草甸。

## 滑杆和天光
- 滑杆是年份：河狸来之前（0 到 0.10）、筑坝那一年（到 0.26）、塘的第 2 到 15 年（到 0.62）、河狸走了（到 0.70）、坝垮水退（到 0.79）、草甸第 2 到 40 年（到 1）。打开时是塘的第八九年。
- 水面真的跟着年份走：坝前水深从零涨到一米四上下，再退回一条小溪（`years.js` 里的一条折线）。
- 季节没有做进滑杆，一直是夏天。冬天的事放在镜子里演（龟过冬、屋里几度、蛙受冻）。
- 天光四种：清晨、白天、傍晚、夜里。
- 坝高不到两米，长度也缩了。真的坝长的有九十米。

## 全景
左右：山溪、苔草滩、睡莲、河狸屋、坝、绿谷里的小溪。前后：林子、岸边、切开的塘。特别的两样：切开的河狸屋和切开的坝。远处一片灰白枯树。

## 二十一块地
| id | 中文名 | 一句话 |
|---|---|---|
| `fern` | 蕨坡 | 杉树和糖枫底下的一坡蕨，横着一根长苔的倒木 |
| `alder` | 桤木丛 | 溪边一片灰桤木，枝上挂着白毛 |
| `stumps` | 啃过的树桩 | 一片尖桩，越往里树越多 |
| `bank` | 河狸的岸 | 一块沙土，一条窄水道，几堆有味道的泥 |
| `hollow` | 枯树洞 | 三棵灰白枯树，有大洞、软木头、翘树皮 |
| `shoulder` | 坝肩 | 坝靠岸的一头，铁锈色的渗水坑和凤仙花 |
| `wood` | 河边林 | 坝下的林子，一口春水洼，几丛野花 |
| `inlet` | 进水口 | 林间小溪，石头、跌水、沙底小水潭 |
| `sedge` | 苔草滩 | 一墩一墩的苔草，水从墩子中间过 |
| `frog` | 蛙湾 | 梭鱼草、香蒲、浮萍围着的浅湾 |
| `raft` | 漂着的木头 | 两根漂木，一根长满小草，一根晒龟 |
| `snag` | 枯树林 | 水里站着的灰白死树，树影里是豉甲和水黾 |
| `dam` | 坝顶 | 坝的上头，一边是水一边是绿谷 |
| `trickle` | 坝下浅滩 | 坝脚渗水，合成一条小溪 |
| `delta` | 泥沙扇 | 溪水丢下的一片细沙 |
| `weed` | 水草丛 | 金鱼藻、狸藻、苦草，有一处从切口看进去 |
| `lily` | 睡莲塘 | 白睡莲、莼菜，切口上看得见叶柄和粗茎 |
| `lodge` | 河狸屋 | 切开的河狸屋，屋里两级台子，两条水下地道 |
| `muck` | 黑泥 | 坝前最深的地方，一层烂泥 |
| `core` | 坝的剖面 | 切开的坝，和泡在水里的旧木头 |
| `riffle` | 坝下急流 | 石头、急水、三个桶和两个盘子 |

每一块地看什么、写什么（手记后面方括号里是出处编号，「估」是读数估的，「猜」是没查到直接的资料）：

### 蕨坡 `fern`
杉树和糖枫底下的一坡蕨，横着一根长苔的倒木。凑近的地方：长满苔的倒木、一丛蕨。

- 橙红色的小蝾螈 `fe_eft` [C1]
- 蕨叶背面的投石机 `fe_spore` [C2]
- 会翻跟头的跳虫 `fe_spring` [C3]
- 丢下一条腿的盲蛛 `fe_har` [C4]
- 苔藓里的水熊 `fe_bear` [C5]
- 套着白袜子的树根 `fe_myco` [B7]

### 桤木丛 `alder`
溪边一片灰桤木，枝上挂着白毛。凑近的地方：桤木脚下、挂白毛的枝、草茎和枝头。

- 根上的一串小疙瘩 `al_nod` [C11]
- 会走路的白毛 `al_wool` [C6]
- 吃肉的毛毛虫 `al_harv` [C6]
- 蚂蚁认错了人 `al_ant` [C7]
- 披着羊皮的草蛉 `al_lace` [C8]
- 泡沫里的小房客 `al_spit` [C9]
- 亮出来的红肩膀 `al_black` [C10]

### 啃过的树桩 `stumps`
一片尖桩，越往里树越多。凑近的地方：新啃的树桩、倒下的树枝、一排小树桩。

- 一百四十片木屑 `st_gnaw` [A1]
- 橙色的门牙 `st_tooth` [B12]
- 细的先下口 `st_pick` [A7]
- 冬天的一顿饭 `st_bark` [A1、B1]
- 没有眼睛的甲虫 `st_lice` [B13]
- 拖下水的树枝 `st_drag` [A1、A7]
- 离水越远越安全 `st_range` [A7、猜]

### 河狸的岸 `bank`
一块沙土，一条窄水道，几堆有味道的泥。凑近的地方：气味堆、挖出来的水道、晒热的沙坡。

- 一小堆有味道的泥 `ba_mound` [B11、A1]
- 重新拍好的泥堆 `ba_mud` [B11]
- 一家人的味道 `ba_kin` [B11]
- 河狸挖的运河 `ba_canal` [B10]
- 埋在暖土里的蛋 `ba_turtle` [C12]
- 一大一小两种脚印 `ba_track` [B14]
- 塘边的早晨 `ba_bird` [A10]

### 枯树洞 `hollow`
三棵灰白枯树，有大洞、软木头、翘树皮。凑近的地方：树洞、一软一硬两棵枯树、翘起来的树皮、苍鹭巢底下、一棵枯树。

- 第二天就往下跳 `ho_duck` [C14]
- 啄木头的小个子 `ho_chick` [C15]
- 硬木头和软木头 `ho_hard` [C15]
- 一根白羽毛 `ho_feather` [C15]
- 树皮后面的窝 `ho_creep` [C15]
- 树顶上掉下来的鱼 `ho_heron` [C16、猜]
- 枯树会倒 `ho_fall` [B16]

### 坝肩 `shoulder`
坝靠岸的一头，铁锈色的渗水坑和凤仙花。凑近的地方：橙花凤仙、冒铁锈的渗水坑、落叶和草根。

- 一碰就炸的果子 `sh_pop` [C17]
- 泡在水里会变银 `sh_silver` [C17]
- 像油，但不是油 `sh_iron` [C18]
- 生锈的小管子 `sh_lepto` [C18]
- 拇指大的合唱团 `sh_peep` [C19]
- 冻不死的蛙 `sh_freeze` [C19]
- 草坡上的暗号 `sh_fire` [C20]

### 河边林 `wood`
坝下的林子，一口春水洼，几丛野花。凑近的地方：林子里的小水洼、林边的花、一片大叶子。

- 两处水里的蛋 `wo_pool` [A8]
- 塘里长大的小蛙 `wo_frog` [A8]
- 会报温度的虫 `wo_crick` [C21]
- 睡在花上的熊蜂 `wo_bee` [C22]
- 茎上的圆房间 `wo_gall` [C23]
- 会换颜色的蜘蛛 `wo_crab` [C24]
- 先断水再吃饭 `wo_mon` [C25]

### 进水口 `inlet`
林间小溪，石头、跌水、沙底小水潭。凑近的地方：石头缝里的急水、沙底的小水潭、溪边的石头。

- 石头缝里的渔网 `in_net` [D1]
- 背着木屋走路 `in_case` [D2]
- 石头底下的妈妈 `in_two` [D3]
- 水花里的氧 `in_o2` [估]
- 点头的小鸟 `in_spot` [D4]
- 倒着逃跑 `in_cray` [D5]
- 一条冷的沟 `in_temp` [估]

### 苔草滩 `sedge`
一墩一墩的苔草，水从墩子中间过。凑近的地方：一座草墩、一根草秆、草丛深处、林子边到草甸。

- 自己给自己垫高 `se_tuss` [D6]
- 从旧皮里拔出来 `se_emerge` [D20]
- 搭便车的红点 `se_mite` [D7]
- 假装自己是草 `se_bittern` [D8]
- 多出来的那些草 `se_count` [A2]
- 水来了，换一批草 `se_rise` [A3]
- 戳个洞看水位 `se_wet` [A3]

### 蛙湾 `frog`
梭鱼草、香蒲、浮萍围着的浅湾。凑近的地方：岸边的浅水、两只牛蛙、梭鱼草脚下。

- 看耳朵分男女 `fr_green` [D9]
- 松了弦的班卓琴 `fr_call` [D9]
- 铺在水面的一层黑点 `fr_film` [D9]
- 好几岁的蝌蚪 `fr_tad` [D9]
- 用眼睛咽东西 `fr_gulp` [D9]
- 隔着几米的邻居 `fr_terr` [D9]
- 掀开浮萍 `fr_duck` [D10]
- 三种高矮的花心 `fr_pick` [D11]

### 漂着的木头 `raft`
两根漂木，一根长满小草，一根晒龟。凑近的地方：长草的朽木、晒太阳的木头。

- 黏手的小勺子 `ra_sundew` [D12]
- 摞在一起晒太阳 `ra_turtle` [C13]
- 水面就是它的网 `ra_dol` [D13]
- 穿着银衣服下水 `ra_dive` [D13]
- 驮着蛋的爸爸 `ra_belo` [D14]
- 半年不喘气 `ra_winter` [C13]
- 只露一个鼻尖 `ra_snap` [D15]

### 枯树林 `snag`
水里站着的灰白死树，树影里是豉甲和水黾。凑近的地方：一棵淹死的树、树影里的水面、枯树间的水面。

- 站着死去的树 `sn_drown` [B16、A9]
- 憋着的根 `sn_root` [B16]
- 转圈圈的黑珠子 `sn_whirl` [D16]
- 四只眼睛 `sn_eye` [D16]
- 谁掉进水里了 `sn_strid` [D17]
- 用水波吵架 `sn_talk` [D17]
- 夜里散伙 `sn_night` [D16]

### 坝顶 `dam`
坝的上头，一边是水一边是绿谷。凑近的地方：漏水的坝顶、长长的坝顶、坝的低口。

- 听不得水响 `da_sound` [B3]
- 补一个洞 `da_mud` [B2]
- 没人补的坝 `da_breach` [A3、A4]
- 从这头到那头 `da_long` [A1]
- 水是慢慢渗过去的 `da_leaf` [B2]
- 一百五十年前的塘 `da_map` [B4]
- 坝上长出来的草 `da_grow` [C17]

### 坝下浅滩 `trickle`
坝脚渗水，合成一条小溪。凑近的地方：坝脚的湿棍子、水里的石头、浅滩边。

- 在水里闻味道 `tr_mole` [D18]
- 坝下的水忽大忽小 `tr_flow` [B2、猜]
- 塘水和溪水哪个暖 `tr_temp` [B17、估]
- 塘送来的外卖 `tr_food` [D1]
- 坐着气泡出门 `tr_adult` [D19]
- 坝里的住户 `tr_rheo` [B5]
- 站着不动的渔夫 `tr_heron` [C16]

### 泥沙扇 `delta`
溪水丢下的一片细沙。凑近的地方：一片细沙、落叶底下、静水里的泥面。

- 谁先沉下去 `de_sort` [B8]
- 塘在一年年变浅 `de_fill` [B8]
- 肚子里的小蚬 `de_clam` [E1]
- 血是红的螺 `de_snail` [E2]
- 抱着孩子的水蛭 `de_leech` [E3]
- 倒栽在泥里的红线 `de_worm` [E4]
- 会唱歌的划蝽 `de_boat` [E5]

### 水草丛 `weed`
金鱼藻、狸藻、苦草，有一处从切口看进去。凑近的地方：一丛金鱼藻、草根边的泥、嫩水草、一根断草。

- 七百纳秒的鱼叉 `we_hydra` [E6]
- 养着绿房客 `we_green` [E7]
- 尾巴上的三片叶子 `we_dam` [E8]
- 折起来的胳膊 `we_mask` [E9]
- 一片叶子包一颗蛋 `we_newt` [C1]
- 不到千分之一秒的陷阱 `we_trap` [E10]
- 屁股上带着氧气瓶 `we_dyt` [E11]
- 前脚上的吸盘 `we_cup` [E11]
- 塘干了，再上岸 `we_back` [C1]

### 睡莲塘 `lily`
白睡莲、莼菜，切口上看得见叶柄和粗茎。凑近的地方：一片睡莲、叶子底下、一根叶柄。

- 叶子里的风 `li_wind` [E12]
- 头一天是陷阱 `li_flower` [E13]
- 开完就沉下去 `li_sink` [E13]
- 叶子上的小圆洞 `li_donacia` [E14]
- 拿吸管喝空气 `li_air` [E14]
- 裹着果冻的草 `li_brase` [E15]
- 倒着划船 `li_back` [E16]
- 水走了，睡莲怎么办 `li_gone` [A3]

### 河狸屋 `lodge`
切开的河狸屋，屋里两级台子，两条水下地道。凑近的地方：切开的河狸屋、屋里、水里的树枝堆、屋顶。

- 水下的门 `lo_door` [B1]
- 屋顶冒白气 `lo_vent` [B2]
- 两级台阶 `lo_shelf` [B1、B2]
- 屋里屋外 `lo_temp` [B1]
- 墙有多厚 `lo_wall` [A1、B1]
- 水底的粮仓 `lo_cache` [A1]
- 屋顶上的过客 `lo_guest` [B9、猜]
- 空屋子 `lo_empty` [B2、猜]

### 黑泥 `muck`
坝前最深的地方，一层烂泥。凑近的地方：冒泡的泥、泥面上头的水、从水面到塘底、一小片泥。

- 泥里的一口气 `mu_gas` [A5]
- 红色的管道工 `mu_chir` [E17]
- 等天黑再上来 `mu_chao` [E18]
- 透明虫子的救生圈 `mu_float` [E18]
- 一层暖，一层冷 `mu_layer` [B17、估]
- 天亮前最闷 `mu_dawn` [B17、估]
- 憋红了的水蚤 `mu_daph` [E19]
- 泥变成草地 `mu_meadow` [A3]
- 小树为什么长不起来 `mu_root` [B7]

### 坝的剖面 `core`
切开的坝，和泡在水里的旧木头。凑近的地方：切开的坝、泡在水里的棍子、坝根的水底。

- 一根一根垒起来 `co_build` [B15]
- 切开的坝 `co_layer` [B2]
- 绿海绵和白海绵 `co_sponge` [E20]
- 过冬的小胶囊 `co_gem` [E20]
- 一颗会吃东西的果冻 `co_bryo` [E21]
- 带钩子的种子 `co_stato` [E21]
- 只吃海绵的虫 `co_spfly` [E20]
- 碰多了就不理你 `co_stent` [E22]

### 坝下急流 `riffle`
石头、急水、三个桶和两个盘子。凑近的地方：急水里的石头、大石头背后、溪边的三个盘子。

- 一对会过滤的扇子 `ri_black` [D19]
- 塘给它留的深水 `ri_trout` [B18]
- 跑在水上的鼩鼱 `ri_shrew` [D18]
- 溪里的虫和塘里的虫 `ri_den` [B6]
- 塘把酸水变得不那么酸 `ri_ph` [A6、估]
- 一边蹭头一边响 `ri_song` [D1]
- 石头上的叶子堆 `ri_leaf` [猜]

## 出处
「链接没有留下」的，是查的时候看过，这里没有记下网址。DOI 的题目都对过。

- **A1** ESF 阿迪朗达克生态中心的河狸页（亨廷顿野生林就是它的站）：https://www.esf.edu/aec/adks/mammals/beaver.htm
- **A2** Wright, Jones, Flecker 2002，An ecosystem engineer, the beaver, increases species richness at the landscape scale，Oecologia：https://doi.org/10.1007/s00442-002-0929-1
- **A3** Wright, Flecker, Jones 2003，Local vs. landscape controls on plant species richness in beaver meadows，Ecology：https://doi.org/10.1890/02-0598
- **A4** Wright, Gurney, Jones 2004，Oikos 105:336 到 348（河狸塘平均住几年、会不会回来；DOI 没查到，写卷页）
- **A5** Yavitt 等 1992，Methane fluxes, concentrations, and production in two Adirondack beaver impoundments，Limnology and Oceanography：https://doi.org/10.4319/lo.1992.37.5.1057
- **A6** Cirmo, Driscoll 1993，Beaver pond biogeochemistry: Acid neutralizing capacity generation in a headwater wetland，Wetlands：https://doi.org/10.1007/BF03161294
- **A7** Mahoney, Stella 2020，Stem size selectivity is stronger than species preferences for beaver, a central place forager，Forest Ecology and Management：https://doi.org/10.1016/j.foreco.2020.118331 ；会议摘要 https://eco.confex.com/eco/2015/webprogram/Paper54879.html
- **A8** Karraker, Gibbs 2009，Biological Conservation 142(10)（阿迪朗达克中部，春水洼和河狸塘里的两栖动物；DOI 没查到）
- **A9** 阿迪朗达克委员会的河狸塘海报：https://www.adirondackcouncil.org/wp-content/uploads/2025/05/BeaverPond.pdf ；阿迪朗达克游客中心的湿地页：https://adirondackvic.org/Adirondack-Wetlands.html
- **A10** 河狸塘和鸟（阿迪朗达克的数）：https://blog.nwf.org/2018/04/more-beavers-equals-more-birds/
- **B1** 冬天的河狸：https://northernwoodlands.org/outside_story/article/beavers-winter
- **B2** 国家公园局，河狸和它的屋子：https://nps.gov/gaar/naturescience/beaver-natures-engineer.htm ；https://www.nps.gov/articles/000/acadbeavers.htm
- **B3** 河狸听水声筑坝（威尔松六十年代的实验）：https://www.mentalfloss.com/animals/sound-running-water-puts-beavers-mood-build ；https://gizmodo.com/how-to-manipulate-a-beaver-1725288635
- **B4** Johnston 2015，Fate of 150 Year Old Beaver Ponds in the Laurentian Great Lakes Region，Wetlands：https://doi.org/10.1007/s13157-015-0688-5
- **B5** Schloemer 等 2023，The macroinvertebrate fauna of maintained and abandoned beaver dams，Hydrobiologia：https://doi.org/10.1007/s10750-023-05176-9
- **B6** McDowell, Naiman 1986，Structure and function of a benthic invertebrate stream community as influenced by beaver，Oecologia：https://doi.org/10.1007/BF00378759
- **B7** Terwilliger, Pastor 1999，Oikos 85:83 到 94（草甸土里没有外生菌根真菌；DOI 没查到）；通俗的一篇 https://northernwoodlands.org/articles/article/voles-moose-fungi-spruce
- **B8** Butler, Malanson 1995，Sedimentation rates and patterns in beaver ponds in a mountain environment，Geomorphology：https://doi.org/10.1016/0169-555X(95)00031-Y ；科罗拉多四十五口塘 https://datadryad.org/dataset/doi:10.5061/dryad.xsj3tx9p4
- **B9** Tye 等 2021，American Midland Naturalist 185(2)（内布拉斯加，河狸屋上的相机；DOI 没查到）
- **B10** Hood, Larson，运河和水虫：Beaver-Created Habitat Heterogeneity Influences Aquatic Invertebrate Assemblages in Boreal Canada，Wetlands：https://doi.org/10.1007/s13157-013-0476-z
- **B11** 气味堆：The social role of scent marking in beaver，Journal of Chemical Ecology 1980：https://doi.org/10.1007/BF00987529 ；https://blogs.scientificamerican.com/thoughtful-animal/respect-the-boundaries-of-the-beaver/
- **B12** 河狸的牙：https://phys.org/news/2015-02-teeth-tough-beavers-enamel.pdf ；https://www.mcgill.ca/oss/article/did-you-know/beavers-have-metal-teeth
- **B13** 河狸甲虫：https://en.wikipedia.org/wiki/Beaver_beetle
- **B14** 脚印：https://bear-tracker.com/beaver.html
- **B15** 河狸要的水深（八十厘米以上）：https://www.anl.bayern.de/english/doc/02_beaver.pdf
- **B16** 俄勒冈的枯树：https://pdxscholar.library.pdx.edu/open_access_etds/5887/ ；芬兰淹死的树：https://www.sciencedaily.com/releases/2015/11/151123101854.htm
- **B17** 别处河狸塘的氧气和水温（只拿来估数）：https://cdn.halifax.ca/sites/default/files/documents/about-the-city/energy-environment/cc_ecc_lakewatchersonepagers_8.5x11_beaverpond.pdf ；https://catalog.data.gov/dataset/water-temperature-dissolved-oxygen-and-ph-point-measurements-from-a-beaver-pond-along-f-20
- **B18** 安大略河狸塘里的溪红点鲑：Parker 2006，湖首大学学位论文（没有留下链接）
- **C1** 东美螈：https://animaldiversity.org/accounts/Notophthalmus_viridescens
- **C2** 蕨的孢子：https://pmc.ncbi.nlm.nih.gov/articles/PMC4759797
- **C3** 跳虫翻跟头：https://pubmed.ncbi.nlm.nih.gov/39211894/
- **C4** 盲蛛断腿：https://pmc.ncbi.nlm.nih.gov/articles/PMC7426809
- **C5** 水熊：https://askabiologist.asu.edu/tardigrade-anhydrobiosis
- **C6** 桤木绵蚜、收割蝶：https://uwm.edu/field-station/woolly-alder-aphid/ ；https://uwm.edu/field-station/bug-of-the-week/harvester-butterfly/
- **C7** 收割蝶骗过蚂蚁：The Effects of Ants on the Entomophagous Butterfly Caterpillar Feniseca tarquinius，Journal of Chemical Ecology 2005：https://doi.org/10.1007/s10886-005-6079-2
- **C8** 披蜡毛的草蛉：Chrysopa slossonae 的研究（链接没有留下）
- **C9** 沫蝉：https://hort.extension.wisc.edu/articles/spittlebugs/
- **C10** 红翅黑鹂：https://web.stanford.edu/group/stanfordbirds/text/essays/Redwing_Coverable_Badges.html
- **C11** 桤木固氮：综述里的范围，没有阿迪朗达克的数，链接没有留下
- **C12** 锦龟，窝的温度定性别：https://pmc.ncbi.nlm.nih.gov/articles/PMC4100507
- **C13** 锦龟过冬：https://pmc.ncbi.nlm.nih.gov/articles/PMC2290531 ；https://doi.org/10.1242/jeb.213918
- **C14** 林鸳鸯：https://blog.nwf.org/2014/06/wood-ducklings-jump-but-dont-worry-they-bounce/
- **C15** 树洞、树燕、旋木雀：https://www.allaboutbirds.org/guide/Brown_Creeper/food ；https://audubon.org/field-guide/bird/brown-creeper ；https://Wikipedia.com/wiki/Tree_swallow ；树燕羽毛的实验在 Condor 111:479（2009）
- **C16** 苍鹭巢：https://www.maine.gov/ifw/docs/Birds_HeronColonies.doc
- **C17** 橙花凤仙：https://en.wikipedia.org/wiki/Impatiens_capensis ；https://www.canr.msu.edu/nativeplants/uploads/files/Jewelweed.pdf
- **C18** 铁细菌：https://deq.nc.gov/water-resources/iron-bacteria/open
- **C19** 春雨蛙受冻：https://pmc.ncbi.nlm.nih.gov/articles/PMC4331536
- **C20** 萤火虫：https://news.ncsu.edu/2019/07/how-fireflies-glow-and-what-signals-theyre-sending/
- **C21** 雪树蟋：https://mdc.mo.gov/discover-nature/field-guide/tree-crickets
- **C22** 熊蜂热身：https://pmc.ncbi.nlm.nih.gov/articles/PMC5638826
- **C23** 一枝黄花瘿蝇：https://en.wikipedia.org/wiki/Goldenrod_gall_fly
- **C24** 蟹蛛换颜色：出处在 fens/README.md 的 R0-22
- **C25** 帝王蝶切叶脉：https://link.springer.com/article/10.1023/A:1020929732223
- **D1** 纹石蛾的网和叫声：https://wikipedia.com/wiki/Hydropsychidae ；https://www.macroinvertebrates.org/taxa-info/trichoptera-larva/hydropsychidae/hydropsyche
- **D2** 石蛾的房子：https://canadianbiodiversity.mcgill.ca/english/species/insects/insectpages/limnephilidae.htm
- **D3** 双线螈：https://animaldiversity.org/accounts/Eurycea_bislineata
- **D4** 斑腹矶鹬：https://www.tn.gov/content/tn/twra/wildlife/birds/waterbirds/spotted-sandpiper.html
- **D5** 小龙虾逃跑：https://en.wikipedia.org/wiki/Caridoid_escape_reaction
- **D6** 苔草墩：Formation of tussocks by sedges: effects of hydroperiod and nutrients，Ecological Applications 2011：https://doi.org/10.1890/10-1759.1
- **D7** 水螨搭车：https://en.wikipedia.org/wiki/Arrenurus
- **D8** 美洲麻鳽：https://allaboutbirds.org/guide/American_Bittern/overview ；https://www.mass.gov/info-details/american-bittern
- **D9** 绿蛙、牛蛙：https://dec.ny.gov/nature/animals-fish-plants/amphibians-reptiles/bullfrogs ；https://dwr.virginia.gov/wildlife/information/green-frog/
- **D10** 浮萍长得多快：Survival Strategies of Duckweeds, the World's Smallest Angiosperms，Plants 2023：https://doi.org/10.3390/plants12112215
- **D11** 梭鱼草：https://en.wikipedia.org/wiki/Pontederia_cordata
- **D12** 圆叶茅膏菜长在漂木上：https://wildadirondacks.org/adirondack-wildflowers-roundleaf-sundew-drosera-rotundifolia.html
- **D13** 六斑捕鱼蛛：https://animaldiversity.org/accounts/Dolomedes_triton/ ；https://uwm.edu/field-station/bug-of-the-week/6-spotted-fishing-spider/
- **D14** 负子蝽：https://en.wikipedia.org/wiki/Belostoma_flumineum
- **D15** 拟鳄龟：https://www.allturtles.com/how-long-can-a-snapping-turtle-hold-its-breath/
- **D16** 豉甲：https://en.wikipedia.org/wiki/Whirligig_beetle ；Aggregation and foraging behavior of whirligig beetles，1980：https://doi.org/10.1007/BF00299362 ；https://pmc.ncbi.nlm.nih.gov/articles/PMC10889679
- **D17** 水黾：https://uwm.edu/field-station/bug-of-the-week/water-strider-revisited/
- **D18** 水下闻味道：Underwater 'sniffing' by semi-aquatic mammals，Nature 2006：https://doi.org/10.1038/4441024a
- **D19** 蚋：https://dep.pa.gov/Business/ProgramIntegration/Vector-Management/BlackFly/Pages/Biology.aspx
- **D20** 蜻蜓、豆娘：https://learning.royalbcmuseum.bc.ca/wp-content/uploads/2015/08/Watery-World-Dragonfly-Larvae.pdf
- **E1** 球蚬：https://mdc.mo.gov/discover-nature/field-guide/fingernail-clams ；https://en.Wikipedia.com/wiki/Sphaeriidae
- **E2** 扁卷螺：https://en.wikipedia.org/wiki/Planorbidae
- **E3** 舌蛭科水蛭会带孩子：百科，链接没有留下
- **E4** 颤蚓：https://mdc.mo.gov/discover-nature/field-guide/tubificid-worms-tubifex-worms
- **E5** 会叫的划蝽：Sueur 等 2011，PLoS ONE（欧洲的 Micronecta scholtzi；链接没有留下）
- **E6** 水螅的刺：Nüchter 等 2006，Current Biology（链接没有留下）
- **E7** 绿水螅和藻：https://elifesciences.org/articles/35122
- **E8** 豆娘的尾鳃：Effect of lamellae autotomy on survival and foraging success of the damselfly Lestes sponsa，Oecologia 1998：https://doi.org/10.1007/s004420050679
- **E9** 蜻蜓稚虫的下唇：Tanaka, Hisada 1980，The hydraulic mechanism of the predatory strike，Journal of Experimental Biology：https://cob.silverchair.com/jeb/article/88/1/1/23023/
- **E10** 狸藻：Ultra-fast underwater suction traps，2011：https://doi.org/10.1098/rspb.2010.2292
- **E11** 龙虱：https://uwm.edu/field-station/bug-of-the-week/predaceous-diving-beetle-revisited/ ；前脚的吸盘 https://pmc.ncbi.nlm.nih.gov/articles/PMC4208358
- **E12** 睡莲里的风：Dacey 1980，Internal Winds in Water Lilies，Science：https://doi.org/10.1126/science.210.4473.1017
- **E13** 香睡莲开花三天：Schneider 等的传粉研究（链接没有留下）；属的概况 https://Www.wikipedia.org/wiki/Nymphaea
- **E14** 水叶甲：https://pmc.ncbi.nlm.nih.gov/articles/PMC4553447
- **E15** 莼菜：https://en.wikipedia.org/wiki/Brasenia
- **E16** 仰泳蝽：Diving insects boost their buoyancy bubbles，Nature 2006：https://doi.org/10.1038/441171a ；https://phys.org/news/2015-11-backswimmers-buoyancy-aid-gill.pdf
- **E17** 羽摇蚊的血红蛋白：Walshe 1950（链接没有留下）
- **E18** 幽蚊的气囊：https://science.ubc.ca/news/ubc-zoologist-solves-100-year-old-mystery-floating-phantom-midge ；甲烷 https://pmc.ncbi.nlm.nih.gov/articles/PMC5349584
- **E19** 水蚤变红：血红蛋白综述，链接没有留下
- **E20** 淡水海绵、海绵蛉：https://en.wikipedia.org/wiki/Spongilla_lacustris ；Frost 等 1982（遮光实验，链接没有留下）
- **E21** 大胶苔藓虫：https://extension.psu.edu/the-wonders-of-bryozoans ；https://fws.gov/story/bryozoans ；https://en.wikipedia.org/wiki/Pectinatella_magnifica
- **E22** 喇叭虫会习惯：Current Biology 2023（链接没有留下）

## 真的、简化的、猜的
见 [README.md](README.md)。
