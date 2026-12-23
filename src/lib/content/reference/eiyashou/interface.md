---
title: 输入、界面和加载
group: 用例
order: 10
date: 2026-12-03
---

## 玩家输入

先声明接收变量，`input.request` 会阻塞到输入完成并写回该变量：

```shou
let player_name = "",
input.request(player_name, title: "怎么称呼你？", min_length: 1, max_length: 20),
"欢迎回来，${player_name}。"
```

数值和布尔输入走同一命令：例如 `let seats = 1` 配 `input.request(seats, type: number, min_value: 1, max_value: 4, step: 1)`；`type: bool` 需布尔变量，可用 `true_text` / `false_text` 改按钮文案。

## 系统界面与鉴赏

`ui.message(confirm, ...)` 弹确认框并把结果写入布尔变量；纯提示把模式改成 `alert`，同样传四个文案字段：

```shou
let leave = false,
ui.message(confirm, title: "离开教室", message: "要把门锁上吗？",
  confirm_text: "锁门", cancel_text: "留下", result: leave),
if (leave) { "你转动了钥匙。" } else { "你又坐了一会儿。" }
```

`ui.show(history)` 等可直接呼出系统界面；到达剧情节点时用 `extra.unlock` 解锁鉴赏项：

```shou
background(room),
"雨停了。",
extra.unlock(cg, room, name: "雨后的房间")
```

在 `config.yaml` 打开 `features: { extra: true }` 后标题页显示鉴赏入口，`cg_order` / `bgm_order` 按素材 ID 指定排前顺序（未列出的已解锁项按名称和 ID 排）。解锁状态独立于剧情存档，读旧档不会丢失：

```yaml
features: { extra: true }
extra:
  cg_order: [room, roof]
  bgm_order: [theme]
```

## 预加载

切幕前需要确保下一批图就绪时，用 `mode: manual` 配 `blocking: true`：

```shou
assets.loading(mode: manual, blocking: true) {
  resource(room, kind: background),
  resource(rin_smile, kind: figure)
},
background(room),
sprite(rin, rin_smile)
```

常规章节用默认 `mode: auto` 让引擎按指令位置自动预读，保持 `blocking: false` 即可在后台加载而不卡当前对白；详细参数见 [`assets.loading`](/reference/eiyashou/ui#assets.loading)。
