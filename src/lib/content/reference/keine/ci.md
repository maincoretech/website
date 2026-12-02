---
title: CI 与自动发布
group: 维护
order: 8
date: 2026-12-03
---

## 仓库工作流

| 工作流                | 触发与产物                                                                                      |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| `ci.yml`              | 按变更选择检查。Android 任务构建引擎测试 APK 并上传 artifact                                    |
| `editor-release.yml`  | 本仓库 main push 的桌面检查通过后调用，也可手动触发。一次构建产生 Editor 与独立 Engine 的桌面包 |
| `project-release.yml` | 由游戏仓库复用，用游戏自己的发行身份生成 Linux x64 游戏包                                       |

手动 CI 的 `checks` 控制检查范围；重发桌面工具应运行 **Release Editor and Engine**。需要测试 APK 时选 **CI → Run workflow → android**。[CI 定义](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/.github/workflows/ci.yml) · [桌面发布定义](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/.github/workflows/editor-release.yml)

## 滚动发布渠道

创作用 `editor-latest`，终端开发用 `engine-latest`。两者均提供 macOS arm64、Linux x64、Windows x64。一个平台编译一次 Engine，然后分别组装带 Preview 的 Editor 包和独立 Engine 包。核对来源时看包内 `BUILD.json`。

自动发布绑定通过桌面检查的 main SHA。PR、定时审计和手动检查不会发布。构建途中 main 已更新时，旧结果只保留为 artifact。历史 `benchmark-latest` 已停止更新，需要测某项改动可在本地运行 `perf` 或构建 benchmark 包。

## 独立游戏仓库的 CI

游戏仓库先在 Actions secrets 中配置 `HAKUTAKU_IDENTITY_BASE64`，内容为本游戏已备份发行身份的 Base64。以下示例在手动触发时打包仓库根目录的游戏：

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

`project-path` 相对游戏仓库根目录。复用工作流要求完整的 40 位提交号，确保实际构建的 Engine 和工作流来自同一份源码。成功后从 **Actions → 对应运行 → Artifacts** 下载结果，包里的 `KEINE-PROVENANCE.txt` 记录游戏与引擎版本。这个入口只上传 Linux artifact；创建面向玩家的 Release 由游戏仓库安排。[Project CI 输入与产物](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/.github/workflows/project-release.yml)
