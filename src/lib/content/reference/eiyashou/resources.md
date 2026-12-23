---
title: 资源与人物
group: 入门
order: 2
date: 2026-12-03
---

## 资源清单

根目录 `assets.yaml` 把工程相对路径映射成剧本里用的素材 ID（例如 `background(room)` 对应 `assets/room.webp`）。挪文件只要改清单，剧本不动：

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

同类别里每个文件只登记一次，`tags` 供编辑器筛选。正式发行图片用 WebP、独立音频用 Ogg Opus；视频封装和编码取决于平台与后端，需上目标设备实测。

`voices`、`bgm`、`se` 支持 `gain_db` 增益校准（−60 到 +12 dB，默认 0 dB），全局生效；单次压低音量用剧本参数（如 `bgm(theme, volume: 0.5)`），增益、剧本音量、玩家音量与淡变会叠乘。

## 人物清单

角色 ID 写在台词前，`name` 是显示名（下面配置支持 `rin: "早上好。", rin_hello`；十六进制颜色需加引号防止 YAML 识别成注释）：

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

`name` 必填；`avatar` 和 `expressions` 均引用 `figures` 里的 ID（数组顺序即帧序）。`display` 供 Editor 插入立绘时生成默认布局，例如 `height_percent: 85` 对应 `layout: viewport(height: 0.85)`。剧本里单独显隐头像用 `avatar.show(rin_smile)`。

## 实例前缀通配

`sprite(rin_body, rin_smile)` 创建舞台实例 `rin_body`。如果把身体、眼睛、嘴部实例都以 `rin_` 命名，退场时一条 `hide(rin_*)` 就能一起清掉。通配符匹配的是实例 ID 前缀，不影响清单里的素材本身；详见[背景、立绘和焦点](/reference/eiyashou/staging)。
