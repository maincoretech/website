---
title: 资源与人物
group: 入门
order: 2
date: 2026-12-03
---

## 资源清单

在工程根目录的 `assets.yaml` 给文件起一个剧本能引用的名字。下例中的 `room` 是背景 ID，因此 `background(room)` 会显示 `assets/room.webp`。路径从工程根目录起算。只要 ID 稳定，移动素材文件后改清单即可。

```yaml
backgrounds:
  room: assets/room.webp
  roof: { path: assets/roof.webp, tags: [outdoor] }
figures:
  rin_smile: assets/rin_smile.webp
  rin_sad: assets/rin_sad.webp
  rin_neutral: assets/rin_neutral.webp
voices:
  rin_hello: assets/rin_hello.opus
bgm:
  theme: { path: assets/theme.opus, gain_db: -3 }
se:
  bell: assets/bell.opus
  rain: assets/rain.opus
videos:
  opening: assets/opening.mp4
particles:
  snow_texture: assets/snow.webp
  iris_mask: assets/iris.webp
  paper_grain: assets/paper.webp
luts:
  warm: assets/warm-lut.webp
```

同一类别里，一个文件只登记一次。`tags` 供编辑器整理素材。图像用 WebP，发行用的独立音频用 Ogg Opus。视频的容器和编解码还取决于平台和 Engine 启用的后端，最好用目标设备播放一次。

`voices`、`bgm` 和 `se` 都接受 `gain_db`，范围 −60 到 +12 dB，默认 0 dB。上例中的主题曲会在每次播放时应用 −3 dB 的校准。若只想让曲子在某场对白里轻一些，写 `bgm(theme, volume: 0.5)`。素材校准、剧本音量、玩家音量和淡变会叠乘。

## 人物清单

角色 ID 决定台词前写什么，`name` 决定玩家看到什么。下面这份 `characters.yaml` 允许剧本写 `rin: "早上好。", rin_hello`。颜色值加上引号，以便 YAML 保留井号。

```yaml
characters:
  rin:
    name: 凛
    color: '#BAEBFF'
    avatar: rin_smile
    expressions:
      smile: [rin_smile]
      blink: [rin_smile, rin_sad, rin_smile]
    display:
      position: right
      height_percent: 85
```

`name` 必填。`avatar` 和 `expressions` 都引用 `figures` 的 ID；`expressions` 中数组的次序就是帧序。`display` 供 Editor 插入立绘时生成位置和尺寸。这里写 85 表示视口高度的 85%，生成的剧本对应 `layout: viewport(height: 0.85)`。在剧本里单独显示头像用 `avatar.show(rin_smile)`。

## 通配符

`sprite(rin_body, rin_smile)` 创建名为 `rin_body` 的舞台实例。眼睛和嘴部也可以各占一个实例，统一用 `rin_` 开头，离场时一条 `hide(rin_*)` 全部隐藏。通配符匹配实例 ID 的前缀；清单中叫 `rin_sad` 的图片本身仍可继续使用。[立绘与动态部件](/reference/eiyashou/staging)
