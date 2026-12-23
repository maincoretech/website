---
title: Android 运行与打包
group: 平台
order: 10
date: 2026-12-03
---

## 测试包与游戏包

Android Engine 目前为实验性支持：ARM64、横屏、Android 8（API 26）起，优先 Vulkan，失败时回退 GLES。暂不支持视频，上机试跑前需先去掉视频依赖。

| 产物         | 资源来源                             | 用途                                       |
| ------------ | ------------------------------------ | ------------------------------------------ |
| 引擎测试 APK | 应用私有目录 `files/game/`           | 复用同一个 debug 包，随时换推不同测试工程  |
| 游戏 APK     | APK 内 `assets/keine-game/` 加密资源 | 打包并测试与游戏身份配套的 Engine 和发行包 |

两类包都把存档和设置写在私有 `files/userdata/<project.id>/`，设置页的导入导出通过系统文档选择器读写备份。

## 部署引擎测试包

APK 可从 Android CI 的 `keine-android-arm64-engine` artifact 下载，或按 [android.md](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/android.md) 装好依赖后本地跑 `dev/scripts/build-android.sh`。连上设备并打开 ADB 后，在引擎仓库推入 `native-smoke`（用 CI 附件时替换第一行的 APK 路径）：

```sh
adb install -r dev/android/app/build/outputs/apk/debug/app-debug.apk
adb shell run-as moe.maincore.keine mkdir -p files/game
tar -C tests/fixtures/native-smoke -cf - . | adb shell -T run-as moe.maincore.keine tar -xf - -C files/game
adb shell am force-stop moe.maincore.keine
adb shell am start -n moe.maincore.keine/.EngineActivity
```

这种推目录方式仅适用于 debug 引擎包。启动后若停在提示页，检查推入目录根部是否直接有工程配置文件。

## 打包自己的工程

宿主机备好 Android SDK、NDK、JDK、Gradle 和 Rust 交叉编译目标后，在引擎仓库运行：

```sh
KEINE_BUILD_TARGET=aarch64-linux-android cargo bundle /path/to/game --output target/game-android
```

产物在 `target/game-android/game.apk`。应用 ID 优先取合法的 `project.bundle_identifier`，否则从 `project.id` 派生。目前仅用于设备测试，尚未接正式签名；打包完成后需在真机实测启动、输入法、触控、音频和退后台恢复。完整说明见[Android 打包文档](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/android.md)。
