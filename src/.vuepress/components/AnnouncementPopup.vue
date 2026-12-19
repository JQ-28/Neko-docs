<template>
  <details class="announcement">
    <summary>小站更新 · 猫咪互动和指令速查</summary>
    <div class="announcement-body">
      <p>戳一下小猫，看看她今天的心情。也可以拖动卡片，带她去另一个已打开的小猫窝窗口串门。</p>
      <p>在<RouterLink to="/zhiling/cheatsheet">指令速查</RouterLink>输入关键词，点指令就能复制。想直接提问，点导航栏的猫咪头像或按 Ctrl + Shift + K，也可以用麦克风。</p>
      <p><RouterLink to="/zhuangtai">在线状态</RouterLink>可以查看账号和服务是否正常。文档站和功能站的彩蛋进度互通，两边都能继续收集。</p>
    </div>
  </details>
</template>

<style scoped>
.announcement {
  margin: 0 auto 1.5rem;
  max-width: 44rem;
  border-block: 1px solid var(--vp-c-divider);
  color: var(--neko-muted);
  font: 0.9rem/1.75 var(--neko-body);
}
summary {
  padding: 0.75rem 0;
  text-align: center;
  cursor: pointer;
  color: var(--vp-c-text);
  font-weight: 600;
}
summary::marker, summary:hover, a {
  color: var(--vp-c-accent);
}
.announcement-body p {
  margin: 0 0 0.8rem;
}
a { text-decoration: underline; text-underline-offset: 3px; }
</style>
