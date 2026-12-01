---
title: 语句 · 音视频与粒子
group: 语句参考
order: 14
---

<h2 id="bgm"><code>bgm</code></h2>

播放、换曲或停止 BGM。

**写法** `bgm(theme)` / `bgm(none)`

**参数** `volume`、`fade`、`loop`；默认音量 1、淡变 0ms、循环 true

<h2 id="se"><code>se</code></h2>

播放单次音效。

**写法** `se(bell)`

**参数** `volume`、`id`、`loop`、`fade`、`fade_out`；默认音量 1、非循环、淡变 0ms

开始带实例 ID 的循环音效。

**写法** `se(rain, id: rain_loop, loop: true)`

**参数** `volume`、`fade`；必须有 `id`，不能提供 `fade_out`

<h2 id="se.stop"><code>se.stop</code></h2>

按 ID 停止 / 停止全部单次与循环音效。

**写法** `se.stop(rain_loop)` / `se.stop(*)`

**参数** `fade`；全局停止也接受淡出

<h2 id="vocal.play"><code>vocal.play</code> / <code>vocal.stop</code></h2>

播放或停止语音。

**写法** `vocal.play(rin_hello)` / `vocal.stop()`

**参数** `volume` 仅用于 `vocal.play`

<h2 id="video"><code>video</code></h2>

全屏非循环视频，等待播放结束或跳过。

**写法** `video(opening)`

**参数** `skippable`；不接受 `loop`、`wait`

<h2 id="video.play"><code>video.play</code></h2>

控制视频实例。

**写法** `video.play(op, opening)`

**参数** `loop`、`muted`、`alpha`、`skippable`、`wait`、`mode`

<h2 id="video.stop"><code>video.stop</code></h2>

停止单个或全部视频。

**写法** `video.stop(op)` / `video.stop(*)`

**参数** `fade`

<h2 id="particle.show"><code>particle.show</code></h2>

显示粒子实例与预设。

**写法** `particle.show(snow, LIGHT_SNOW)`

**参数** `texture`、`count`、`wind`、`gravity`、`fade_in`、`size`、`speed`、`alpha`、`spin`、`drift`、`drag`、`color`

<h2 id="particle.hide"><code>particle.hide</code></h2>

隐藏单个或全部粒子。

**写法** `particle.hide(snow)` / `particle.hide(*)`

**参数** `duration`

<h2 id="particle.layers.clear"><code>particle.layers.clear</code></h2>

清空粒子图层。

**写法** `particle.layers.clear()`

**参数** 无

## 补充说明

音量和 `video.play` 的 `alpha` 都在 0–1 之间。视频默认 `fullscreen`，也可选 `mixed`。默认值是 `loop: false`、`muted: false`、`alpha: 1`、`skippable: true`。非循环默认 `wait: true`，循环默认 `wait: false`。`loop: true` 和 `wait: true` 同用会报错。`skippable` 决定玩家能不能跳过。

`particle.show` 的 `count` 能填 0–65535 的整数。写 0 用预设密度，实际渲染时每个发射器最多 256 个粒子。`texture` 从 `assets.yaml` 的 `particles` 里选。明确命名的内建预设有 `LIGHT_SNOW`、`MODERATE_SNOW`、`HEAVY_SNOW`、`LIGHT_RAIN`、`MODERATE_RAIN`、`HEAVY_RAIN`、`FIREFLY` 和 `FALLEN_LEAVES`。预设名称和纹理 ID 分别传。其他名字按雪、雨、萤火或叶片等关键词匹配，没匹配上就用环境粒子。

| 粒子字段          | 单位或约束             |
| ----------------- | ---------------------- |
| `size`            | 设计像素，必须大于 0   |
| `speed`           | 像素/秒，不得为负      |
| `alpha`           | 0–1                    |
| `spin`            | 度/秒                  |
| `drift`           | 横向摆动幅度，不得为负 |
| `drag`            | 阻力，不得为负         |
| `color`           | `rgba(r, g, b, a)`     |
| `wind`、`gravity` | 数值风力与重力覆盖     |

省略字段时沿用预设，大小和速度也会保留远近层的差异。雨雪默认有低频阵风。指定 `wind` 后改用固定横向速度，关掉阵风和风速散布。只想垂直落下就写 `wind: 0`。雪用 `drift` 调摆动，配合旋转和翻面区分远近。雨丝方向跟随实际速度。雨雪预设把重力和阻力设为 0，想让它加速或减速，再写 `gravity` 或 `drag`。这些字段用在 `particle.show`，时间轴里的 `event.particle` 仍按自己的表填。

```shou
se.stop(*, fade: 300ms),
video.play(op_overlay, opening, loop: true, muted: true, alpha: 0.5, skippable: false, wait: false, mode: mixed),
video.stop(*, fade: 200ms),
particle.show(snow_front, snow, texture: snow_texture, count: 80, wind: -4, gravity: 2, fade_in: 200ms),
particle.hide(*, duration: 300ms)
```
