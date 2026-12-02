---
title: 发布引擎版本
group: 维护
order: 9
date: 2026-12-03
---

## 发行检查

| 检查的对象      | 维护方式                                                                                                   |
| --------------- | ---------------------------------------------------------------------------------------------------------- |
| Rust 工作区版本 | 更新根 `Cargo.toml` 的 workspace 版本、根 `Cargo.lock` 和独立 `tests/fuzz/Cargo.lock` 中受影响的本地包版本 |
| 用户看到的版本  | 对照根 README、简体中文指南与版本说明。Kit、Engine 和游戏包应有可追溯的源码提交                            |
| 数据格式        | 只有相应合同变化才调整格式版本；逐项核对[存档、IR 和 Editor 协议](/reference/keine/source)                 |
| 桌面附件        | 比对两个下载渠道的三个平台 ZIP 与 `BUILD.json` 的 SHA；macOS 对外分发的证书与公证结果另行确认              |

可先让 Cargo 分别检查两个工作区能否按锁文件解析：

```sh
cargo metadata --locked --no-deps --format-version 1 > /dev/null
cargo metadata --locked --manifest-path tests/fuzz/Cargo.toml --no-deps --format-version 1 > /dev/null
```

推送到 main 后，按[CI 与自动发布](/reference/keine/ci)核对桌面产物。游戏仓库的正式 bundle 需要自己的工程、素材和发行身份。

## 组装 Editor 与开发 Engine

下面的 macOS 示例从同一份检出构建两种开发工具。两个输出位置都需是新目录。

```sh
cargo build --locked --release -p keine-editor --bin editor
cargo build --locked --release -p keine --bin keine --no-default-features --features audio-all,ui-sounds,hot-reload,video-native
python3 dev/scripts/package-authoring.py target/release/editor target/release/keine target/editor-dist --engine-output target/engine-dist
```

第一个目录包含 `Kēne Editor.app`，预览用的 Engine 在 `Contents/MacOS/keine`；第二个目录包含独立 Engine。Windows 和 Linux 对应使用 FFmpeg 播放后端并收集运行库。完成后完整解压附件，在工程目录之外启动它，用 native-smoke 检查 Preview 发现、内容加载及用户目录写入。[跨平台组装工具](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/scripts/package-authoring.py)
