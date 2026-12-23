---
title: 语句 · 背景与人物
group: 语句参考
order: 12
date: 2026-12-03
---

新建对象用 `sprite`（未写字段取默认值）；台上已有对象换图用 `sprite.update`，改变换或滤镜用 `sprite.transform`（两者均保留未传字段）。

<h2 id="background"><code>background</code></h2>

显示或清空背景。

**写法** `background(room)` / `background(none)`

**参数** `transition`、`blocking`、下文初始变换字段

<h2 id="background.transform"><code>background.transform</code></h2>

对当前背景做稀疏变换与滤镜修改。

**写法** `background.transform(x: 20)`

**参数** 初始变换字段、`brightness`、`contrast`、`saturation`、`duration`、`easing`

<h2 id="sprite"><code>sprite</code></h2>

创建或替换立绘槽。

**写法** `sprite(rin_stage, rin_smile)`

**参数** `position`、`layout`、`blocking`、`transition`、`z`、`blend`、初始变换字段、`brightness`、`contrast`、`saturation`、`light`

<h2 id="sprite.update"><code>sprite.update</code></h2>

已有对象换图，保留省略状态。

**写法** `sprite.update(rin_stage, rin_sad)`

**参数** `position`、`layout`、`scale`、`duration`、`easing`、`blocking`

<h2 id="sprite.transform"><code>sprite.transform</code></h2>

只更新传入的变换、滤镜与光照字段。例如 `alpha: 0.5` 不会同时重置位置或缩放。

**写法** `sprite.transform(rin_stage, alpha: 0.5)`

**参数** 初始变换字段、`brightness`、`contrast`、`saturation`、`light`、`duration`、`easing`

<h2 id="sprite.animate"><code>sprite.animate</code></h2>

播放一个内建或自定义预设。

**写法** `sprite.animate(rin_stage, shake, duration: 300ms)`

**参数** `duration` **必填**

<h2 id="sprite.transition"><code>sprite.transition</code></h2>

设置进/出场预设。

**写法** `sprite.transition(rin_stage, enter: enter, duration: 300ms)`

**参数** `duration` **必填**；`enter`、`exit` 可选

<h2 id="sprite.keyframes"><code>sprite.keyframes</code></h2>

按段播放变换关键帧。

**写法** `sprite.keyframes(rin_stage) { frame(x: 20, duration: 300ms) }`

**参数** `repeat`、`blocking`；子项 `frame` 见下文

<h2 id="sprite.sequence"><code>sprite.sequence</code></h2>

固定帧率或逐帧计时切图。

**写法** `sprite.sequence(rin_stage) { frame(rin_smile) }`

**参数** `fps`、`loop`、`mode`、`interval`、`speaker`；子项 `frame(asset, duration: ...)` 的时长可选，规则见下文

<h2 id="sprite.select"><code>sprite.select</code></h2>

按字符串变量切图。

**写法** `sprite.select(rin_stage, mood, default: rin_neutral) { case("happy", rin_smile) }`

**参数** `default` **必填**；子项 `case("值", asset)`

<h2 id="sprite.select.when"><code>sprite.select.when</code></h2>

按严格布尔表达式切图。

**写法** `sprite.select.when(rin_stage, default: rin_neutral) { case(mood == "happy", rin_smile) }`

**参数** `default` **必填**；子项 `case(bool, asset)`

<h2 id="sprite.focus.configure"><code>sprite.focus.configure</code></h2>

配置说话/旁观/旁白焦点。

**写法** `sprite.focus.configure(characters: [rin_stage], speaking: style(), others: style(), narration: style())`

**参数** 四个所示字段**必填**；另有 `enabled`、`duration`、`easing`

<h2 id="sprite.focus"><code>sprite.focus</code></h2>

覆盖紧接着一句的焦点，或以 `none` 清除焦点。设定过 `sprite.focus.configure` 时，后续对白继续按说话者自动聚焦。

**写法** `sprite.focus(rin_stage)` / `sprite.focus(none)`

<h2 id="hide"><code>hide</code></h2>

隐藏单个、前缀分组或全部立绘。

**写法** `hide(rin_stage)` / `hide(rin_*)` / `hide(*)`

**参数** `transition`、`blocking`

<h2 id="move"><code>move</code></h2>

把立绘移到左/中/右锚点。

**写法** `move(rin_stage, left(x: -20, y: 10))`

**参数** `duration`、`easing`、`blocking`；位置组仅 `x`、`y`

<h2 id="avatar.show"><code>avatar.show</code> / <code>avatar.hide</code></h2>

显示/隐藏小头像。

**写法** `avatar.show(rin_smile)` / `avatar.hide()`

<h2 id="scene.parallax"><code>scene.parallax</code> / <code>scene.parallax.stop</code></h2>

开启/关闭鼠标视差。

**写法** `scene.parallax(amplitude_percent: 5)` / `scene.parallax.stop()`

**参数** `amplitude_percent`、`edge_ease_percent`、`return_to_center_on_leave`、`scale`；关闭视差的命令不带参数。

## 补充说明

创建时可用 `x`、`y`、`alpha`、`scale`、`scale_x`、`scale_y`、`rotation`、`blur`、`width`、`height` 设初始变换，与 transform 同名。`scale`（> 0）同时设两轴，与 `scale_x` / `scale_y` 互斥。

`background` 创建时可带变换，调色走 `background.transform`，两者均不接 `light`。镜头和关键帧只用分轴字段。

`background`、`sprite`、`hide` 默认 `blocking: true`、过渡 `instant`；`background(none)` 不带初始变换。新建 `sprite` 默认 `position: center`、`z: 0`（32 位整数）、`blend: alpha`（可选 `alpha` / `add` / `multiply` / `screen`）、`light: true`。`move` 接受 `left` / `center` / `right` 及其带参形式，省略时长立即移动。

`sprite.transform` 和 `background.transform` 至少写一个变换或滤镜字段；`duration` / `easing` 只作用于变换，`brightness`、`contrast`、`saturation`、`light` 立即生效（仅改颜色或光照时不能给非零 `duration`）。这里的 `x` / `y` 直接设绝对偏移。

`transition` 可选 `instant` 或带时长的 `fade(...)`、`slide_from_left(...)`、`slide_from_right(...)`、`crossfade(...)`、`wipe(...)`、`dissolve(...)`。`easing` 可选 `linear`、`ease_in`、`ease_out`、`ease_in_out`、`in_out_quad`、`out_cubic`、`in_out_cubic`、`out_back`、`out_bounce`。

`sprite.animate` 与 `sprite.transition` 内建预设：`enter`、`exit`、`shake`、`enter_from_bottom`、`enter_from_left`、`enter_from_right`、`move_front_and_back`、`blur`、`old_film`、`dot_film`、`reflection_film`、`glitch_film`、`rgb_film`、`godray_film`、`remove_film`、`shockwave_in`、`shockwave_out`；自定义 ID 加引号。`sprite.transition` 传 `none` 清空对应预设。

`frame` 必填 `duration`，可选 `easing` 及 `x`、`y`、`alpha`、`scale_x`、`scale_y`、`rotation`、`blur`、`width`、`height`（只填时长即保持原状态）。`sprite.focus.configure` 的三组 `style(...)` 各自支持 `scale`、`brightness`、`saturation`、`contrast`、`blur`、`alpha`。

| 序列模式      | 参数和计时                                                            | 用例                     |
| ------------- | --------------------------------------------------------------------- | ------------------------ |
| 普通序列      | 不写 `mode`；`fps` 默认 12 且必须为正，`loop` 默认 false              | 循环雨滴、一次切图动画   |
| 逐帧时长      | 不写 `fps`，每帧都写 `duration`，不可只给部分帧                       | 不规则节奏、停顿帧       |
| `mode: blink` | 至少两帧；`interval` 默认 3s 且必须为正；拒绝 `loop`、`speaker`       | 周期眨眼                 |
| `mode: talk`  | 至少两帧；必填 `speaker: "角色ID或显示姓名"`；拒绝 `loop`、`interval` | 随角色逐字显示切换嘴部帧 |

动态序列用 FPS 或逐帧时长计时，选一种就行。先指定 `mode`，才能写这个模式对应的 `interval` 或 `speaker`。

<h3 id="frame"><code>frame</code></h3>

在 `sprite.keyframes` 中，一帧写这一步要到达的变换，必须提供 `duration`。在 `sprite.sequence` 中，第一参数换成要显示的素材 ID。固定帧率的序列只填 ID；逐帧计时则给每一帧都写时长。

<h3 id="case"><code>case</code></h3>

在 `sprite.select` 中，第一参数是要与字符串变量匹配的值，例如 `case("happy", rin_smile)`。在 `sprite.select.when` 中，第一参数是布尔表达式，例如 `case(mood == "happy", rin_smile)`。两个命令都用外层的 `default` 指定没有匹配分支时显示的图片。

## 四种立绘布局

`sprite` 和 `sprite.update` 用同一套分组布局。新建立绘时省略布局会用 `natural`，更新时省略就保留原布局。位置和布局写成组，旧的扁平字段需要先改写。

```shou
sprite(rin_natural, rin_smile, layout: natural),
sprite(rin_tall, rin_smile, position: right(x: 500, y: -20), layout: viewport(height: 0.8), x: 12, y: 24),
sprite(rin_scene, rin_smile, layout: scene(fit: cover, x: 40, y: 10, anchor: point(x: 0.5, y: 1), width: 700, height: 900)),
sprite(rin_composite, rin_smile, layout: composite(canvas: size(width: 1920, height: 1080), rect: rect(x: 100, y: 0, width: 500, height: 900), height: 0.9)),
move(rin_tall, center(x: -50, y: 10), duration: 300ms),
sprite.update(rin_tall, rin_sad),
sprite.update(rin_tall, rin_smile, position: center, layout: natural, scale: 1)
```

| 分组值                                     | 完整字段                                     | 默认值与约束                                            |
| ------------------------------------------ | -------------------------------------------- | ------------------------------------------------------- |
| `left(...)` / `center(...)` / `right(...)` | `x`、`y`                                     | 锚点偏移默认 0；也可只写裸锚点名                        |
| `natural`                                  | 无                                           | 按资源原始尺寸                                          |
| `viewport(...)`                            | `height`                                     | 必填，正数视口高度比例                                  |
| `scene(...)`                               | `fit`、`x`、`y`、`anchor`、`width`、`height` | `fit` 默认 by_height，x/y 默认 0；width/height 必须成对 |
| `point(...)`                               | `x`、`y`                                     | scene 的 anchor；默认各 0.5                             |
| `composite(...)`                           | `canvas`、`rect`、`height`                   | canvas 必填；rect 可省略；height 为可选视口高度比例     |
| `size(...)`                                | `width`、`height`                            | canvas 宽高均必填                                       |
| `rect(...)`                                | `x`、`y`、`width`、`height`                  | 四项全写                                                |

`scene` 的 `fit` 支持 `by_height`、`by_width`、`cover`、`contain`、`stretch`、`center`。`sprite.update` 的缩放只写整体 `scale`。要单独改一条轴或顶层 `x/y`，用 `sprite.transform`。`scene.parallax` 的 `scale` 也须大于 0。
