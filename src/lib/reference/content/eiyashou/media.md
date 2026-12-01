---
title: 音效、视频、粒子
group: 用例
order: 9
---

一声门响、持续的雨声都用 `se`。循环音效要写 `loop: true` 并给实例一个 `id`。音乐用 `bgm`，停止音乐用 `bgm(none)`。视频默认全屏，需要在场景里叠播时用 `mixed`。

```shou
bgm(theme, volume: 0.7, fade: 500ms, loop: true),
se(bell, id: bell_once, volume: 0.8, fade: 100ms, fade_out: 200ms),
se(rain, id: rain_loop, loop: true, volume: 0.4, fade: 200ms),
se.stop(bell_once, fade: 100ms),
se.stop(rain_loop, fade: 300ms),
vocal.play(rin_hello, volume: 0.8),
vocal.stop(),
video.play(op, opening, loop: false, muted: false, alpha: 1, skippable: true, wait: true, mode: fullscreen),
video.stop(op, fade: 300ms),
bgm(none, fade: 500ms)
```

`video(opening)` 是全屏、播一遍、等结束的简写。`se` 默认只播一次，就算给了 `id` 也是如此。用 `se.stop(id)` 停一项声音。`se.stop(*, fade: 300ms)` 淡出所有音效，`se.stop(rain_loop, fade: 300ms)` 只淡出并停止那场雨。省略 `fade` 或写 `0ms` 会立即停。`video.stop(*)` 停全部视频，粒子可以按实例关，也可以清空图层。

```shou
video(opening, skippable: true),
se.stop(rain_loop, fade: 300ms),
se.stop(*, fade: 300ms)
```

```shou
particle.show(snow, LIGHT_SNOW, texture: snow_texture, count: 120, wind: -4,
  fade_in: 200ms, size: 12, speed: 100, alpha: 0.7, spin: 20, drift: 10,
  drag: 0.2, color: rgba(1, 0.95, 0.9, 1)),
particle.hide(snow, duration: 300ms),
particle.layers.clear()
```

## 音效包络与替换

声音开始命令里的 `fade` 是淡入，停止命令里的是淡出。等素材加载和暂停的时间都不算进淡入。单次音效的 `fade_out` 从自然末尾往前算，声音还是播到结尾。淡出比声音还长时会覆盖全段。正式 Opus 有可用的时长元数据，开发用的兼容解码如果拿不到时长，会提示并沿用原播放。

`fade_out` 用在会自然结束的单次 `se`，循环声要在停止时淡出。用同一个 ID 换一段循环音效时，先等新的声音能播，再按新命令的 `fade` 交叉淡变。暂停期间换音效会先留着旧声，显式停止则把还在等的实例一起清掉。同一帧内先停再播时，仍照剧本里写的顺序执行。

```shou
se(rain, id: ambience, loop: true, volume: 0.3, fade: 1s),
wait(2s),
se(rain, id: ambience, loop: true, volume: 0.6, fade: 500ms),
wait(1s),
se.stop(*, fade: 1s),
se(bell, fade_out: 200ms)
```
