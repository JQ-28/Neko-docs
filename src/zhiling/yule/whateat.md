---
command: "吃什么"
title: 今天吃什么
icon: /assets/icon/hotel.svg
category:
  - 互动娱乐
tag:
  - 吃什么
  - 喝什么
  - 时段
  - Koishi
star: true
copyright: false
footer: Neko docs - 今天吃什么
commands:
  - "吃什么"
  - "喝什么"
  - "早上吃什么"
  - "中午吃什么"
  - "晚上吃什么"
  - "夜宵吃什么"
commandHints:
  "吃什么": "按当前时段随机推荐一道菜"
  "喝什么": "按当前时段随机推荐一杯饮品"
  "早上吃什么": "强制按早餐时段推荐"
  "中午吃什么": "强制按午餐时段推荐"
  "晚上吃什么": "强制按晚餐时段推荐"
  "夜宵吃什么": "强制按夜宵时段推荐"
commandKeywords:
  - "吃什么"
  - "喝什么"
  - "今天吃什么"
  - "点菜"
  - "午饭"
  - "夜宵"
commandOrder: 7
---

```component VPCard
title: koishi-plugin-ll-eat-plus
desc: 386 道菜 + 92 种饮品，按时段随机推荐
logo: /assets/icon/github.svg
link: https://www.npmjs.com/package/koishi-plugin-ll-eat-plus
background: rgba(248, 248, 255, 0.3)
```

永远只在「点得到、做得出」的范围里挑：386 道常见菜、92 种常见饮品，按现在几点决定给你推什么。

## 演示

<QQChat title="今天中午吃什么">
  <QQMessage align="right" avatar="https://assets.nekodayo.top/nekodocs/image/neko11.jpg">
    <div>中午吃什么</div>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640">
    <div>今天中午吃「番茄牛腩饭」吧</div>
  </QQMessage>

  <QQMessage align="right" avatar="https://assets.nekodayo.top/nekodocs/image/neko11.jpg">
    <div>喝什么</div>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640">
    <div>今天的饮品是「冰豆浆」</div>
  </QQMessage>
</QQChat>

## 怎么用

直接说整句话就行，不用加前缀。**必须整条消息就是这几个词**，夹在长句里不会触发：

| 你说 | 效果 |
| :--- | :--- |
| `吃什么` | 按当前时段随机一道菜 |
| `喝什么` | 按当前时段随机一杯饮品 |
| `早上吃什么` | 按早餐挑 |
| `中午吃什么` | 按午餐挑 |
| `晚上吃什么` | 按晚餐挑 |
| `夜宵吃什么` | 按夜宵挑 |

只差个句号、问号、感叹号也认；超过 24 个字不响应。`吃啥`、`吃点什么`、`我们今天吃什么` 这类不会触发——想认更多说法，得把整句加进配置里的关键词表。

带 `/` 前缀时走指令：

| 指令 | 说明 |
| :--- | :--- |
| `/吃什么` | 同上，可用 `-t 标签` 筛选 |
| `/喝什么` | 同上，可用 `-t 标签` 筛选 |

例如 `/吃什么 -t 川菜`、`/喝什么 -t 咖啡`。

## 时段

| 时段 | 时间 |
| :--- | :--- |
| 早餐 | 05:00 - 10:30 |
| 午餐 | 10:30 - 14:30 |
| 下午茶 | 14:30 - 17:00 |
| 晚餐 | 17:00 - 21:30 |
| 夜宵 | 21:30 - 05:00（跨零点） |

时段和名称都能在配置里改。说「早上吃什么」这类时段词时，以你说的为准，不看当前时间。

## 池子里有什么

- 菜：早餐 57、热菜 149、主食 63、汤羹粥 37、小吃夜宵 80，共 386 道，只留外卖点得到、家里做得出的。
- 饮品：茶 15、咖啡 12、乳品 12、奶茶 10、碳酸 8、果汁 8、酒水 8、水 7、中式糖水 6、功能饮料 6，共 92 种。
- 冷门地方菜、宴席大菜、鸡尾酒之类都被归到 `data-archive/`，没删，想搬回来随时能搬。
