---
title: 命令行工具
group: 构建与发行
order: 3
date: 2026-12-03
---

## 首次打包

下面默认用发布版 `hakutaku`；从源码跑的话，在 Hakutaku 仓库根目录把 `hakutaku` 换成 `cargo run --locked -p hakutaku-cli --`。示例里 `assets/` 是输入目录，`release/` 和两份密钥文件都放在它外面。

```sh
hakutaku identity create publisher.hakutaku-key
hakutaku identity export-runtime publisher.hakutaku-key game.hakutaku-runtime-key
hakutaku pack --input assets --output release --identity publisher.hakutaku-key
hakutaku verify --package release --keys game.hakutaku-runtime-key
```

同一个项目只在首次创建一次身份，后面一直复用。`verify` 接收发行目录路径，会读遍全部元数据、数据段和内容块，通过后输出发行序号和资源数。

## 查看与导出

```sh
hakutaku list --package release --keys game.hakutaku-runtime-key
hakutaku segments --package release --keys game.hakutaku-runtime-key
hakutaku extract --package release --keys game.hakutaku-runtime-key --output extracted
```

`list` 列出每个资源的逻辑大小、访问类型和路径；`segments` 列出每个段的实际大小、安装类别和 ID，核对补丁体积时用它；`extract` 导出整棵资源树，不会覆盖已有同名文件，建议指一个空目录。这三个命令和 `verify` 都支持 `--minimum-release N`。

## 打包参数

| 参数                         | 默认值 | 作用                                                   |
| ---------------------------- | ------ | ------------------------------------------------------ |
| `--deferred-prefix PATH`     | 无     | 把匹配前缀的资源标为延迟安装，可重复传入               |
| `--zstd-level N`             | 3      | 可压缩块的 zstd 级别，范围 −7 到 22                    |
| `--segment-mib N`            | 512    | 分段目标上限，最小 1 MiB；较冷或较小的资源类别另有上限 |
| `--release-sequence-floor N` | 1      | 发行序号下限，必须为正数                               |
| `--dev-cache`                | 关闭   | 本地迭代时跳过未变动的源文件读取                       |
| `--full`                     | 关闭   | 强制重建活跃资源，与 `--dev-cache` 互斥                |

比如把 `dlc` 目录划为延迟安装，其余走默认策略：

```sh
hakutaku pack -i assets -o release -k publisher.hakutaku-key --deferred-prefix dlc
```

构建模式的选择见[增量构建与开发缓存](/reference/hakutaku/build)，完整参数定义见 [CLI 源码](https://github.com/maincoretech/hakutaku/blob/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827/crates/cli/src/main.rs)。
