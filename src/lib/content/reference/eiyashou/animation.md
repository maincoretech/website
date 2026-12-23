---
title: 时间轴
group: 用例
order: 8
date: 2026-12-03
---

## 轨道、关键帧与定时事件

`stage.animate` 在同一时间轴里对齐多条属性轨道和定时事件（下例用到 `se.bell` 和 `backgrounds.roof`）：

```shou
stage.animate(rooftop_cut, duration: 2s, blocking: true) {
  track(camera, x) {
    key(time: 0ms, value: 0),
    key(time: 2s, value: 48, easing: ease_in_out)
  },
  event.audio(bell_cue, effect, bell, time: 500ms, volume: 0.7),
  event.scene(rooftop_view, time: 1s, fit: cover) {
    layer(roof_layer, roof, distance: 1, x: 0, y: 0)
  }
},
"钟声落下，天台已经空了。"
```

`track` 驱动单个目标的一项属性，`key.time` 从时间轴起点起算，`event.*` 在指定时刻触发。`blocking: true` 等整条轴播完再往下走，需要边动边出对白就改 `false`。

## 常见目标与事件

| 用途              | 写法                                               |
| ----------------- | -------------------------------------------------- |
| 移动镜头          | `track(camera, x)`，X/Y 分开建轨                   |
| 立绘淡出          | `track(character(rin), alpha)`，关键帧给 1 和 0    |
| 移动场景层        | `track(scene_layer(roof_layer), y)`，ID 与建层一致 |
| 定时改后期 / 起震 | `event.camera.patch`、`event.camera.shake`         |
| 定时播粒子或音频  | `event.particle`、`event.audio`                    |

`event.scene` 只换舞台图层、不跳转剧本场景（切场景仍用 `goto` / `call`）。完整字段见[镜头与舞台](/reference/eiyashou/camera#stage.animate)。
