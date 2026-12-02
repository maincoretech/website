---
title: 语句 · 输入、界面与资源
group: 语句参考
order: 15
date: 2026-12-03
---

<h2 id="input.request"><code>input.request</code></h2>

向玩家请求输入，并将结果写回已经初始化的变量。最简写法是 `input.request(name)`，接收字符串。数值和布尔输入要显式指定 `type`。

| 输入类型         | 接收变量     | 专用字段                                                 |
| ---------------- | ------------ | -------------------------------------------------------- |
| `string`（默认） | 字符串       | `min_length`、`max_length`。上限 0 表示不限长度。        |
| `number`         | 整数或浮点数 | `min_value`、`max_value`、`step`。步长默认 1，须大于 0。 |
| `bool`           | 布尔值       | `true_text`、`false_text` 更改两个选项的显示文字。       |

共同字段有 `title`、`description`、`placeholder`、`confirm_text`、`required_text` 和 `required`。默认要求填写。指定上下限时，下限不得大于上限。

<h2 id="ui.show"><code>ui.show</code> / <code>ui.hide</code></h2>

打开或关闭系统界面，例如 `ui.show(history)`。槽位可以是 `title`、`save`、`load`、`settings`、`history`、`gallery` 或 `input`。

<h2 id="ui.message"><code>ui.message</code></h2>

以 `alert` 显示通知，或以 `confirm` 请求确认。两种模式均须填写 `title`、`message`、`confirm_text`、`cancel_text`。可选的 `result` 写入一个已声明的布尔变量。

```shou
let accepted = false,
ui.message(confirm, title: "离开", message: "确定回到标题画面吗？",
  confirm_text: "离开", cancel_text: "留下", result: accepted),
if (accepted) { ui.show(title) }
```

<h2 id="playback.auto"><code>playback.auto</code></h2>

`playback.auto(true)` 开启全局自动推进，传 `false` 关闭。若只希望某一句自行推进，在那句对白上写 `auto: true`。

<h2 id="screen.film"><code>screen.film</code></h2>

`screen.film(true)` 开启胶片模式，`screen.film(false)` 关闭。

<h2 id="screen.curtain.show"><code>screen.curtain.show</code> / <code>screen.curtain.hide</code></h2>

显示或收起屏幕遮帘。`color` 用归一化的 RGBA，`duration` 用 `ms` 或 `s`。例如 `screen.curtain.show(color: rgba(0, 0, 0, 1), duration: 300ms)` 显示一道黑幕。

<h2 id="extra.unlock"><code>extra.unlock</code></h2>

将资源加入鉴赏列表。`extra.unlock(cg, room, name: "雨后的房间")` 接受背景素材，`extra.unlock(bgm, theme, name: "主题曲")` 接受音乐素材。`name` 是必填的显示名。再次解锁同一个资源只更新名字，列表仍保留一份。鉴赏入口及排序由工程配置决定。[解锁与排序示例](/reference/eiyashou/interface)

<h2 id="assets.loading"><code>assets.loading</code></h2>

切换预加载策略。手动模式按列出的资源准备图片，自动模式按当前指令位置和后续场景引用预测资源。块内至少写一条 `resource`。

| 字段        | 默认值  | 含义                                                                                |
| ----------- | ------- | ----------------------------------------------------------------------------------- |
| `mode`      | `auto`  | `manual` 使用显式资源清单。                                                         |
| `lookahead` | 20      | 自动模式向前看的指令数。脚本接受 0–65535 的整数，当前运行时的预测窗口限定在 1–500。 |
| `blocking`  | `false` | 写 `true` 会把策略要求的资源列为就绪条件。                                          |

<h3 id="resource"><code>resource</code></h3>

在加载块中登记一个背景或立绘。第一个参数是资源 ID，`kind: background` 和 `kind: figure` 分别查 `backgrounds` 与 `figures`。

```shou
assets.loading(mode: manual, blocking: false) {
  resource(roof, kind: background),
  resource(rin_smile, kind: figure)
}
```

## 补充说明

输入框对应当前剧本变量，鉴赏解锁对应玩家的持久记录，预加载提示对应场景资源。把输入结果带到另一章时可以用 `public let`；要让玩家在通关后还能回看音乐或 CG，则用 `extra.unlock`。
