---
title: 变量、分支和场景流转
group: 用例
order: 5
date: 2026-12-03
---

## 变量与条件

这段剧情中，信任度至少为 2 的玩家能去天台。留在教室则进入一段可返回的支线。用 `if` 决定显示哪句旁白，用 `when` 决定某个选项是否出现在菜单中。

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

线索记在字符串列表里。`append` 追加到末尾，`insert(1, ...)` 插在第二个位置。下面逐条取出线索，列表清空时结束循环。

```shou
let clues = ["票根", "照片"],
let taken = "",
clues.append("钥匙"),
clues.insert(1, "纸条"),
clues.remove("照片"),
loop {
  if (clues.length == 0) { break },
  pop(clues, 0, into: taken),
  "线索：${taken}"
}
```

第一次取出的是“票根”，接着是“纸条”和“钥匙”。若省去索引，`pop(clues, into: taken)` 从末尾取。空列表或越界会报告运行时错误，因此示例先检查长度。
