---
title: Eiyashou v2.0
description: Kēne 的剧本语言。按任务查找语句、资源清单、场景示例和错误处理。
date: 2026-12-03
---

Eiyashou 用 UTF-8 `.shou` 文件编写剧情，按场景 ID 组织，可自由拆文件；台词通过角色 ID 关联说话者，画面与音频通过素材 ID 引用资源清单。本参考对应 Kēne 0.17.2 的 `script.version: 2`（源码手册见 [language.md](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/language.md)）。

## 查阅入口

入门先看[第一个工程](/reference/eiyashou/start)的四个最小文件；接入素材与人物看[资源与人物](/reference/eiyashou/resources)；改入口、布局和字号看[工程清单](/reference/eiyashou/project)。

| 需求                           | 示例                                                                               | 语句参考                                     |
| ------------------------------ | ---------------------------------------------------------------------------------- | -------------------------------------------- |
| 对白、字幕、选项、分支跳转     | [对白与文字](/reference/eiyashou/dialogue)、[变量与分支](/reference/eiyashou/flow) | [流程与文字](/reference/eiyashou/text)       |
| 立绘进出场、换表情、说话者聚焦 | [背景与立绘](/reference/eiyashou/staging)                                          | [背景与人物](/reference/eiyashou/sprites)    |
| 推镜、遮罩、多轨道时间轴       | [镜头与遮罩](/reference/eiyashou/effects)、[时间轴](/reference/eiyashou/animation) | [镜头与舞台](/reference/eiyashou/camera)     |
| 音乐、音效、视频和粒子         | [音视频用例](/reference/eiyashou/media)                                            | [音视频与粒子](/reference/eiyashou/playback) |
| 输入、确认框、解锁鉴赏、预加载 | [输入与界面](/reference/eiyashou/interface)                                        | [输入、界面与资源](/reference/eiyashou/ui)   |

旧剧本升级看[写法对照](/reference/eiyashou/migration)，工程报错或分支异常查[限制与校验](/reference/eiyashou/validation)。
