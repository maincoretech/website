---
title: 基础语法
group: 入门
order: 3
date: 2026-12-03
---

## 场景与入口

一个 `.shou` 里可以有多个 `scene id { ... }`，Loader 会递归读取 `scripts/**/*.shou`。每个 scene 在工程内用唯一的 ID。剧本默认从 `start` 场景开始。要从另一个场景开始，在 `config.yaml` 里把 `script.entry` 设为那个场景的 ID。入口按场景 ID 查找，文件可以自由拆分和命名，也不用写 `import`。

语句用逗号分隔。换行只影响排版，因此长命令可以分行写。`//` 到行尾表示注释，`/* ... */` 可以跨行。调用命令时先写位置参数，再写 `name: value` 命名参数。重复字段和未知字段会在解析时报告。

## 对白、旁白与标记

| 写法                          | 含义                                           |
| ----------------------------- | ---------------------------------------------- |
| `"旁白"`、`rin: "对白"`       | 显示文字；人物 ID 需要包含在 `characters.yaml` |
| `rin: { "第一句", "第二句" }` | 同一说话者连续多句，每句单独等待推进           |
| `rin: "对白", voice_id`       | 在对白后关联一条 `voices` 资源用于语音         |
| `@arrival rin: "对白"`        | 给对白、旁白或选择项稳定源 ID；全项目不得重复  |
| `"等一下[wait=500]继续"`      | 打字到标记时暂停 500 毫秒                      |
| `"等一下[wait]继续"`          | 打字到标记时暂停，等玩家推进后显示后半句       |
| `"数量 ${count}"`             | 仅在对白、旁白、选择项文本中插入纯表达式       |
| `"字面量 /${count}"`          | 用 `/${` 显示原样的 `${`，不做插值             |

## 变量与表达式

`let` 声明的变量在整个场景内可见。分支和循环沿用所属场景的作用域，在两个分支里各声明一次同名变量会重复。可以在分支前声明，再在每条路线上分别赋值。

跨场景共享的变量用 `public let`，名字在工程里唯一。其他场景要等声明执行后才能读写。场景变量和共享变量同名时，当前场景优先使用自己的变量。两种声明都只初始化一次，重返场景时保留已有的值。

```shou
scene start {
  public let trust = 0,
  let enabled = false,
  enabled = not enabled,
  goto(hallway)
}

scene hallway {
  let enabled = false,
  trust += 1,
  "信任度：${trust}，走廊开关：${enabled}。"
}
```

变量可用 `bool`、`int`、`float`、`string`，也可以是同一种元素的列表。要从空列表开始，用 `list(bool)`、`list(int)`、`list(float)` 或 `list(string)`。

用双引号包裹普通字符串，支持 `\"`、`\\`、`\n`、`\r`、`\t` 这些转义。插值留给对白等支持的文字位置，普通命令参数和变量值里的字符串不解析插值。

```shou
let names = ["凛", "澪"],
let empty_names = list(string),
let count = names.length,
let first = names[0],
let found = "凛" in names,
let average = count / 2,
if ((count > 0) and (not false)) {
  "第一位是 ${first}，一共 ${count} 位。"
} else if (found) {
  "找到凛了。"
} else {
  "名单为空。"
}
```

| 表达式类别 | 可用写法                                                             | 边界                                            |
| ---------- | -------------------------------------------------------------------- | ----------------------------------------------- |
| 数字与算术 | 整数、浮点数、`+`、`-`、`*`、`/`、`%`、一元 `-`                      | `/` 得到实数；`%` 只接受整数；除零和溢出报错    |
| 比较       | `==`、`!=`、`<`、`<=`、`>`、`>=`                                     | 混用比较与逻辑运算时显式加括号                  |
| 布尔       | `and`、`or`、`not`                                                   | 条件必须是 `bool`，没有 truthy                  |
| 列表       | `[a, b]`、`list(type)`、`items[i]`、`items.length`、`value in items` | 同类型元素；索引越界报错；空列表用 `list(type)` |
| 字符串     | `"文本"`、`"${纯表达式}"`                                            | 插值仅供显示文字使用，列表不能直接插值          |

## 控制流与列表

控制流用 `if / else if / else`、`loop / break`、`choice` 和 `goto / call / return`。`break` 只离开最近一层循环。赋值可以用 `=`、`+=`、`-=`、`*=`、`/=` 和 `%=`。想改列表就单写一条 `append`、`remove`、`clear`、`insert` 或 `pop`，其中 `pop` 要把结果写入已经声明的变量，用 `into` 指定。

```shou
let items = list(string),
let removed = "",
items.append("钥匙"),
items.insert(0, "票根"),
pop(items, 0, into: removed),
items.remove("钥匙"),
items.clear(),
choice("下一步") {
  @search "继续调查" when (removed == "票根"): goto(search_room),
  @leave "先离开": { wait(200ms), call(hallway) }
}
```

`choice` 可以省去提示，直接写 `choice { "选项": goto(next_scene) }`。`when` 为 false 的选项会藏起来，因此运行到选择时至少得剩一个可见项。
`call` 会记住返回位置，`return` 回到调用处。`goto` 把当前场景替换为新场景。需要多文件连起来写的完整例子见[场景流转](/reference/eiyashou/flow)。
