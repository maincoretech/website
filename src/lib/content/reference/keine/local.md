---
title: 本机开发
group: 开发
order: 2
date: 2026-12-03
---

## 工具链与平台依赖

源码版使用仓库固定的 Rust **1.100.0**、Bevy **0.20.0** 与 `Cargo.lock`。使用下载版 Editor 和 Engine 开工程不需要 Rust。

| 平台    | 从源码构建时准备                                                                                               |
| ------- | -------------------------------------------------------------------------------------------------------------- |
| macOS   | Xcode Command Line Tools。原生视频用系统 AVFoundation；另启 `video-ffmpeg` 时才需要 FFmpeg 开发库和 pkg-config |
| Linux   | ALSA、Fontconfig、udev、Wayland、XKB 开发库。FFmpeg 后端还需要 avcodec、avformat、avutil、swscale、swresample  |
| Windows | MSVC 与目标架构匹配的 FFmpeg SDK。仓库 CI 使用 vcpkg                                                           |

播放视频使用的 SDK 和 Editor 导入素材时调用的 `ffmpeg` 可执行文件是两项依赖。问题出在链接阶段时查 SDK，出在导入或转换阶段时查 PATH 中的可执行程序。[平台安装配置](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/.github/actions/setup-video/action.yml)

## 启动 Editor 和 Engine

在 Kēne 仓库根目录运行。下例在 macOS 上预览仓库自带的小工程，使用原生视频后端：

```sh
cargo build --locked -p keine --bin keine --features hot-reload,video-native
cargo editor tests/fixtures/native-smoke
```

`cargo editor` 启动 Editor，预览按钮启动已经构建好的 Engine。开发时可用 `KEINE_ENGINE` 明确指定可执行文件。只需看解析诊断时，或想绕过 Editor 单独运行时，分别使用：

```sh
cargo validate tests/fixtures/native-smoke
cargo run --locked --bin keine --features hot-reload,video-native -- dev tests/fixtures/native-smoke
```

仓库的 `cargo dev` 别名同时启用原生和 FFmpeg 视频。没有 FFmpeg SDK 的 macOS 机器可用上面的显式命令；Linux 或 Windows 开发视频时再选 `video-ffmpeg` 并准备相应依赖。

## 预览与定位

从当前源码动作查看演出，按 `⌘/Ctrl+Enter` 或点 Inspector 的 **Run to here**。仅选中一行只改变编辑位置。若预览图标报错，打开 **Output** 查第一条诊断。找不到进程时检查 `KEINE_ENGINE` 或 Editor 旁是否有 Engine；能连接但报告版本不符时，用同一提交重新构建两端。[编辑器预览](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/editor.md)

## Android 实验记录

移动端使用单独的 ARM64 运行版。APK、工程部署方式和当前功能边界见 [Android 运行与打包](/reference/keine/android)。
