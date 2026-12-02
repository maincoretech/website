---
title: Kēne 开发与发布
description: Kēne 0.17.2 的工程开发、编辑器、试玩导出、桌面与 Android 打包、CI 和版本维护。
date: 2026-12-03
---

本手册对应 **Kēne 0.17.2**（`df3f6b5`）。写剧本时查 [Eiyashou 语句参考](/reference/eiyashou)；需要把工程运行、导出或交付给玩家时，按目标选入口。

## 选择运行或发行方式

| 目的                  | 入口                                                                             | 得到什么                                                  |
| --------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 创作并预览            | 下载 `editor-latest`，打开工程目录                                               | 同一提交的 Editor 与 Preview Engine，可查看尚未保存的演出 |
| 从终端检查工程        | 下载 `engine-latest`，运行 `keine validate <工程目录>` 或 `keine dev <工程目录>` | 校验诊断或本机运行窗口                                    |
| 发给同平台的人试玩    | [Build → Export game…](/reference/keine/playtest)                                | 包含可读剧本的独立试玩副本                                |
| 正式发行桌面游戏      | [在引擎仓库运行 cargo bundle](/reference/keine/bundle)                           | 游戏专用 Engine、编译剧本与 Hakutaku 资源包               |
| 在自己的游戏仓库构建  | [调用 Project CI](/reference/keine/ci)                                           | Linux x64 游戏包的 Actions artifact                       |
| 在 Android 手机上运行 | [构建测试 APK 或游戏 APK](/reference/keine/android)                              | ARM64 应用，支持无视频工程                                |

桌面工具提供 macOS arm64、Windows x64、Linux x64 三种下载。Editor 与独立 Engine 都是滚动渠道；需要复现某一版时以包内 `BUILD.json` 的提交为准。[Editor 下载](https://github.com/maincoretech/keine/releases/tag/editor-latest) · [Engine 下载](https://github.com/maincoretech/keine/releases/tag/engine-latest)

## 项目文档

- 修改素材、维护原生或迁入工程，见[工程与迁移](/reference/keine/project)。
- 修改引擎，先查[源码导航](/reference/keine/source)确定实现位置，再按[测试与验收](/reference/keine/testing)选择验证入口。
- 发游戏前核对[产物与发行身份](/reference/keine/bundle)和[随包声明](/reference/keine/licenses)。组装开发工具另见[发布引擎版本](/reference/keine/release)。
