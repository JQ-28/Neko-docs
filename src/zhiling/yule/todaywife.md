---
command: "今日老婆"
title: 今日老婆
index: false
icon: http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640
category:
  - 今日老婆
tag:
  - 老婆
copyright: false
footer: 老婆老婆老婆老婆~~
commands:
  - "今日老婆"
  - "换老婆"
  - "今日老婆帮助"
  - "今日老婆信息"
commandKeywords:
  - "老婆"
  - "今日老婆"
  - "换老婆"
commandOrder: 24
---

```component VPCard
title: nonebot-plugin-today-waifu
desc: 随机抽取群友作为老婆，支持换老婆、活跃模式等功能
logo: /assets/icon/github.svg
link: https://github.com/glamorgan9826/nonebot-plugin-today-waifu
background: rgba(248, 248, 255, 0.3)
```

:::warning 注意
**暂未适配官方机器人**
:::

## 演示

<QQChat title="今天谁是老婆">
  <QQMessage align="right" avatar="https://assets.nekodayo.top/nekodocs/image/neko11.jpg">
    <div>今日老婆</div>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640">
    <div>今天的老婆是</div>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640">
    <div>【图片】被抽中的群友头像</div>
  </QQMessage>

  <QQMessage align="right" avatar="https://assets.nekodayo.top/nekodocs/image/neko11.jpg">
    <div>换老婆</div>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640">
    <div>【图片】重新抽到的群友头像（本群默认只能换 2 次）</div>
  </QQMessage>
</QQChat>

## 🎉 使用

### 指令表

| 指令 | 权限 | 需要@ | 范围 | 说明 |
|------|------|-------|------|------|
| 今日老婆帮助 | 群员 | 否 | 群聊 | 显示今日老婆插件的帮助信息 |
| 今日老婆信息 | 群员 | 否 | 群聊 | 显示当前插件在本群的配置信息 |
| 今日老婆 | 群员 | 否 | 群聊 | 随机抽取群友作为老婆，返回头像和昵称。当天已经抽取过回复相同老婆 |
| 换老婆 | 群员 | 否 | 群聊 | 重新抽取老婆 |
| (刷新/重置)今日老婆 | 主人 | 否 | 群聊 | 清空今日本群老婆数据 |
| (开启/关闭)换老婆 | 主人/群主/管理员 | 否 | 群聊 | 开启/关闭本群换老婆功能 |
| 设置换老婆次数n | 主人/群主/管理员 | 否 | 群聊 | 设置本群换老婆最大次数，n为整数，默认2 |
| (开启/关闭)自动撤回 | 主人/群主/管理员 | 否 | 群聊 | 开启/关闭自动撤回功能，默认关闭 |
| 设置自动撤回延迟n | 主人/群主/管理员 | 否 | 群聊 | 设置自动撤回延迟，单位为秒，n为整数，默认5秒 |
| (开启/关闭)自动设置对方老婆 | 主人/群主/管理员 | 否 | 群聊 | 是否自动给对方设置老婆，默认关闭 |
| 设置抽取模式(随机模式/活跃模式) | 主人/群主/管理员 | 否 | 群聊 | 设置抽取老婆模式，随机或优先活跃用户 |
| 设置活跃天数n | 主人/群主/管理员 | 否 | 群聊 | 设置活跃模式下的活跃天数，n为整数 |
