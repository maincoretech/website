---
title: 背景、立绘和焦点
group: 用例
order: 6
date: 2026-12-03
---

## 背景、立绘与变换

设计空间为 1920×1080，时长单位用 `ms` 或 `s`。`rin_stage` 是舞台实例 ID，换图时保留当前站位与变换：

```shou
background(room, transition: fade(300ms), scale: 1.05),
sprite(rin_stage, rin_smile, position: right, blend: alpha, transition: fade(300ms)),
move(rin_stage, center, duration: 400ms, easing: ease_in_out),
sprite.update(rin_stage, rin_sad),
sprite.transform(rin_stage, x: -24, duration: 250ms),
sprite.transform(rin_stage, alpha: 0.8, scale_x: 1.1),
sprite.transform(rin_stage, brightness: 0.7, saturation: 0.5),
background.transform(scale_x: 1.1, duration: 500ms),
hide(rin_stage, transition: fade(300ms)),
background(none)
```

`position: right(x: 500, y: -20)` 括号内是锚点偏移，顶层 `x/y` 是变换偏移；布局采用 `layout: viewport(height: 0.85)`、`layout: scene(...)` 等分组写法，详见[四种立绘布局](/reference/eiyashou/sprites)。

`sprite.update(id, asset)` 默认只换图、保留其余状态（找不到槽位则跳过），要重置需显式传 `position: center, layout: natural, scale: 1`。`hide(rin_*)` 按前缀清，`hide(*)` 全清；不想等过渡播完再继续就设 `blocking: false`。

## 关键帧与序列帧

内建动效直接用 `sprite.animate`（如 `shake`），自定义变换用 `sprite.keyframes`，切图动画用 `sprite.sequence`：

```shou
sprite(rin_stage, rin_smile),
sprite.animate(rin_stage, shake, duration: 300ms),
sprite.transition(rin_stage, enter: enter, duration: 300ms),
sprite.keyframes(rin_stage, repeat: 2, blocking: true) {
  frame(x: -20, duration: 300ms),
  frame(x: 20, duration: 300ms)
},
sprite.sequence(rin_stage, fps: 12, loop: true) {
  frame(rin_smile),
  frame(rin_sad)
},
sprite.sequence(rin_stage, loop: false) {
  frame(rin_smile, duration: 120ms),
  frame(rin_sad, duration: 200ms)
}
```

```shou
let mood = "happy",
sprite.select(rin_stage, mood, default: rin_neutral) {
  case("happy", rin_smile),
  case("sad", rin_sad)
},
sprite.select.when(rin_stage, default: rin_neutral) {
  case(mood == "happy", rin_smile),
  case(mood == "sad", rin_sad)
}
```

固定帧率序列默认 12 fps、播一遍；逐帧控制时长时省略 `fps` 并给每帧写 `duration`，两种计时方式不可混用。

## 说话人焦点

通过 `sprite.focus.configure` 自动高亮说话人、压暗其余角色（旁白走 `narration` 样式）。下面立绘 ID 与角色键同为 `rin`，配置后自动跟随对白切换：

```shou
sprite(rin, rin_smile),
sprite.focus.configure(characters: [rin], speaking: style(scale: 1.1), others: style(brightness: 0.7), narration: style(), duration: 300ms),
rin: "看着我。",
"她望向窗外。",
sprite.focus(none),
avatar.show(rin_smile),
avatar.hide(),
scene.parallax(amplitude_percent: 5, scale: 1.1),
scene.parallax.stop()
```

无说话人的句子加 `inherit_speaker: true` 时沿用上句焦点；单句临时覆盖用 `sprite.focus(...)`。`objects.yaml` 中的别名由 Loader 解析。

## 眨眼与口型部件

眼睛和嘴部本质上是普通 `sprite`，常规位置、布局和层级参数都适用：

```shou
sprite(eyes, rin_smile),
sprite.sequence(eyes, mode: blink, interval: 3s, fps: 10) {
  frame(rin_smile), frame(rin_sad), frame(rin_smile)
},
sprite(mouth, rin_neutral),
sprite.sequence(mouth, mode: talk, speaker: "rin", fps: 12) {
  frame(rin_neutral), frame(rin_smile)
},
rin: "说话时播放嘴部帧。"
```

实际工程里换成透明眼/嘴差分图即可。两种模式都至少两帧，首帧作为静默帧。`blink` 的 `interval` 默认 3s（须大于 0，不接 `speaker`）；`talk` 的 `speaker` 填角色 ID 或显示名均可（不接 `interval`），由 Loader 统一转成显示名后按逐字揭示驱动，字出完回首帧。动态模式禁止 `loop`，可用逐帧 `duration` 替 `fps`；换图或隐藏时自动清掉原序列。

## 环境光照染色

普通 alpha 立绘默认带一点背景染色。单实例开关用 `sprite(rin, rin_smile, light: false)` 或 `sprite.transform(rin, light: true)`（更新省略则沿用）；全局强度在 `config.yaml` 设 `layout.environment_light`（0–1，默认 1，0 为关闭）：

```yaml
layout:
  environment_light: 0.8
```

染色从背景原图（或最底层可见场景图）取色，背景过渡期间在两张图之间渐变，无图时回退中性白；不影响头像、文字、UI 和非 alpha 混合层。
