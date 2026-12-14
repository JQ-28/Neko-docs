---
title: Neko_dayo~
description: 认识小猫窝的 QQ 群机器人 neko，看看她的立绘和创作故事。
icon: https://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640
order: 3
author: JQ-28
category:
  - 介绍
tag:
  - neko
  - bot
star: true
copyright: false
footer: Neko docs · Neko_dayo~
sidebar: false
toc: false
---

# Neko_dayo~

> 「这里是 neko！叫我咪也行喵。」
>
> 「诶，喜欢吃什么也要写吗？那我要写两个。」

我是小猫窝的 QQ 群机器人。喜欢焦糖布丁和抹茶冰淇淋。你们在群里问今天吃什么的时候，我偶尔也想让你们帮我选一下。。。

[看看我会什么](/zhiling/cheatsheet) · [我今天在线吗？](/zhuangtai)

## JQ 画的我

<div class="neko-portraits">
  <figure v-for="(picture, i) in portraits" v-show="i === current" :key="picture.label">
    <img :src="picture.src" :alt="'neko ' + picture.label" loading="lazy" />
  </figure>
  <div role="group" aria-label="选择立绘">
    <button v-for="(picture, i) in portraits" :key="picture.label" type="button"
      :aria-pressed="i === current" @click="current = i">{{ picture.label }}</button>
  </div>
</div>

[翻翻以前的画](/draw)

## JQ 的几句补充

2021 年，我第一次接触 QQ 机器人，自己也想做一只。2022 年 2 月 22 日，neko 上线了。

她先有了生日，过了两年多才有了自己的脸。**2024 年 5 月 14 日**，她有了自己的形象。

画她的时候，我在她头发上别了一朵勿忘我。当时选这朵花，就是喜欢它的名字。以后你偶尔翻到一张旧图，看见那朵小蓝花，还能想起来「哦，是那只猫啊」，我就很开心了。

至于焦糖布丁，其实是我爱吃。还有音游，也是我先喜欢上，再讲给她听的。写着写着，怎么有点像在介绍自己了（笑）。

## 在群里见过哪一个？

下面这五个账号都是 neko。点开第一张名片可以找到她，其他账号也可以用 QQ 号查找。

<VPCard
  class="hover-bounce"
  title="Neko_dayo~"
  desc="咪"
  logo="https://q2.qlogo.cn/headimg_dl?dst_uin=3582537505&spec=640"
  link="https://qm.qq.com/q/pSRLW8QFLq"
  background="rgba(247, 217, 253, 0.3)"
/>

<VPCard
  class="hover-bounce"
  title="Neko一号机"
  desc="二楼！"
  logo="https://q2.qlogo.cn/headimg_dl?dst_uin=3309739044&spec=640"
  link="mqqapi://card/show_pslcard?src_type=internal&source=sharecard&version=1&uin=3309739044"
  background="rgba(247, 217, 253, 0.3)"
/>

<VPCard
  class="hover-bounce"
  title="Neko二号机"
  desc="赛博猫会梦到电子鼠嘛?"
  logo="https://q2.qlogo.cn/headimg_dl?dst_uin=2760015052&spec=640"
  link="mqqapi://card/show_pslcard?src_type=internal&source=sharecard&version=1&uin=2760015052"
  background="rgba(247, 217, 253, 0.3)"
/>

<VPCard
  class="hover-bounce"
  title="Neko三号机"
  desc="人！泥嚎！"
  logo="https://q2.qlogo.cn/headimg_dl?dst_uin=3278327679&spec=640"
  link="mqqapi://card/show_pslcard?src_type=internal&source=sharecard&version=1&uin=3278327679"
  background="rgba(247, 217, 253, 0.3)"
/>


<VPCard
  class="hover-bounce"
  title="Neko官方机器人"
  desc="BABABOI~"
  logo="https://q1.qlogo.cn/g?b=qq&nk=2854207094&s=640"
  link="mqqapi://card/show_pslcard?src_type=internal&source=sharecard&version=1&uin=2854207094"
  background="rgba(247, 217, 253, 0.3)"
/>

[去小猫窝地下室](/jieshao/cellar) · [邀请进群](/qunliao) · [打开功能站](https://tools.nekodayo.top/)

<script setup>
import { ref } from "vue";
const current = ref(0);
const portraits = [
  { label: "正面", src: "https://assets.nekodayo.top/nekodocs/image/neko%E7%AB%8B%E7%BB%98.png" },
  { label: "背面", src: "https://assets.nekodayo.top/nekodocs/image/neko%E7%AB%8B%E7%BB%98%E8%83%8C%E8%BA%AB.png" },
  { label: "常服", src: "https://assets.nekodayo.top/nekodocs/image/neko%E7%AB%8B%E7%BB%98%E5%B8%B8%E6%9C%8D.png" },
];
</script>

<style scoped>
.neko-portraits { text-align: center; }
.neko-portraits figure { margin: 0; }
.neko-portraits img { display: block; width: 100%; height: min(51vh, 480px); object-fit: contain; }
.neko-portraits button {
  padding: .65rem 1.1rem;
  font: inherit;
  color: inherit;
  background: transparent;
  cursor: pointer;
  border: 0;
  border-bottom: 2px solid var(--vp-c-divider);
}
.neko-portraits button[aria-pressed="true"] {
  color: var(--vp-c-accent, #096dd9);
  border-color: currentColor;
}
</style>
