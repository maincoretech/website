---
title: 正式打包
group: 发行
order: 6
date: 2026-12-03
---

## 构建发行目录

在工程的 `config.yaml` 设好稳定的 `project.id`。准备 WebP 图片和 Ogg Opus 独立音频，按实际编码核对。工程能在开发模式下播放 PNG 或 WAV，不代表正式打包会替它转码。

```sh
cargo validate /path/to/game
cargo bundle /path/to/game --output target/bundle/my-game
```

这两条命令在 **Kēne 仓库根目录**执行。打包器先校验源工程，编译 Program，收集允许发行的文件；再用游戏身份构建配套的 release Engine，生成 Hakutaku 快照和数据段。只需要打资源包时用 `cargo pack <工程目录> --output <输出目录>`，省去可执行文件组装。

## 发行目录结构

| 内容                       | 作用                                                              |
| -------------------------- | ----------------------------------------------------------------- |
| `keine` 或 `keine.exe`     | 本游戏专用的客户端，启动时打开同包资源                            |
| `game.haku`、`data/*.taku` | 签名快照、编译后的剧本与游戏资源                                  |
| `NOTICE`                   | 合并的引擎、字体、原生库及工程声明                                |
| 平台附件                   | 按平台和 feature 附所需运行库及图标；Linux 可含安装菜单入口的脚本 |

`project.icon` 可指向工程内 32–4096 px 的正方形 PNG/WebP（上限 64 MiB）；未指定时使用引擎默认图标。发行时分发整份输出。Linux/Windows 游戏有视频时要检查包内 FFmpeg 运行库，macOS 使用系统原生视频路径。

## 身份与密钥

首次有效打包会生成 `<工程>/.keine/publisher.key`，之后复用。也可设置 `KEINE_HAKUTAKU_IDENTITY` 指向工程外的身份文件。私下保留这个文件和稳定的 `project.id`：前者让之后的版本能由同一发行身份签名，后者让游戏继续找到原来的用户数据。槽位还要求剧本 fingerprint 匹配。

从旧 Hakutaku v1 升级时，用原始资源和原身份在全新目录构建，同时分发新 Engine。若旧发行序号为 41，可这样设置新序号的下限：

```sh
KEINE_HAKUTAKU_RELEASE_FLOOR=42 cargo bundle /path/to/game --output target/bundle/my-game-v2
```

这个值参与发布端生成序号。0.17.2 的客户端使用 `TrustFirstRelease`，没有持久保存最低可接受版本。轮换签名身份时，新 Engine 与新包需要一起发行。[Hakutaku 更新规则](/reference/hakutaku/build)

## macOS 游戏 app

```sh
bash dev/scripts/bundle-macos.sh /path/to/game "My Game" com.example.my-game
```

`Contents/MacOS` 放可执行文件，`Contents/Resources` 放资源和声明。脚本默认 ad hoc 签名。分发签名使用 Keychain 中带私钥的 Developer ID Application 证书；配置 `KEINE_CODESIGN_IDENTITY` 后签名，再配置 `KEINE_NOTARY_PROFILE` 才会提交公证、附加 ticket 并执行 Gatekeeper 检查。Apple 平台证书和游戏的 publisher identity 分别保管。[发行脚本](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/scripts/bundle-macos.sh) · [签名与公证流程](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/scripts/sign-macos.sh)
