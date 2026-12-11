---
command: "/食指指令"
title: 食指指令 GIF
index: false
icon: /assets/icon/image.svg
category:
  - 图片功能
tag:
  - 图片
  - 动图
  - 像素
  - Koishi
copyright: false
footer: 指令已下达
commands:
  - "/食指指令"
  - "/指令"
  - "/scramble"
  - "/prescript"
commandHints:
  "/食指指令": "生成食指指令风格的乱码解码 GIF"
  "/指令": "同上的别名"
  "/scramble": "同上的别名"
  "/prescript": "插件的默认命令名"
commandKeywords:
  - "食指指令"
  - "像素"
  - "乱码"
  - "GIF"
  - "动图"
  - "废墟图书馆"
commandOrder: 35
---

```component VPCard
title: koishi-plugin-prescript-gif
desc: 《废墟图书馆》食指指令风格的像素乱码解码动图
logo: /assets/icon/github.svg
link: https://github.com/afk666jpg/koishi-plugin-prescript-gif
background: rgba(248, 248, 255, 0.3)
```

把一句话变成《废墟图书馆》里那种「食指指令」：先是一屏随机像素字符高速乱跳，然后逐字锁定，最后停在你要的文字上。输出是透明背景的 GIF，浅色和深色聊天窗口都能直接贴。

## 指令

| 指令 | 说明 |
| :--- | :--- |
| `/食指指令 文字` | 生成动图 |
| `/指令 文字` | 别名 |
| `/scramble 文字` | 别名 |

例如：

```text
/食指指令 CLEAR
/指令 FOLLOW THE PRESCRIPT
/scramble HELLO WORLD
```

文字可以用空格分段，也可以换行写多行；太宽时会自动折行居中。

## 效果

- 青色主填充 `#95FFFF` + 蓝色像素描边 `#1F6EF1`，默认会在首尾补上 `_` 与 `._` 装饰符。
- 支持英文、数字与常用标点，输入字母会统一转成大写；中文和 emoji 不会把字形拆碎，但没有内置字模的字符会退化成同风格的 `?`。
- 默认 2.2 秒乱码解码 + 1.2 秒定帧，无限循环。
- 背景透明，白底气泡里最接近原版观感。

## 限制

- 单次最多 120 个字符。
- 生成的动图默认不超过 2 MiB，超了会提示你缩短文本或调小参数。
- 只支持文本书写，发图、发表情不会触发。



插件本体以 MIT 协议开源，另有一个纯浏览器生成的[在线网页版](https://afk666jpg.github.io/koishi-plugin-prescript-gif/)。
