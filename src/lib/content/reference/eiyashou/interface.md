---
title: 输入、界面和加载
group: 用例
order: 10
date: 2026-12-03
---

## 输入

让玩家填名字时，先用空字符串声明接收变量。`input.request` 等输入完成后再继续，后面的对白就能直接使用该值。

```shou
let player_name = "",
input.request(player_name, title: "怎么称呼你？", min_length: 1, max_length: 20),
"欢迎回来，${player_name}。"
```

数字和是非选择也能用相同的命令。例如 `let seats = 1` 后接 `input.request(seats, type: number, min_value: 1, max_value: 4, step: 1)`，只允许输入指定范围。`type: bool` 需要布尔变量，可以用 `true_text` 和 `false_text` 指定按钮文字。

## 系统界面

要让玩家确认一次不可逆的剧情选择，用 `ui.message(confirm, ...)` 接收结果，再由剧本决定下一步。只传达消息时，使用同样四个文字字段，把模式改为 `alert`。

```shou
let leave = false,
ui.message(confirm, title: "离开教室", message: "要把门锁上吗？",
  confirm_text: "锁门", cancel_text: "留下", result: leave),
if (leave) { "你转动了钥匙。" } else { "你又坐了一会儿。" }
```

系统槽位可由剧本直接打开，例如 `ui.show(history)` 打开历史记录。要给玩家回顾某张 CG，可在首次到达该情节时解锁它。

```shou
background(room),
"雨停了。",
extra.unlock(cg, room, name: "雨后的房间")
```

在 `config.yaml` 写 `features: { extra: true }` 后，标题画面会出现鉴赏入口。还可以指定优先顺序，列表填素材 ID。已解锁且列出的条目优先，其余已解锁内容按名称、资源 ID 排列。解锁记录独立于剧情存档，读回解锁前的进度也能在鉴赏中看到它。

```yaml
features: { extra: true }
extra:
  cg_order: [room, roof]
  bgm_order: [theme]
```

## 预加载

知道下一幕会出现哪些图时，用 `manual` 明确列出。这里的 `blocking: true` 会等待两张图就绪；适合将等待安排在切幕之前。

```shou
assets.loading(mode: manual, blocking: true) {
  resource(room, kind: background),
  resource(rin_smile, kind: figure)
},
background(room),
sprite(rin, rin_smile)
```

一般章节可用 `auto`，由引擎根据当前指令位置预测后续资源。想让已经显示的对白继续响应，并在后台准备下一幕时保留默认的 `blocking: false`。[完整参数](/reference/eiyashou/ui#assets.loading)
