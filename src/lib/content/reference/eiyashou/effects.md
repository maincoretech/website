---
title: 镜头、后期和遮罩
group: 用例
order: 7
date: 2026-12-03
---

## 镜头目标与补间

`camera.move` 支持在同一步里写变换和后期字段：目标选 `scene` 只动布景，选 `all` 连人物一起动；`tween` 指定需要补间的字段，未列出的立即生效：

```shou
camera.move(scene, x: 120, scale_x: 1.05, blur_amount: 2, tween: [x, blur_amount], duration: 1s),
camera.shake(all, amplitude: 8, frequency: 12, amplitude_randomness: 0.3, frequency_randomness: 0.2, duration: 300ms),
camera.effect(scene, bloom_intensity: 0.4, lut_preset: "warm", lut_intensity: 0.8, duration: 300ms),
camera.effect(scene, focal_distance: none, tween: [], duration: 300ms),
camera.bind(rin_stage, distance: 1.5),
camera.unbind(rin_stage, distance: 1.5)
```

`camera.effect` 与 `camera.move` 共用后期字段，做稀疏更新（镜面破碎、速度线也在里面），`focal_distance` 和 `lut_preset` 传 `none` 清除，一次可改多项：

```shou
camera.effect(all, speed_lines_intensity: 0.6, speed_lines_radial: true),
camera.effect(all, mirror_shatter_intensity: 0.2, mirror_shatter_seed: 1),
camera.move(all, x: 20, shake: shake(amplitude: 4, frequency: 2),
  tween: [x, shake_amplitude, shake_frequency], duration: 1s),
camera.reset(all, duration: 300ms, easing: ease_out, blocking: true)
```

嵌套 `shake(...)` 省略时长时沿用外层 `duration`，振幅、频率和时长都须可确定。已在震动时，`shake_amplitude` / `shake_frequency` 从当前值补间并保持相位连续；首次起震直接按设定值跑完 `duration`。

`camera.reset` 重置变换与全部后期并立刻停震（保留视差和镜头绑定），省略时长则立即生效，阻塞只在整组结束等一次。

## 时长、阻塞与关闭效果

`duration` 决定过渡时间（省略或 `0ms` 为立即生效），到达目标值后保持。设 `blocking: false` 不阻塞剧本，后续同目标镜头命令可能顶掉未跑完的补间；需要淡入再淡出时用阻塞 + `wait` 或写进时间轴：

```shou
camera.effect(scene, bloom_intensity: 0.6, duration: 500ms, blocking: true),
wait(1s),
camera.effect(scene, bloom_intensity: 0, duration: 500ms, blocking: true)
```

`tween` 只作用于传入的数值字段；LUT、色调预设和布尔开关离散生效，关闭连续效果把强度补间回 0 即可。

`lut_preset: "warm"` 引用 `assets.yaml` 的 `luts.warm`（需配非零 `lut_intensity`）。着色器按 256×16 的 16³ 横向图集采样：格内横轴 R、纵轴 G、从左到右 16 切片为 B。

## 单立绘遮罩

先创建舞台实例（如 `rin_stage`），再用 `scope: selected` + `targets` 限定裁切对象；隐藏时传遮罩自身的 ID（`iris`）：

```shou
stage.mask.show(iris, mode: clip, plane: topmost, scope: selected, targets: [rin_stage], shape: ellipse, center_x: 50, center_y: 45, opacity: 0.7, color: rgba(1, 0, 0, 0.8), duration: 300ms),
"光圈停在她脸上。",
stage.mask.hide(iris, duration: 200ms, blocking: false)
```
