---
title: 资源与人物
group: 入门
order: 2
---

## 资源清单

要更进一步让场景有画面和声音，先把文件放进工程，然后在 `assets.yaml` 里给它们分配 ID。正式素材固定使用 WebP 图像和 Ogg Opus 音频，视频则依照嵌入的ffmpeg而定。

左边的键就是 ID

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
  theme: assets/theme.opus
se:
  bell: assets/bell.opus
  rain: assets/rain.opus
videos:
  opening: assets/opening.webm
particles:
  snow_texture: assets/snow.webp
luts:
  warm: assets/warm-lut.webp
```

## 人物清单

角色的显示姓名和颜色放在 `characters.yaml` 里。以凛的例子来说就是

```yaml
characters:
  rin:
    name: 凛
    color: '#BAEBFF'
    avatar: rin_smile
    expressions:
      smile: [rin_smile]
      blink: [rin_smile, rin_sad, rin_smile]
```

`avatar` 和 `expressions` 引用的是 `figures` 里的 ID。当然也有专门的命令来控制头像或表情的状态。多帧表情顺序排列，播放时用 `sprite.sequence`。

`particles` 清单里登记的是纹理。使用 `particle.show` 时，第一个参数给实例起名，第二个指定粒子的预设。

## 通配符

要批量操作可以使用通配符，比如 `rin_*` 在这里匹配的是立绘槽位的 ID 前缀。
