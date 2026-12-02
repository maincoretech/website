---
title: 语句 · 流程与文字
group: 语句参考
order: 11
date: 2026-12-03
---

`goto` 进入下一章，`call` 和 `return` 组织能返回的支线。对白、旁白和选项会自行等待输入，需要额外停顿时可用下面两种等待语句。

<h2 id="goto"><code>goto</code></h2>

替换当前脚本场景。参数是工程内的场景 ID，目标可定义在另一个文件中。

**写法** `goto(rooftop)`

<h2 id="call"><code>call</code></h2>

调用子场景。子场景遇到 `return` 或自然走到末尾时，从这条调用的下一句继续。

**写法** `call(classroom)`

<h2 id="return"><code>return</code></h2>

返回调用处；不加括号。

**写法** `return`

<h2 id="wait"><code>wait</code></h2>

等待指定时长。

**写法** `wait(300ms)`

<h2 id="wait.advance"><code>wait.advance</code></h2>

等玩家推进。

**写法** `wait.advance()`

<h2 id="story.end"><code>story.end</code></h2>

结束剧情。

**写法** `story.end()`

<h2 id="text.box"><code>text.box</code></h2>

显示/隐藏对白框，设置自动状态。

**写法** `text.box(visible: true, auto: false)`

**参数** `visible`、`auto` **均必填**

<h2 id="text.style"><code>text.style</code></h2>

选择对白样式。

**写法** `text.style(cinematic)`

自定义样式 ID 可加引号。

<h2 id="text.paragraph.style"><code>text.paragraph.style</code></h2>

调整段落打字与揭示动画。

**写法** `text.paragraph.style("opening")`

**参数** `typewriter_speed`、`reveal_duration`、`reveal_effect`、`reveal_distance`、`reveal_scale`、`reveal_rotation`、`reveal_blur`

<h2 id="text.presentation"><code>text.presentation</code></h2>

在 `paragraph` 与 `dialogue` 间切换。

**写法** `text.presentation(paragraph)`

<h2 id="text.retract"><code>text.retract</code></h2>

撤回当前对白的尾部，保留指定前缀。

**写法** `text.retract(source: "原句", keep: "原")`

**参数** `source`、`keep` **均必填**

<h2 id="text.intro"><code>text.intro</code></h2>

连续开场字幕页。

**写法** `text.intro(hold: true) { page("第一页") }`

**参数** `hold`；子项 `page("文本")`

<h3 id="page"><code>page</code></h3>

在 `text.intro` 块中定义一页字幕。每页传入一个字符串，按剧本中出现的次序播放。例如 `text.intro(hold: true) { page("序章"), page("放学以后") }`。

<h2 id="text.float"><code>text.float</code></h2>

在画面上显示浮字。

**写法** `text.float("三小时后")`

**参数** `x`、`y`、`font_size`、`color`、`fade_in`、`hold`、`fade_out`、`blocking`

<h2 id="text.float.configure"><code>text.float.configure</code></h2>

将当前浮字改为持续显示。

**写法** `text.float.configure(infinite: true)`

**参数** `infinite` **必填**；可加 `id` 为其命名

<h2 id="text.float.hide"><code>text.float.hide</code></h2>

隐藏当前浮字或指定 ID。

**写法** `text.float.hide()` / `text.float.hide(chapter_title)`

## 补充说明

`text.style` 自带 `default`、`cinematic`、`"cinematic-centered"`、`literary`、`sharp` 和 `handwritten`。带连字符时记得加引号。其他 ID 可以留给自定义样式，实际有没有这个样式得看使用的运行宿主。

段落的 `reveal_effect` 可选 `instant`、`smooth_rise`、`classic`、`smooth_drop`、`slide_left`、`slide_right`、`pop`、`flip`、`swing`、`blur`。至少填一个 `reveal_*` 字段，才会创建揭示动画配置。`typewriter_speed` 最小为 0。

`text.float` 默认放在设计空间中心 `(960, 540)`，默认字号是 48，字号必须为正。想让它常驻，可以在显示时写 `blocking: false`，然后写 `text.float.configure(infinite: true)`，等不需要时再用 `text.float.hide()`。

## 流程与列表

<h3 id="scene"><code>scene</code></h3>

声明场景。

```text
scene id { 语句, 语句, ... }
```

<h3 id="let"><code>let</code></h3>

声明场景变量。跨场景共享时用 `public let`。两种声明都只初始化一次，重返场景时会保留原值。

```text
let name = 表达式
```

<h3 id="assignment"><code>assignment</code></h3>

对变量赋值。

```text
name = 表达式                 // 或 +=、-=、*=、/=、%=
```

<h3 id="if"><code>if</code></h3>

按条件执行分支。

```text
if (bool) { ... } else if (bool) { ... } else { ... }
```

<h3 id="loop"><code>loop</code></h3>

重复执行块里的语句。

```text
loop { ... break ... }
```

<h3 id="break"><code>break</code></h3>

离开最近一层循环，继续执行循环块之后的语句。写在循环内的分支里也有效。

<h3 id="choice"><code>choice</code></h3>

列出可选分支。

```text
choice("可选提示") { @id "选项" when (bool): 语句或 { ... }, ... }
```

<h3 id="items.append"><code>items.append</code></h3>

在末尾添加一个同类型值，例如 `clues.append("门票")`。

<h3 id="items.remove"><code>items.remove</code></h3>

按值移除第一次匹配的元素。没有匹配项时，列表保持原样。

<h3 id="items.clear"><code>items.clear</code></h3>

移除列表中的所有元素，随后仍可对同一变量追加新元素。

<h3 id="items.insert"><code>items.insert</code></h3>

在指定位置插入元素，索引从 0 开始。索引等于当前长度时会追加到列表末尾。

```text
items.insert(index, value)
```

<h3 id="pop"><code>pop</code></h3>

按索引取出并移除元素。省略索引时取末尾一项。

```text
pop(items, into: target) / pop(items, index, into: target)
```

`into` 指向已初始化且与元素同类型的变量。空列表或越界会报告运行时错误，列表和接收变量都保留原值。
