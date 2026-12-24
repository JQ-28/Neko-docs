---
title: 感谢名单
icon: /assets/icon/heart.svg
description: 谢谢支持 Neko 运行和 JQ 开发维护的每一位朋友，包括选择匿名的你。
pageview: true
copyright: false
footer: 谢谢你来陪 Neko 玩。
---

<style scoped>
.thanks-outro {
  margin: 42px 0 6px;
  text-align: center;
}

.thanks-outro-lead {
  margin: 0 0 20px;
  color: #625b71;
  font-size: 1.08rem;
  line-height: 1.85;
}

.thanks-outro-lead strong {
  color: #353044;
}

.thanks-outro-action {
  margin: 26px 0 0;
}

.support-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 11px 28px;
  border: 1px solid rgba(255, 255, 255, 0.78);
  border-radius: 999px;
  background: linear-gradient(135deg, #f5b8dd 0%, #d7c4f5 50%, #b8d4fa 100%);
  color: #3d3450;
  font-weight: 700;
  text-decoration: none;
  box-shadow:
    0 9px 22px rgba(167, 143, 218, 0.24),
    inset 0 1px 0 rgba(255, 255, 255, 0.75);
  transition:
    transform 0.25s var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)),
    box-shadow 0.25s ease;
}

.support-btn:hover {
  transform: translateY(-2px);
  box-shadow:
    0 13px 28px rgba(167, 143, 218, 0.32),
    inset 0 1px 0 rgba(255, 255, 255, 0.82);
}

.support-btn:focus-visible {
  outline: 3px solid #8eb8f3;
  outline-offset: 4px;
}

.support-btn svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

.thanks-signature {
  margin: 30px 0 0;
  color: #9a94a5;
  font-size: 0.875rem;
  font-style: italic;
}

html.dark .thanks-outro-lead {
  color: #b9b3c5;
}

html.dark .thanks-outro-lead strong {
  color: #f1edf7;
}

html.dark .support-btn {
  border-color: rgba(255, 255, 255, 0.16);
  color: #2f2940;
  box-shadow:
    0 10px 24px rgba(0, 0, 0, 0.32),
    inset 0 1px 0 rgba(255, 255, 255, 0.42);
}

html.dark .thanks-signature {
  color: #918a9e;
}

@media (prefers-reduced-motion: reduce) {
  .support-btn {
    transition: none;
  }

  .support-btn:hover {
    transform: none;
  }
}
</style>

# 感谢名单

:::info 来自 Neko 和 JQ 的谢意
谢谢名单上的朋友，也谢谢每一位选择匿名支持的人。

你的投喂可以分担 Neko 的电费、网费和设备维护开销，也可以作为 JQ 开发和维护 Neko 的个人报酬。

投喂完全自愿，所有功能都免费。请先照顾好自己的生活，未成年人请先征得监护人同意。
:::

***

## 赞助统计

<ThankYouBoard part="stats" />

***

## 赞助者名单

昵称按记录顺序展示，不按金额排名。

<ThankYouBoard part="names" />

:::tip 说明
如希望公开昵称，或想修改、撤下已展示的昵称，请[联系 JQ-28](/about/me)。也可以选择匿名支持。
:::

***

<div class="thanks-outro">
  <p class="thanks-outro-lead">
    <strong>谢谢你来陪 Neko 玩。</strong><br>
    不投喂也没关系。分享建议、反馈问题，都是对 Neko 和 JQ 的支持。
  </p>

  <p class="thanks-outro-action">
    <a class="support-btn" href="/zanzhu">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 20.1S4.5 15.6 4.5 9.8a4.4 4.4 0 0 1 7.5-3 4.4 4.4 0 0 1 7.5 3c0 5.8-7.5 10.3-7.5 10.3Z"/>
      </svg>
      <span>回猫粮补给站摸摸头</span>
    </a>
  </p>

  <p class="thanks-signature">—— JQ-28</p>
</div>
