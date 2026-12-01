---
title: 时间轴
group: 用例
order: 8
---

## 组合轨道、关键帧与事件

如果角色移动到一半才要让镜头推近、声音响起，可以把它们写进同一个 `stage.animate`。`track` 选目标和属性，`key` 填一个时间和值，切场景、声音和粒子等用事件触发。先把例子里的 `room`、`roof`、`rin_smile`、`snow_texture`、`theme` 登记到资源清单。

```shou
stage.animate(opening, duration: 2s, repeat: 1, playback_rate: 1, blocking: true) {
  track(camera, x) {
    key(time: 0ms, value: 0),
    key(time: 1s, value: 20)
  },
  track(character(rin_stage), alpha, image: rin_smile) {
    key(time: 0ms, value: 1)
  },
  event.camera.shake(time: 500ms, amplitude: 8, frequency: 12, duration: 300ms),
  event.camera.patch(time: 500ms, targets: scene, bloom_intensity: 0.4),
  event.particle(snow, snow, texture: snow_texture, time: 400ms, duration: 1s),
  event.scene(rooftop_view, time: 1s, fit: cover) {
    layer(foreground, roof, distance: 1, x: 0, y: 0)
  },
  event.audio(theme_cue, bgm, theme, time: 100ms, volume: 0.8, loop: true)
}
```

时间轴内的 `event.scene` 设置的是舞台上的场景层。脚本跳转还是走 `scene rooftop_view { ... }` 那套流程。整段怎么播由 `repeat`、`infinite`、`playback_rate` 和 `blocking` 控制，每个关键帧还可以给自己的 `easing`。
