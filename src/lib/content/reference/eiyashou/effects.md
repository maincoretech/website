---
title: 镜头、后期和遮罩
group: 用例
order: 7
date: 2026-12-03
---

## 选镜头目标与补间字段

让布景横移，同时把背景虚化，可以把位置和后期字段写在同一条 `camera.move`。下面的目标是 `scene`，人物层保持原来的镜头。需要人物和布景一起移动时改用 `all`。在 `tween` 中明确列出要渐变的数值，其他给定字段随即生效。

```shou
camera.move(scene, x: 120, scale_x: 1.05, blur_amount: 2, tween: [x, blur_amount], duration: 1s),
camera.shake(all, amplitude: 8, frequency: 12, amplitude_randomness: 0.3, frequency_randomness: 0.2, duration: 300ms),
camera.effect(scene, bloom_intensity: 0.4, lut_preset: "warm", lut_intensity: 0.8, duration: 300ms),
camera.effect(scene, focal_distance: none, tween: [], duration: 300ms),
camera.bind(rin_stage, distance: 1.5),
camera.unbind(rin_stage, distance: 1.5)
```

镜面破碎和速度线也能用 `camera.effect` 写。它与 `camera.move` 共用后期字段，只提交要改的值即可。`focal_distance`、`lut_preset` 可用 `none` 清掉。同时改几个效果仍算一次 Action。

```shou
camera.effect(all, speed_lines_intensity: 0.6, speed_lines_radial: true),
camera.effect(all, mirror_shatter_intensity: 0.2, mirror_shatter_seed: 1),
camera.move(all, x: 20, shake: shake(amplitude: 4, frequency: 2),
  tween: [x, shake_amplitude, shake_frequency], duration: 1s),
camera.reset(all, duration: 300ms, easing: ease_out, blocking: true)
```

在命令里嵌套 `shake` 时，省略震动时长就沿用外层 `duration`。振幅、频率和时长都要能确定。如果已经在震动，`shake_amplitude` / `shake_frequency` 会从当前值补间，频率变化也会连续累计相位。第一次震动会直接用指定的振幅和频率，时长表示要震多久。

`camera.reset` 会恢复目标镜头和全部特效，立刻停止震动，视差和镜头绑定则继续保留。省略时长就立即恢复，阻塞只在整组末尾等一次。

## 时长、阻塞与关闭效果

给 `camera.move` 或 `camera.effect` 写 `duration`，意思是用多长时间走到目标。到达后仍会保留那个值。省略时长或写 `0ms` 就立刻生效。

用 `blocking: false` 可以让剧本继续，下一条同一镜头的命令也可能把还在跑的补间换掉。需要先淡入再淡出，可以等第一条完成、插一条 `wait`，或把两段都写进时间轴。

```shou
camera.effect(scene, bloom_intensity: 0.6, duration: 500ms, blocking: true),
wait(1s),
camera.effect(scene, bloom_intensity: 0, duration: 500ms, blocking: true)
```

`tween` 只对传进来并且列出的数值做补间，其他字段立即应用。LUT、色调预设和布尔开关都是离散值。渐渐关闭连续效果时，把强度补间到 0 就行。

`lut_preset: "warm"` 用的是 `assets.yaml` 里的 `luts.warm`，还得给非零 `lut_intensity`。着色器读取 256×16 的 16³ LUT 横向图集。R 沿格内横轴，G 沿纵轴，B 按从左到右的 16 个切片排。

## 给单个立绘加遮罩

先把实例放上舞台。例如 `sprite(rin_stage, rin_smile)` 创建的 ID 是 `rin_stage`。下面将椭圆裁切限制在这个实例上；移除遮罩时传的是遮罩自己的名字 `iris`。

```shou
stage.mask.show(iris, mode: clip, plane: topmost, scope: selected, targets: [rin_stage], shape: ellipse, center_x: 50, center_y: 45, opacity: 0.7, color: rgba(1, 0, 0, 0.8), duration: 300ms),
"光圈停在她脸上。",
stage.mask.hide(iris, duration: 200ms, blocking: false)
```
