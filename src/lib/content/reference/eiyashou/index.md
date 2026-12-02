---
title: Eiyashou v2.0
description: Kēne 的剧本语言。按任务查找语句、资源清单、场景示例和错误处理。
date: 2026-12-03
---

Eiyashou 用 UTF-8 的 `.shou` 文件写剧情。每段剧情有一个场景 ID，文件可以按章节拆分。台词通过人物 ID 找到说话者，背景、语音和音乐通过素材 ID 找到工程里的文件。这份参考对应 Kēne 0.17.2 的 `script.version: 2`。[引擎语言手册](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/language.md)

## 从这里开始

[第一个工程](/reference/eiyashou/start) 给出可以直接校验的四个文件。为已有剧本接入图片、语音或人物时，查[资源与人物](/reference/eiyashou/resources)。调整入口、界面布局、字号和打字速度时，查[工程清单](/reference/eiyashou/project)。

| 要写的内容                          | 连贯示例                                                                           | 语句及参数                                   |
| ----------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------- |
| 对白、字幕、选项、分支跳转          | [对白与文字](/reference/eiyashou/dialogue)、[变量与分支](/reference/eiyashou/flow) | [流程与文字](/reference/eiyashou/text)       |
| 立绘进出场、换表情、说话者聚焦      | [背景与立绘](/reference/eiyashou/staging)                                          | [背景与人物](/reference/eiyashou/sprites)    |
| 推镜、遮罩、多个轨道同时播放        | [镜头与遮罩](/reference/eiyashou/effects)、[时间轴](/reference/eiyashou/animation) | [镜头与舞台](/reference/eiyashou/camera)     |
| 音乐、雨声、视频和粒子              | [音视频用例](/reference/eiyashou/media)                                            | [音视频与粒子](/reference/eiyashou/playback) |
| 输入名字、确认选择、解锁 CG、预加载 | [输入与界面](/reference/eiyashou/interface)                                        | [输入、界面与资源](/reference/eiyashou/ui)   |

旧剧本升级先查[写法对照](/reference/eiyashou/migration)。能打开工程但某个分支走不通时，查[限制与校验](/reference/eiyashou/validation)。
