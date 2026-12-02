---
title: 从旧写法更新到 v2
group: 工程
order: 17
date: 2026-12-03
---

## v1 与 v2 写法对照

原生工程按场景修改 `.shou` 文件，再执行 `cargo validate`。v2 将位置、布局和组合效果写成分组值，也合并了几个旧命令。`script.version` 可以省略或显式写 2。

| 旧写法                                                        | v2 写法                                                                         |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `transform_x: 20`、`transform_scale_x: 1.1`                   | 创建时直接写 `x: 20`、`scale_x: 1.1`                                            |
| `sprite.offset(id, x: 20, duration: 300ms)`                   | `sprite.transform(id, x: 20, duration: 300ms)`                                  |
| `sprite.filter(id, brightness: 0.7)`                          | `sprite.transform(id, brightness: 0.7)`                                         |
| `sprite.sequence.timed(id) { frame(asset, duration: 100ms) }` | `sprite.sequence(id) { frame(asset, duration: 100ms) }`                         |
| `se.loop(rain_loop, rain, fade: 200ms)`                       | `se(rain, id: rain_loop, loop: true, fade: 200ms)`                              |
| `camera.effect.v2(all, ...)`                                  | `camera.effect(all, ...)`；只写要修改的字段                                     |
| `input.simple(name, title: "名字", button: "确定")`           | `let name = ""` 后接 `input.request(name, title: "名字", confirm_text: "确定")` |
| `position: right, anchor_offset: 500, y: 20`                  | `position: right(x: 500, y: 20)`；顶层 y 现在是变换偏移                         |
| `layout: viewport_height, layout_height: 0.85`                | `layout: viewport(height: 0.85)`                                                |
| `layout: scene, layout_fit: cover, ...`                       | `layout: scene(fit: cover, ...)`                                                |
| `layout: composite, layout_canvas_width: ..., ...`            | `layout: composite(canvas: size(...), rect: rect(...), height: ...)`            |

## 更新已有的 .shou 剧本

| 原写法                         | 改法                                                      |
| ------------------------------ | --------------------------------------------------------- |
| 其他场景也读写的 `let`         | 改成 `public let`，确保访问前已执行声明                   |
| `se(none, fade: 300ms)`        | 用 `se.stop(*, fade: 300ms)`。只停一个实例时传原来的 `id` |
| 循环视频显式写 `wait: true`    | 保留 `loop: true`，去掉 `wait: true`                      |
| 显式角色后带 `inherit_speaker` | 指定角色时去掉继承选项。需要沿用前句角色时省略角色名      |
| 输入框或确认框写入未声明的变量 | 在命令前声明并初始化变量。确认框用 `let accepted = false` |
| `gallery.unlock(...)`          | 改为 `extra.unlock(...)`，沿用原参数                      |

## 迁移旧引擎工程

从 LetsGal 或 WebGAL 的作者工程迁移时，在 Kēne 仓库根目录运行以下命令。新目录的父目录须已存在，目标路径本身须尚未创建。

```sh
cargo migrate /path/to/old-project /path/to/new-project
cargo validate /path/to/new-project
cargo dev /path/to/new-project
```

`cargo migrate` 是仓库提供的 publisher-feature alias。它把适配器能够无损表达的非原生作者工程转成 Eiyashou v2。迁移器读取源工程，将生成物写到源目录外的新目录。已有的原生剧本可按上面的表直接更新；发行包里是编译产物，编辑时需要找回作者源码。

迁移会生成 `config.yaml`、`assets.yaml`、`characters.yaml`、`objects.yaml`、`scripts/` 和引用资源副本。剧本按源文件分组并保留控制流，适配器生成的入口或调度可以放在入口脚本。先在临时目录生成并校验，成功后才放到目标。遇到无法无损表达的命令会报错。资源复制后保持原格式，正式发行前再转 WebP 和 Opus，并验证实际媒体。

LetsGal v2 的 `characters.json` 用画布百分比记中心锚点的 `left` 和 `top`。迁移时，水平位置换成 `center(x: ...)`，垂直方向换成 Kēne 自下而上的偏移，再按表情、角色、全局高度的优先级扣掉半高。显示、更新和序列走同一换算，distance 缩放保留中心。v2 非中心锚点会报错。无版本的旧基线继续走旧规则，场景层则按自己的布局换算。

### 哪些地方要复查

- **脚本流转**。按原文件拆出的场景保留原有调用关系，另查会提前跳转、等待输入或返回的分支。
- **对白续写**。WebGAL 中同一说话人的相邻无配音续写迁移成一句，原来的手动推进点用 `[wait]` 保留。中间换人或出现语音时，检查每句的推进时机。
- **宿主扩展**。LetsGal 自定义扩展函数、音频驱动口型和未支持的高级粒子参数需要逐项改写。可在目标工程里先用一段独立场景对照原演出，再接回主线。

## 常见错误

| 错误写法                                                         | 应改为                                                | 原因                           |
| ---------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------ |
| `return()`                                                       | `return`                                              | 返回是控制语句，不是带括号命令 |
| `let items = []`                                                 | `let items = list(string)`                            | 空列表必须说明元素类型         |
| `if (score > 0 and ready)`                                       | `if ((score > 0) and ready)`                          | 比较和逻辑运算混用时显式分组   |
| `background(none, x: 10)`                                        | `background(none)`                                    | 清背景不能再设置初始变换       |
| `video(opening, loop: true)`                                     | `video.play(op, opening, loop: true)`                 | 简写视频固定非循环             |
| `camera.effect.v2(scene, speed_lines_intensity: 1)`              | `camera.effect(scene, speed_lines_intensity: 1)`      | 旧命令已删除，新命令是稀疏更新 |
| `sprite(id, asset, layout: viewport_height)`                     | `sprite(id, asset, layout: viewport(height: 0.8))`    | 布局采用分组值                 |
| `sprite(id, asset, scale: 1.2, scale_x: 1)`                      | 只选整体 scale 或独立两轴                             | 两种缩放写法不能混用           |
| `sprite.transform(id, brightness: 0.7, duration: 300ms)`         | 去掉 duration，或同时提供要补间的变换                 | 纯颜色/光照更新即时应用        |
| `sprite.sequence(id, fps: 12) { frame(asset, duration: 100ms) }` | 去掉 fps，所有帧写 duration                           | 序列计时不能混用               |
| `sprite.sequence(id, mode: talk, loop: true)`                    | 删除 loop，提供 speaker 和至少两帧                    | 动态模式自行控制播放           |
| `se.loop(effect_id, rain)`                                       | `se(rain, id: effect_id, loop: true)`                 | 旧循环命令已删除               |
| `se(rain, loop: true)`                                           | `se(rain, id: ambience, loop: true)`                  | 循环音效必须有实例 ID          |
| `se(rain, id: ambience, loop: true, fade_out: 1s)`               | 播放时删除 fade_out；用 `se.stop(ambience, fade: 1s)` | 自然尾部包络仅用于单次音效     |
| `se(bell, fade: 200)`                                            | `se(bell, fade: 200ms)`                               | 时长必须有单位且不得为负       |
