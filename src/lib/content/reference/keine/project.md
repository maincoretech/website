---
title: 工程与迁移
group: 开发
order: 3
date: 2026-12-03
---

## 工程结构与编辑器

打开包含 `config.yaml` 的目录即可加载工程；新建可在欢迎页点 **New project**。Text、Blocks、Inspector 共改同一份 `.shou` 文件，保存时自动格式化并校验磁盘版本，有外部改动冲突会先要求处理再写回。

| 位置                    | 管什么                                                    |
| ----------------------- | --------------------------------------------------------- |
| `config.yaml`           | 工程身份与入口场景；已发布游戏的 `project.id` 不要改      |
| Explorer 里的 `.shou`   | 剧本与对白；`⌘/Ctrl+P` 搜文件，加 `@` 搜场景              |
| Assets 与 `assets.yaml` | 资源 ID、文件、类型与标签；支持按 ID 改引用和反查脚本位置 |
| Characters 与角色清单   | 角色及显示预设；选差分时由 Editor 写入站位、尺寸和转场    |

配置字段和语法示例见 [Eiyashou 工程参考](/reference/eiyashou/project) 与[基础语法](/reference/eiyashou/syntax)。

## 资源导入与状态

Assets 面板里 **Missing** 是清单登记了但磁盘缺文件，**Unused** 是有文件但脚本没引用，**Unmapped** 是选 Keep files 移出映射后留下的文件。遇到「预览能播但打包失败」，先核对清单路径和真实文件编码是否符合发行格式要求。

导入默认把图片转成 WebP、独立音频转成 Ogg Opus（音视频转码依赖 `ffmpeg`），批量转换旧素材点 **Convert all**。面板里的体积估算只算已登记素材，最终包体还会包含 Engine、编译剧本、运行库和索引。

## 迁移旧工程

兼容工程可先跑 `cargo validate` 看诊断。转成原生源码时指定一个不存在的输出目录，转换在临时目录完成并校验通过后才落盘：

```sh
cargo migrate /path/to/old-game /path/to/new-game
cargo validate /path/to/new-game
```

LetsGal 迁移按原文件组织场景和素材，重点核对跨章跳转、循环条件、镜头时间轴、对白和音画衔接，未知宿主扩展需改写为原生脚本。WebGAL 适配器只覆盖冻结的命令子集，CSS / React 模板或自定义 JS 要另行处理。详细对照见[迁移参考](/reference/eiyashou/migration)和[兼容范围说明](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/compatibility.md)。
