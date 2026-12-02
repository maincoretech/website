---
title: 背景、立绘和焦点
group: 用例
order: 6
date: 2026-12-03
---

## 换背景、入场与换表情

这个场景用 `room` 作背景，用 `rin_stage` 表示凛在台上的位置。`rin_smile` 和 `rin_sad` 是两张图。凛从右边走到中间以后，换成另一张表情图时仍站在中间。设计空间为 1920×1080，时长使用 `ms` 或 `s`。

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

`position: right(x: 500, y: -20)` 括号里的 `x/y` 是锚点偏移，写在最外层的 `x/y` 是变换偏移。布局也用 `layout: viewport(height: 0.85)` 或 `layout: scene(...)` 这类分组写法。[四种立绘布局](/reference/eiyashou/sprites) 列出了各自的字段。

只传 `sprite.update(id, asset)` 就只换图，位置、布局和缩放会留下来，找不到这个槽时跳过。需要重设时明确写 `position: center, layout: natural, scale: 1`。`hide(rin_*)` 按槽位前缀隐藏，`hide(*)` 全部隐藏。希望过渡开始后剧本立刻往下走，写 `blocking: false`。

## 关键帧与换图

摇晃角色可以直接选 `shake` 预设。想自己控制幅度和节奏，改用一串 `frame`。下面前两个关键帧改变 X 偏移，后两个序列分别演示固定帧率和逐帧时长。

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

定帧率的序列默认 12 FPS，默认只播一遍。想单独控制每帧时长，就省略 `fps`，给每个 `frame` 都写 `duration`。同一序列选一种计时方式。

## 自动跟随说话人

多人对话时，可以把当前说话的人提亮或放大。`characters` 列出舞台立绘或角色的 ID。例子里立绘 ID 和人物清单的键都叫 `rin`，设好以后就能自动跟着对白走，旁白则用 `narration` 的规则。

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

没有显式角色的句子加 `inherit_speaker: true` 后也会沿用上一句的焦点。只想临时改下一句的焦点，可以先写 `sprite.focus(...)`。`objects.yaml` 里的运行时别名由 Loader 处理。

## 眨眼与说话部件

眼睛和嘴都是普通 sprite，位置、布局、层级和变换照常写。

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

做正式素材时，把示例里的整张图换成清单里登记好的透明眼睛和嘴部图。两种动态模式都至少两帧，第一帧用来停着时显示。眨眼的 `interval` 默认 3s，必须大于 0，`blink` 不接 `speaker`。说话的 `speaker` 写字符串，角色 ID `"rin"` 或显示姓名 `"凛"` 都行，`talk` 不接 `interval`。

Loader 会把已登记的角色 ID 换成显示姓名，运行时拿它匹配对白。口部序列跟着文字揭示，文字出完就回第一帧。动态模式都不能写 `loop`，可以用统一的逐帧 `duration` 代替 `fps`。换图或隐藏时会清掉原序列。

## 立绘环境光照

立绘默认会跟一点背景色调。单张图想关掉，就写 `sprite(rin, rin_smile, light: false)`，再开用 `sprite.transform(rin, light: true)`。更新时省略 `light` 会沿用原值。原生 keine 工程的 `layout.environment_light` 可设 0–1，默认 1，写 0 就全局关闭。

```yaml
layout:
  environment_light: 0.8
```

这个效果从背景原图取色，只轻轻染到普通 alpha 立绘。头像、文字、UI 和非 alpha 混合层保持原样。背景过渡期间，人物染色也在两个背景的取色结果间渐变。只有场景层时，引擎会取最底层可见场景图；没有可取样图像时用中性白。
