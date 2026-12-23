---
title: CI 与自动发布
group: 维护
order: 8
date: 2026-12-03
---

## 仓库工作流

| 工作流                | 触发与产物                                                                  |
| --------------------- | --------------------------------------------------------------------------- |
| `ci.yml`              | 按改动选跑检查；Android 任务构建测试 APK 并上传 artifact                    |
| `editor-release.yml`  | `main` 桌面检查通过后触发（也可手动跑），一次出 Editor 和独立 Engine 桌面包 |
| `project-release.yml` | 供外部游戏仓库复用，用游戏自己的发行身份打 Linux x64 游戏包                 |

手动触发 CI 时通过 `checks` 指定范围；重发桌面工具跑 **Release Editor and Engine**，拿测试 APK 选 **CI → Run workflow → android**。配置见 [ci.yml](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/.github/workflows/ci.yml) 和 [editor-release.yml](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/.github/workflows/editor-release.yml)。

## 滚动发布渠道

创作下载 `editor-latest`，命令行用 `engine-latest`，均含 macOS arm64、Linux x64、Windows x64。每个平台只编一次 Engine，再分别组装带 Preview 的 Editor 包和独立 Engine 包，对应提交记录在包内 `BUILD.json`。

自动发布仅绑定通过桌面检查的 `main` SHA，PR、定时审计和手动检查不会发版；构建期间如果 `main` 推进了，旧结果只留作 artifact。历史 `benchmark-latest` 已停更，测性能改在本地跑 `perf` 或自编 benchmark 包。

## 游戏仓库接入 Project CI

先在游戏仓库的 Actions secrets 配好 `HAKUTAKU_IDENTITY_BASE64`（已备份发行身份文件的 Base64）。手动触发打包仓库根目录工程的示例：

```yaml
name: Game release
on:
  workflow_dispatch:
permissions:
  contents: read
jobs:
  package:
    uses: maincoretech/keine/.github/workflows/project-release.yml@df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634
    with:
      project-path: .
      artifact-name: my-game-linux-x64
      retention-days: 14
    secrets:
      HAKUTAKU_IDENTITY_BASE64: ${{ secrets.HAKUTAKU_IDENTITY_BASE64 }}
```

`project-path` 相对游戏仓库根目录；`uses` 必须锁完整 40 位提交号，保证 Engine 与工作流来自同一源码。跑完从 **Actions → 对应运行 → Artifacts** 取包，内附 `KEINE-PROVENANCE.txt` 记录游戏和引擎版本。该工作流只上传 Linux artifact，面向玩家的 Release 由游戏仓库自己创建。输入参数见 [project-release.yml](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/.github/workflows/project-release.yml)。
