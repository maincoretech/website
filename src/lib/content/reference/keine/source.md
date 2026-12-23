---
title: 源码导航
group: 开发
order: 1
date: 2026-12-03
---

## 模块划分

| 职责                               | 位置                                                | 数据流向                                          |
| ---------------------------------- | --------------------------------------------------- | ------------------------------------------------- |
| 剧本指令、变量、分支与恢复         | `crates/core`                                       | `Program` + 输入事件 → 新 `State`                 |
| 解析、语义诊断、资源挂载、编译剧本 | `crates/loader`                                     | 工程目录或资源包 → Core 可执行数据                |
| Engine 启动、输入、预览定位与重载  | `src/runtime`                                       | 接系统输入或 Editor 消息，驱动 Core 并调度每帧    |
| 画面与声音                         | `src/scene`、`src/render`、`src/ui`                 | 同步场景演出、渲染管线提交、对白与菜单 UI         |
| 持久化                             | `src/storage`                                       | 存档槽、窗口状态、设置、解锁与备份                |
| 编辑器与预览通信                   | `crates/editor`、`crates/authoring`                 | GPUI 改源文档，通过带版本的协议和独立 Engine 通信 |
| 媒体解码、资源打包与迁移           | `crates/media`、`src/publisher.rs`、`src/migration` | 有界 WebP 解码、调用 Hakutaku 打包与旧工程转换    |

查「预览停在旧画面」先看 `runtime/script/reload.rs` 的安装条件，再看 `runtime/preview/seek.rs` 怎么定位当前生效的 `Program`。新源码有报错时 Engine 会保住上一份有效状态，此时不能拿报错源码的行号去跳旧 `Program`。

## 格式与协议版本

| 0.17.2 中的数据    | 版本                  | 修改时需同步核对                                               |
| ------------------ | --------------------- | -------------------------------------------------------------- |
| 原生剧本           | `script.version: 2`   | Eiyashou 解析器与工程配置                                      |
| 编译 Program       | envelope 1 / IR 7     | 写入端、Loader 与资源包                                        |
| 存档 / 设置 / 窗口 | 11 / 4 / 1            | 读取器与旧用户数据；存档槽另校验 Program fingerprint           |
| Editor–Engine IPC  | 13                    | 同次构建的两端，单换一端会握手失败                             |
| Hakutaku           | 库 0.2.3，磁盘格式 v2 | 打包器与运行时读取器，见[格式参考](/reference/hakutaku/format) |

挂载的资产只读，后挂载的同路径覆盖先挂载。用户数据按稳定的 `project.id` 写进对应目录；查存档问题时分开看存档槽和独立记录，窗口位置、设置与鉴赏解锁各有独立的保存时机。完整模块文档见 [architecture.md](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/architecture.md)。
