# 安卓版 · 保卫咸鸭蛋！ 3.0.0

支持横屏的 Android 8.0 及以上设备，需要较新的系统 WebView。体验包采用独立包名 `com.caiyuanshouwei.caizhu.preview`，和原版分别安装和存档。本次体验版的 versionCode 为 15，采用联机协议 34。已装过同签名旧体验版的手机可覆盖安装，两人需要使用相同版本。签名密钥不随源码提供。

- 双人联机默认打开「双桥合战」。两位玩家各自选 8 张牌，全部准备好后一起守护左岸的蛋堡。在左岸拖牌出兵，或先点手牌再点地图。只要守住蛋堡并击退第 6 波的南瓜猪王，两人就赢了。
- 点左下角的队友牌组查看同伴手牌和猪王来路。3.6 秒内在同一路接力出牌能触发「同心」。房间检测到掉线后暂停这场合战，等同伴重新连上。陪练模式可暂停，不影响单人进度。
- 在护送和守点里，流星雨可以从右侧按钮拖到战场，拖回按钮取消。队友用霜降时，另一人的流星雨会显示「可合击」。赶在目标解冻前命中，每个目标的首次合击多造成 50% 伤害。
- 手机横屏默认一屏展示整个战场。战斗提示放在顶栏，卡牌、技能、升级面板、图鉴和房间操作均按屏幕宽度排版。普通移动、过弯、冰冻与击退使用相同的道路落点。两端只同步战局数据，各自按屏幕比例绘制。
- 房间码直连使用 PeerJS 配对，由房主的 WebView 运行战局。两人都打开同版游戏，点「双人联机」，房主选择「双桥合战」「护送蛋车」或「经典守点」并创建房间，另一人输入 6 位码加入。房主需保持应用在前台。
- 「同网建房 · 扫码玩」在手机上临时运行本地 HTTP 房间。朋友使用相同 Wi-Fi 或手机热点，用浏览器打开二维码指向的地址并点加入。无需相机或通讯录权限。只在可信网络中使用，退出房间会关闭本地服务。
- 护送与守点双人开局、换图再战时，房间会等概率抽取全图共建或分区防守。分区的上下或左右半场由地图决定，选塔后只在自己的空地上显示加号。放塔时由房间核对归属，射击和清障可跨区。普通重连不会重新抽签。
- 开局自行建塔。蛋车沿金色车道行进，在第 1、3 站补盾。车边炮塔自动协防，点车摇铃。点桥查看机关，点上方护送进度看规则。旧版单人护送存档沿用原路线。
- 双人每局固定 3～4 种特勤菜猪。点「看牌」查阵容，点炮塔查升级收益。游戏内置 25 首纯音乐，曲目和授权见[配乐表](../assets/music/CREDITS.md)。
- 单人存档保存在应用内。系统返回键能收起菜单或打开战斗菜单，联机时菜单不会暂停战斗。卸载、清除应用数据会影响存档。

## 构建

准备 Node.js 18 或以上、Python 3.9 或以上、JDK 21、Android SDK Platform 36 和 Build Tools 36.0.0。设置 `JAVA_HOME` 和 `ANDROID_HOME`，在仓库根目录运行下列命令，生成独立包名的未签名体验版。

```sh
python android/build.py --preview
```

如需使用主包名，去掉 `--preview`。可以用 `--build-tools` 和 `--platform` 指定工具目录和 android.jar 文件。脚本会编译资源、合入 dex，运行 zipalign 并校验。使用个人签名库签署后才能安装。密钥请保管在仓库外，使用实际路径替换下面的示例路径。

```sh
apksigner sign --ks /path/to/your-key.jks --out android/build/caizhu-local.apk android/build/caizhu-preview-unsigned.apk
apksigner verify --verbose android/build/caizhu-local.apk
```

## 工程结构

- [GardenActivity.java](app/src/com/caiyuanshouwei/caizhu/GardenActivity.java) 负责横屏、窗口边距、返回键、WebView 资源和应用生命周期。
- [NearbyGarden.java](app/src/com/caiyuanshouwei/caizhu/NearbyGarden.java) 负责手机同网建房、邀请链接和客方消息。
- [pack-web.cjs](pack-web.cjs) 复用根目录的构建逻辑。游戏、图集和触屏输入都来自主项目。旧版单独的 mobile.js 与 mobile.css 已不参与打包。
