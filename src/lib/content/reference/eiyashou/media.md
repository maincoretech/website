---
title: 音效、视频、粒子
group: 用例
order: 9
date: 2026-12-03
---

## 音乐、音效与语音

背景音乐用 `bgm`，环境声和单次音效用 `se`，角色语音挂在对白后：

```shou
bgm(theme, volume: 0.65, fade: 500ms),
se(rain, id: room_rain, loop: true, volume: 0.35, fade: 1s),
se(bell, fade_out: 150ms),
rin: "有人按门铃。", rin_hello,
se.stop(room_rain, fade: 500ms)
```

`id` 命名播放实例，停止时按实例 ID 操作（`se.stop(*)` 全停）。停音乐用 `bgm(none, fade: 500ms)`，停手动语音用 `vocal.stop()`。

## 淡变与无缝替换

`fade` 从声音真正开播起算，加载和暂停不耗淡入时间。单次音效末尾收尾用 `fade_out`；循环音效没有自然结尾，退出时长写在 `se.stop` 上。

复用同一实例 ID 可无缝切换环境声或调音量——引擎等新流就绪后按 `fade` 交叉淡变：

```shou
se(rain, id: room_rain, loop: true, volume: 0.2, fade: 800ms)
```

## 视频与粒子

全屏播完再继续用 `video(opening)`；叠加在场景里不阻塞对白用 `video.play` + `mode: mixed`（循环视频离场时需手动停）：

```shou
video.play(window_view, opening, mode: mixed, loop: true, muted: true, alpha: 0.5),
"窗玻璃上映出了街灯。",
video.stop(window_view, fade: 300ms)
```

粒子用 `particle.show(发射器ID, 预设, ...)` 创建，自定义贴图从 `particles` 清单取；可同时开多个发射器，离场按 ID 关：

```shou
particle.show(snow, LIGHT_SNOW, texture: snow_texture, count: 80, wind: 0, fade_in: 200ms),
"雪几乎是直直落下来的。",
particle.hide(snow, duration: 500ms)
```

视频默认等待行为与粒子完整参数见[音视频与粒子](/reference/eiyashou/playback)。
