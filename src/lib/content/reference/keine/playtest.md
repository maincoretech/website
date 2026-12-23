---
title: 导出试玩
group: 发行
order: 5
date: 2026-12-03
---

## 导出步骤

1. 用桌面 Editor 打开原生 Eiyashou 工程，确认配套 Engine 能正常 Preview。
2. 点侧栏 **Build → Export game…**，选工程目录之外的父目录。导出前会自动保存并格式化文档，有外部修改冲突需先解决。
3. 导出完成后可直接点 **Play** 试跑，或 **Open folder** 把整个 `<工程名>-playtest` 目录发给测试者（重名时自动追加序号）。

## 导出范围

| 打进试玩包                                 | 留在原工程或开发环境                         |
| ------------------------------------------ | -------------------------------------------- |
| 工程配置、清单、全部原生 `.shou`、登记资源 | 源格式备份、未登记素材、存档、缓存、发行私钥 |
| 当前平台已安装的开发 Engine 与运行库       | Rust 工具链、publisher、Editor 工作区        |
| Engine 声明与游戏自己的版权文本            | 发布者签名身份                               |

导出会先后校验源工程和输出副本，失败时自动清掉新建目录。macOS 产物含 `Game.app`，Windows / Linux 分别运行 `keine.exe` / `keine`；Windows 试玩版复用开发 Engine 的 EXE 图标，窗口可显示项目图标。

试玩包保留可读源码，只适合同平台内部测试；需要编译剧本、加密资源和固定发行身份时走[正式打包](/reference/keine/bundle)。细节见 [Editor Build 约定](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/editor.md#build)。
