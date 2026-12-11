---
command: "lsay"
title: 胡乱说
index: false
icon: /assets/icon/wand-sparkles.svg
category:
  - 整活
tag:
  - 文本魔改
  - 谐音
copyright: false
footer: 插这件说都不会话了
commands:
  - "lsay"
  - "luan说"
  - "ssay"
  - "sao说"
  - "lsay on"
  - "lsay off"
  - "lsay gl show"
  - "lsay gl set"
  - "lsay gl noset"
  - "lsay help"
  - "lsay info"
commandMain: "lsay"
commandHint: "谐音替换 + 语序乱序的文本魔改"
commandHints:
  "lsay": "魔改后面跟的文本"
  "luan说": "lsay 的命令别名"
  "ssay": "lsay 的命令别名"
  "sao说": "lsay 的命令别名"
  "lsay on": "开启被动机能"
  "lsay off": "关闭被动机能"
  "lsay gl show": "查看自己的触发概率"
  "lsay gl set": "自定义触发概率（1~15）"
  "lsay gl noset": "恢复全局默认概率"
  "lsay help": "功能菜单"
  "lsay info": "插件信息"
commandKeywords:
  - "胡乱说"
  - "魔改"
  - "谐音"
  - "乱序"
  - "整活"
  - "说都不会话"
commandOrder: 34
---

```component VPCard
title: nonebot-plugin-lsay
desc: 谐音恶搞 + 语义块乱序的整活插件
logo: /assets/icon/github.svg
link: https://github.com/chaichaisi/nonebot-plugin-lsay
background: rgba(248, 248, 255, 0.3)
```

:::tip 命令不用加 /
直接发 `lsay` 就能用，`/` 前缀反而不会被识别。命令与子命令之间有没有空格都等价：`lsay on`、`lsayon`、`lsay  on` 是同一件事。
:::

## 被动整活

群聊和私聊里，她会按概率把你的一段纯文本魔改成「说都不会话」的版本，直接发出来。概率按人独立计算，互不影响；只处理纯文本，图片、表情包、语音一律跳过。

示例：

- `今天天气不错` → `不错今天天气` 或 `今舔天奇部错`
- `我明天去学校上课` → `学校明天去上课` 或 `我薛校铭天上课娶`
- `催盼云-886vps 日本9.9/月补货` → `日本9.9/月补货 催盼云-886vps`

标点、助词、连词、代词的位置固定不动；带数字、字母、符号的品牌与价格词会整块移动，不会被拆碎。

:::warning 觉得吵可以关掉
发 `lsay off` 关掉自己的，发 `lsay on` 打开。关掉之后只是不再被动插话，主动发 `lsay 文本` 仍然可用。
:::

## 用户指令

| 指令 | 功能 | 示例 |
| :--- | :--- | :--- |
| `lsay 文本` | 魔改并输出这段文本 | `lsay 各位富豪，续费了。` |
| `lsay on` | 开启被动整活（默认开启） | `lsayon` |
| `lsay off` | 关闭被动整活 | `lsayoff` |
| `lsay gl show` | 查看自己的触发概率 | `lsay gl show` |
| `lsay gl set N` | 自定义触发概率（1~15） | `lsay gl set 8` |
| `lsay gl noset` | 恢复使用全局概率 | `lsay gl noset` |
| `lsay help` | 功能菜单 | `lsay help` |
| `lsay info` | 插件信息 | `lsay info` |

命令别名：`lsay` / `luan说` / `ssay` / `sao说`，四者等价。

概率越大越容易触发。`0` 和 `100` 不接受：一个是永不触发，一个是每条都触发，会刷屏。

## 超管指令

以下指令仅机器人超管可用。

| 指令 | 功能 |
| :--- | :--- |
| `lsay allon` | 全局开启（默认开启） |
| `lsay alloff` | 全局关闭 |
| `lsay showgl` | 查看全局开关与概率 |
| `lsay setgl N` | 设置全局概率（1~50） |
| `lsay nosetgl` | 恢复默认概率（5） |
| `lsay ason ID` | 代指定用户开启 |
| `lsay asoff ID` | 代指定用户关闭 |

被 `asoff` 关掉的用户没法自己 `lsay on`，只能联系超管解开。

## 说明

- 魔改在「纯乱序 / 部分谐音 / 全谐音 / 乱序 + 谐音」之间随机切换，每次效果不重样。
- 谐音字典是插件外部化的一份 `homophone.json`，覆盖 GB2312 一级常用字，可以自行替换或重新生成。
- 插件基于 LGPL-2.1 开源，作者 Chaichaisi，**严禁商用**。
