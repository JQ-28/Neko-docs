---
title: 添加至群聊
icon: /assets/icon/circle-nodes.svg
index: false
pageview: true
copyright: false
# 一个页面可以有多个分类
category:
  - 邀群
footer: Neko docs - 邀群
---

<style scoped>
.section-divider {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 48px auto;
  max-width: 600px;
  padding: 0 20px;
}

.divider-line {
  flex: 1;
  height: 2px;
  background: linear-gradient(to right, transparent, #ffc0e3, transparent);
  position: relative;
}

.divider-line::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 8px;
  height: 8px;
  background: #ffc0e3;
  border-radius: 50%;
  box-shadow: 0 0 12px rgba(255, 192, 227, 0.6);
}

.divider-text {
  font-size: 16px;
  font-weight: 600;
  color: #ffa8d5;
  white-space: nowrap;
  padding: 8px 20px;
  background: linear-gradient(135deg, rgba(255, 192, 227, 0.15), rgba(168, 213, 255, 0.15));
  border-radius: 20px;
  border: 2px solid #ffc0e3;
  position: relative;
  overflow: hidden;
}

.divider-text::before {
  content: "";
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  animation: shimmer 3s infinite;
}

@keyframes shimmer {
  0% {
    left: -100%;
  }
  100% {
    left: 100%;
  }
}

html.dark .divider-line {
  background: linear-gradient(to right, transparent, #ffd4ea, transparent);
}

html.dark .divider-line::before {
  background: #ffd4ea;
  box-shadow: 0 0 12px rgba(255, 212, 234, 0.8);
}

html.dark .divider-text {
  color: #ffc0e3;
  background: linear-gradient(135deg, rgba(255, 192, 227, 0.2), rgba(168, 213, 255, 0.2));
  border-color: #ffc0e3;
}

.questionnaire-link {
  display: inline-flex;
  align-items: center;
  padding: 8px 14px;
  border-radius: 12px;
  background: transparent;
  color: inherit !important;
  font-weight: 600;
  text-decoration: none !important;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.questionnaire-link:hover {
  background: rgba(0, 0, 0, 0.06);
  transform: translateY(-1px);
}

html.dark .questionnaire-link:hover {
  background: rgba(255, 255, 255, 0.08);
}

@media (max-width: 768px) {
  .section-divider {
    margin: 32px auto;
    gap: 12px;
  }

  .divider-text {
    font-size: 14px;
    padding: 6px 16px;
  }
}
</style>

:::tip 申请之前先看一眼
[请 neko 之前，先看这 10 件事](/zhuyi/invite) —— 要花钱吗、会不会刷屏、能不能只关某个功能、群里的聊天她看不看、不想用了怎么退，两分钟看完。
:::

<QQChat title="如何领养小猫咪?">
  <QQMessage align="right" avatar="https://assets.nekodayo.top/nekodocs/image/neko11.jpg">
    <div>我想邀请Neko来我的群聊玩，请问应该怎么弄鸭</div>
  </QQMessage>
  
  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=480352716&spec=640">
    <div>填写问卷或者下面的表单都可以喵~审核通过后我会让Neko来加群或者你加Neko好友后发送邀群链接</div>
  </QQMessage>
  
  <QQMessage align="right" avatar="https://assets.nekodayo.top/nekodocs/image/neko11.jpg">
    <div>好的好的，在哪里填写呢？</div>
  </QQMessage>
  
  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=480352716&spec=640">
    <div>问卷和表单都在下面哦~ 填写完我会尽快审核的喵</div>
  </QQMessage>
  
  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=480352716&spec=640">
    <a
      class="questionnaire-link"
      href="https://wj.qq.com/s2/14489426/bb67/"
      target="_blank"
      rel="noopener noreferrer"
    >点击前往问卷</a>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=480352716&spec=640">
    <div>⚠️ BOT曾经加过的群可以直接邀请，无需重复申请</div>
  </QQMessage>

  <QQMessage align="left" avatar="http://q2.qlogo.cn/headimg_dl?dst_uin=480352716&spec=640">
    <div>⚠️ 未经允许请不要擅自将BOT拉进群聊</div>
  </QQMessage>
</QQChat>

<div class="section-divider">
  <div class="divider-line"></div>
  <div class="divider-text">在线申请</div>
  <div class="divider-line"></div>
</div>

:::info ⌛ 审核说明
提交申请后通常在 **1-3 个工作日**内完成审核，流程如下：

1. 申请进入审核队列，Neko Bot 定时收到新申请并私聊通知 JQ
2. JQ 通过 Bot 查看申请，并使用 Bot 同意或拒绝
3. Bot 调用邮件服务，将审核结果发送到申请人 QQ 号对应的 QQ 邮箱（`QQ号@qq.com`）

请确保填写的 QQ 号对应邮箱可以正常收信。

表单中填写的 QQ 号、群信息与入群截图仅用于申请审核和发送审核结果，不会用于其他用途，详见 [隐私政策](/zhuyi/privacy)。
:::

<ApplyForm />