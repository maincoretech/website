---
title: 音效、视频、粒子
group: 用例
order: 9
date: 2026-12-03
---

## 房间里的雨声

把一场戏拆成三路声音：音乐走 `bgm`，持续的环境声和一次性的门铃走 `se`，角色说话时把 `voices` 素材挂在对白后。这样离开房间时，可以只淡出雨声。

```shou
bgm(theme, volume: 0.65, fade: 500ms),
se(rain, id: room_rain, loop: true, volume: 0.35, fade: 1s),
se(bell, fade_out: 150ms),
rin: "有人按门铃。", rin_hello,
se.stop(room_rain, fade: 500ms)
```

`room_rain` 命名的是播放实例。多个场景可以引用同一个 `rain` 素材，停止某个实例时使用它的名字。`se.stop(*)` 停止所有音效。停止音乐用 `bgm(none, fade: 500ms)`，手动发起的语音用 `vocal.stop()`。

## 音效包络与替换

播放时的 `fade` 从声音实际开始播放时计算，加载和暂停不会消耗这段淡入。需要柔和的自然结尾时，在一次性音效上写 `fade_out`，引擎在素材末尾前开始减弱音量，保留整段样本。循环声没有自然终点，在 `se.stop` 上指定退出时长。

要在同一个位置切换环境声，重复使用实例 ID。引擎等新声音就绪，再按新命令的 `fade` 交叉淡变。这个过程也可以用来调低同一段雨声。

```shou
se(rain, id: room_rain, loop: true, volume: 0.2, fade: 800ms)
```

## 视频和粒子

过场片播完才继续时，用 `video(opening)`。要把片段叠在场景上并让下一句对白立刻出现，给视频命名，设置 `mode: mixed`。循环视频在场景退出时显式停止。

```shou
video.play(window_view, opening, mode: mixed, loop: true, muted: true, alpha: 0.5),
"窗玻璃上映出了街灯。",
video.stop(window_view, fade: 300ms)
```

落雪可以直接用内建预设。`snow` 是发射器的 ID，`LIGHT_SNOW` 决定粒子行为。如果需要自己的贴图，在 `particles` 清单登记后再传 `texture`。同一场戏可以有多个发射器，离场时按 ID 关掉对应的一层。

```shou
particle.show(snow, LIGHT_SNOW, texture: snow_texture, count: 80, wind: 0, fade_in: 200ms),
"雪几乎是直直落下来的。",
particle.hide(snow, duration: 500ms)
```

视频的默认等待方式、粒子的速度和可用预设见[音视频与粒子参数](/reference/eiyashou/playback)。
