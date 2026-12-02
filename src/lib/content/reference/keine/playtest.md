---
title: 导出试玩
group: 发行
order: 5
date: 2026-12-03
---

## 从 Editor 导出

1. 在桌面 Editor 打开原生 Eiyashou 工程，确认同一套 Editor 安装的 Engine 可以 Preview。
2. 打开侧栏 **Build → Export game…**，选择工程外的父目录。导出前会保存并格式化文档；有外部修改冲突时，先回到对应文档处理。
3. 完成后用 **Play** 直接启动副本，或 **Open folder** 打开输出。将整个 `<工程名>-playtest` 目录交给对方。已有同名目录时会追加数字。

## 导出内容

| 进入试玩包                                 | 留在原工程或开发环境                             |
| ------------------------------------------ | ------------------------------------------------ |
| 工程配置、清单、全部原生 `.shou`、登记资源 | 源格式备份、未登记素材、用户存档、缓存、发行私钥 |
| 当前平台已安装的开发 Engine 和所需运行库   | Rust 工具链、publisher、Editor 工作区            |
| 与 Engine 配套的声明及游戏自己的版权文本   | 发布者签名身份                                   |

导出会分别校验源工程与复制后的工程，失败时清理本次新建的目录。macOS 产物含 `Game.app`，Windows 和 Linux 分别运行 `keine.exe` 和 `keine`。Windows 试玩版复用开发 Engine 的 EXE 图标，窗口可使用项目图标。

导出保留可读源码，适合同平台的内部测试。要交付编译剧本、加密资源并复用稳定身份，请走[正式打包](/reference/keine/bundle)。[Editor 的 Build 约定](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/editor.md#build)
