---
command: "食指指令"
title: 食指指令 GIF
index: false
icon: /assets/icon/image.svg
category:
  - 图片功能
tag:
  - 图片
  - 动图
  - 像素
copyright: false
footer: 指令已下达
commands:
  - "食指指令"
  - "prescript"
  - "scramble"
  - "抽指令"
  - "领取指令"
commandHints:
  "食指指令": "把文字渲染成食指指令风格动图"
  "prescript": "同上的别名"
  "scramble": "同上的别名"
  "抽指令": "从终端机领一条随机指令"
  "领取指令": "抽指令的别名"
commandKeywords:
  - "食指指令"
  - "像素"
  - "乱码"
  - "GIF"
  - "动图"
  - "废墟图书馆"
  - "抽指令"
commandOrder: 35
---

```component VPCard
title: koishi-plugin-prescript-gif
desc: 字模与解码算法移植自这个 Koishi 插件（MIT）
logo: /assets/icon/github.svg
link: https://github.com/afk666jpg/koishi-plugin-prescript-gif
background: rgba(248, 248, 255, 0.3)
```

两件事：把一句话做成《废墟图书馆》里那种像素乱码解码动图，或者从终端机里抽一条指令给你。

## 食指终端机

<iframe
  src="/prescript-terminal/index.html"
  title="食指终端机三维交互演示"
  loading="lazy"
  style="display: block; width: 100%; height: clamp(400px, 60vh, 560px); border: 0; border-radius: 16px;"
></iframe>

拖动机身可以转到背面，选「屏幕特写」再轻点屏幕，就能看到示例指令逐字解码。想领取自己的指令，在 QQ 群里发送 [抽指令](#抽指令) 即可。

<a href="/prescript-terminal/index.html" target="_blank" rel="noopener">在新窗口打开终端机</a>

## 食指指令

```
食指指令 FOLLOW THE PRESCRIPT
```

别名 `prescript`、`scramble`，写法一样。

效果是：先一屏随机像素字符高速乱跳，然后逐个锁定，最后停在你要的文字上。输出是透明底 GIF，浅色和深色聊天窗口都能贴。

- 支持字母、数字和常用标点，输入小写会统一成大写。
- 中文和 emoji 不会被拆成半个字，但没有内置字模的字符会显示成同风格的 `?`。
- 空格分段、换行写多行都行，太宽会自动折行居中。
- 默认会补上 `_` 与 `._` 装饰符，凑成 `_文字._` 的样子。

## 抽指令

```
抽指令
```

别名 `领取指令`。从内置的 180 条指令里随机抽一条，给你一张终端机身的动图，外加一段回执：

```
指令 #017 · 致 群昵称 · 期限 12-12 23:59

在七分钟内，拍下你窗外此刻的天空，不许裁切。
```

编号、称呼、期限都会印在机身上；期限是当天 23:59，过了就算作废。群聊里印群号，私聊印 `PRIVATE`。

机身是 HTML 现画的，第一次抽会慢几秒。
