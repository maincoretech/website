---
title: 第一个工程
group: 入门
order: 1
date: 2026-12-03
---

## 最小工程目录

放齐下面四个文件就能跑通预览（纯旁白 + 选项，不依赖任何素材）：

```text
my-story/
├── config.yaml
├── assets.yaml
├── characters.yaml
└── scripts/
    └── start.shou
```

## 入口清单

在 `config.yaml` 中指定原生适配器（默认入口场景为 `start`）：

```yaml
title: 雨停之前
project: { id: before-the-rain-stops }
adapter: { script: keine }
```

`assets.yaml` 写 `{}`，`characters.yaml` 写 `characters: {}`，两个文件都必须存在。

## 第一个场景

保存为 `scripts/start.shou`：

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

入口按 `scene` 后的 ID 查找，和文件名无关。若改名为 `opening`，需在 `config.yaml` 里加 `script: { entry: opening }`。场景 ID 在整个工程内唯一。

## 校验与运行

在 Kēne 仓库根目录执行（把路径换成实际工程目录）：

```sh
cargo validate /path/to/my-story
cargo dev /path/to/my-story
```

也可以直接用 Editor 打开目录点 Preview。需要加说话人、图片和语音时，继续看[资源与人物](/reference/eiyashou/resources)。
