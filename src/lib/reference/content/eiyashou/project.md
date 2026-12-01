---
title: 工程清单与迁移映射
group: 工程
order: 16
---

## 资源与人物清单

`assets.yaml` 按用途分组，组名是 `backgrounds`、`figures`、`voices`、`bgm`、`se`、`videos`、`particles`、`luts`。每项可以直接写工程相对路径，也可以写 `{ path: ..., tags: [...] }`。`characters.yaml` 里每人必填 `name`，还可写 `color`（`#RRGGBB`）、`avatar` 和 `expressions`。人物、素材和对象各有自己的 ID，剧本中要引用图片时写清单的键。

## Editor 中的人物与源码

在 Editor 的 Characters 里，可以从资源选择或批量导入头像和表情，再给人物维护固定 ID、显示姓名和颜色。选好插入位置，Show 会写入 `sprite`。Change、Blink、Talk 要操作已经放上舞台的实例，先 Show，再用同一舞台 ID。Insert avatar 则显式插入头像命令。按钮生成的动态序列默认 10 fps、Blink 间隔默认 3s，解析器处理手写脚本时的默认帧率仍为 12 fps。

换预设时，已经写过的剧本保持原样。图只留在预设里、从没在剧本用过，也不会自动进入发行白名单。人物编辑可以撤销，用 Ctrl+S 保存。界面定位不到的非标准 YAML 可以直接在源文件里改。

Text、Blocks 和 Inspector 都编辑同一份源文件。弹出补全菜单后，用方向键选、Enter 接受、Esc 关。也可按 Ctrl+Space 或 Alt+/ 手动打开，macOS 为 Option+/。灰色行内补全用 Right 接受，IME 先确认文字才会查补全结果。编辑完可以按保存、校验、Preview、关掉重开走一遍，核对刚才的改动确实写进去了。

## 旧对象 ID 映射

新原生工程通常用不到 `objects.yaml`。从别的引擎迁移，确实需要把作者 ID 映射回旧对象 ID 时，再在 `config.yaml` 的 `script` 下加 `objects: objects.yaml`，然后填写映射。

```yaml
objects:
  rin_stage: original_character
prefixes:
  rin_: 'character-layer:'
```

`objects` 改的是单个对象 ID，`prefixes` 处理 `hide(rin_*)` 一类前缀。加载时解析一次，未登记的 ID 照旧。映射键用裸 ID，目标必填且在同一张表里不能重复。资源 ID、变量名、场景名和对白文本都按原值读。
