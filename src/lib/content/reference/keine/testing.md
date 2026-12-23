---
title: 测试与验收
group: 开发
order: 4
date: 2026-12-03
---

## 基础检查

在引擎仓库根目录执行。全功能构建需要本平台媒体开发库，只校验内容可直接跑 `validate`：

```sh
cargo fmt --all -- --check
cargo check --workspace --locked --all-targets --all-features
cargo clippy --workspace --locked --all-targets --all-features -- -D warnings
cargo test --workspace --locked --all-features
cargo test --workspace --locked --no-default-features --features publisher
cargo validate tests/fixtures/native-smoke
```

后两条分别测精简 publisher 配置和最小原生工程；查自己的工程时把最后的路径换掉，从第一条报错开始修。

## 按模块补测

| 改动                    | 检查方式                                                                                                  | 重点核对                                         |
| ----------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Loader、工程、迁移      | 校验源工程 → 迁移到新目录 → 校验生成工程                                                                  | 场景、引用、资源 ID 和报错位置                   |
| Editor 源码、撤销、预览 | 真机打开原生工程，在 Text 和 Blocks 里改同一条动作                                                        | 相邻源码是否保留、撤销是否正常、预览对应哪次改动 |
| 视频与音频              | 跑对应后端专项测试，再在目标平台跑发行包                                                                  | 播放、暂停/恢复、seek、循环、EOF 与缺资源        |
| 打包、图标与随包声明    | `python3 -m unittest discover -s tests/packaging -p 'test_*.py'` 与 `python3 dev/scripts/verify-icons.py` | 图标来源、目录布局、运行库和 `NOTICE`            |
| 依赖、feature、锁文件   | 全功能依赖检查，并核对独立 fuzz 工作区锁文件                                                              | 锁版本下目标平台能否正常链接运行                 |

沙箱里 IPC 测试若报 `PermissionDenied`，先确认是不是环境禁了本地 socket，再在允许 IPC 的环境重跑。

## 真机验收与性能

输入法和光标必须在真实窗口里测（中文组词、提交、失焦、重开文档）；存档验收至少走一遍退出再启动，分开核对槽位、设置和解锁项；发行包验收要解压到新目录跑，防止工作目录或本机环境库掩盖漏包。

测性能时记清提交号、构建模式、输入、平台、帧时间分布和毛刺点。本地分析跑 `cargo perf`，历史对照数据见 [0.16.0 性能实测](/blog/keine-benchmarks)，完整测试清单见 [testing.md](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/docs/testing.md)。
