---
title: 命令行工具
group: 构建与发行
order: 3
date: 2026-12-03
---

## 首次打包

以下命令使用发布版的 `hakutaku`。从源码运行时，可在 Hakutaku 仓库根目录把每行的 `hakutaku` 换成 `cargo run --locked -p hakutaku-cli --`。示例中的 `assets/` 是输入，`release/` 和两份密钥文件都在它外面。

```sh
hakutaku identity create publisher.hakutaku-key
hakutaku identity export-runtime publisher.hakutaku-key game.hakutaku-runtime-key
hakutaku pack --input assets --output release --identity publisher.hakutaku-key
hakutaku verify --package release --keys game.hakutaku-runtime-key
```

同一项目首次创建身份，后续打包复用原文件。最后一条命令读取全部元数据、数据段和内容块，成功时输出发行序号与资源数量。校验工具接受发行目录路径。

## 查看与导出

```sh
hakutaku list --package release --keys game.hakutaku-runtime-key
hakutaku segments --package release --keys game.hakutaku-runtime-key
hakutaku extract --package release --keys game.hakutaku-runtime-key --output extracted
```

`list` 逐项显示逻辑字节数、访问类型和资源路径。核对更新下载量时用 `segments`，每行是段的实际长度、安装类别与 ID。`extract` 导出整份资源树并拒绝覆盖同名文件，目标宜选新目录。这三个命令和 `verify` 都接受 `--minimum-release N`。

## 打包参数

| 参数                         | 默认值 | 作用                                                       |
| ---------------------------- | ------ | ---------------------------------------------------------- |
| `--deferred-prefix PATH`     | 无     | 把匹配路径列入延迟安装类别，可重复使用                     |
| `--zstd-level N`             | 3      | 可压缩块的 zstd 级别，可取 −7 到 22                        |
| `--segment-mib N`            | 512    | 分段目标上限，最小 1 MiB。较冷或较小资源类别还有各自的上限 |
| `--release-sequence-floor N` | 1      | 生成的发行序号下限，必须为正数                             |
| `--dev-cache`                | 关闭   | 本地迭代时可跳过部分源文件读取                             |
| `--full`                     | 关闭   | 强制重建活跃资源，与 `--dev-cache` 互斥                    |

例：把 `dlc` 目录划为延迟安装，保留其余资源的默认策略。

```sh
hakutaku pack -i assets -o release -k publisher.hakutaku-key --deferred-prefix dlc
```

若要判断一次构建是否适合交付，见[构建模式](/reference/hakutaku/build)。[CLI 参数定义](https://github.com/maincoretech/hakutaku/blob/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827/crates/cli/src/main.rs)
