---
command: "今日话痨榜"
title: 群聊史官
index: false
icon: /assets/icon/superpowers.svg
category:
  - 互动娱乐
tag:
  - 群聊
  - 统计
  - 话痨
copyright: false
footer: 今天谁最能说
commands:
  - "今日话痨榜"
  - "话痨榜"
commandHints:
  "今日话痨榜": "生成今日群发言字数排行"
  "话痨榜": "今日话痨榜的别名"
commandKeywords:
  - "话痨榜"
  - "发言排行"
  - "发言统计"
  - "群统计"
  - "话痨"
  - "字数"
commandOrder: 23
---

```component VPCard
title: nonebot-plugin-group-historian
desc: 每日群聊发言字数排行，生成话痨榜图片
logo: /assets/icon/github.svg
link: https://github.com/Wojusensei/nonebot-plugin-group-historian
background: rgba(248, 248, 255, 0.3)
```

默默记下群里每个人说了多少字，到你想看的时候，甩一张排行榜图片出来。

## 指令

| 指令 | 功能 | 示例 |
| :--- | :--- | :--- |
| `今日话痨榜` | 生成今日群发言字数排行图片 | `今日话痨榜` |
| `话痨榜` | 同上的别名 | `话痨榜` |

仅群聊可用，私聊发送会提示「该命令仅支持群聊」。机器人需要有发图权限。

## 统计规则

- 只数文本里的中文、字母、数字，标点、空格不算；图片、表情、文件、语音一律不计。
- 按当天日期统计，跨天自动从零开始。
- 排名按字数从高到低，前三名在图上高亮。
- 默认显示前 10 名，旧数据默认保留 30 天，启动时清理过期记录。
- 命令本身不会被计入榜内。

