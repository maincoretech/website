---
title: 语句 · 镜头与舞台
group: 语句参考
order: 13
date: 2026-12-03
---

<h2 id="camera.move"><code>camera.move</code></h2>

同一步设置镜头变换、后期与震动。

**写法** `camera.move(scene, x: 120)`

**参数** 变换九字段、后期字段、`shake`、`duration`、`easing`、`blocking`、`tween`

<h2 id="camera.reset"><code>camera.reset</code></h2>

同步恢复变换与全部特效，停止震动。

**写法** `camera.reset(all)`

**参数** `duration`、`easing`、`blocking`；默认 0ms、linear、true

<h2 id="camera.shake"><code>camera.shake</code></h2>

震动场景、人物或全部画面。

**写法** `camera.shake(all, amplitude: 8, frequency: 12, duration: 300ms)`

**参数** `amplitude`、`frequency`、`duration` **必填**；`amplitude_randomness`、`frequency_randomness`、`axis`、`falloff`、`blocking` 可选

<h2 id="camera.bind"><code>camera.bind</code> / <code>camera.unbind</code></h2>

绑定或解绑镜头对象。

**写法** `camera.bind(rin_stage, distance: 1.5)` / `camera.unbind(rin_stage, distance: 1.5)`

**参数** `distance` **必填**

<h2 id="camera.effect"><code>camera.effect</code></h2>

稀疏更新后期。

**写法** `camera.effect(scene, bloom_intensity: 0.4)`

**参数** 至少一个下述后期字段；另可用 `duration`、`easing`、`blocking`、`tween`

<h2 id="stage.mask.show"><code>stage.mask.show</code></h2>

显示或更新舞台遮罩。

**写法** `stage.mask.show(iris, shape: ellipse)`

**参数** 下述遮罩字段，以及 `duration`、`blocking`

<h2 id="stage.mask.hide"><code>stage.mask.hide</code></h2>

关闭指定遮罩。

**写法** `stage.mask.hide(iris)`

**参数** `duration`、`blocking`

<h2 id="stage.animate"><code>stage.animate</code></h2>

关键帧与定时事件的组合。

**写法** `stage.animate(opening, duration: 2s) { track(camera, x) { key(time: 0ms, value: 0), key(time: 2s, value: 48) } }`

**参数** `duration` **必填**；`repeat`、`infinite`、`playback_rate`、`blocking` 可选

## 补充说明

镜头目标可选 `scene`、`characters`、`all`、`none`。九个变换字段：`x`、`y`、`alpha`、`scale_x`、`scale_y`、`rotation`、`blur`、`width`、`height`。`camera.move` 至少带一个变换、后期或 `shake` 字段；镜面破碎和速度线均支持稀疏更新。

`tween: [x, blur_amount]` 仅对列出的已传数值做补间；省略时整条命令补间，`tween: []` 立即生效且不额外阻塞。传未知、重复或离散通道会报错。嵌套震动通道名为 `shake_amplitude`、`shake_frequency`；`lut_preset`、`color_tone` 和布尔字段直接生效。

`shake: shake(...)` 支持 `amplitude`、`frequency`、`duration`、`axis`、`falloff`、`amplitude_randomness`、`frequency_randomness`，阻塞控制写在外层命令。

`axis` 可选 `x` / `y` / `both`，`falloff` 可选 `linear` / `exponential`，`*_randomness` 范围 0–1，`amplitude` ≥ 0，`frequency` > 0（`event.camera.shake` 同理）。

## `camera.effect` 字段

下表后期字段均可用于 `camera.effect` 和 `camera.move`（稀疏更新）。除 `focal_distance`、`lut_preset`、`color_tone` 及三个布尔字段（`godray_parallel`、`speed_lines_radial`、`speed_lines_region_ellipse`）外均为数值；`focal_distance` 与 `lut_preset` 传 `none` 清除，`color_tone` 可选 `none` / `grayscale` / `sepia`。公共控制字段 `duration`、`easing`、`blocking`、`tween` 见上文。

| 效果组         | 完整字段名                                                                                                                                                                                                                                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 焦点与基础     | `focal_distance`、`blur_strength`、`distortion_strength`、`vignette_intensity`、`vignette_size`、`blur_amount`                                                                                                                                                                                                                      |
| 色调           | `color_tone`、`color_tone_intensity`、`color_exposure`、`color_brightness`、`color_contrast`、`color_saturation`、`color_temperature`                                                                                                                                                                                               |
| 胶片与冲击     | `old_film_intensity`、`shock_intensity`                                                                                                                                                                                                                                                                                             |
| 光束           | `godray_intensity`、`godray_angle`、`godray_gain`、`godray_lacunarity`、`godray_speed`、`godray_parallel`、`godray_center_x`、`godray_center_y`                                                                                                                                                                                     |
| LUT 与基本后期 | `lut_preset`、`lut_intensity`、`bloom_intensity`、`chromatic_aberration`、`pixelate_size`、`glitch_intensity`、`crt_intensity`、`sharpen_strength`                                                                                                                                                                                  |
| 模糊           | `radial_blur_strength`、`radial_blur_center_x`、`radial_blur_center_y`、`motion_blur_strength`、`motion_blur_angle`、`zoom_blur_strength`、`zoom_blur_center_x`、`zoom_blur_center_y`                                                                                                                                               |
| 光漏与镜头光斑 | `light_leak_intensity`、`light_leak_angle`、`lens_flare_intensity`、`lens_flare_center_x`、`lens_flare_center_y`                                                                                                                                                                                                                    |
| 颗粒与热浪     | `film_grain_intensity`、`film_grain_size`、`heat_haze_intensity`、`heat_haze_speed`、`heat_haze_scale`                                                                                                                                                                                                                              |
| 水波与雾       | `water_ripple_intensity`、`water_ripple_frequency`、`water_ripple_speed`、`water_ripple_center_x`、`water_ripple_center_y`、`fog_intensity`、`fog_speed`、`fog_scale`                                                                                                                                                               |
| 模拟屏幕       | `vhs_intensity`、`vhs_jitter`、`vhs_noise`、`halftone_intensity`、`halftone_scale`、`halftone_angle`、`dither_intensity`、`dither_levels`                                                                                                                                                                                           |
| 描边与眼睑     | `outline_intensity`、`outline_thickness`、`eyelid_openness`、`eyelid_width`、`eyelid_curvature`、`eyelid_softness`、`eyelid_center_x`、`eyelid_center_y`                                                                                                                                                                            |
| 镜面破碎       | `mirror_shatter_intensity`、`mirror_shatter_center_x`、`mirror_shatter_center_y`、`mirror_shatter_spread`、`mirror_shatter_seed`                                                                                                                                                                                                    |
| 速度线         | `speed_lines_intensity`、`speed_lines_radial`、`speed_lines_density`、`speed_lines_angle`、`speed_lines_speed`、`speed_lines_center_x`、`speed_lines_center_y`、`speed_lines_region_ellipse`、`speed_lines_region_x`、`speed_lines_region_y`、`speed_lines_region_width`、`speed_lines_region_height`、`speed_lines_region_feather` |

各特效的 `center_x/y` 遵循各自坐标系，不等于 1920×1080 像素坐标。镜面破碎和速度线可用 `event.camera.patch` 定时设置，时间轴 `track` 不接受这些通道。

## 舞台遮罩的模式与字段

`stage.mask.show(id, ...)` 创建或更新遮罩，`stage.mask.hide(id, ...)` 关闭。`mode`：`overlay` / `clip`；`plane`：`behind_scene` / `bottom` / `top` / `topmost`；`scope`：`scene` / `characters` / `all` / `selected`（选 `selected` 时需传 `targets: [id, ...]`）。

| 类别         | 合法字段与值                                                                                                                                  |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 形状与图像   | `shape: rectangle / rounded_rectangle / ellipse / image`；`image`、`image_channel: alpha / luminance`、`image_fit: stretch / cover / contain` |
| 几何与可见性 | `center_x`、`center_y`、`size_x`、`size_y`、`rotation`、`radius`、`visibility: inside / outside`、`feather`、`opacity`                        |
| 填充         | `fill_mode: solid / gradient / texture`、`color`、`gradient_start`、`gradient_end`、`gradient_direction`                                      |
| 纹理         | `texture`、`texture_fit: stretch / cover / contain`、`texture_blend: normal / multiply / screen / add`、`texture_scale`、`texture_opacity`    |
| 后处理       | `blur`、`vignette_amount`、`vignette_size`、`noise_amount`、`noise_size`、`hue`、`saturation`、`brightness`                                   |
| 播放         | `duration`、`blocking`                                                                                                                        |

颜色用 `rgba(r, g, b, a)`；`image` 和 `texture` 均查 `assets.yaml` 的 `particles` 类别（仅登记在 `figures` 会报缺少 Particle 资源），传 `none` 清除。

```shou
stage.mask.show(vignette, mode: overlay, plane: top, scope: all, shape: rectangle, fill_mode: gradient, gradient_start: rgba(0, 0, 0, 0), gradient_end: rgba(0, 0, 0, 1), gradient_direction: 90),
stage.mask.show(portrait_cutout, mode: clip, plane: topmost, scope: selected, targets: [rin_stage], shape: image, image: iris_mask, image_channel: alpha, image_fit: contain, visibility: inside, feather: 10),
stage.mask.show(paper, fill_mode: texture, texture: paper_grain, texture_fit: cover, texture_blend: multiply, texture_scale: 1.2, texture_opacity: 0.6),
stage.mask.hide(vignette, duration: 300ms)
```

## 时间轴子项

写 `stage.animate` 时，要给 `duration`，再加至少一个 `track` 或 `event.*`。`duration` 和 `playback_rate` 必须大于 0，`repeat` 填非负整数。`track(camera | character(id) | scene_layer(id), property, image: ..., muted: ...)` 至少放一个 `key(time: ..., value: ..., easing: ...)`。每个关键帧的 `time` 和数值 `value` 必填。`image` 只用于 `character(id)`。

<h3 id="track"><code>track</code></h3>

让镜头、立绘或场景层按关键帧变化。

**写法** `track(camera, x) { key(time: 0ms, value: 0), key(time: 1s, value: 24) }`

**参数** 目标、属性；可选 `image`、`muted`。每个 `key` 必填 `time`、`value`，可选 `easing`

<h3 id="key"><code>key</code></h3>

定义轨道在某个时刻的目标值，例如 `key(time: 1s, value: 24, easing: ease_out)`。时间从整条时间轴开头算，数值的含义由轨道属性决定。在 `alpha` 轨道上 1 表示完全可见，在 `x` 轨道上 24 表示横向位置。

<h3 id="event.camera.shake"><code>event.camera.shake</code></h3>

在指定时间震动镜头。

**写法** `event.camera.shake(time: 500ms, amplitude: 8, frequency: 12, duration: 300ms)`

**参数** 必填 `time`、`amplitude`、`frequency`、`duration`；可选 `amplitude_randomness`、`frequency_randomness`、`axis`、`falloff`

<h3 id="event.camera.patch"><code>event.camera.patch</code></h3>

在指定时间稀疏修改后期。

**写法** `event.camera.patch(time: 500ms, targets: scene, bloom_intensity: 0.4)`

**参数** 必填 `time` 与至少一个 `camera.effect` 后期字段；可选 `targets`

<h3 id="event.particle"><code>event.particle</code></h3>

定时启动并结束粒子。

**写法** `event.particle(snow, LIGHT_SNOW, time: 400ms, duration: 1s)`

**参数** 必填 `time`、`duration`；可选 `texture`、`count`、`wind`、`gravity`、`fade_in`、`fade_out`

<h3 id="event.scene"><code>event.scene</code></h3>

替换舞台场景与层，不改变脚本流程。

**写法** `event.scene(rooftop_view, time: 1s) { layer(foreground, roof) }`

**参数** 必填 `time`；可选 `transition`、`reset_camera`、`fit`、`x`、`y`、`anchor_x`、`anchor_y`、成对的 `width` / `height`；`layer` 可用 `distance`、`x`、`y`

<h3 id="layer"><code>layer</code></h3>

在 `event.scene` 中登记场景层，例如 `layer(foreground, roof, x: 0, y: 0)`。`foreground` 是图层的 ID，`roof` 是素材 ID。需要移动这一层时在轨道中写 `scene_layer(foreground)`。

<h3 id="event.audio"><code>event.audio</code></h3>

定时播放音乐、音效或语音。

**写法** `event.audio(bell_cue, effect, bell, time: 500ms, volume: 0.7)`

**参数** 必填 `time`；可选 `volume`、`loop`、`duration`、`fade_in`、`fade_out`

## 时间轴示例与可动画属性

`event.scene` 的 `fit` 支持 `by_height`、`by_width`、`cover`、`contain`、`stretch` 和 `center`，可以放多个 `layer`。别的事件不带子项。`event.camera.patch` 可直接用前面列出的后期字段，时长、缓动、阻塞与补间不在事件里写。

```shou
stage.animate(detail, duration: 1s, repeat: 1, infinite: false, playback_rate: 1, blocking: true) {
  track(scene_layer(foreground), x, muted: false) {
    key(time: 0ms, value: 0),
    key(time: 1s, value: 24, easing: ease_out)
  },
  event.audio(bell_cue, effect, bell, time: 200ms, volume: 1, duration: 100ms),
  event.audio(voice_cue, vocal, rin_hello, time: 400ms, volume: 0.8)
}
```

给 `track` 选属性时看下表。某些属性只对对应的目标有意义。

| 属性组       | 属性名                                                                                                                                                                                                                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 几何与透明度 | `x`、`y`、`zoom`、`scale_x`、`scale_y`、`alpha`、`rotation`、`width`、`height`                                                                                                                                                                                                                          |
| 基础镜头     | `focal_distance`、`blur_strength`、`distortion_strength`、`vignette_intensity`、`vignette_size`、`blur_amount`                                                                                                                                                                                          |
| 色彩与胶片   | `color_tone_intensity`、`color_exposure`、`color_brightness`、`color_contrast`、`color_saturation`、`color_temperature`、`old_film_intensity`、`shock_intensity`                                                                                                                                        |
| 光束与 LUT   | `godray_intensity`、`godray_angle`、`godray_gain`、`godray_lacunarity`、`godray_speed`、`godray_center_x`、`godray_center_y`、`lut_intensity`                                                                                                                                                           |
| 光学与锐化   | `bloom_intensity`、`chromatic_aberration`、`pixelate_size`、`glitch_intensity`、`crt_intensity`、`sharpen_strength`                                                                                                                                                                                     |
| 模糊与光斑   | `radial_blur_strength`、`radial_blur_center_x`、`radial_blur_center_y`、`motion_blur_strength`、`motion_blur_angle`、`zoom_blur_strength`、`zoom_blur_center_x`、`zoom_blur_center_y`、`light_leak_intensity`、`light_leak_angle`、`lens_flare_intensity`、`lens_flare_center_x`、`lens_flare_center_y` |
| 环境         | `film_grain_intensity`、`film_grain_size`、`heat_haze_intensity`、`heat_haze_speed`、`heat_haze_scale`、`water_ripple_intensity`、`water_ripple_frequency`、`water_ripple_speed`、`water_ripple_center_x`、`water_ripple_center_y`、`fog_intensity`、`fog_speed`、`fog_scale`                           |
| 屏幕与轮廓   | `vhs_intensity`、`vhs_jitter`、`vhs_noise`、`halftone_intensity`、`halftone_scale`、`halftone_angle`、`dither_intensity`、`dither_levels`、`outline_intensity`、`outline_thickness`                                                                                                                     |
| 眼睑         | `eyelid_openness`、`eyelid_width`、`eyelid_curvature`、`eyelid_softness`、`eyelid_center_x`、`eyelid_center_y`                                                                                                                                                                                          |
