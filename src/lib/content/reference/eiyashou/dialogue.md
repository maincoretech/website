---
title: 对白与文字
group: 用例
order: 4
date: 2026-12-03
---

## 配音、停顿与推进

对白顺序为：说话者、文字、可选语音 ID、可选参数（`rin` 查角色表，`rin_hello` 查 `voices`）：

```shou
let trust = 2,
background(room),
sprite(rin_stage, rin_smile, position: right),
@arrival rin: "你来了。[wait=500]正好有事要说。", rin_hello, volume: 0.8,
"当前信任：${trust}",
rin: { "先看这里。", "然后再决定。" }
```

`volume` 控单句语音音量（0–1，默认 1）；`auto: true` 在本句出完后自动继续（全局自动用 `playback.auto`）；无说话人的句子可加 `inherit_speaker: true` 沿用上一句的角色名和颜色。同句分段推进用 `[wait]`，玩家点继续后在原框接续显示：

```shou
rin: "我想说……[wait]其实很高兴见到你。"
```

## 段落、撤回与字幕

长段独白切 `paragraph` 模式并配打字速度（字/秒）和逐字动效，结束后切回 `dialogue`：

```shou
text.box(visible: true, auto: false),
text.style(cinematic),
text.presentation(paragraph),
text.paragraph.style("opening", typewriter_speed: 36, reveal_duration: 300ms, reveal_effect: smooth_rise, reveal_distance: 12),
"这段以段落样式出现。",
text.presentation(dialogue),
text.box(visible: false, auto: false)
```

`@id` 可给对白、旁白和选项加稳定源 ID（全工程唯一）。撤回文字用 `text.retract`：`keep` 须为执行时原文前缀，`source: ""` 复用当前对白，`keep: ""` 退空整句并在退完后等玩家推进：

```shou
rin: "我完全不在乎。",
text.retract(source: "我完全不在乎。", keep: "我"),
rin: "我……其实很在乎。",
wait.advance()
```

整页开场字幕用 `text.intro`，叠舞台的时间地点用 `text.float`：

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

`text.float.hide()` 不传 ID 时关当前浮字，设了 `infinite: true` 的浮字需手动关。`wait(300ms)` 等固定时长，`wait.advance()` 等玩家推进。

## 内联富文本与停顿

`[文字](参数)` 支持注音与样式，文字照常逐字显示，参数不占字数，不支持嵌套：

```shou
rin: "[桜](さくら) 与 [重点](color=#ffb7c5,bold)。",
"[警告](bg=#315735,color=#ffffff,size=72px,italic,opacity=0.9)",
"[划去](strike) [注音](ruby=ちゅうおん,color=#ffffff)",
"先显示[wait=250][wait=250]再显示。[wait]点击后继续。"
```

| 参数或标记                     | 规则与边界                                                             |
| ------------------------------ | ---------------------------------------------------------------------- |
| `[文字](读音)` / `ruby=读音`   | 注音；与其他样式混写时用显式 `ruby=`                                   |
| `color=#RRGGBB` / `#RRGGBBAA`  | 6 或 8 位十六进制，不支持 3 位缩写                                     |
| `background` / `bg`            | 背景色，格式同 `color`                                                 |
| `size` / `fontSize`            | 可带 `px`；大于 4 时除以 60 得缩放，否则直接按缩放值，最终钳制在 0.5–2 |
| `bold` / `weight=bold`         | 粗体                                                                   |
| `italic` / `style=italic`      | 斜体                                                                   |
| `strike` / `del`               | 删除线                                                                 |
| `opacity` / `alpha`            | 透明度，钳制在 0–1                                                     |
| `[wait=N]` / `[wait time="N"]` | 句内暂停 N ms；相邻累加，负值按 0，非法值按纯文本输出                  |
| `[wait]`                       | 句内等推进（不同于独立语句 `wait.advance()`）                          |

样式项用逗号或分号分隔，混合写时需含 `key=value`（如 `color=#ffffff,bold,italic`）；不含样式键的括号内容一律当注音，未知键被渲染器忽略。字符串里写 `[wait time="250"]` 时注意转义双引号。
