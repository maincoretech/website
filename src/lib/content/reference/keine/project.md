---
title: 工程与迁移
group: 开发
order: 3
date: 2026-12-03
---

## 工程清单与编辑器

打开包含 `config.yaml` 的目录。新工程可以在欢迎页选择 **New project**，由 Editor 写好第一段对白。Text、Blocks 和 Inspector 共同编辑 `.shou` 源文件。保存时会格式化代码并检查磁盘版本；遇到外部修改时先处理冲突，再写回。

| 想改什么                  | 去哪里                                                            |
| ------------------------- | ----------------------------------------------------------------- |
| 工程身份、入口场景        | `config.yaml`。已发布游戏的 `project.id` 应保持稳定               |
| 剧本和角色对白            | Explorer 中的 `.shou`。按 `⌘/Ctrl+P` 找文件，加 `@` 找场景        |
| 资源 ID、文件、类型、标签 | Assets 和 `assets.yaml`。按 ID 改引用，或点卡片查看具体脚本位置   |
| 人物及其显示预设          | Characters 和角色清单；选差分时由 Editor 写入相应站位、尺寸、转场 |

项目配置与语句例子见 [Eiyashou 工程参考](/reference/eiyashou/project)和[基础语法](/reference/eiyashou/syntax)。

## 导入和估算资源

Assets 中的 **Missing** 指已登记路径缺文件，**Unused** 指资源存在但未找到引用，**Unmapped** 指通过 Keep files 移除映射后保留下来的文件。排查「预览能播，打包失败」时，先看清单路径和真实编码，再看它是否满足发行格式。

图片导入使用 WebP；独立音频转换为 Ogg Opus。音视频转换需要可执行的 FFmpeg，批量转换已有资产可用 **Convert all**。资源估算只统计登记文件，包体还包括 Engine、编译剧本、运行库与索引。

## 迁移旧工程

兼容工程可先运行 `cargo validate` 检查。若要继续编辑，使用一个尚不存在的目标目录，把旧工程转成原生源码。转换会在临时目录完成并校验，成功后才产生目标工程。

```sh
cargo migrate /path/to/old-game /path/to/new-game
cargo validate /path/to/new-game
```

LetsGal 迁移按源文件组织场景与素材。先核对跨章节跳转、循环与条件分支，再核对镜头时间轴、对白、音画衔接。遇到未知的宿主扩展时，需要在原生脚本中重写相应行为。WebGAL 适配器提供冻结的命令子集，CSS/React 模板或任意 JavaScript 需要另作处理。[迁移参考](/reference/eiyashou/migration) · [兼容范围](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/compatibility.md)
