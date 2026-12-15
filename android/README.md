# 安卓版

[下载已签名的 APK](https://github.com/toolnail/caizhu-td/releases/download/v1.0.0/Caizhu-1.0.0.apk) 即可游玩。最低系统为 Android 8.0，需有可用的较新系统 WebView。已在 Android 16 模拟器中验证离线安装、建塔、换装、暂停与存档恢复。

## 在本地构建

准备 Node.js、Python 3.9 或更新版本、JDK 21、Android SDK Platform 36 及 Build Tools 36.0.0。将 `JAVA_HOME` 设为 JDK 目录，`ANDROID_HOME` 设为 SDK 根目录。在仓库根目录运行以下命令。

```sh
python android/build.py
```

构建脚本先用 `node android/pack-web.cjs` 生成触屏版游戏，再编译原生活动与资源，生成已对齐的**未签名**文件 `android/build/caizhu-unsigned.apk`。也可以用 `--build-tools` 和 `--platform` 分别指定工具目录及 `android.jar` 文件。

自行构建的 APK 需要用自己的密钥签名才能安装。如果已有签名库，可将 Build Tools 目录加入 PATH 后执行以下命令，将示例路径改为自己的密钥库路径。

```sh
apksigner sign --ks /path/to/your-key.jks --out android/build/caizhu-local.apk android/build/caizhu-unsigned.apk
apksigner verify --verbose android/build/caizhu-local.apk
```

请将密钥库留在仓库之外。使用不同签名的版本不能直接覆盖已安装的发行版，建议在单独的模拟器里测试自编译版本，以免丢失存档。

## 代码结构

- [GardenActivity.java](app/src/com/caiyuanshouwei/caizhu/GardenActivity.java) 处理横屏、窗口大小、系统返回和前后台切换。游戏内容从 APK 内部读取，不请求联网权限。
- [mobile.js](mobile.js) 与 [mobile.css](mobile.css) 处理长按说明、保存退出、触屏菜单和字号。
- [pack-web.cjs](pack-web.cjs) 复用主目录的游戏和资源，生成 `app/release-assets/`。桌面版和手机版共享同一套关卡与逻辑。
