---
title: 基础语法
group: 入门
order: 3
date: 2026-12-03
---

## 场景与基本规则

Loader 递归扫描 `scripts/**/*.shou`，一个文件可放多个 `scene id { ... }`，无需 `import`，场景 ID 工程内唯一。默认从 `start` 进入，改入口在 `config.yaml` 设 `script.entry`。

语句用逗号分隔，换行只管排版；注释支持 `//` 和 `/* ... */`。命令调用先写位置参数，再写 `name: value` 命名参数，重复或未知字段在解析阶段直接报错。

## 对白、旁白与标记

| 写法                          | 含义                                          |
| ----------------------------- | --------------------------------------------- |
| `"旁白"`、`rin: "对白"`       | 显示文字；角色 ID 须登记在 `characters.yaml`  |
| `rin: { "第一句", "第二句" }` | 同说话者连续多句，每句独立等推进              |
| `rin: "对白", voice_id`       | 绑定一条 `voices` 语音                        |
| `@arrival rin: "对白"`        | 给对白、旁白或选项加稳定源 ID，工程内不可重名 |
| `"等一下[wait=500]继续"`      | 打字到此处停顿 500 ms                         |
| `"等一下[wait]继续"`          | 打字到此处暂停，等玩家推进再出后半句          |
| `"数量 ${count}"`             | 对白、旁白、选项文本内的纯表达式插值          |
| `"字面量 /${count}"`          | 用 `/${` 转义出字面 `${`                      |

## 变量与表达式

`let` 作用域为整个 `scene`（分支和循环不建新作用域，不同分支里不能重复声明同名 `let`，需提前声明再赋值）。跨场景共享用 `public let`，工程内唯一，需在读写前先执行过声明；同名时局部 `let` 覆盖 `public let`。两类声明都只初始化一次，重返场景保留原值：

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

支持 `bool`、`int`、`float`、`string` 及同类型列表；空列表需显式标类型：`list(bool)`、`list(int)`、`list(float)`、`list(string)`。双引号字符串支持 `\"`、`\\`、`\n`、`\r`、`\t` 转义；`${...}` 插值只在显示文本位置生效，普通命令参数和变量赋值里的字符串不插值：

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

| 类别   | 写法                                                                 | 规则                                        |
| ------ | -------------------------------------------------------------------- | ------------------------------------------- |
| 算术   | 整数、浮点数、`+`、`-`、`*`、`/`、`%`、一元 `-`                      | `/` 得实数；`%` 仅接受整数；除零与溢出报错  |
| 比较   | `==`、`!=`、`<`、`<=`、`>`、`>=`                                     | 与逻辑运算混用时必须加括号                  |
| 布尔   | `and`、`or`、`not`                                                   | 条件须为 `bool`，无隐式真值                 |
| 列表   | `[a, b]`、`list(type)`、`items[i]`、`items.length`、`value in items` | 同类型元素；越界报错；空列表用 `list(type)` |
| 字符串 | `"文本"`、`"${纯表达式}"`                                            | 插值仅限显示文字，列表不可直接插值          |

## 控制流与列表

控制流支持 `if / else if / else`、`loop / break`（跳出最近一层循环）、`choice` 和 `goto / call / return`；赋值支持 `=`、`+=`、`-=`、`*=`、`/=`、`%=`。列表修改用独立语句 `append`、`remove`、`clear`、`insert`、`pop`（`pop` 需用 `into` 指定已声明的接收变量）：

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

`choice` 可省略提示文本，如 `choice { "选项": goto(next_scene) }`；`when` 为 `false` 的项会隐藏，运行到选择时必须至少留一个可见项。`call` 压栈返回点、`return` 返回调用处，`goto` 直接替换当前场景。完整多场景示例见[变量、分支和场景流转](/reference/eiyashou/flow)。
