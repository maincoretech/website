---
title: 语句 · 输入、界面与资源
group: 语句参考
order: 15
---

<h2 id="input.request"><code>input.request</code></h2>

默认字符串输入或按类型请求输入。

**写法** `input.request(player_name)` / `input.request(player_age, type: number)`

**参数** 下文列出的输入字段

<h2 id="ui.show"><code>ui.show</code> / <code>ui.hide</code></h2>

显示或隐藏一个系统 UI 槽位。

**写法** `ui.show(save)` / `ui.hide(save)`

**参数** 无

<h2 id="ui.message"><code>ui.message</code></h2>

提示或确认弹窗。

**写法** `ui.message(alert, title: "提示", message: "已保存", confirm_text: "知道了", cancel_text: "取消")`

**参数** 四个文本字段**均必填**；可选 `result`

<h2 id="playback.auto"><code>playback.auto</code></h2>

开启或关闭自动播放。

**写法** `playback.auto(true)`

**参数** 无

<h2 id="screen.film"><code>screen.film</code></h2>

开启或关闭胶片模式。

**写法** `screen.film(true)`

**参数** 无

<h2 id="screen.curtain.show"><code>screen.curtain.show</code> / <code>screen.curtain.hide</code></h2>

遮帘显隐。

**写法** `screen.curtain.show()` / `screen.curtain.hide()`

**参数** `color`、`duration`

<h2 id="extra.unlock"><code>extra.unlock</code></h2>

解锁 CG 或 BGM。

**写法** `extra.unlock(cg, room, name: "雨后的房间")`

**参数** `name` **必填**；第一个参数只能是 `cg` 或 `bgm`

<h2 id="assets.loading"><code>assets.loading</code></h2>

配置资源预加载策略。

**写法** `assets.loading() { resource(room, kind: background) }`

**参数** `mode`、`lookahead`、`blocking`；子项 `resource(asset, kind: background / figure)`

## 补充说明

`input.request` 最简单的写法只传变量名，类型默认 `string`，其他值用引擎默认值。可选项有 `type`、`title`、`description`、`placeholder`、`confirm_text`、`required_text`、`required`、`min_length`、`max_length`、`min_value`、`max_value`、`step`、`true_text`、`false_text`。根据 `string`、`number` 或 `bool` 选择对应边界，`step` 要大于 0，下界不能大于上界。先初始化接收结果的变量。`string` 写入字符串，`number` 写入数字变量，`bool` 写入布尔变量。`ui.message` 的第一参数为 `alert` 或 `confirm`，`result` 指向已初始化的布尔变量。

`ui.show` 和 `ui.hide` 能操作 `title`、`save`、`load`、`settings`、`history`、`gallery`、`input`。`assets.loading` 的 `mode` 可用 `auto` 或 `manual`，`lookahead` 填 0–65535 的整数。`resource` 的 `kind` 只接 `background` 或 `figure`。`screen.curtain` 颜色写 `rgba(r, g, b, a)`，时长照常用 `ms` 或 `s`。

```shou
let nickname = "",
input.request(nickname, type: string, title: "怎么称呼？", description: "请输入昵称", placeholder: "名字", confirm_text: "继续", required_text: "请输入昵称", required: true, min_length: 1, max_length: 20),
ui.show(history),
ui.hide(history),
playback.auto(false),
screen.film(false),
extra.unlock(bgm, theme, name: "主题曲"),
assets.loading(mode: auto, lookahead: 8, blocking: false) {
  resource(roof, kind: background),
  resource(rin_sad, kind: figure)
}
```
