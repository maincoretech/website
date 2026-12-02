---
title: 第一个工程
group: 入门
order: 1
date: 2026-12-03
---

## 工程结构

把下面四个文件放进同一个目录就能预览。这个工程只有旁白和两个选项，可以先把剧情跑通，再加素材。

```text
my-story/
├── config.yaml
├── assets.yaml
├── characters.yaml
└── scripts/
    └── start.shou
```

## 入口清单

在 `config.yaml` 中指定原生剧本适配器。场景入口默认叫 `start`。

```yaml
title: 雨停之前
project: { id: before-the-rain-stops }
adapter: { script: keine }
```

把 `{}` 写入 `assets.yaml`，把 `characters: {}` 写入 `characters.yaml`。两个清单都需要存在。

## 第一个场景

将下面这段保存为 `scripts/start.shou`。两条分支各显示一句旁白，之后都接着执行 `story.end()`。

```shou
scene start {
  "屋檐下还在滴水。",
  choice("现在走吗？") {
    "再等一会儿": { "最后一滴雨落进了水坑。" },
    "撑伞出门": { "伞面响了两声，街上已经放晴。" }
  },
  story.end()
}
```

入口按 `scene` 后面的 ID 查找。改文件名可以照常运行，若把场景改为 `opening`，也要在 `config.yaml` 加上 `script: { entry: opening }`。同一个场景 ID 在整个工程中只能出现一次。

## 校验与运行

在 Kēne 源码仓库执行以下命令，将路径换成刚建的目录。

```sh
cargo validate /path/to/my-story
cargo dev /path/to/my-story
```

也可以在 Editor 打开工程目录，点击 Preview。从 `start` 分别走一遍两个选项，各自会显示不同的末句。要给台词加上说话者和语音，可以接着查[资源与人物](/reference/eiyashou/resources)。
