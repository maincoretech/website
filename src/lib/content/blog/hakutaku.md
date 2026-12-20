---
title: Hakutaku 的架构
date: 2026-12-02
author: maincore
description: Hakutaku 的签名快照与不可变数据段设计，以及为什么把接口边界定在文件层。
priority: 1
titleEn: 'Hakutaku Architecture'
descriptionEn: 'How a signed snapshot and immutable segments let a game read assets and an installer update them independently.'
---

Hakutaku 把一次发行拆成签名快照 `game.haku` 和若干按内容哈希命名的 `.taku` 数据段：快照记录文件目录和字节位置，数据段存实际内容。替换某个路径的素材时，其他未改动的数据段原样复用，游戏侧继续按原路径读取。字段布局见 [v2 格式规范](https://github.com/maincoretech/hakutaku/blob/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827/docs/FORMAT.md)。

## 增量更新与数据段

打包器按块切分源文件，复用旧发行里的同内容块，只把新增块写入新的 `.taku` 段，新快照同时指向新旧两批段。粒度边界很明确：**打包器按块复用，安装器按段下载**，哪怕只改几个字节，更新时也要拉取新快照和本地缺少的整段。

在 242 MiB 工程的[性能实测](/blog/hakutaku-benchmarks)里，改三章剧本、换两条配音产出 5 个新块和 3 个新段，连快照共需下载约 392 KiB。拆段是为了避免小改导致整包哈希失效；为防止长期增量更新产生过多碎段，打包器也设了合并预算，在后续发行里回收整理旧段。

新段落盘后，严格模式会按[发布事务](https://github.com/maincoretech/hakutaku/blob/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827/docs/FORMAT.md#publisher-transaction)用读取库打开临时快照，把包内资源逐字节和源文件核对，通过后才原子替换 `game.haku`。校验失败不会动旧快照。

## 运行时的流式读取

引擎和媒体解码器与包布局解耦：只按路径打开文件、按字节偏移拉流或跳转，读取库负责验签目录并按需定位、校验、解码覆盖该偏移的块，内存里只留当前片段。

不同素材的访问模式差异很大（小配置反复打开、短语音播完即弃、BGM 和视频长顺序读取），打包器会据此标注资源类别。顺序游标复用文件句柄和缓冲区，并保留当前及上一个流式块，解码器小幅回退通常能直接命中。至于下一幕预加载哪张图，由剧本引擎调用范围预读接口决定，详见[读取与缓存](/reference/hakutaku/reading)。

## 签名、防回滚与安装边界

打包侧持有发行者私钥，游戏链接的读取库只带解密材料和验签公钥，确保读到的是发行者签过的数据。旧版本的签名依然合法，防回滚靠启动器记录本机接受过的最高发行序号，开包时作为下限传给读取库拒绝降级，见[发行信任与版本检查](/reference/hakutaku/security)。

下载和安装策略也在读取库之外。安装器从已认证目录读取段 ID、长度和安装级别，可先装必需段、延迟拉可选段；运行时遇到缺失段，读取库返回段 ID，由启动器决定下载和重试。本地文件系统、移动端资源接口或下载缓存都能接在这层[运行时与更新接口](https://github.com/maincoretech/hakutaku/tree/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827#runtime-and-update-integration)上。

## 为什么停在文件这一层

[Unity Addressables](https://docs.unity.cn/Packages/com.unity.addressables@1.21/manual/remote-content-intro.html) 和 [Unreal Cook 分块](https://dev.epicgames.com/documentation/en-us/unreal-engine/cooking-content-and-creating-chunks-in-unreal-engine)能按资产规则做远程分发，因为它们的构建链深度绑定引擎自己的资源系统。Kēne 已有剧本编译、素材索引和解码器，缺的只是一层开发与发行共用的文件读取层。把边界定在路径和字节偏移上，包格式不绑定特定引擎，导入、下载和播放调度继续由上层自己管。
