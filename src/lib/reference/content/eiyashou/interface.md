---
title: 输入、界面和加载
group: 用例
order: 10
---

## 输入

想请玩家输入名字或数字，先声明一个变量来接结果。输入类型是 `string`、`number` 或 `bool`，下面各写一个例子。

```shou
let player_name = "",
let player_age = 0,
let agreed = false,
input.request(player_name, title: "你的名字", confirm_text: "确定"),
input.request(player_age, type: number, title: "年龄", min_value: 0, max_value: 120, step: 1),
input.request(agreed, type: bool, title: "同意吗？", true_text: "同意", false_text: "再想想")
```

## 系统界面

要调出游戏自己的界面，可以选 `title`、`save`、`load`、`settings`、`history`、`gallery` 或 `input` 槽位。确认框的 `result` 接收一个已初始化的布尔变量。确认时写 `true`，取消时写 `false`。

```shou
let confirmed = false,
ui.show(save),
ui.hide(save),
ui.message(confirm, title: "继续？", message: "离开这里吗？", confirm_text: "离开", cancel_text: "留下", result: confirmed),
playback.auto(false),
screen.film(true),
screen.curtain.show(color: rgba(0, 0, 0, 1), duration: 300ms),
screen.curtain.hide(color: rgba(0, 0, 0, 0), duration: 300ms),
extra.unlock(cg, room, name: "雨后的房间")
```

## 预加载

只需通知玩家时，`ui.message` 也可用 `alert`。图和音乐的画廊解锁分别写 `cg` 和 `bgm`。知道下一幕要用到某个资源，也可以提前告诉加载器。

```shou
assets.loading(mode: manual, lookahead: 5, blocking: true) {
  resource(room, kind: background),
  resource(rin_smile, kind: figure)
}
```
