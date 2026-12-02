---
title: 测试与验收
group: 开发
order: 4
date: 2026-12-03
---

## 基础检查

从引擎仓库运行。全功能构建需要本平台的媒体开发库；无 GUI 的内容校验可直接运行 `validate`。

```sh
cargo fmt --all -- --check
cargo check --workspace --locked --all-targets --all-features
cargo clippy --workspace --locked --all-targets --all-features -- -D warnings
cargo test --workspace --locked --all-features
cargo test --workspace --locked --no-default-features --features publisher
cargo validate tests/fixtures/native-smoke
```

最后两条分别覆盖精简 publisher 配置与最小原生工程。排查自己的剧本时，把最后的路径替换为工程目录，先修报告中的第一个源位置。

## 按功能补测

| 改动                    | 检查入口                                                                                                     | 结果要看什么                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Loader、工程、迁移      | 运行受影响的源工程校验，用新目录迁移，再校验生成工程                                                         | 场景、引用、资源 ID 和错误位置                       |
| Editor 源码、撤销、预览 | 在真实 Editor 中打开原生工程，把同一条动作用 Text 和 Blocks 修改                                             | 是否保留相邻源码、是否可以撤销，预览显示的是哪次修改 |
| 视频与音频              | 对应后端的专项测试，再从实际目标平台运行发行包                                                               | 播放、暂停/恢复、seek、循环、文件结尾与缺失资源      |
| 打包、图标与随包声明    | `python3 -m unittest discover -s tests/packaging -p 'test_*.py'`，以及 `python3 dev/scripts/verify-icons.py` | 图标来源、最终目录、运行库和声明文件                 |
| 依赖、feature、锁文件   | 全功能依赖检查，再核对独立 fuzz 工作区的锁文件                                                               | 能否按锁定版本在目标平台链接与运行                   |

IPC 测试若在沙箱中返回 `PermissionDenied`，先区分源码失败和系统禁止创建本地 socket，再在允许 IPC 的环境重跑原测试。

## 按改动选择验收

输入与光标需要在真实窗口里检查，包括中文组词、提交、失焦和重开文档。存档验收至少经过一次退出再启动，并区分槽位、设置和解锁状态。发行验收从新位置启动解压后的包，避免工作目录或开发机已有的库掩盖漏包。

测量运行性能时记录提交、构建模式、输入、平台、帧时间分布和异常时刻。`cargo perf` 提供本地分析入口；想复查以前发布的对照数据，可读[带版本和负载说明的实测](/blog/keine-benchmarks)。[检查命令与设备测法](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/testing.md)
