---
command: "一言"
title: 一言
index: false
icon: /assets/icon/book.svg
category:
  - 今日一言
tag:
  - 一言
copyright: false
footer: 总有一句话能打动你的心
commands:
  - "/一言"
  - "/一言收藏"
  - "/一言收藏列表"
  - "/一言查看收藏"
  - "/一言删除收藏"
  - "/一言帮助"
commandMain: "/一言"
commandHints:
  "/一言帮助": "查看一言指令帮助"
commandKeywords:
  - "一言"
  - "语录"
  - "收藏"
commandOrder: 15
---

```component VPCard
title: nonebot-plugin-hitokoto-plus
desc:  （可能是）更好的一言插件！
logo: /assets/icon/github.svg
link: https://github.com/Jerry-Z07/nonebot-plugin-hitokoto-plus
background: rgba(248, 248, 255, 0.3)
```

## 演示

<QQChat title="留一句话">
  <QQMessage align="right" avatar="https://assets.nekodayo.top/nekodocs/image/neko11.jpg">
    <div>/一言</div>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640">
    <div>「人生如逆旅，我亦是行人。」—— 苏轼</div>
    <div>想留下这句的话，趁现在发送 /一言收藏</div>
  </QQMessage>

  <QQMessage align="right" avatar="https://assets.nekodayo.top/nekodocs/image/neko11.jpg">
    <div>/一言收藏</div>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640">
    <div>收藏好啦，之后可以用 /一言收藏列表 翻出来看</div>
  </QQMessage>
</QQChat>

## 使用方法

### 基础命令

```
/一言          # 随机获取一条一言
/一言 [类型]   # 获取指定类型的一言
```

（参数允许字母/中文，即`/一言 a` 和 `/一言 动画`均为正确命令，具体参照参数说明一节）

### 收藏功能

```
/一言收藏           # 收藏上一次获取的一言
/一言收藏列表       # 查看收藏列表
/一言收藏列表 -p 2  # 查看收藏列表 第2页
/一言查看收藏 1     # 查看序号为1的收藏详情
/一言删除收藏 1     # 删除序号为1的收藏
```

### 帮助命令

```
/一言帮助           # 获取插件总帮助
/一言帮助 基础      # 获取基础命令帮助
/一言帮助 收藏      # 获取收藏功能帮助
/一言帮助 类型      # 获取支持的一言类型列表
```


> [!NOTE]
> 获取句子后，系统会提示在指定时间内可以使用收藏命令将该句子收藏。超过这个时间后将无法收藏，需要重新获取句子。


## 参数说明

| 字母 | 中文 |
| --- | --- |
| a | 动画 |
| b | 漫画 |
| c | 游戏 |
| d | 文学 |
| e | 原创 |
| f | 网络 |
| g | 其他 |
| h | 影视 |
| i | 诗词 |
| j | 网易云 |
| k | 哲学 |
| l | 抖机灵 |