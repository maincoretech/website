---
title: Hakutaku v2
description: Hakutaku 0.2.3 的命令行、v2 包格式、引擎读取接口与更新规则。
date: 2026-12-03
---

Hakutaku 让游戏按路径和偏移量从发行包里读取资源。打包工具生成签名清单 `game.haku` 和一组不可变的 `.taku` 数据段。发行新版本时，安装器可以沿用玩家已经下载的段。以下命令和接口对应 Hakutaku **0.2.3**，磁盘格式为 **2.0**。Kēne 的游戏发行命令见[正式打包](/reference/keine/bundle)。

## 查阅入口

| 任务                                       | 从哪里查                                             |
| ------------------------------------------ | ---------------------------------------------------- |
| 首次打包、查看清单、校验完整发行           | [命令行工具](/reference/hakutaku/cli)                |
| 增量更新、加快本地构建、从 v1 迁移         | [增量构建与开发缓存](/reference/hakutaku/build)      |
| 解析清单、判断需要下载的段                 | [发行清单与数据段](/reference/hakutaku/format)       |
| 接入引擎、给解码器提供可定位的流、调整内存 | [分块、缓存和连续读取](/reference/hakutaku/reading)  |
| 保管签名身份、设置最低可接受版本           | [发行身份与运行时密钥](/reference/hakutaku/security) |

游戏运行时只需链接 `hakutaku-core`。制作工具需要生成或更新包时才引入 `hakutaku-pack`。安装器负责获取文件，游戏负责解码图片、音频和视频。[对应版本源码](https://github.com/maincoretech/hakutaku/blob/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827/README.md)
