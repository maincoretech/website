---
title: 分块、缓存和连续读取
group: 格式与读取
order: 2
date: 2026-12-03
---

## 分块与缓存

0.2.3 的打包器先按媒体类型分类，再看大小。同样 12 KiB，配置文件是 Hot，`voice/` 下的 Opus 是 Transient，`bgm/` 下的 Opus 是 Streaming。

| 输入                                                    | 访问类型  | 分块方式                              |
| ------------------------------------------------------- | --------- | ------------------------------------- |
| 除识别出的音视频外，至多 32 KiB                         | Hot       | 单块                                  |
| 一般资源，大于 32 KiB 且至多 64 MiB                     | Normal    | FastCDC，32–512 KiB，目标平均 128 KiB |
| 更大的一般资源                                          | Normal    | 固定 1 MiB                            |
| 至多 1 MiB 的短音频                                     | Transient | 固定 64 KiB                           |
| 路径分量含 `bgm` 或 `music` 的音频，或超过 1 MiB 的音频 | Streaming | 固定 64 KiB                           |
| 视频                                                    | Streaming | 固定 256 KiB                          |

`bgm`、`music` 按完整路径分量匹配（忽略大小写）。Hot 直接进缓存，Normal 第二次命中才接纳；短语音大多只播一次，没必要长期占明文缓存。

## 连续读取

桌面端直接用 `Package::open_directory`，传入快照路径、数据段目录、内容根密钥、验签公钥、预算和版本策略；接 APK 或自定义存储时用 `Package::open`，自行提供 `PositionedFile` 和 `SegmentSource`。

| 场景                         | 接口                                | 生命周期                              |
| ---------------------------- | ----------------------------------- | ------------------------------------- |
| 一次读完小资源               | `asset.read()`                      | 返回整份明文，分配随资源大小增长      |
| 偶尔读一段                   | `asset.read_at(offset, &mut buf)`   | 单次调用                              |
| 顺序读取、偶尔 seek 的解码器 | `asset.cursor()`                    | 播放期间复用同一个 `Read + Seek` 游标 |
| 按逻辑偏移反复随机读         | `asset.read_session()`              | 在多次 `read_at` 间复用会话           |
| 已知下一幕会用到的范围       | `asset.prefetch_range(offset, len)` | 同步调用，可扔进引擎自己的任务池      |

给接收 `Read` 的解码器喂音频时，只建一次游标即可。游标复用段句柄、解码缓冲和最近两个 Streaming 块，短距离回读直接命中：

```rust
let music = package.asset("bgm/theme.opus")?;
let mut stream = music.cursor();
std::io::copy(&mut stream, &mut destination)?;
```

## 内存预算

| `ResourceBudget`       |  映射页 | 明文块 |    预取 | 闲置段句柄 | Normal 首次命中记录 |
| ---------------------- | ------: | -----: | ------: | ---------: | ------------------: |
| `default()`            |   2 MiB | 64 MiB |   2 MiB |         16 |                 256 |
| `memory_constrained()` | 512 KiB | 16 MiB | 512 KiB |          4 |                  64 |
| `cache_disabled()`     |       0 |      0 |       0 |          0 |                   0 |

这些上限只约束可重建的共享缓存，活跃游标缓冲和解码器自己的内存另算。内存紧张时调 `Package::trim()` 清缓存和空闲句柄。源码见 [package.rs](https://github.com/maincoretech/hakutaku/blob/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827/crates/core/src/package.rs) 和[打包器分类规则](https://github.com/maincoretech/hakutaku/blob/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827/crates/pack/src/source.rs)。
