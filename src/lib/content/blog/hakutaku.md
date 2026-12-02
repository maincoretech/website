---
title: Hakutaku 的架构
date: 2026-12-02
author: maincore
description: 一份发行怎样发布、更换和读取，以及为什么游戏只需要链接 Hakutaku 的读取库。
priority: 1
titleEn: 'Hakutaku Architecture'
descriptionEn: 'How a signed snapshot and immutable segments let a game read assets and an installer update them independently.'
---

Hakutaku 把一次游戏发行拆成一份签名快照 `game.haku` 和若干个 `.taku` 数据段。快照记录这个版本有哪些文件，以及每个文件的字节在哪里。数据段装的是实际内容，以整段内容的哈希命名。打包器可以给同一个路径换一条语音，同时保留其他章节已经发到玩家机器上的数据。游戏仍然按原来的路径打开文件。[v2 格式规范](https://github.com/maincoretech/hakutaku/blob/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827/docs/FORMAT.md)

## 改两条语音，要重新下载多少？

打包器把源文件切成块，在旧发行里查找能复用的块，然后把新增内容写入新段。快照可以同时指向新段和旧段。**打包器按块复用，安装器按段下载**。即使只改了几个字节，玩家也要取得新快照及本地缺少的整个数据段。

我们在一份 242 MiB 的视觉小说里改了三章剧本、两条配音。结果是五个新块、三个新段，连快照一起下载约 392 KiB。为什么不把一切都装进一个段？那样只改一句台词，整个段的名字都会变。反过来，每次修改都额外留下几个小段，更新次数多了，文件数也会越来越多。打包器为此给合并旧段设了预算，可以在后续发行里重新整理零碎的数据。[完整测量](/blog/hakutaku-benchmarks)

写完所有新段后，打包器还需要确认成品确实能用。严格模式会打开临时快照，用读取库把资源读回来，和源文件逐字节核对。通过后才原子替换 `game.haku`。如果暂存验证失败，原先的快照仍指向一套完整的资源。[发布事务](https://github.com/maincoretech/hakutaku/blob/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827/docs/FORMAT.md#publisher-transaction)

## 播放片头时，谁负责读什么？

引擎知道要播放哪段影片，解码器知道接下来需要哪一段字节。它们都不必理解发行包的布局。读取库先验证快照并打开目录，再用路径找到文件。解码器往后拖动进度时，读取库才去查覆盖那段偏移的块，核验并解出被请求的数据。这样一个片头可以从头播到尾，也可以中途跳转，内存里只需保留当下用得上的部分。

不同素材的读法相差很大。对白框和配置文件小，还可能反复打开。一条短语音常常只播一次。长音乐和影片往往是一次打开、接连读许多次。参考打包器按这些用途标注资源。连续读取的游标会复用文件句柄和缓冲区，还保留当前及前一个流式块。解码器稍稍往回读，通常能直接拿到上一个块。至于下一幕该提前加载哪张背景，剧本引擎知道剧情，Hakutaku 提供按范围预读的接口。[读取与缓存](/reference/hakutaku/reading)

## 谁可以签发？谁决定更新？

打包库持有发行者的签名私钥。游戏链接的读取库只需要解密材料和验签公钥，可以确认自己读的是发行者签过的内容。另一个问题是「签过的旧版本还能不能用」。旧签名依然有效，所以启动器要记住这台机器已经接受的最高发行序号。下次开包时传入这个下限，读取库才能拒绝回退。[发行信任与版本检查](/reference/hakutaku/security)

安装器同样有自己的职责。它从已认证的目录取得段 ID、长度和安装要求，可以先装运行所需的段，把可选内容留待以后。请求的段还没到时，读取库返回缺少的段 ID。启动器可以据此决定从哪里下载、要不要重试。现成的文件系统、移动平台的资源接口和本地下载缓存都能接在这个边界上。[源码与接入接口](https://github.com/maincoretech/hakutaku/tree/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827#runtime-and-update-integration)

## 为什么把接口定在文件这一层？

Unity Addressables 已经能通过远程目录分发变化的 AssetBundle，Unreal 也能在 Cook 时按资产规则划分独立交付的块。两者的编辑器和构建流程都认识引擎自己的资源。Kēne 已经有自己的剧本、素材索引和媒体解码器，缺的是一层能在开发工具和发行版之间共用的文件读取接口。因此 Hakutaku 把边界定在路径和字节偏移上。接入别的引擎时，包格式可以照用，资源导入、下载和播放调度仍由那个引擎安排。[Unity 远程内容](https://docs.unity.cn/Packages/com.unity.addressables@1.21/manual/remote-content-intro.html) · [Unreal 资源分块](https://dev.epicgames.com/documentation/en-us/unreal-engine/cooking-content-and-creating-chunks-in-unreal-engine)
