---
title: 源码导航
group: 开发
order: 1
date: 2026-12-03
---

## 命令与模块

| 要改的行为                         | 入口                                                | 数据从哪里来、到哪里去                                     |
| ---------------------------------- | --------------------------------------------------- | ---------------------------------------------------------- |
| 剧本指令、变量、分支与恢复         | `crates/core`                                       | 带类型的 Program 加上输入，产生新的 State                  |
| 解析、语义诊断、资源挂载、编译剧本 | `crates/loader`                                     | 工程目录或包内内容转换成 Core 可执行的数据                 |
| Engine 启动、输入、预览定位与重载  | `src/runtime`                                       | 接收系统输入或 Editor 消息，驱动 Core 并安排每帧工作       |
| 画面与声音                         | `src/scene`、`src/render`、`src/ui`                 | 场景同步资源与演出，渲染管线提交画面，UI 处理对白及菜单    |
| 可持久化的数据                     | `src/storage`                                       | 管理存档槽、窗口、设置、解锁与备份                         |
| 编辑器和预览通信                   | `crates/editor`、`crates/authoring`                 | GPUI 操作源文档，通过有版本的协议与独立 Engine 通信        |
| 媒体解码、资源打包与工程转换       | `crates/media`、`src/publisher.rs`、`src/migration` | 前者处理有界 WebP 解码；发行端编译工程并调用 Hakutaku Pack |

查「为什么预览停在旧画面」时先看 `runtime/script/reload.rs` 的安装条件，再看 `runtime/preview/seek.rs` 如何定位实际应用的 Program。新源码报错时，Engine 保留上一份有效状态；错误处的源码位置不能用来跳转旧 Program。

## 版本合同

| 0.17.2 中的数据    | 版本                  | 维护时要一起核对的部分                                         |
| ------------------ | --------------------- | -------------------------------------------------------------- |
| 原生剧本           | `script.version: 2`   | Eiyashou 解析器和工程配置                                      |
| 编译 Program       | envelope 1 / IR 7     | 写入端、Loader 和资源包                                        |
| 存档 / 设置 / 窗口 | 11 / 4 / 1            | 读取器和已有用户数据；存档槽另需匹配 Program fingerprint       |
| Editor–Engine IPC  | 13                    | 同次构建的两端；只替换其中一端可能导致握手失败                 |
| Hakutaku           | 库 0.2.3，磁盘格式 v2 | 打包器与运行时读取器，见[格式参考](/reference/hakutaku/format) |

挂载内容是只读的，后挂载的同路径资源覆盖先挂载的内容。游戏数据写入稳定 `project.id` 对应的用户目录。调试存档时分别看槽位与独立记录，窗口位置、设置和鉴赏解锁各有自己的存储周期。[模块职责和格式定义](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/architecture.md)
