---
title: 工程清单与迁移映射
group: 工程
order: 16
date: 2026-12-03
---

## 入口与清单路径

根目录 `config.yaml` 里配 `adapter.script: keine` 后，原生适配器按配置加载清单、扫描所有 `.shou`，并从入口场景启动。

| 字段                | 默认值            | 说明                               |
| ------------------- | ----------------- | ---------------------------------- |
| `script.version`    | `2`               | 当前原生语法固定为版本 2           |
| `script.entry`      | `start`           | 入口场景 ID                        |
| `script.assets`     | `assets.yaml`     | 自定义素材清单路径                 |
| `script.characters` | `characters.yaml` | 自定义角色清单路径                 |
| `script.objects`    | 无                | 迁移工程保留旧舞台对象 ID 映射时填 |

`project.id` 决定发行版用户数据目录，发布后不要改；应用 ID 与图标配置见 [Kēne 正式打包](/reference/keine/bundle)。

## 素材与角色分离

素材和角色分表登记：同一角色可配多张图，同一张图也可给多个舞台实例用。`rin: "你好。"` 查 `characters.yaml` 里的 `rin`，`sprite(rin, rin_smile)` 查 `assets.yaml` 的 `figures.rin_smile`。完整格式见[资源与人物](/reference/eiyashou/resources)。

## 全局排版与播放默认值

字号和立绘偏移按 1920×1080 设计空间计，对话框高度和边距按视口百分比计。下面的配置设为全局默认，剧本里可局部覆盖：

```yaml
layout:
  textbox_height: 24
  textbox_dodge_left: 12
fonts:
  dialogue_size: 46
styles:
  textbox_alpha: 0.78
  typewriter_speed: 40
  auto_delay: 2
```

| 字段                                                                            | 默认值       | 单位 / 说明                                   |
| ------------------------------------------------------------------------------- | ------------ | --------------------------------------------- |
| `layout.anchor_offset`、`sprite_height`、`sprite_y_offset`                      | 30、825、0   | 设计像素；立绘基线偏移正数向上                |
| `layout.textbox_left`、`textbox_dodge_left`、`textbox_bottom`、`textbox_height` | 0、10、1、22 | 视口百分比；显示头像时用 `textbox_dodge_left` |
| `fonts.speaker_size`、`fonts.dialogue_size`                                     | 39、43       | 设计像素                                      |
| `styles.textbox_alpha`                                                          | 0.72         | 不透明度，0–1                                 |
| `styles.typewriter_speed`、`styles.auto_delay`                                  | 45、2        | 每秒字数 / 自动推进等待秒数                   |
| `layout.environment_light`                                                      | 1            | 背景对普通立绘的染色强度，0–1                 |

## Editor 预设与补全

角色预设存在 `characters.yaml`。在 Characters 面板点 Show 会按当前预设插入 `sprite` 语句；Change、Blink、Talk 均作用于已显示的同一舞台 ID，改预设只影响之后插入的语句。

Text、Blocks 和 Inspector 共用同一份源码。Text 里按 `Ctrl+Space` 或 `Alt+/`（macOS 为 `Option+/`）唤起补全，`Enter` 插入、`Esc` 关闭（中文输入法需先确认上屏）。多帧表情用预设插入时默认 10 fps，手写 `sprite.sequence` 省略 `fps` 时默认 12 fps。

## 旧对象 ID 映射

迁移工程里若旧舞台对象叫 `character-layer:hero`，想在原生脚本里简写为 `hero`，可在 `config.yaml` 指定 `script.objects: objects.yaml`，分别登记单对象与前缀映射：

```yaml
objects:
  hero: 'character-layer:hero'
prefixes:
  cast_: 'character-layer:'
```

编译期各解析一次：`hide(hero)` 走单对象表，`hide(cast_*)` 走前缀表。键须以 ASCII 字母或下划线开头（后续可含数字），表内目标非空且唯一。资源名、变量名和场景 ID 不受该表影响。
