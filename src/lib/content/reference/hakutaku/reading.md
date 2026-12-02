---
title: 分块、缓存和连续读取
group: 格式与读取
order: 2
date: 2026-12-03
---

## 分块与缓存

0.2.3 的打包器优先按媒体类型分类，再看大小。同一个 12 KiB 文件，配置文件通常是 Hot，位于 `voice/` 的 Opus 是 Transient，位于 `bgm/` 的 Opus 是 Streaming。

| 输入                                                    | 访问类型  | 分块方式                              |
| ------------------------------------------------------- | --------- | ------------------------------------- |
| 除识别出的音视频外，至多 32 KiB                         | Hot       | 单块                                  |
| 一般资源，大于 32 KiB 且至多 64 MiB                     | Normal    | FastCDC，32–512 KiB，目标平均 128 KiB |
| 更大的一般资源                                          | Normal    | 固定 1 MiB                            |
| 至多 1 MiB 的短音频                                     | Transient | 固定 64 KiB                           |
| 路径分量含 `bgm` 或 `music` 的音频，或超过 1 MiB 的音频 | Streaming | 固定 64 KiB                           |
| 视频                                                    | Streaming | 固定 256 KiB                          |

`bgm`、`music` 按完整路径分量匹配，忽略大小写。Hot 数据可直接进入缓存，Normal 使用第二次命中才接纳的策略。短音频通常只听一次，长期占用全包的明文缓存收益较小。

## 连续读取

桌面文件系统使用 `Package::open_directory`，分别传入快照路径、数据段目录、内容根密钥、验签公钥、预算与版本策略。接入 APK 或自己的存储后端时，用 `Package::open` 提供 `PositionedFile` 和 `SegmentSource`。

| 使用者                       | 接口                                | 生命周期                                    |
| ---------------------------- | ----------------------------------- | ------------------------------------------- |
| 需要一份完整小资源           | `asset.read()`                      | 返回整份明文，分配大小随资源增长            |
| 偶尔读一段                   | `asset.read_at(offset, &mut buf)`   | 一次调用                                    |
| 顺序读取、偶尔 seek 的解码器 | `asset.cursor()`                    | 在整个播放期间保留同一个 `Read + Seek` 游标 |
| 引擎按逻辑偏移反复读取       | `asset.read_session()`              | 在多次 `read_at` 之间复用会话               |
| 已知下一幕会用到的范围       | `asset.prefetch_range(offset, len)` | 同步调用，可交给引擎现有任务池              |

例如向接收 `Read` 的解码器提供已打开的音乐资源时，只创建一次游标。游标保留段句柄、解码缓冲和最近两个 Streaming 块，短距离回读可直接复用。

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

这组数值限制可重建的共享缓存。活跃游标的工作缓冲和解码器自己的内存需单独计算。内存紧张时可调用 `Package::trim()` 释放已缓存的数据与空闲句柄。[读取接口](https://github.com/maincoretech/hakutaku/blob/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827/crates/core/src/package.rs) · [打包器分类规则](https://github.com/maincoretech/hakutaku/blob/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827/crates/pack/src/source.rs)
