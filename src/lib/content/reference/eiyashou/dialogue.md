---
title: 对白与文字
group: 用例
order: 4
date: 2026-12-03
---

## 配音、停顿和推进

一句对白的基本顺序是说话者、文字、可选的语音，再加音量或自动推进选项。下面的 `rin` 登记在人物清单中，`rin_hello` 登记在 `voices` 中。句中的 `[wait=500]` 让打字机停半秒，同一个人的下一句仍有独立的推进点。

```shou
let trust = 2,
background(room),
sprite(rin_stage, rin_smile, position: right),
@arrival rin: "你来了。[wait=500]正好有事要说。", rin_hello, volume: 0.8,
"当前信任：${trust}",
rin: { "先看这里。", "然后再决定。" }
```

对白尾部的 `volume` 调语音音量，范围 0–1，默认 1。`auto: true` 让这句显示完后自动继续。省略角色名的句子可以加 `inherit_speaker: true`，沿用前句的角色名和颜色。全局自动播放用 `playback.auto`。

同一句想分两次显示时，在文字中间加 `[wait]`。玩家推进后，后半句接着显示在原来的对话框里。

```shou
rin: "我想说……[wait]其实很高兴见到你。"
```

## 段落、撤回和字幕

叙述一整段独白时，先切到段落呈现，再给文字设置速度及逐字动效。示例中的 36 表示每秒 36 个字。段落结束后切回普通对白。

```shou
text.box(visible: true, auto: false),
text.style(cinematic),
text.presentation(paragraph),
text.paragraph.style("opening", typewriter_speed: 36, reveal_duration: 300ms, reveal_effect: smooth_rise, reveal_distance: 12),
"这段以段落样式出现。",
text.presentation(dialogue),
text.box(visible: false, auto: false)
```

想给一句对白标个名字，可以在前面加 `@arrival`。对白、旁白和选择项都能标 ID，工程内不能重名。要让文字退回一部分，用 `text.retract`。`keep` 必须是执行时那句原文的前缀。传 `source: ""` 就用当前对白，传 `keep: ""` 就退掉整句，退完还会等玩家继续。

```shou
rin: "我完全不在乎。",
text.retract(source: "我完全不在乎。", keep: "我"),
rin: "我……其实很在乎。",
wait.advance()
```

整页的开场字幕用 `text.intro`。单独叠在舞台上的时间、地点可用 `text.float`，设置常驻后按 ID 清除。

```shou
text.intro(hold: true) {
  page("第一天"),
  page("雨后的城市")
},
text.float("三小时后", x: 960, y: 540, font_size: 64, hold: 1s, blocking: false),
text.float.configure(id: chapter_title, infinite: true),
wait(1s),
text.float.hide(chapter_title)
```

`text.float.hide()` 省略 ID 就隐藏当前浮字，持续显示的浮字需要自己关。`wait(300ms)` 等一段固定时间，`wait.advance()` 要等玩家操作。

## 字符串内的富文本与停顿

富文本直接写在字符串里。`[文字](参数)` 中的文字照常一个字一个字出现，参数本身不占字数。这里的标记不支持嵌套，写法按下表来。

```shou
rin: "[桜](さくら) 与 [重点](color=#ffb7c5,bold)。",
"[警告](bg=#315735,color=#ffffff,size=72px,italic,opacity=0.9)",
"[划去](strike) [注音](ruby=ちゅうおん,color=#ffffff)",
"先显示[wait=250][wait=250]再显示。[wait]点击后继续。"
```

| 参数或标记                     | 当前含义与边界                                                          |
| ------------------------------ | ----------------------------------------------------------------------- |
| `[文字](读音)` / `ruby=读音`   | 注音；同时有样式时用显式 ruby                                           |
| `color=#RRGGBB` / `#RRGGBBAA`  | 文字颜色，支持六或八位十六进制，不支持三位缩写                          |
| `background` / `bg`            | 背景色，值同颜色格式                                                    |
| `size` / `fontSize`            | 字号；可带 px，大于 4 时除以 60 得缩放，否则按缩放值；最终限制为 0.5–2  |
| `bold` / `weight=bold`         | 粗体                                                                    |
| `italic` / `style=italic`      | 斜体                                                                    |
| `strike` / `del`               | 删除线                                                                  |
| `opacity` / `alpha`            | 文字透明度，最终限制为 0–1                                              |
| `[wait=N]` / `[wait time="N"]` | 同句暂停 N 毫秒；相邻等待累加，负数按 0；非有限或无法解析的值保留为文字 |
| `[wait]`                       | 同句等待推进输入；与独立 `wait.advance()` 的位置不同                    |

样式参数用逗号或分号分开。混合样式里要有 `key=value`，如 `color=#ffffff,bold,italic`。没有样式键的参数文本会按读音处理，未知样式键会被渲染器忽略。把 `[wait time="250"]` 写进脚本字符串时，记得转义里面那对引号。
