<template>
  <HopeNotFound>
    <section class="lost-note">
      <div class="lost-image" aria-hidden="true"></div>
      <h1>404 · 这条路走丢了</h1>
      <p>页面可能搬家了。试试从指令速查里找找？</p>
      <nav aria-label="重新出发">
        <RouterLink to="/zhiling/cheatsheet">指令速查</RouterLink>
        <RouterLink to="/">回到首页</RouterLink>
      </nav>
    </section>
  </HopeNotFound>
</template>

<script setup lang="ts">
import { NotFound as HopeNotFound } from 'vuepress-theme-hope/client';
</script>

<style scoped>
.lost-note { box-sizing: border-box; margin: 8vh auto; max-width: 34rem; padding: 36px 20px; border-radius: 30px; background: var(--neko-wash); color: var(--neko-ink); text-align: center; }
.lost-image { width: 148px; height: 148px; margin: auto; background: url('/assets/image/neko16.png') center / cover; border: 5px solid var(--neko-card); border-radius: 50%; box-shadow: var(--neko-lift); }
.lost-note h1 { font: 600 clamp(1.4rem,4vw,2rem) var(--neko-display); color: inherit; }
.lost-note p { color: var(--neko-muted); }
nav { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
nav a { border-radius: 30px; padding: 12px 18px; color: var(--neko-focus); background: var(--neko-card); font-weight: 600; }
nav a:first-child { color: var(--neko-card); background: var(--neko-focus); }
</style>
