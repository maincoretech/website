---
title: 第一个工程
group: 入门
order: 1
---

## 工程结构

这一段会从一个最小工程开始，解释可能的开发流程

```text
my-story/
├── config.yaml
├── assets.yaml
├── characters.yaml
└── scripts/
    └── start.shou
```

## 入口清单

下面是最小的 `config.yaml`。如下文省略 `script.entry` 时，引擎默认从 `start` 场景开始。

```yaml
title: My Story
project: { id: my-story }
adapter: { script: keine }
# script: { entry: start }
```

## 第一个场景

`assets.yaml` 和 `characters.yaml` 都先置空。新建如下内容的 `scripts/start.shou`

对于视觉小说来说，文字是较为重要的故事媒介，先从组织文字开始

```shou
scene start {
  "早上好。",
  "冬天就快要结束了呢——",
  story.end()
}

// 或者你想要来点对话
scene another_start {
  aya: "今天一起走吗？",
  rin: "嗯……可以",
  "身影在傍晚的路灯下重叠，但也没有停留太久。"
}
```

## 校验与运行

然后在 Kēne 仓库根目录运行

```sh
cargo validate /path/to/my-story
cargo dev /path/to/my-story
```

这样可以校验错误并运行dev实例
