---
title: 限制与校验
group: 工程
order: 18
---

## 语言范围

剧本能调用本参考列出的语言能力，任意 JavaScript、CSS、未知宿主扩展和新的 WebGAL wrapper 都在范围外。普通命令和时间轴事件各有自己的参数表，移植 `camera.effect` 或 `particle.show` 的写法时先查对应事件。

## 校验与预览

复制例子以后，先换成自己的资源 ID，再补齐 `goto`、`call` 指向的场景。用 `cargo validate` 查入口和引用，再到 Preview 试分支、动画、音视频与读档。解析通过之后，实际演出仍值得看一遍。

## 存档与编译版本

本参考对应的引擎版本使用 Save v11、IR schema v7 和 authoring 协议 v9。存档读取要求 Program fingerprint 一致，改完剧本后旧存档可能打不开，旧 IR 要重新编译。升级引擎时，随所用版本一起查解析器、typed model 和 `dev/docs/language.md`。 [开发与发布指南](/blog/keine-development-and-release)
