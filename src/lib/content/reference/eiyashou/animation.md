---
title: 时间轴
group: 用例
order: 8
date: 2026-12-03
---

## 组合轨道、关键帧与事件

镜头在两秒内向右移动，半秒时响起铃声，一秒时切换屋顶背景。把三个动作写在同一个 `stage.animate` 里，就可以直接从段落开头计算每个时刻。例子用到 `se.bell` 和 `backgrounds.roof`。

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

`track` 改一个目标的一项属性。`key.time` 是轴内的时间点，例如第二个关键帧在第 2 秒到达 `x: 48`。`event.audio` 只在给定时刻触发。对白写在时间轴后，`blocking: true` 让它等到演出完成；需要边移动边说话时改为 `false`。

## 选择目标和事件

| 要对齐的动作                 | 写法                                                  |
| ---------------------------- | ----------------------------------------------------- |
| 移动镜头                     | `track(camera, x)`，横向和纵向分别用自己的轨道        |
| 让立绘淡出                   | `track(character(rin), alpha)`，在两个时间点填 1 和 0 |
| 移动已有布景层               | `track(scene_layer(roof_layer), y)`，ID 与建层时一致  |
| 在某一拍修改后期、开始震动   | `event.camera.patch`、`event.camera.shake`            |
| 在指定时刻放烟、落雪或播声音 | `event.particle`、`event.audio`                       |

`event.scene` 更新舞台图层。故事仍在执行原来的剧本场景。安排章节跳转时写 `goto` 或 `call`。轨道、事件和子项各自接受的字段见[镜头与舞台](/reference/eiyashou/camera#stage.animate)。
