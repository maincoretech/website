---
title: 变量、分支和场景流转
group: 用例
order: 5
date: 2026-12-03
---

## 变量与分支

`if` 控制分支逻辑，`when` 控制选项是否显示：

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

切章不返回用 `goto`，进支线后要回来用 `call`（子场景遇 `return` 或自然结束即回到调用处）。场景走到末尾不会自动续跑下一个文件，需显式 `goto` 或 `story.end()`；把 `scene` 拆在不同文件里行为完全一样。

`choice` 里 `when` 为 `false` 的项会隐藏，全部隐藏会报运行时错误；选项块写 `{}` 留空则直接往下执行。

## 列表与循环

`append` 追加到末尾，`insert(1, ...)` 插到索引 1；`pop` 省略索引时从末尾取，空列表或越界报运行时错误，所以循环前先判空：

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

依次输出「票根」「纸条」「钥匙」。
