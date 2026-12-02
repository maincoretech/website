---
title: 依赖与随包声明
group: 发行
order: 7
date: 2026-12-03
---

## 发行包许可

桌面游戏的发行目录中有一份 `NOTICE`，macOS 应用放在 `Contents/Resources/NOTICE`，Android 放在 `assets/NOTICE`。它合并引擎许可、署名、字体声明以及打包器收集到的原生库文本和来源。要让游戏自己的声明进入包，在工程根目录提供 `LICENSE`，打包器会完整保留在 `GAME-LICENSE` 一节。

| 要更改的东西               | 应查看哪里                                                         |
| -------------------------- | ------------------------------------------------------------------ |
| Kēne 原创代码和文档        | 引擎仓库根目录的 `LICENSE`，采用 Defold License 1.0                |
| 游戏剧本、图片、声音的声明 | 自己工程的素材来源和 `LICENSE`                                     |
| 内置字体                   | 引擎的 `src/assets/fonts/FONT-LICENSES.txt`，发行时合并进 `NOTICE` |
| 随包播放库或 SDK           | 根据实际目标平台、构建 feature 和分发的二进制核对来源及完整声明    |

本地直接编译的 Engine 在旁边找不到发行声明时，试玩导出会使用内嵌的引擎和字体文本。核对正式包时应检查实际生成的 `NOTICE` 及库文件。[引擎许可原文](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/LICENSE) · [声明的收集方式](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/release.md#许可证与发行署名)

## 依赖检查

Kēne 在 Cargo 中用 `license-file` 标记自身许可。依赖升级后，在引擎仓库对锁定版本和全部 feature 运行：

```sh
cargo deny --locked --all-features check advisories licenses bans sources
```

若报未知来源或许可，先依照输出定位 crate 和版本，再检查锁文件与上游条款。系统 AVFoundation、FFmpeg 的实际编译选项以及游戏自己的素材都需要按成品单独核对，Cargo 依赖图覆盖的是 Rust 包声明。[依赖配置](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/deny.toml)
