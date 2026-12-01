---
title: 语句 · 流程与文字
group: 语句参考
order: 11
---

每条语句都列出最小写法或常见用法，并注明其余命名参数。位置参数按示例顺序写，命名参数通常可省，必填项会注明。带 `{ ... }` 的命令至少写一个相应子项。

<h2 id="goto"><code>goto</code></h2>

替换当前脚本场景。

**写法** `goto(rooftop)`

**参数** 无

<h2 id="call"><code>call</code></h2>

进入子场景，稍后 `return`。

**写法** `call(classroom)`

**参数** 无

<h2 id="return"><code>return</code></h2>

返回调用处；不加括号。

**写法** `return`

**参数** 无

<h2 id="wait"><code>wait</code></h2>

等待指定时长。

**写法** `wait(300ms)`

**参数** 无

<h2 id="wait.advance"><code>wait.advance</code></h2>

等玩家推进。

**写法** `wait.advance()`

**参数** 无

<h2 id="story.end"><code>story.end</code></h2>

结束剧情。

**写法** `story.end()`

**参数** 无

<h2 id="text.box"><code>text.box</code></h2>

显示/隐藏对白框，设置自动状态。

**写法** `text.box(visible: true, auto: false)`

**参数** `visible`、`auto` **均必填**

<h2 id="text.style"><code>text.style</code></h2>

选择对白样式。

**写法** `text.style(cinematic)`

**参数** 无；自定义样式 ID 可加引号

<h2 id="text.paragraph.style"><code>text.paragraph.style</code></h2>

调整段落打字与揭示动画。

**写法** `text.paragraph.style("opening")`

**参数** `typewriter_speed`、`reveal_duration`、`reveal_effect`、`reveal_distance`、`reveal_scale`、`reveal_rotation`、`reveal_blur`

<h2 id="text.presentation"><code>text.presentation</code></h2>

在 `paragraph` 与 `dialogue` 间切换。

**写法** `text.presentation(paragraph)`

**参数** 无

<h2 id="text.retract"><code>text.retract</code></h2>

让文字退回某个前缀。

**写法** `text.retract(source: "原句", keep: "前缀")`

**参数** `source`、`keep` **均必填**

<h2 id="text.intro"><code>text.intro</code></h2>

连续开场字幕页。

**写法** `text.intro(hold: true) { page("第一页") }`

**参数** `hold`；子项 `page("文本")`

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

**参数** 无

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

声明变量。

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

重复执行语句。

```text
loop { ... break ... }
```

<h3 id="choice"><code>choice</code></h3>

列出可选分支。

```text
choice("可选提示") { @id "选项" when (bool): 语句或 { ... }, ... }
```

<h3 id="items.append"><code>items.append</code> / <code>items.remove</code> / <code>items.clear</code></h3>

追加、移除或清空列表内容。

```text
items.append(value) / items.remove(value) / items.clear()
```

<h3 id="items.insert"><code>items.insert</code></h3>

在指定位置插入元素。

```text
items.insert(index, value)
```

<h3 id="pop"><code>pop</code></h3>

移除元素并把结果写入变量。

```text
pop(items, into: target) / pop(items, index, into: target)
```

`pop` 要先声明接收结果的变量。列表为空或索引越界时，保留变量原值。`choice` 的选项块跑完后接着执行后面的语句，`when` 和前置的 `@id` 都可省。
