---
title: 限制与校验
group: 工程
order: 18
date: 2026-12-03
---

## 语言限制

Eiyashou 编译为引擎动作序列。变量支持布尔、整数、浮点数、字符串及同类型列表，条件表达式严格要求布尔值。表达式嵌套和生成的表达式树上限均为 64 层，过长的比较链拆成中间变量即可。命令字段严格按签名校验，例如时间轴里的 `event.particle` 只接受[事件字段](/reference/eiyashou/camera#event.particle)。

## 校验与排查

在 Kēne 仓库跑 `cargo validate /path/to/project`，先清完静态报错，再跑分支验证运行时行为：

| 现象               | 排查点                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------- |
| 找不到开场场景     | 核对 `adapter.script: keine` 与 `script.entry`（填场景 ID，省略时须存在 `scene start`） |
| 新增语音或图片报错 | 核对清单类别、ID 及相对工程根目录的路径（对白查 `voices`，立绘查 `figures`）            |
| 某条路线读不到变量 | 确认该路线已执行过声明；跨场景变量放在公共入口用 `public let` 初始化                    |
| 选项菜单为空       | 检查所有 `when` 同时为假的情况，必要时留一个无条件兜底项                                |
| 列表取值报错       | 索引从 0 起，`pop` 前先判 `items.length > 0`（空列表或越界报运行时错误）                |
| 改了 YAML 却没生效 | 检查字段拼写；`config.yaml` 当前容忍未知键，校验通过也可能回退了默认值                  |

Preview 中建议测一遍选择/取消、手动/自动推进，以及演出中途存读档。正式打包见 [Kēne 正式打包](/reference/keine/bundle)。

## 编译与存档版本

Kēne 0.17.2 对应编译封装 v1、IR v7、存档 v11 和 Editor–Engine 协议 v13。读源码工程看 `script.version`，读发行包校验编译版本，遇到 IR 不兼容需用匹配版本重编。

读档还会校验编译后 Program 的指纹，哪怕都是存档 v11，改过剧本导致指纹变化后旧档也无法加载。预览连不上时先确认 Editor 和 Engine 是同一批构建；版本定义见 [architecture.md](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/architecture.md)。
