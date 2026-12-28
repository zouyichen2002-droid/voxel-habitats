# 后湾沼泽公园

波士顿市中心真有的一个公园（Back Bay Fens）。河从里头流过，两边是球场、玫瑰园、五百多块菜地、六七米高的芦苇和一座石桥。同一个地方换过三次水：1879 年动工时是涨潮落潮的盐沼，1910 年下游筑了坝，水变淡，后来芦苇占满；2013 到 2023 年挖泥、拔芦苇，种回本地的草。

三排七列二十一块地，83 处能凑近看的地方，147 条手记。这一处一开始就是用小方块画的。

## 怎么走

- 从左到右就是河水流的方向。前排是河底，走进水里就潜下去。
- 点地面走过去，点亮着名字的地方蹲下看，F 站起来。点一下就是碰，也能按住、拖、来回拨、搬。
- **滑杆是日子**，3 月中到 12 月初。水位只差二十来厘米，照真的画，八月底最低，那时泥滩露出来。
- 有的手记挑日子，有的挑清晨、傍晚或夜里，手记本里写着。

先去泥滩提一管泥：黑的底下是蓝灰的老海泥，这个公园的来历都在那一管里。再去看两缸水的蚌床、夜里的路灯下、胜利花园的南瓜花。

## 二十一块地

| 排 | 从上游到下游 |
|---|---|
| 岸上 | 大橡树下、野花坡、玫瑰园、路面缝、堆肥角、胜利花园、路灯下 |
| 河边 | 新种的岸、柳树根、闸门房边、香蒲地、芦苇荡、泥滩、石桥 |
| 河底 | 石头河床、蚌床、出水口黑泥、水草、芦苇脚下、鲤鱼坑、桥前深水 |

每块地写了什么在 [DESIGN.md](DESIGN.md)。

## 真的、简化的、猜的

**真的**（有资料，照着做）
- 七列的次序、河水流向、水位涨落的幅度、鱼和水草的名单、芦苇的高度、桥的年份和石料、泥里的铅。

**简化的**
- 两公里多挤成九十八米。河后来挖深了，这里照文件里的二到四英尺画，中间深一点。
- 芦苇在 2023 年以后已经挖掉一大片。这里把挖之前和挖之后并排放：左边三列是修好的岸，芦苇那一列是修之前的样子。

**猜的和各排自己的简化**

岸上：
- 除了 DESIGN.md 里有资料的，这些小虫在这个公园里有没有，没有查到记录，只是当地常见。
- 「麻雀清早捡灯下的虫」是推的。石板路上的 44、31、26 度，堆肥边上和地面的温度是估的；60 度是康奈尔的翻堆线。
- 菜地里铅的 229 毫克是波士顿另一处社区菜园的数，手记里写明了。
- 水熊醒来、橡实象出洞、放线菌铺开、蚯蚓拖叶都快进了。小动物都放大了很多。
- 玫瑰园的布局（四块床、石瓮、拱门的位置）是按「规整的老玫瑰园」画的，没有照平面图。胜利花园的格子、堆肥箱、球场围网的位置也是摆的。

河边：
- 房子的长宽、窗、拱洞、铁闸都是照意思画的，没有照图纸。石桥的尺寸也是大概。
- 溶解氧、光、石头和草的温度，读数都是示意，屏幕上也写了。
- 小动物在这个公园里有没有，多半没查到，每条的出处里标了「猜」。
- 柳树根为什么发红没查到，手记里直说了。蚜虫蜡粉不粘蜜、小龙虾倒着逃的好处、夜鹭站树荫、狐狸不进芦苇，也是猜的。
- 小虫和孢子都画大、放慢了。插枝生根、花穗弯腰，几个星期压成了几秒。
- 泥滩边、柳树下、闸门房前的水湾是自己挖的，和公用的水边线不一样，到地边上接回去。

河底：
- 公园里没有查到苔藓虫的记录，也没有逐一查到水螅、颤蚓、水蛭、鼠尾蛆、螳蝎蝽这些小虫的记录；手记里没有写「记录到过」。
- 三刺鱼的记录在上游的塘，美洲鳗记在上游那一段；这里都画进了这一排。
- 氧气、桥影亮度、黑白盘的清浑都是示意，没有实测。苔藓虫几月长多大、白膜四月到八月长满，日子是照常理排的。
- 蚌秋天哪天钻下去，借的是魁北克和弗吉尼亚的数。蚌的幼体五月中到七月放出来，也是照别处的研究推的。
- 北美的水蛭是不是也靠水波和影子找东西，没有查到。
- 砖砌出水口、桥前的木桩和掉下来的石头是布景，没有查到这几个位置真有。围网参照第一期的做法，位置和底边压泥是自己画的。
- 小虫都放大了几倍到十几倍。芦苇垫子前沿伸到 u 10.4 上下，站着才看得见根帘子。

## 文件

- `config.js` 日子、水位、天光。`base.js` 共用的地势和草木。`zones/` 每块地长什么样，`life/` 会动的和能碰的。
- `notes0.js`、`notes1.js`、`notes2.js` 三排手记，每条最后一格是出处。`do.js` 测试怎么把每条手记做一遍。
- 在上一级文件夹里跑。测试：`node engine/scripts/test.mjs fens`。截图：`node voxel/scripts/look.mjs fens willow`。打包：`node voxel/scripts/build.mjs fens`。

## 资料

编号和手记里的一样。

- **S1** 《浑河防洪和生境恢复》第一期报批文件，波士顿公园局（鱼类表 3、植物表 4、溶解氧、鲱鱼时间、河道宽深、多氯联苯）：https://www.cityofboston.gov/parks/pdfs/muddy_river_noi.pdf
- **S2** 第二期报批文件，2018（现有水草、芦苇六七米、蚌、龟、浅台和鲤鱼、水位、香蒲地、种的草）：https://boston.gov/sites/default/files/embed/file/2018-10/final-_boston_noi_-_phase_2_construction_-_merged.pdf
- **S3** 维基百科 Back Bay Fens（1879、1910 筑坝、石桥年份和石料、芦苇）：https://en.wikipedia.org/wiki/Back_Bay_Fens ；波士顿市 https://www.boston.gov/parks/back-bay-fens
- **S4** Bird Observer 27(5)，翡翠项链下段观鸟（夜鹭、绿鹭、翠鸟；大鲤鱼、鲱鱼）：https://sora.unm.edu/sites/default/files/BirdObserver27.5_Page251-260_Birding%20the%20Lower%20Emerald%20Necklace%20-%20Jamaica%20Pond%20to%20the%20Back%20Bay_Robert%20G.%20Mayer.pdf
- **S5** 美国地质调查局 WRI 98-4027，浑河河床沉积物，1997：https://pubs.usgs.gov/wri/1998/4027/report.pdf
- **S6** 胜利花园：https://fenwayvictorygardens.org/about ；https://newengland.com/travel/massachusetts/fenway-victory-gardens/
- **S7** 玫瑰园（史密森学会档案：1930 年圆形，1933 年扩建）：https://www.si.edu/object/archives/components/sova-aag-mcf-ref8894
- **S8** 东部椭圆蚌的宿主鱼 https://www.usgs.gov/publications/newly-documented-host-fishes-eastern-elliptio-mussel-elliptio-complanata ；滤水 https://www.chesapeakebay.net/discover/field-guide/entry/eastern_elliptio （每天 10 加仑，另一份马里兰州的材料写 16.5 加仑，约 38 到 62 升）
- **S9** 铺道蚁打仗：https://bygl.osu.edu/node/1029 ；https://en.wikipedia.org/wiki/Tetramorium_immigrans
- **S10** 银叶真藓，1940 年采自波士顿 Vila 街「人行道的缝里」：https://sweetgum.nybg.org/science/vh/specimen-details/?irn=351548
- **S11** 蹦蚓：https://extension.unh.edu/blog/invasive-spotlight-jumping-worms ；马萨诸塞州的蚯蚓 https://www.umass.edu/agriculture-food-environment/landscape/fact-sheets/earthworms-in-massachusetts-history-concerns-benefits
- **S12** 南瓜蜂：https://en.wikipedia.org/wiki/Peponapis_pruinosa
- **S13** 波士顿菜园土里的铅：https://www.bu.edu/articles/2014/helping-to-make-boston-urban-gardens-safe
- **S14** 波士顿社区菜园节肢动物，2022（初步结果）：https://projects.sare.org/media/pdf/B/o/s/BostonGardenWork_summary_2024_sare-1.pdf
- **S15** 飞虫绕灯，Fabian 等 2024：https://doi.org/10.1038/s41467-024-44785-3
- **S16** 第二期 2023 年 11 月 29 日完工，挖掉约八英尺厚的泥：https://www.dvidshub.net/news/printable/476317 ；共挖九万立方码 https://olmsted.org/ribbon-cutting-celebrates-river-restoration-for-bostons-emerald-necklace

**岸上**

- R0-1 番茄震动授粉：https://en.wikipedia.org/wiki/Buzz_pollination ，https://arboretum.harvard.edu/stories/getting-buzzed-at-the-arnold-arboretum/
- R0-2 小茧蜂：https://content.ces.ncsu.edu/publication/cotesia-congregata-parasitoid
- R0-3 达尔文和蚯蚓拖叶子：https://link.springer.com/article/10.1007/s12052-010-0295-0
- R0-4 灯怎么装：https://www.imperial.ac.uk/news/251217/
- R0-5 维也纳桥灯上的蜘蛛：https://link.springer.com/doi/10.1007/s002650050590 ，https://peerj.com/articles/8808
- R0-6 路灯底下的地面虫：https://pmc.ncbi.nlm.nih.gov/articles/PMC3440964
- R0-7 萤火虫：https://en.wikipedia.org/wiki/Photinus_pyralis ，https://news.ncsu.edu/2019/07/how-fireflies-glow-and-what-signals-theyre-sending/
- R0-8 雪树蟋：https://mdc.mo.gov/discover-nature/field-guide/tree-crickets
- R0-9 铺道蚁打仗：https://link.springer.com/10.1007/s10905-017-9659-4 ，https://sicb.org/?p=21983
- R0-10 水熊：https://askabiologist.asu.edu/tardigrade-anhydrobiosis ，https://serc.carleton.edu/microbelife/topics/tardigrade/
- R0-11 车前草：https://weedguide.cfaes.osu.edu/singlerecord.asp?id=110 ，https://extension.umn.edu/weeds/plantain
- R0-12 黑水虻：https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8879302/ ，https://en.wikipedia.org/wiki/Hermetia_illucens
- R0-13 堆肥温度：https://compost.css.cornell.edu/Factsheets/FS5.html
- R0-14 堆肥冒汽：https://www.css.cornell.edu/cwmi/compost/physics.html
- R0-15 放线菌：https://compost.css.cornell.edu/microorg.html
- R0-16 蹦蚓：https://www.umass.edu/agriculture-food-environment/landscape/fact-sheets/jumpingcrazysnake-worms-amynthas-spp ，https://ipm.cahnr.uconn.edu/jumping_worms
- R0-17 盲蛛断腿：https://en.wikipedia.org/wiki/Opiliones_anatomy ，https://pmc.ncbi.nlm.nih.gov/articles/PMC7426809
- R0-18 橡实象：https://yardandgarden.extension.iastate.edu/faq/there-are-small-round-holes-many-acorns-ground-what-made-holes ，https://content.ces.ncsu.edu/acorn-weevil
- R0-19 橡瘿：https://content.ces.ncsu.edu/publication/oak-apple-galls ，https://en.wikipedia.org/wiki/Amphibolips_quercusinanis
- R0-20 跳虫：https://pubmed.ncbi.nlm.nih.gov/39211894/ ，https://www.sciencenews.org/article/arthropod-world-fastest-backflip
- R0-21 一枝黄花瘿蝇：https://en.wikipedia.org/wiki/Goldenrod_gall_fly ，https://hort.extension.wisc.edu/articles/goldenrod-gall-fly-eurosta-solidagnis/ ，https://cob.silverchair.com/jeb/article/207/25/4407/15114/
- R0-22 弓足梢蛛变色：https://en.wikipedia.org/wiki/Misumena_vatia ，https://ucanr.edu/node/102856
- R0-23 熊蜂在花上过夜、热身：https://ucanr.edu/blog/bug-squad/article/nighty-night-mr-bumble-bee ，https://pmc.ncbi.nlm.nih.gov/articles/PMC5638826
- R0-24 沫蝉：https://hort.extension.wisc.edu/articles/spittlebugs/
- R0-25 帝王蝶切断叶脉：https://link.springer.com/article/10.1023/A:1020929732223 ，https://sciencenews.org/?p=3137439
- R0-26 切叶蜂：https://extension.colostate.edu/resource/leafcutter-bees/
- R0-27 瓢虫幼虫：https://biocontrol.entomology.cornell.edu/predators/ladybeetles.php
- R0-28 玫瑰叶蜂：https://www.umass.edu/agriculture-food-environment/landscape/publications-resources/insect-mite-guide/endelomyia-aethiops-allantus-cinctus
- R0-29 日本丽金龟：https://www.umass.edu/agriculture-food-environment/landscape/fact-sheets/japanese-beetle
- R0-30 芦蜂：https://pmc.ncbi.nlm.nih.gov/articles/PMC7930280

**河边**

- **R1-1** 硅藻见光上来、天黑下去（多半是海边潮滩的研究，淡水只有一篇论文）：https://www.frontiersin.org/articles/10.3389/fmars.2020.00212/full ；https://era.library.ualberta.ca/items/dec858a9-36da-472f-9acd-d5b210c43a0e
- **R1-2** 颤蚓：https://micro.magnet.fsu.edu/optics/olympusmicd/galleries/moviegallery/pondscum/annelida/tubifex/ ；https://mdc.mo.gov/discover-nature/field-guide/tubificid-worms-tubifex-worms
- **R1-3** 大蓝鹭、斑腹矶鹬的脚印：https://bear-tracker.com/heron.html ；https://naturetracking.com/bird-tracks/ ；https://www.toknowtheland.com/blog/trackingatsaugeenshores
- **R1-4** 斑腹矶鹬点尾巴，原因不明：https://www.tn.gov/content/tn/twra/wildlife/birds/waterbirds/spotted-sandpiper.html
- **R1-5** 花岗石和石灰砂浆上的地衣不一样（英国教堂墓地的资料）：https://britishlichensociety.org.uk/sites/default/files/document-downloads/Lichen%20communities%20of%20British%20lowland%20churchyards%20v2.pdf
- **R1-6** 斑马跳蛛：https://en.wikipedia.org/wiki/Zebra_spider ；https://pmc.ncbi.nlm.nih.gov/articles/PMC3758018
- **R1-7** 混凝土和灰浆底下的钟乳石：https://en.wikipedia.org/wiki/Calthemite
- **R1-8** 灰胸长尾霸鹟：https://www.allaboutbirds.org/guide/Eastern_phoebe ；https://www.audubon.org/field-guide/bird/eastern-phoebe
- **R1-9** 马萨诸塞州暖水河溶解氧不低于 5 毫克每升：https://www.law.cornell.edu/regulations/massachusetts/314-CMR-4-05 ；低于 5 对水生动物有压力 https://ecoreportcard.org/report-cards/sudbury-assabet-concord-rivers/indicators/dissolved-oxygen/
- **R1-10** 细菌膜和油膜怎么分：https://www.arlingtonva.us/Government/Programs/Sustainability/Blog/Orange-Oily-Sheen-Streams ；https://dnr.wisconsin.gov/sites/default/files/topic/Stormwater/MS4/CHEMbiosheen.pdf
- **R1-11** 蕨的孢子弹射：https://pmc.ncbi.nlm.nih.gov/articles/PMC4759797
- **R1-12** 家燕喂食：https://njaes.rutgers.edu/FS1378/ ；https://celebrateurbanbirds.org/birds/focal-species/barn-swallow/
- **R1-13** 大棕蝠住房子：https://www.mass.gov/info-details/big-brown-bat ；https://mdc.mo.gov/discover-nature/field-guide/big-brown-bat
- **R1-14** 地锦：https://en.wikipedia.org/wiki/Parthenocissus_tricuspidata
- **R1-15** 香蒲叶子往地下送气：https://dissem.in/p/39936850/
- **R1-16** 凤仙花的银叶子和弹果：https://en.wikipedia.org/wiki/Impatiens_capensis
- **R1-17** 香蒲棒子里的小蛾幼虫、约二十二万颗种子：https://northernwoodlands.org/outside_story/article/cozy-cattails ；https://bugguide.net/node/view/34650
- **R1-18** 扎在香蒲根上的蚊子幼虫：https://ask.ifas.ufl.edu/publication/IN1192 ；https://animaldiversity.org/accounts/Coquillettidia_perturbans
- **R1-19** 红翅黑鹂的红肩章：https://web.stanford.edu/group/stanfordbirds/text/essays/Redwing_Coverable_Badges.html ；https://www.colorado.edu/asmagazine/2020/05/13/conflict-and-vigilance-among-red-winged-blackbirds
- **R1-20** 芦苇：https://www.fs.usda.gov/database/feis/plants/graminoid/phraus/all.html ；https://plants.usda.gov/DocumentLibrary/plantguide/pdf/pg_phau7.pdf
- **R1-21** 住在芦苇秆里的蜂：https://www.ars.usda.gov/pacific-west-area/logan-ut/pollinating-insect-biology-management-systematics-research/docs/reed-nests/ ；欧洲的例子 https://link.springer.com/article/10.1007/s10841-017-0025-9
- **R1-22** 在李子树和芦苇之间搬家的蚜虫：https://en.wikipedia.org/wiki/Hyalopterus_pruni
- **R1-23** 睡在芦苇里的红翅黑鹂（伊利湖）：https://sora.unm.edu/sites/default/files/journals/wilson/v111n01/p0105-p0114.pdf
- **R1-24** 小龙虾弹尾巴：https://en.wikipedia.org/wiki/Caridoid_escape_reaction
- **R1-25** 柳大蚜：https://www.rhs.org.uk/biodiversity/large-willow-bark-aphid
- **R1-26** 早春的蜂和柳花：https://sites.tufts.edu/pollinators/tag/colletes-inaequalis ；https://val.vtecostudies.org/projects/vtbees/andrena-willows/
- **R1-27** 梭鱼草：https://en.wikipedia.org/wiki/Pontederia_cordata ；https://mdc.mo.gov/discover-nature/field-guide/pickerel-weed
- **R1-28** 锦龟晒太阳：https://doi.org/10.1643/CP-16-507
- **R1-29** 鸢尾怎么让蜂传粉（说的是一般的鸢尾）：https://www.fs.usda.gov/wildflowers/beauty/iris/flower.shtml
- **R1-30** 绿池蛙：https://www.maine.gov/ifw/fish-wildlife/wildlife/species-information/reptiles-amphibians/green-frog.html ；https://dwr.virginia.gov/wildlife/information/green-frog/
- 闸门房：https://en.wikipedia.org/wiki/Stony_Brook_Gatehouse

**河底**

- R2-1 纹石蛾守网、刮头发声：https://wikipedia.com/wiki/Hydropsychidae
- R2-2 三刺鱼的窝：https://en.wikipedia.org/wiki/Stickleback ；https://www.aquariumofpacific.org/onlinelearningcenter/species/threespine_stickleback
- R2-3 蓝背鲱：https://www.fws.gov/species/blueback-herring-alosa-aestivalis ；https://www.wildlife.nh.gov/fishing-new-hampshire/fish-species-nh/blueback-herring
- R2-4 东部椭圆蚌的宿主鱼：https://pubs.usgs.gov/publication/70045817 ；https://www.usgs.gov/media/images/encysted-eastern-elliptio-mussel-larvae-glochidia-its-american-ee ；https://dx.doi.org/10.1656/045.026.0110
- R2-5 蚌的大小和寿命：https://dnr.maryland.gov/streams/Documents/elliptioComplanata.pdf
- R2-6 魁北克湖里的蚌上下搬家（转引 Amyot 和 Downing 1997）：https://link.springer.com/content/pdf/10.1007/s10750-023-05138-1.pdf ；相关 https://www.journals.uchicago.edu/doi/10.2307/1467601
- R2-7 弗吉尼亚小溪，冬天约九成埋着：Balfour 和 Smock 1995，只看到转引，没有原文链接
- R2-8 云斑鮰守窝：https://animaldiversity.org/accounts/Ameiurus_nebulosus
- R2-9 水螅刺囊 700 纳秒：https://www.biophysik.physik.lmu.de/publications/pdf/2006nanosecond.pdf ；https://www.eurekalert.org/news-releases/609472
- R2-10 豆娘的尾鳃：https://link.springer.com/article/10.1007/s004420050679 ；https://arboretum.uoguelph.ca/node/107
- R2-11 驼背太阳鱼的窝：https://animaldiversity.org/accounts/Lepomis_gibbosus/
- R2-12 它压碎螺壳的牙：https://www.nps.gov/miss/learn/nature/pumpkinseed-lepomis-gibossus.htm
- R2-13 浮萍翻倍：https://doi.org/10.3390/plants12112215
- R2-14 仰泳蝽：https://en.wikipedia.org/wiki/Backswimmer ；https://uwm.edu/field-station/bug-of-the-week/water-boatmen-backswimmers/
- R2-15 金鱼藻过冬：https://www.butbn.cas.cz/adamec/AqBot2018.pdf ；https://www.minnesotawildflowers.info/aquatic/common-coontail
- R2-16 鼠尾蛆：https://en.wikipedia.org/wiki/Rat-tailed_maggot
- R2-17 白色的硫细菌：https://en.wikipedia.org/wiki/Beggiatoa
- R2-18 摇蚊幼虫的血红蛋白：https://www.uwindsor.ca/glier/sites/uwindsor.ca.glier/files/indicators-chironomid.pdf
- R2-19 颤蚓：https://mdc.mo.gov/discover-nature/field-guide/tubificid-worms-tubifex-worms
- R2-20 医用水蛭顺着水波和影子找东西：https://doi.org/10.1242/jeb.171728
- R2-21 螳蝎蝽的呼吸管：https://uwm.edu/field-station/water-scorpion/
- R2-22 风从断杆抽气：https://pmc.ncbi.nlm.nih.gov/articles/PMC2707319 ；https://pmc.ncbi.nlm.nih.gov/articles/PMC4940480
- R2-23 带纹底鳉：https://academics.cehd.umn.edu/hatch/research/fish/fishes/banded_killifish.html ；https://www.gov.nl.ca/fal/wildlife/all-species/animals/inland-fish/banded-killifish
- R2-24 蜻蜓稚虫的下唇：https://frontiersinzoology.biomedcentral.com/track/pdf/10.1186/s12983-017-0209-x ；https://www.biorxiv.org/content/10.1101/2020.05.11.087882v1.full-text
- R2-25 螺的胚胎打转：https://cob.silverchair.com/jeb/article-pdf/213/12/2086/1424741/2086.pdf
- R2-26 金鱼变回青灰：https://animaldiversity.org/accounts/Carassius_auratus ；https://www.invasivespeciescentre.ca/?p=14800
- R2-27 鲤鱼产卵：https://www.fao.org/4/X5085E/X5085E03.htm ；https://programs.iowadnr.gov/lakemanagement/fishiowa/fishdetails/CAP
- R2-28 美洲鳗：https://www.mass.gov/service-details/learn-about-american-eel
- R2-29 拟鳄龟换气：https://www.allturtles.com/how-long-can-a-snapping-turtle-hold-its-breath/
- R2-30 大苔藓虫：https://en.wikipedia.org/wiki/Pectinatella_magnifica ；https://fws.gov/story/bryozoans ；https://extension.psu.edu/the-wonders-of-bryozoans
- R2-31 后湾的木桩和地下水：https://www.bostongroundwater.org/overview ；https://www.bostongroundwater.org/background
