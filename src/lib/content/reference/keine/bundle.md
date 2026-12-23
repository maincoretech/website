---
title: 正式打包
group: 发行
order: 6
date: 2026-12-03
---

## 构建发行目录

先在 `config.yaml` 填好稳定的 `project.id`，确保图片为 WebP、独立音频为 Ogg Opus（按真实编码核对，开发模式能播 PNG / WAV 但正式打包不会自动转码）。

在 **Kēne 仓库根目录**执行：

```sh
cargo validate /path/to/game
cargo bundle /path/to/game --output target/bundle/my-game
```

`cargo bundle` 会校验工程、编译 Program、收集可发行文件，再以该游戏身份构建 release Engine 并生成 Hakutaku 资源包。只需要资源包时直接跑 `cargo pack <工程目录> --output <输出目录>`。

## 发行目录内容

| 内容                       | 说明                                                          |
| -------------------------- | ------------------------------------------------------------- |
| `keine` 或 `keine.exe`     | 该游戏专用客户端，启动时加载同包资源                          |
| `game.haku`、`data/*.taku` | 签名快照、编译剧本与加密资源                                  |
| `NOTICE`                   | 合并的引擎、字体、原生库和工程声明                            |
| 平台附件                   | 对应平台与 feature 所需的运行库和图标；Linux 可附菜单安装脚本 |

`project.icon` 可指定工程内 32–4096 px 的正方形 PNG / WebP（上限 64 MiB），未配置则用引擎默认图标。分发时交付整个输出目录；Linux / Windows 含视频时确认包内带了 FFmpeg 运行库，macOS 走系统原生视频。

## 身份与密钥

首次有效打包会生成 `<工程>/.keine/publisher.key` 并在后续复用，也可用 `KEINE_HAKUTAKU_IDENTITY` 指定工程外的身份文件。妥善保管私钥和 `project.id`：前者保证后续版本由同一身份签发，后者决定用户存档目录（存档槽还要求剧本 fingerprint 匹配）。

从 Hakutaku v1 升级时，用原始资源和原身份在空目录重打，并同步分发新版 Engine。假设旧发行序号是 41：

```sh
KEINE_HAKUTAKU_RELEASE_FLOOR=42 cargo bundle /path/to/game --output target/bundle/my-game-v2
```

该环境变量只管发布端序号生成；0.17.2 客户端采用 `TrustFirstRelease`，暂不持久化最低版本下限。轮换身份时新 Engine 与新包需同步发布，更多见 [Hakutaku 更新规则](/reference/hakutaku/build)。

## macOS 应用包

```sh
bash dev/scripts/bundle-macos.sh /path/to/game "My Game" com.example.my-game
```

产物把可执行文件放在 `Contents/MacOS`，资源和声明放在 `Contents/Resources`。脚本默认做 ad hoc 签名；正式分发需在 Keychain 备好带私钥的 Developer ID Application 证书，设 `KEINE_CODESIGN_IDENTITY` 签名，再设 `KEINE_NOTARY_PROFILE` 才会提交公证、装订 ticket 并跑 Gatekeeper 检查。Apple 证书与游戏 publisher identity 各自独立保管，流程见 [bundle-macos.sh](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/scripts/bundle-macos.sh) 和 [sign-macos.sh](https://github.com/maincoretech/keine/blob/df3f6b5d7c95b29a6f73347f6ffd03b71b2f2634/dev/scripts/sign-macos.sh)。
