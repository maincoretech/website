---
title: Kēne 的架构
date: 2026-10-14
author: maincore
description: 一句对白怎样从源文件走到屏幕，玩家在演出中存档、作者在预览中改词时，各层分别负责什么。
priority: 4
titleEn: 'Kēne Architecture'
descriptionEn: 'How Kēne shares one script between its editor, preview process, and game runtime.'
---

Kēne 有三层直接参与剧本执行。Loader 把 Eiyashou 源文件编译成带类型的 `Program`。Core 执行其中的动作，把当前位置、变量以及正在等待的事件留在 `State` 里。Engine 接上窗口、输入、声音和渲染。编辑器复用 Loader 对剧本的理解，真正的预览交给一个独立的 Engine 进程。这篇讨论的是 0.16.0 的实现。[源码导航](/reference/keine/source)

## 一句对白要等多久？

玩家看到一句对白时，屏幕上可能还在打字，立绘在移动，配音也在播。Core 只需知道剧情已经停在这句对白上，以及满足什么条件可以继续。Engine 处理玩家的确认输入或演出完成事件，再让 Core 推进。于是等待同一次点击的时候，正在动的画面可以继续刷新，完全静止的窗口则可以等输入或下一个定时事件唤醒。音频设备仍然有自己的输出时钟。[执行与调度](https://github.com/maincoretech/keine/blob/83b00c2091bb447f40bf8d262cc94165b52346df/dev/docs/architecture.md)

这个拆法给查错留了一条很短的路径。要查选项为什么跳错场景，可以把同一份 `Program` 交给 Core，输入选择并检查下一步状态，连窗口也不用创建。如果执行位置正确，画面却还停在上一幕，再去追 Engine 的资源加载和绘制。[Core 的执行实现](https://github.com/maincoretech/keine/blob/83b00c2091bb447f40bf8d262cc94165b52346df/crates/core/src/runtime/step.rs)

## 演出做到一半，存在哪里？

有些状态容易保存，比如玩家选了哪个选项。有些状态只在当前进程里有意义，比如一次过渡演出正在使用的渲染资源。Kēne 在进入这类演出前保留最近一个可以恢复的动作边界。玩家中途点保存时，如果现场无法完整序列化，存档会采用那个边界。读档后从那里重新进入演出，因此玩家有时会再看到刚才的过渡。[存档设计](https://github.com/maincoretech/keine/blob/83b00c2091bb447f40bf8d262cc94165b52346df/dev/docs/architecture.md#持久化)

存档还要和编译后的剧本指纹匹配。这保证动作位置仍然指向同一份程序，也意味着修改剧本后，旧存档可能无法继续。已读记录、鉴赏解锁和设置另外保存。读一个早期槽位可以重走那段剧情，同时保有后来解锁的内容。

## 在 Blocks 里改词，Text 会看到什么？

Text、Blocks 和 Inspector 操作同一份 `.shou` 源文档。在 Blocks 里改一句话，编辑器找到对应的源码范围，只替换那一段，附近的注释和空白都能留下。无法识别的语法可以原样显示并保留。补全和参数面板共用 Loader 的字段定义，新增参数时，两处都能读到同一个名字。[编辑器的单一源码设计](https://github.com/maincoretech/keine/blob/83b00c2091bb447f40bf8d262cc94165b52346df/dev/docs/editor.md#单一源码)

预览也能读到还没保存的修改。编辑器把文档快照与后续修改发给 Preview，Preview 把当前执行位置发回来。消息带有会话和文档修订信息，换了一段剧本再预览，迟到的旧消息便有据可查。定位到某句对白时，预览需要还原那一刻应当存在的背景、立绘和循环音乐。途经的每条语音和每声脚步都重播一遍，反而听不清作者刚改的那句。[预览协议](https://github.com/maincoretech/keine/tree/83b00c2091bb447f40bf8d262cc94165b52346df/crates/authoring)

## 剧本语言把扩展留在哪一层？

Ren’Py 允许作者在剧本内直接执行 Python，既可设置变量，也可定义新的显示对象。引擎会随存档保存一部分 Python 状态，写扩展时还要考虑对象能否保存、回滚时怎样恢复。[Ren’Py 的 Python 语句](https://www.renpy.org/doc/html/python.html) · [存档与回滚](https://www.renpy.org/doc/html/save_load_rollback.html)

Kēne 让可编辑、可执行、可保存的行为都落在明确的剧本动作上。给现有语句补一个参数，Loader 可以检查其类型，Inspector 可以列出字段。如果要增加一种全新的演出，引擎开发者就得同时考虑动作的表示、执行、绘制和恢复。作者可直接扩展的空间小一些，换来的是同一句剧本在文本、图形编辑和实际运行中都有确定的解释。[Eiyashou 语法](/reference/eiyashou/syntax) · [Kēne 开发与发布](/reference/keine) · [0.16.0 实测](/blog/keine-benchmarks)
