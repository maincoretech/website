---
title: Android 运行与打包
group: 平台
order: 10
date: 2026-12-03
---

## 选择测试包或游戏包

实验性 Android Engine 支持 ARM64、横屏、Android 8 / API 26 起。启动时优先 Vulkan，可在初始化失败时尝试 GLES。当前不支持视频；要在手机试跑的工程应先移除视频依赖。

| 产物         | 内容来源                                    | 用途                                      |
| ------------ | ------------------------------------------- | ----------------------------------------- |
| 引擎测试 APK | 从应用私有 `files/game/` 读取普通工程       | 更换测试工程时可以复用同一个 debug 安装包 |
| 游戏 APK     | 从 APK 的 `assets/keine-game/` 挂载加密内容 | 测试与该游戏身份配套的 Engine 和发行资源  |

两种包都把存档与设置写入私有 `files/userdata/<project.id>/`。设置中的导入、导出通过系统文档选择器读写选中的备份文件。

## 安装引擎测试包

从 Android CI 的 `keine-android-arm64-engine` artifact 取得 APK。也可按[Android 构建依赖](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/android.md)在本地运行 `dev/scripts/build-android.sh`。连接测试设备、启用 ADB 后，在引擎仓库运行下例部署 native-smoke。若用 CI 附件，把安装路径换成解压后的 APK 路径。

```sh
adb install -r dev/android/app/build/outputs/apk/debug/app-debug.apk
adb shell run-as moe.maincore.keine mkdir -p files/game
tar -C tests/fixtures/native-smoke -cf - . | adb shell -T run-as moe.maincore.keine tar -xf - -C files/game
adb shell am force-stop moe.maincore.keine
adb shell am start -n moe.maincore.keine/.EngineActivity
```

以上私有目录部署适用于 debug 引擎包。引擎第一次启动只显示提示页时，检查所传目录内能否直接找到工程配置。

## 打包自己的工程

宿主机准备 Android SDK、NDK、JDK、Gradle 和 Rust 交叉编译工具后，从桌面仓库调用 publisher：

```sh
KEINE_BUILD_TARGET=aarch64-linux-android cargo bundle /path/to/game --output target/game-android
```

产物为 `target/game-android/game.apk`。应用 ID 优先使用合法的 `project.bundle_identifier`，否则从 `project.id` 派生。当前构建用于设备测试，正式应用签名尚未接入。资源、签名和 APK 对齐检查完成后，还需要在设备上观察启动、输入法、触摸、声音和退后台恢复。[Android 打包与设备说明](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/android.md)
