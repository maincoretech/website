---
title: 本机开发
group: 开发
order: 2
date: 2026-12-03
---

## 工具链与平台依赖

源码编译锁死 Rust **1.100.0**、Bevy **0.20.0** 和 `Cargo.lock`。直接用下载版 Editor 和 Engine 不需要装 Rust。

| 平台    | 源码构建依赖                                                                                                |
| ------- | ----------------------------------------------------------------------------------------------------------- |
| macOS   | Xcode Command Line Tools；原生视频走 AVFoundation，启用 `video-ffmpeg` 时另需 FFmpeg 开发库和 `pkg-config`  |
| Linux   | ALSA、Fontconfig、udev、Wayland、XKB 开发库；FFmpeg 后端另需 avcodec、avformat、avutil、swscale、swresample |
| Windows | MSVC 与同架构 FFmpeg SDK（仓库 CI 走 vcpkg）                                                                |

注意区分两件事：视频播放依赖编译期链接的 FFmpeg SDK，Editor 导入转码依赖 `PATH` 里的 `ffmpeg` 可执行文件。链接报错查 SDK，转码报错查 `PATH`，各平台安装步骤可参考 CI 的 [setup-video 配置](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/.github/actions/setup-video/action.yml)。

## 启动 Editor 和 Engine

在 Kēne 仓库根目录执行。以 macOS 原生视频后端预览自带测试工程为例：

```sh
cargo build --locked -p keine --bin keine --features hot-reload,video-native
cargo editor tests/fixtures/native-smoke
```

`cargo editor` 拉起 Editor，点预览时会自动启动已编好的 Engine（也可用 `KEINE_ENGINE` 指定路径）。只跑解析校验或绕过 Editor 单开窗口：

```sh
cargo validate tests/fixtures/native-smoke
cargo run --locked --bin keine --features hot-reload,video-native -- dev tests/fixtures/native-smoke
```

仓库别名 `cargo dev` 同时开了原生和 FFmpeg 两个视频后端。没装 FFmpeg SDK 的 macOS 用上面那条显式命令；Linux / Windows 调试视频再开 `video-ffmpeg`。

## 预览与定位

按 `⌘/Ctrl+Enter` 或点 Inspector 的 **Run to here** 跳到当前动作预览，单点某行只会移光标。预览报错看 **Output** 里的第一条诊断：找不到进程查 `KEINE_ENGINE` 或 Editor 同目录有没有 Engine；报版本不匹配就用同一提交重编两端。更多说明见 [editor.md](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/editor.md)。

## Android

移动端使用独立的 ARM64 构建，部署与限制见 [Android 运行与打包](/reference/keine/android)。
