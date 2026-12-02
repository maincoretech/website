---
title: 语句 · 音视频与粒子
group: 语句参考
order: 14
date: 2026-12-03
---

<h2 id="bgm"><code>bgm</code></h2>

播放 `bgm` 清单中的音乐。默认 `volume: 1`、`fade: 0ms`、`loop: true`。换曲时 `bgm(theme, fade: 500ms)` 让新旧曲交叉淡变，`bgm(none, fade: 500ms)` 淡出并停止。

<h2 id="se"><code>se</code></h2>

播放 `se` 清单中的音效。一次性的 `se(bell)` 会播到素材末尾。带上 `id` 后可以提前停止它。循环音效必须显式提供实例 ID，例如 `se(rain, id: rain_loop, loop: true)`。

| 参数         | 默认        | 用途                                                           |
| ------------ | ----------- | -------------------------------------------------------------- |
| `volume`     | 1           | 0–1 的音量。                                                   |
| `id`、`loop` | 无、`false` | 命名一个实例，或让它循环播放。                                 |
| `fade`       | 0ms         | 声音准备好以后淡入。同 ID 循环音效换源时用于交叉淡变。         |
| `fade_out`   | 0ms         | 单次音效在自然结尾前的淡出时长。循环音效在停止命令里指定淡出。 |

<h2 id="se.stop"><code>se.stop</code></h2>

停止指定实例 `se.stop(rain_loop)`，或以 `se.stop(*, fade: 300ms)` 淡出全部音效。通配符包含单次与循环音效。音乐和语音由各自的命令停止。

<h2 id="vocal.play"><code>vocal.play</code> / <code>vocal.stop</code></h2>

单独播放语音时用 `vocal.play(rin_hello, volume: 0.8)`，停止时用 `vocal.stop()`。语音恰好对应某句对白时，可直接把 `voices` 素材 ID 放在台词后。[对白用例](/reference/eiyashou/dialogue)

<h2 id="video"><code>video</code></h2>

`video(opening)` 全屏播放一次，结束或被跳过后才继续剧本。默认允许跳过，`skippable: false` 可禁用。循环与叠加播放使用下一条命令。

<h2 id="video.play"><code>video.play</code></h2>

以实例 ID 播放视频，例如 `video.play(op, opening, mode: mixed, loop: true)`。第一个参数是实例名，第二个是 `videos` 素材 ID。

| 字段             | 默认                     | 用途                                                             |
| ---------------- | ------------------------ | ---------------------------------------------------------------- |
| `mode`           | `fullscreen`             | `mixed` 把视频叠入场景。                                         |
| `muted`、`alpha` | `false`、1               | 静音和不透明度，透明度为 0–1。                                   |
| `loop`、`wait`   | 非循环时等待，循环时继续 | 非循环也支持 `wait: false`。循环与 `wait: true` 同时给出会报错。 |
| `skippable`      | `true`                   | 允许玩家跳过。                                                   |

<h2 id="video.stop"><code>video.stop</code></h2>

`video.stop(op, fade: 300ms)` 停止一个视频实例，`video.stop(*)` 停止全部视频。

<h2 id="particle.show"><code>particle.show</code></h2>

用 `particle.show(snow, LIGHT_SNOW)` 创建名为 `snow` 的发射器。第二个参数是预设。`texture` 另填 `particles` 清单中的素材 ID。

| 字段                        | 含义                                                                  |
| --------------------------- | --------------------------------------------------------------------- |
| `count`                     | 0 使用预设密度。脚本接受 0–65535，每个发射器实际最多绘制 256 个粒子。 |
| `size`、`speed`             | 设计像素、像素/秒。大小须为正，速度可为 0。                           |
| `wind`、`gravity`           | 覆盖预设的风力和重力。`wind: 0` 令雨雪垂直落下。                      |
| `spin`、`drift`、`drag`     | 每秒旋转角度、横向摆动幅度、阻力。后两者为非负数。                    |
| `alpha`、`color`、`fade_in` | 0–1 的透明度、RGBA 颜色和淡入时间。                                   |

<h2 id="particle.hide"><code>particle.hide</code></h2>

关闭一个发射器 `particle.hide(snow, duration: 300ms)`，或用 `particle.hide(*)` 关闭全部。

<h2 id="particle.layers.clear"><code>particle.layers.clear</code></h2>

`particle.layers.clear()` 清空粒子图层，适合在切换整组演出时使用。

## 补充说明

可直接使用的预设有 `LIGHT_SNOW`、`MODERATE_SNOW`、`HEAVY_SNOW`、`LIGHT_RAIN`、`MODERATE_RAIN`、`HEAVY_RAIN`、`FIREFLY` 和 `FALLEN_LEAVES`。雨雪预设包含缓慢变化的阵风，显式指定 `wind` 后改用固定横向风速。在时间轴中按节拍启动粒子时，允许的参数见 [event.particle](/reference/eiyashou/camera#event.particle)。
