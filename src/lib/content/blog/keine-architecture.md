---
title: Kēne 的架构
date: 2026-10-14
author: maincore
description: Kēne 0.16.0 的三层拆分、演出中途存档边界，以及编辑器和实时预览的单一源码设计。
priority: 4
titleEn: 'Kēne Architecture'
descriptionEn: 'How Kēne shares one script between its editor, preview process, and game runtime.'
---

Kēne 跑剧本分三层：Loader 把 Eiyashou 源码编译成带类型的 `Program`；Core 执行动作，在 `State` 里维护位置、变量和等待事件；Engine 负责窗口、输入、音频和渲染。编辑器复用 Loader 解析剧本，预览交给独立 Engine 进程。本文对应 0.16.0，模块位置见[源码导航](/reference/keine/source)。

## 逻辑推进与画面刷新

Core 和实际的渲染、音频解耦，只管当前停在哪条动作，以及接下来接受什么条件。玩家输入和演出计时交给 Engine 处理，满足条件后再推动 Core 往前一步。这样有动效时画面照常刷新，静止时窗口直接休眠等事件唤醒，音频则走设备自己的输出时钟。调度细节见[架构文档](https://github.com/maincoretech/keine/blob/83b00c2091bb447f40bf8d262cc94165b52346df/dev/docs/architecture.md)。

拆开之后查 bug 也简单：选项跳错分支可以直接把 `Program` 喂给 [`step.rs`](https://github.com/maincoretech/keine/blob/83b00c2091bb447f40bf8d262cc94165b52346df/crates/core/src/runtime/step.rs) 单测状态转移，不用起窗口；执行位置对了但画面没切，就只追 Engine 的加载和绘制。

## 演出中途的存档

过渡演出占用的渲染资源没法直接序列化。按目前的[存档设计](https://github.com/maincoretech/keine/blob/83b00c2091bb447f40bf8d262cc94165b52346df/dev/docs/architecture.md#持久化)，Kēne 会在进入这类演出前记下最近一个可恢复的动作边界；中途存档若无法序列化现场，就退回这个边界保存，读档后再重进一遍演出。

存档还绑定了编译后剧本的指纹以校验动作位置，所以改剧本后旧存档可能失效。已读记录、鉴赏解锁和设置单独持久化，读旧档不会冲掉已解锁内容。

## 编辑器与实时预览

Text、Blocks 和 Inspector 基于[单一源码设计](https://github.com/maincoretech/keine/blob/83b00c2091bb447f40bf8d262cc94165b52346df/dev/docs/editor.md#单一源码)，直接改同一份 `.shou` 文件。Blocks 修改时只做源码范围替换，保留周围注释、空行和未识别语法；自动补全与参数面板共用 Loader 的字段定义，新增参数两端同步生效。

预览不依赖落盘保存。编辑器通过 [`crates/authoring`](https://github.com/maincoretech/keine/tree/83b00c2091bb447f40bf8d262cc94165b52346df/crates/authoring) 给 Preview 发文档快照和增量修改，Preview 回传执行位置；消息带会话和文档版本号，可直接丢弃切剧本后的迟到消息。跳转到某句对白时，Preview 只还原当时的背景、立绘和循环 BGM，不会重播途经的一次性语音和音效。

## 剧本扩展的取舍

Ren’Py 允许在剧本里直接跑 [Python 语句](https://www.renpy.org/doc/html/python.html)，扩展很自由，但写自定义对象时得自己处理[存档序列化与回滚](https://www.renpy.org/doc/html/save_load_rollback.html)。

Kēne 把可编辑、可执行、可存档的行为全部收口在显式的剧本动作上。给现有语句加参数，Loader 类型检查和 Inspector 字段列表都能自动覆盖；新增演出类型则需要引擎侧同时补齐表示、执行、渲染和恢复逻辑。剧本自由度比嵌脚本语言低，但同一句脚本在文本、Blocks 和运行时里语义完全一致。相关参考：[Eiyashou 语法](/reference/eiyashou/syntax)、[Kēne 开发与发布](/reference/keine)、[0.16.0 性能实测](/blog/keine-benchmarks)。
