---
title: 依赖与随包声明
group: 发行
order: 7
date: 2026-12-03
---

## 发行包许可

桌面发行包自带一份 `NOTICE`（macOS 在 `Contents/Resources/NOTICE`，Android 在 `assets/NOTICE`），汇总了引擎许可、署名、字体声明以及随包原生库的条款。游戏工程根目录放一份 `LICENSE` 即可自动收进 `GAME-LICENSE` 一节。

| 部分                | 对应来源                                                       |
| ------------------- | -------------------------------------------------------------- |
| Kēne 原创代码和文档 | 引擎仓库根目录 `LICENSE`（Defold License 1.0）                 |
| 游戏剧本与素材      | 自己工程的素材来源及根目录 `LICENSE`                           |
| 内置字体            | 引擎 `src/assets/fonts/FONT-LICENSES.txt`，发行时并入 `NOTICE` |
| 随包播放库或 SDK    | 按目标平台、feature 和实际分发的二进制核对条款                 |

本地编译的 Engine 旁若没有发行声明文件，试玩导出会回退到内嵌的引擎和字体文本。正式发包前务必核对产物里的 `NOTICE` 和库文件；原文见 [LICENSE](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/LICENSE) 和[随包声明收集规则](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/release.md#许可证与发行署名)。

## 依赖检查

Kēne 在 Cargo 中通过 `license-file` 标注自身许可。升依赖后在引擎仓库跑一遍 `cargo-deny`：

```sh
cargo deny --locked --all-features check advisories licenses bans sources
```

报未知来源或许可时按输出查对应 crate 版本和上游条款。注意 Cargo 依赖图只覆盖 Rust 包，系统 AVFoundation、FFmpeg 编译选项和游戏素材仍需按成品单独核对；规则配置在 [deny.toml](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/deny.toml)。
