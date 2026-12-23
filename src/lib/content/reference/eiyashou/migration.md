---
title: 从旧写法更新到 v2
group: 工程
order: 17
date: 2026-12-03
---

## v1 → v2 写法对照

v2 把位置、布局和组合效果改成分组值，并合并了若干旧命令；`script.version` 可省略或写 `2`。改完后跑 `cargo validate` 检查：

| 旧写法                                                        | v2 写法                                                                         |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `transform_x: 20`、`transform_scale_x: 1.1`                   | 创建时直接写 `x: 20`、`scale_x: 1.1`                                            |
| `sprite.offset(id, x: 20, duration: 300ms)`                   | `sprite.transform(id, x: 20, duration: 300ms)`                                  |
| `sprite.filter(id, brightness: 0.7)`                          | `sprite.transform(id, brightness: 0.7)`                                         |
| `sprite.sequence.timed(id) { frame(asset, duration: 100ms) }` | `sprite.sequence(id) { frame(asset, duration: 100ms) }`                         |
| `se.loop(rain_loop, rain, fade: 200ms)`                       | `se(rain, id: rain_loop, loop: true, fade: 200ms)`                              |
| `camera.effect.v2(all, ...)`                                  | `camera.effect(all, ...)`，只写要改的字段                                       |
| `input.simple(name, title: "名字", button: "确定")`           | `let name = ""` 后接 `input.request(name, title: "名字", confirm_text: "确定")` |
| `position: right, anchor_offset: 500, y: 20`                  | `position: right(x: 500, y: 20)`，顶层 `y` 现在是变换偏移                       |
| `layout: viewport_height, layout_height: 0.85`                | `layout: viewport(height: 0.85)`                                                |
| `layout: scene, layout_fit: cover, ...`                       | `layout: scene(fit: cover, ...)`                                                |
| `layout: composite, layout_canvas_width: ..., ...`            | `layout: composite(canvas: size(...), rect: rect(...), height: ...)`            |

## 更新已有 `.shou` 剧本

| 原写法                       | 改法                                                    |
| ---------------------------- | ------------------------------------------------------- |
| 跨场景读写的 `let`           | 改为 `public let`，确保读写前已执行声明                 |
| `se(none, fade: 300ms)`      | 改为 `se.stop(*, fade: 300ms)`，停单实例传对应 `id`     |
| 循环视频写 `wait: true`      | 留 `loop: true`，删掉 `wait: true`                      |
| 显式角色带 `inherit_speaker` | 指定角色时删掉该选项；要继承则省略角色名                |
| 输入/确认框写入未声明变量    | 命令前先声明并初始化（确认框用 `let accepted = false`） |
| `gallery.unlock(...)`        | 改为 `extra.unlock(...)`，参数不变                      |

## 迁移旧引擎工程

从 LetsGal 或 WebGAL 源码工程迁移，在 Kēne 仓库根目录执行（目标路径须尚不存在，且父目录已存在）：

```sh
cargo migrate /path/to/old-project /path/to/new-project
cargo validate /path/to/new-project
cargo dev /path/to/new-project
```

`cargo migrate` 把适配器能无损表达的非原生源码工程转成 Eiyashou v2，写出到源目录外的新目录（已有原生剧本按上表直改；发行包里是编译产物，需先拿回作者源码）。

迁移生成 `config.yaml`、`assets.yaml`、`characters.yaml`、`objects.yaml`、`scripts/` 及引用资源副本：在临时目录生成并校验通过后才落盘，遇无法无损表达的命令会直接报错。资源先按原格式复制，正式发行前再转 WebP / Opus 并核验媒体。

LetsGal v2 的 `characters.json` 用画布百分比记中心锚点 `left` / `top`：迁移时横向转成 `center(x: ...)`，纵向转为自下而上偏移并按表情 → 角色 → 全局高度优先级扣半高；显示、更新和序列走同一换算，distance 缩放保持中心，非中心锚点报错。无版本旧基线走旧规则，场景层按各自布局换算。

### 迁移后复查项

- **脚本流转**：按原文件拆出的场景保留调用关系，重点复查提前跳转、等输入和返回的分支。
- **对白续写**：WebGAL 同说话人相邻无配音续写会合并成一句并用 `[wait]` 保留推进点；中间换人或带语音时核对推进时机。
- **宿主扩展**：LetsGal 自定义扩展函数、音频口型和未支持的高级粒子参数需手动重写，建议先建独立测试场景对照原演出再合回主线。

## 常见报错速查

| 错误写法                                                         | 改法                                                  | 原因                       |
| ---------------------------------------------------------------- | ----------------------------------------------------- | -------------------------- |
| `return()`                                                       | `return`                                              | 控制语句不带括号           |
| `let items = []`                                                 | `let items = list(string)`                            | 空列表须指定元素类型       |
| `if (score > 0 and ready)`                                       | `if ((score > 0) and ready)`                          | 比较与逻辑混用须加括号     |
| `background(none, x: 10)`                                        | `background(none)`                                    | 清背景不能带初始变换       |
| `video(opening, loop: true)`                                     | `video.play(op, opening, loop: true)`                 | 简写视频固定非循环         |
| `camera.effect.v2(scene, speed_lines_intensity: 1)`              | `camera.effect(scene, speed_lines_intensity: 1)`      | 旧命令已删，新命令稀疏更新 |
| `sprite(id, asset, layout: viewport_height)`                     | `sprite(id, asset, layout: viewport(height: 0.8))`    | 布局改为分组值             |
| `sprite(id, asset, scale: 1.2, scale_x: 1)`                      | 整体 `scale` 与分轴二选一                             | 两种缩放写法互斥           |
| `sprite.transform(id, brightness: 0.7, duration: 300ms)`         | 去掉 `duration`，或同时带可补间变换                   | 纯颜色/光照更新即时生效    |
| `sprite.sequence(id, fps: 12) { frame(asset, duration: 100ms) }` | 去掉 `fps`，所有帧写 `duration`                       | 两种序列计时互斥           |
| `sprite.sequence(id, mode: talk, loop: true)`                    | 去掉 `loop`，给 `speaker` 和至少两帧                  | 动态模式自行控播放         |
| `se.loop(effect_id, rain)`                                       | `se(rain, id: effect_id, loop: true)`                 | 旧循环命令已删             |
| `se(rain, loop: true)`                                           | `se(rain, id: ambience, loop: true)`                  | 循环音效必填实例 ID        |
| `se(rain, id: ambience, loop: true, fade_out: 1s)`               | 删掉 `fade_out`，停播用 `se.stop(ambience, fade: 1s)` | `fade_out` 仅限单次音效    |
| `se(bell, fade: 200)`                                            | `se(bell, fade: 200ms)`                               | 时长须带单位且非负         |
