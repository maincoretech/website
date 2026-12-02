---
title: 工程清单与迁移映射
group: 工程
order: 16
date: 2026-12-03
---

## 入口与文件位置

在工程根目录的 `config.yaml` 里写入 `adapter.script: keine`。原生适配器从配置中找到三个清单，扫描各个 `.shou` 文件，再按场景 ID 进入故事。

| 字段                | 省略时            | 何时修改                                |
| ------------------- | ----------------- | --------------------------------------- |
| `script.version`    | `2`               | 当前原生语法接受版本 2。                |
| `script.entry`      | `start`           | 入口场景叫 `opening` 时改为 `opening`。 |
| `script.assets`     | `assets.yaml`     | 素材清单改名或移到子目录。              |
| `script.characters` | `characters.yaml` | 角色清单改名或移到子目录。              |
| `script.objects`    | 无                | 移植工程要保留旧舞台对象的标识。        |

`project.id` 标识发行游戏的用户数据。发布后继续沿用同一 ID。正式构建时还要准备应用标识和平台图标，见 [Kēne 打包参考](/reference/keine/bundle)。

## 资源与人物清单

素材和人物分别登记。同一个角色可以用多张图，一张图也能用在多个舞台实例中。写 `rin: "你好。"` 需要在 `characters.yaml` 登记 `rin`，写 `sprite(rin, rin_smile)` 需要在 `assets.yaml` 的 `figures` 下登记 `rin_smile`。素材路径、音量校准和表情预设的完整例子见[资源与人物](/reference/eiyashou/resources)。

## 全工程的排版与播放

字号和立绘偏移按 1920×1080 设计空间填写，对话框高度和边距则填百分数。例如下面的对话框高占视口的 24%，有头像时左边留出 12%。这组值作用于整个工程，局部演出仍可通过剧本修改。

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

| 字段                                                                            | 默认值       | 单位                                            |
| ------------------------------------------------------------------------------- | ------------ | ----------------------------------------------- |
| `layout.anchor_offset`、`sprite_height`、`sprite_y_offset`                      | 30、825、0   | 设计像素。立绘基线偏移为正数时向上。            |
| `layout.textbox_left`、`textbox_dodge_left`、`textbox_bottom`、`textbox_height` | 0、10、1、22 | 视口百分比。有头像时使用 `textbox_dodge_left`。 |
| `fonts.speaker_size`、`fonts.dialogue_size`                                     | 39、43       | 设计像素。                                      |
| `styles.textbox_alpha`                                                          | 0.72         | 不透明度，范围 0–1。                            |
| `styles.typewriter_speed`、`styles.auto_delay`                                  | 45、2        | 每秒字数、自动推进前等待的秒数。                |
| `layout.environment_light`                                                      | 1            | 背景对普通立绘的染色强度，范围 0–1。            |

## Editor 中的人物与源码

人物预设存在 `characters.yaml`。在 Characters 里选中表情并点击 Show，Editor 会把当前预设写成一条能直接阅读的 `sprite` 语句。Change、Blink 和 Talk 都需要一个已经显示的实例，选取与 Show 相同的舞台 ID 即可。预设修改仅影响以后插入的语句。

Text、Blocks 和 Inspector 编辑的是同一份源文件。在 Text 里用 Ctrl+Space 或 Alt+/（macOS 为 Option+/）调出命令与素材候选，Enter 插入，Esc 关闭；中文输入法确认组词后再查询。一个表情登记多帧时，预设插入的序列默认 10 fps，手写 `sprite.sequence` 省略 `fps` 时默认 12 fps。

## 旧对象 ID 映射

例如，迁移来的角色在旧工程叫 `character-layer:hero`。要在新剧本中继续用简短的 `hero` 操作同一实例，可设置 `script.objects: objects.yaml`，再在清单里分别登记单个对象与分组前缀。

```yaml
objects:
  hero: 'character-layer:hero'
prefixes:
  cast_: 'character-layer:'
```

此时 `hide(hero)` 寻址单个对象，`hide(cast_*)` 使用前缀映射。两张表在编译时各解析一次。键以 ASCII 字母或下划线开头，后续可含数字；每张表里的目标须非空且唯一。资源名、变量名和场景 ID 独立于对象表。
