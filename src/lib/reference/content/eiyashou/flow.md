---
title: 变量、分支和场景流转
group: 用例
order: 5
---

## 变量与条件

拿到某个道具以后才给玩家看新选项，可以先用布尔变量记状态，再用 `if` 或 `when` 读取它。条件要算出布尔值。`/` 是实数除法，`%` 只接整数。支持插值的文字可以放纯表达式，列表需要先转换成合适的值。

```shou
scene start {
  let trust = 2,
  let visits = 0,
  if ((trust >= 2) and (visits == 0)) {
    "她似乎在等你。"
  } else {
    "天台上空无一人。"
  },
  choice("现在去哪里？") {
    "去天台" when (trust >= 2): goto(rooftop),
    "留在教室": { visits += 1, call(classroom) }
  },
  "回到主线。",
  story.end()
}

scene rooftop {
  "风很大。",
  story.end()
}

scene classroom {
  "你又看了一眼教室。",
  return
}
```

## 场景跳转

例如从教室进走廊，这一章就交给了走廊场景，可以用 `goto`。如果只是进一个子场景处理完再回来，用 `call`，等遇到 `return` 或子场景走完就回到调用处。普通入口走到末尾不会自动跑下一个文件，章节尾自己写 `goto(下一章)`，到结局时写 `story.end()`。把这些 scene 拆到不同文件里也一样。

`choice` 里 `when` 为 false 的选项会隐藏。都被隐藏时会报运行时错误。选项块 `{}` 留空，选完会接着跑后面的语句。

## 列表与循环

想记背包、线索或玩家选过的东西时，可以用列表和循环。

```shou
let clues = ["票根", "照片"],
let taken = "",
clues.append("钥匙"),
clues.insert(1, "纸条"),
clues.remove("照片"),
pop(clues, 0, into: taken),
clues.clear(),
let count = 0,
loop {
  count += 1,
  if (count >= 3) { break },
  wait(100ms)
}
```

`pop` 省略索引也能用。列表空了或索引越界，目标变量原来的值还在。写循环时要留能等待或退出的路径，否则会报错。
