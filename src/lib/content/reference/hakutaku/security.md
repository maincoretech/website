---
title: 发行身份与运行时密钥
group: 构建与发行
order: 5
date: 2026-12-03
---

## 身份和密钥材料

| 材料                 | 内容                                    | 持有者                       |
| -------------------- | --------------------------------------- | ---------------------------- |
| Publisher identity   | 项目 ID、内容根密钥、Ed25519 签名私钥等 | 维护者与受信任的发布流水线   |
| Runtime key material | 项目 ID、内容根密钥和公开验签密钥       | 读取、解包或校验该项目的工具 |
| 发行快照和数据段     | 已签名的目录与加密内容                  | 玩家客户端与分发服务器       |

`identity export-runtime` 从身份文件导出只读工具用的密钥材料。导出的文件一样能解密资源，需和私钥一样放在资源输入目录之外；发给玩家的目录通常只含资源包和游戏客户端。Unix 下生成的身份和导出文件权限为 `0600`，Windows 继承目录 ACL。

## 最低发行序号

首次打开安装包可用 `OpenPolicy::TrustFirstRelease`。需要防回滚的启动器应按项目持久化已接受的最高序号，之后改用 `OpenPolicy::requiring(highest)`，等新包验签通过后再更新记录；低于下限的旧包会返回 `ReleaseRollback`。

`--release-sequence-floor` 管打包侧生成的序号，`--minimum-release` 管只读 CLI 这次接受的下限，各自独立。Kēne 0.17.2 客户端采用首次信任策略，目前不持久化最高序号。

## 安全范围

快照签名校验发行者身份，块认证只覆盖实际读到的数据。打开目录没报错，只代表目录本身合法；上传前要验证整包完整性，需在所有段（含延迟安装段）都在本地时跑 `hakutaku verify`。

离线游戏客户端自带解密材料，但签名私钥留在发行端，能解包不代表能签发新版。更换身份时需重建新目录并同步更新信任新公钥的客户端。安全约定见 [SECURITY.md](https://github.com/maincoretech/hakutaku/blob/fd231fb2bf6e7eb4c7f7c30a3dd98c17b6d50827/docs/SECURITY.md)。
