---
command: "今日猫娘"
title: 今日猫娘
index: false
icon: http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640
category:
  - 今日猫娘
tag:
  - 猫娘
copyright: false
footer: 嘿嘿嘿~~
commands:
  - "今日猫娘"
  - "今日猫娘帮助"
  - "今日猫娘信息"
commandKeywords:
  - "猫娘"
  - "今日猫娘"
commandOrder: 25
---

:::warning 注意
**暂未适配官方机器人**
:::

## 演示

<QQChat title="今天谁是猫娘">
  <QQMessage align="right" avatar="https://assets.nekodayo.top/nekodocs/image/neko11.jpg">
    <div>今日猫娘</div>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640">
    <div>今天的群公认猫娘是</div>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640">
    <div>【图片】被抽中的群友头像</div>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640">
    <div>小Q（10001）哦</div>
  </QQMessage>
</QQChat>

## 🎉 使用

### 指令表

|         指令          |    权限     | 需要@ | 范围 |                    说明                    |
|:-------------------:|:---------:|:---:|:--:|:----------------------------------------:|
|      `今日猫娘帮助`       |    群员     |  否  | 群聊 |              显示今日猫娘插件的帮助信息               |
|      `今日猫娘信息`       |    群员     |  否  | 群聊 |              显示当前插件在本群的配置信息              |
|       `今日猫娘`        |    群员     |  否  | 群聊 |     随机抽取群友作为猫娘，返回头像和昵称。当天已经抽取过回复相同猫娘     |
|    `(刷新/重置)今日猫娘`    |    主人     |  否  | 群聊 |                清空今日本群猫娘数据                |

### 效果演示

用户发送: `今日猫娘`

Bot回复: `今天的群公认猫娘是 [头像] xxx(qq号)哦`

如果再次发送 `今日猫娘`，会返回同一个人，直到第二天重置。