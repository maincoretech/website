---
title: 发布引擎版本
group: 维护
order: 9
date: 2026-12-03
---

## 发布前检查

| 检查项       | 核对内容                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------- |
| Rust 工作区  | 更新根 `Cargo.toml` 的 workspace 版本、根 `Cargo.lock` 和独立 `tests/fuzz/Cargo.lock` 里的本地包版本 |
| 对外版本说明 | 核对根 README、中文指南与更新日志；Kit、Engine 和游戏包均能溯源到具体提交                            |
| 格式与协议   | 仅在对应格式或协议变更时升版本号，逐项核对[存档、IR 与 Editor 协议](/reference/keine/source)         |
| 桌面产物     | 核对两个渠道的三平台 ZIP 及 `BUILD.json` 的 SHA；macOS 对外签名和公证另行确认                        |

先用 `cargo metadata` 检查两个工作区的锁文件是否一致：

```sh
cargo metadata --locked --no-deps --format-version 1 > /dev/null
cargo metadata --locked --manifest-path tests/fuzz/Cargo.toml --no-deps --format-version 1 > /dev/null
```

推到 `main` 后，按 [CI 与自动发布](/reference/keine/ci) 核对桌面产物。游戏仓库的正式打包需要各自的工程、素材和发行身份。

## 组装 Editor 与独立 Engine

macOS 示例（从同一份源码检出构建，两个输出目录均需新建）：

```sh
cargo build --locked --release -p keine-editor --bin editor
cargo build --locked --release -p keine --bin keine --no-default-features --features audio-all,ui-sounds,hot-reload,video-native
python3 dev/scripts/package-authoring.py target/release/editor target/release/keine target/editor-dist --engine-output target/engine-dist
```

第一个目录产出 `Kēne Editor.app`（内置预览 Engine 位于 `Contents/MacOS/keine`），第二个目录产出独立 Engine；Windows 和 Linux 走 FFmpeg 后端并收集对应运行库。打完后把产物解压到工程目录之外运行，用 `native-smoke` 测一遍 Preview 发现、资源加载和用户目录写入。打包脚本见 [package-authoring.py](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/scripts/package-authoring.py)。
