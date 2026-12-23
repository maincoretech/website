---
title: Kēne 开发与发布
description: Kēne 0.17.2 的工程开发、编辑器、试玩导出、桌面与 Android 打包、CI 和版本维护。
date: 2026-12-03
---

本手册对应 **Kēne 0.17.2**（`df3f6b5`）。写剧本看 [Eiyashou 参考](/reference/eiyashou)，跑工程、打包和交付按下面的目标选入口。

## 运行与发行方式

| 目的                 | 入口                                                                   | 产物                                             |
| -------------------- | ---------------------------------------------------------------------- | ------------------------------------------------ |
| 创作并预览           | 下载 `editor-latest`，打开工程目录                                     | 同提交的 Editor + Preview Engine，支持未保存预览 |
| 终端校验或试跑       | 下载 `engine-latest`，跑 `keine validate <目录>` 或 `keine dev <目录>` | 校验诊断或本机运行窗口                           |
| 同平台试玩分发       | [Build → Export game…](/reference/keine/playtest)                      | 含可读剧本的独立试玩包                           |
| 正式发行桌面游戏     | [在引擎仓库跑 cargo bundle](/reference/keine/bundle)                   | 游戏专用 Engine、编译剧本与 Hakutaku 资源包      |
| 在游戏仓库里 CI 构建 | [调用 Project CI](/reference/keine/ci)                                 | Linux x64 游戏包的 Actions artifact              |
| Android 手机运行     | [构建测试 APK 或游戏 APK](/reference/keine/android)                    | ARM64 应用（暂不支持视频）                       |

桌面端提供 macOS arm64、Windows x64、Linux x64 三个平台的 [Editor 下载](https://github.com/maincoretech/keine/releases/tag/editor-latest) 和 [Engine 下载](https://github.com/maincoretech/keine/releases/tag/engine-latest)。两者都是滚动渠道，需要锁版本时看包内 `BUILD.json` 的提交号。

## 其他文档

- 维护素材、原生工程或迁移旧项目：[工程与迁移](/reference/keine/project)
- 改引擎源码先查[源码导航](/reference/keine/source)，再按[测试与验收](/reference/keine/testing)跑验证
- 正式发游戏前核对[正式打包](/reference/keine/bundle)和[依赖与随包声明](/reference/keine/licenses)；组装引擎发行包见[发布引擎版本](/reference/keine/release)
