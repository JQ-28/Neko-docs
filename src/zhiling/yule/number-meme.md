---
command: "/homo"
title: 数字梗生成器
index: false
icon: https://assets.nekodayo.top/nekodocs/image/homo.jpg
category:
  - 互动娱乐
tag:
  - 恶臭
  - "114514"
  - "67"
copyright: false
footer: 哼 哼 哼 哼啊啊啊啊啊啊啊啊啊
commands:
  - "/homo"
  - "/HOMO"
  - "/67"
  - "/six-seven"
  - "/sixseven"
commandHints:
  "/homo": "用 114514 拼出你给的数字"
  "/HOMO": "/homo 的别名"
  "/67": "只用 6 和 7 拼出你给的数字"
  "/six-seven": "/67 的别名"
  "/sixseven": "/67 的别名"
commandKeywords:
  - "恶臭"
  - "臭数字"
  - "数字论证"
  - "114514"
  - "67"
  - "数字梗"
  - "homo"
commandOrder: 22
---

```component VPCard
title: nonebot-plugin-number-meme
desc: 把数字改写成等值表达式，只准用固定的数字
logo: /assets/icon/github.svg
link: https://github.com/Ltiiatn/nonebot-plugin-number-meme
background: rgba(248, 248, 255, 0.3)
```

把任意一个数字，用指定的数字拼回来，值一分不差。两套风格共用同一套引擎，只是可用的数字和梗不同：

| 命令 | 风格 | 只允许出现 |
| :--- | :--- | :--- |
| `/homo 数字` | 114514 恶臭数字论证 | `1`、`4`、`5` |
| `/67 数字` | Six Seven | `6`、`7` |

:::warning 这两条命令要带 /
它们走的是常规命令前缀，发 `/homo 400`、`/67 42` 才会响应，不带 `/` 不生效。
:::

## /homo：114514 风格

| 输入 | 返回 |
| :--- | :--- |
| `/homo 400` | `400 = -114+514` |
| `/homo 0` | `0 = (1-1)*4514` |
| `/homo 1000` | `1000 = 1+14*5*14+1+1+4*5+1-4` |
| `/homo 114514` | `114514 = 114514` |
| `/homo -5` | `-5 = (11-4-5+1-4)*(11-4*5+14)` |

别名：`/HOMO`。

## /67：Six Seven 风格

| 输入 | 返回 |
| :--- | :--- |
| `/67 42` | `42 = 67+6*7-67` |
| `/67 13` | `13 = 67+6+7-67` |
| `/67 67` | `67 = 67+67-67` |
| `/67 1000` | `1000 = 6*76+76*7+67-6-7-6*7` |
| `/67 3.5` | `3.5 = (6+7/6-7/6/7)/(-6+7-6+7)` |

别名：`/six-seven`、`/sixseven`。

## 说明

- **支持小数**：`/homo` 写成 `(整数)/(10)^(位数)`，`/67` 写成 `(分子)/(分母)`，两边都是精确值，不是浮点近似。
- **输出不一定最短**：`/67` 追求的是「6 和 7 多」，`13` 会写成 `67+6+7-67` 而不是更短的 `6+7`，这是有意为之。
- **大数字会很长**：表里没有的数字靠贪心拼，位数越多式子越长，因此有长度上限兜底。
- **只支持 OneBot V11**：回复带 `at_sender`，官方机器人适配器用不了。
- 输出的表达式可以直接粘进计算器或 Python 验算。


## 致谢

- `/homo` 的数据表参考自 [itorr/homo](https://github.com/itorr/homo)（MIT）
- `/67` 的数据表整理自 [67676767.net](https://67676767.net/) 的 Six Seven calculator
- 插件本体以 MIT 协议开源
