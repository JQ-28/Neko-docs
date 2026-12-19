<template>
  <section class="home-intro" :class="{ entered }">
    <HomeLive />
    <nav class="home-neko-links" aria-label="小猫窝导览">
      <RouterLink to="/jieshao/neko">认识 neko</RouterLink>
      <RouterLink to="/jieshao/catwo">小猫窝的来历</RouterLink>
      <RouterLink to="/jieshao/cellar">去地下室聊天</RouterLink>
      <RouterLink to="/zhiling/yule/prescript-gif#食指终端机">戳戳终端机</RouterLink>
    </nav>

    <h2 class="home-intro-title" data-drop="title">
      <span class="home-intro-bar" aria-hidden="true"></span>
      Neko 能做什么？
      <span class="home-intro-sub">挑几个代表性的看看，全部功能在指令速查</span>
    </h2>

    <div class="home-feats">
      <div
        v-for="(feat, index) in feats"
        :key="feat.link"
        class="home-feat"
        :style="{ '--i': index }"
        data-drop="feat"
        :data-drop-key="feat.name"
      >
        <span class="home-feat-glass" aria-hidden="true"></span>
        <!-- 名字上也是「这张卡」自己的落点：同一张卡不该有两种命运，跳转只留给两个 CTA 与指令速查 -->
        <RouterLink :to="feat.link" class="home-feat-name" data-drop="feat" :data-drop-key="feat.name">
          {{ feat.name }}
        </RouterLink>
        <span class="home-feat-desc">{{ feat.desc }}</span>
        <div class="home-feat-cmds">
          <button
            v-for="cmd in feat.commands"
            :key="cmd"
            type="button"
            class="home-feat-cmd"
            data-drop="cmd"
            :title="feat.desc"
            :aria-label="`复制指令 ${cmd}`"
            @click="copy(cmd)"
          >
            {{ cmd }}
          </button>
        </div>
      </div>
    </div>

    <section v-if="recents.length" class="home-recent">
      <h2 class="home-intro-title">
        <span class="home-intro-bar" aria-hidden="true"></span>
        最近更新
      </h2>
      <div class="home-recent-list" role="list">
        <div
          role="listitem"
          v-for="(item, index) in recents"
          :key="item.time + item.message"
          class="home-recent-item"
          data-drop="recent"
        >
          <TreatPixel v-if="index === 0" name="fish" :size="26" class="latest-stamp" />
          <time class="home-recent-time" :datetime="item.time.replace(' ', 'T')">{{ item.time }}</time>
          <span class="home-recent-message">{{ item.message }}</span>
        </div>
      </div>
    </section>

    <div class="home-cta">
      <RouterLink class="home-cta-ghost" to="/start" data-drop="goto" data-drop-to="/start">
        <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path
            fill="currentColor"
            d="M448 256L192 512v-192H0L256 0v192z"
          />
        </svg>
        <span>5 分钟快速上手</span>
      </RouterLink>
      <RouterLink class="home-cta-ghost" to="/qunliao" data-drop="goto" data-drop-to="/qunliao">
        <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path
            fill="currentColor"
            d="M256 80c0-17.7-14.3-32-32-32s-32 14.3-32 32V224H48c-17.7 0-32 14.3-32 32s14.3 32 32 32H192V432c0 17.7 14.3 32 32 32s32-14.3 32-32V288H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H256V80z"
          />
        </svg>
        <span>把 neko 拉进群</span>
      </RouterLink>
      <!-- 把卡片拎到这里松手：猫被收进去待一会儿又自己爬回来，是个玩笑不是真删 -->
      <span class="home-cta-bin" data-drop="bin" aria-hidden="true">寄养处</span>
    </div>

    <p class="home-more">
      还不知道 neko 有哪些本事？去
      <RouterLink to="/zhiling/cheatsheet" data-drop="goto" data-drop-to="/zhiling/cheatsheet">指令速查</RouterLink>
      全看一遍喵~
    </p>
  </section>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { copyText, showTip } from "./shared/copy-utils";
import HomeLive from "./live/HomeLive.vue";
import TreatPixel from "./live/TreatPixel.vue";

interface HomeFeat {
  name: string;
  desc: string;
  link: string;
  commands: string[];
}

interface RecentItem {
  time: string;
  message: string;
}

const FEAT_COUNT = 4;

// 候选功能池：每次进入首页随机挑 FEAT_COUNT 个展示，避免永远都是那四张
const FEAT_POOL: HomeFeat[] = [
  {
    name: "每日签到",
    desc: "攒好感度、赚喵喵币",
    link: "/zhiling/yule/qiandao",
    commands: ["签到", "好感度排行"],
  },
  {
    name: "今日运势",
    desc: "测测你今天的人品值",
    link: "/zhiling/yule/jrrp",
    commands: ["jrrp", "zrrp"],
  },
  {
    name: "以图搜源",
    desc: "不知道出处？发图让它找",
    link: "/zhiling/shiyong/imgS",
    commands: ["#搜图"],
  },
  {
    name: "表情包制作",
    desc: "一键生成各种表情包",
    link: "/zhiling/yule/bqbmaker",
    commands: ["表情包制作"],
  },
  {
    name: "今天吃什么",
    desc: "选择困难症救星",
    link: "/zhiling/yule/whateat",
    commands: ["今天早上吃什么"],
  },
  {
    name: "Roll 随机",
    desc: "摇个数字或选项定输赢",
    link: "/zhiling/yule/roll",
    commands: ["/roll", "/roll 100"],
  },
  {
    name: "一言",
    desc: "随机一句句子收藏起来",
    link: "/zhiling/yule/yiyan",
    commands: ["/一言"],
  },
  {
    name: "趣味占卜",
    desc: "人设、称号、老婆全靠抽",
    link: "/zhiling/yule/zhanbu",
    commands: ["人设生成", "中二称号"],
  },
  {
    name: "音乐点歌",
    desc: "报歌名，音乐直接送进群",
    link: "/zhiling/shiyong/music",
    commands: ["点歌"],
  },
  {
    name: "去图片背景",
    desc: "发张图，背景一键扣掉",
    link: "/zhiling/shiyong/imga",
    commands: ["/去背景"],
  },
  {
    name: "群聊词云",
    desc: "看看群里都在聊啥",
    link: "/zhiling/yule/ciyun",
    commands: ["/今日词云"],
  },
  {
    name: "每日小猪",
    desc: "今日份烤猪与猪圈图鉴",
    link: "/zhiling/yule/pig",
    commands: ["今日小猪"],
  },
];

function pickRandomFeats(): HomeFeat[] {
  const shuffled = [...FEAT_POOL];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, FEAT_COUNT);
}

function copy(command: string): void {
  copyText(command)
    .then(() => showTip("指令已复制"))
    .catch(() => showTip("复制失败"));
}

// SSR 首帧与无 JS 时展示固定前 4 张，水合后由 onMounted 随机换新
const feats = ref<HomeFeat[]>(FEAT_POOL.slice(0, FEAT_COUNT));
const recents = ref<RecentItem[]>([]);
const entered = ref(false);

let recentAbort: AbortController | undefined;

onMounted(() => {
  // 同步标记 entered：Vue 会在浏览器首绘前 flush 更新，首帧即动画起点，不会先闪一帧原样内容
  entered.value = true;
  feats.value = pickRandomFeats();
  const controller = new AbortController();
  recentAbort = controller;
  void (async () => {
    try {
      const response = await fetch("/recent-updates.json", {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (!response.ok) return;
      recents.value = (await response.json()) as RecentItem[];
    } catch {
      // 构建期无 git 或文件缺失时静默隐藏「最近更新」区块
    }
  })();
});

onBeforeUnmount(() => {
  recentAbort?.abort();
});
</script>

<style scoped>
.home-neko-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0 1.5rem;
  margin: .5rem auto 1.5rem;
}
.home-neko-links a {
  color: var(--vp-c-accent, #096dd9);
  line-height: 44px;
}
.home-neko-links a:hover { text-decoration: underline; }
@media (max-width: 540px) {
  .home-neko-links { display: grid; grid-template-columns: repeat(2, 1fr); text-align: center; gap: 0; }
}
</style>

<style scoped>
.home-intro {
  --accent: var(--vp-c-accent, #096dd9);
  margin: 24px 0 8px;
}

/* ===== 首屏入场：各区块依次淡入上浮，只动 transform/opacity ===== */
@keyframes home-rise {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.home-intro.entered .home-intro-title {
  animation: home-rise 0.5s var(--ease-out) backwards;
}

.home-intro.entered .home-feat {
  /* 入场用 multipart 语法和常驻浮动并存：后者用 translate 属性，不会覆盖入场的 transform */
  animation: home-rise 0.5s var(--ease-out) backwards,
    neko-card-float 10s cubic-bezier(0.455, 0.03, 0.515, 0.955) infinite;
  animation-delay: calc(0.08s + var(--i) * 0.07s), calc(var(--i) * -1.7s);
}

.home-intro.entered .home-recent {
  animation: home-rise 0.5s var(--ease-out) backwards;
  animation-delay: 0.4s;
}

.home-intro.entered .home-cta {
  animation: home-rise 0.5s var(--ease-out) backwards;
  animation-delay: 0.46s;
}

.home-intro.entered .home-more {
  animation: home-rise 0.5s var(--ease-out) backwards;
  animation-delay: 0.52s;
}

.home-intro-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--neko-display);
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: 1px;
  margin: 0 0 16px;
  line-height: 1.4;
}

.home-intro-bar {
  width: 4px;
  height: 18px;
  flex: none;
  border-radius: 2px;
  background: linear-gradient(135deg, #ff9ed5, #7fb0ff);
}

.home-intro-sub {
  margin-left: auto;
  font-size: 12px;
  font-weight: 400;
  color: #7d6c8e;
}

html.dark .home-intro-sub {
  color: #a9a2b8;
}

.home-feats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

/* ===== 卡片（与指令速查页指令卡同风格） ===== */
.home-feat {
  position: relative;
  overflow: hidden;
  padding: 16px 18px;
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.75);
  box-shadow: 0 10px 25px color-mix(in srgb, var(--accent) 12%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  --rotation: 0deg;
  rotate: var(--rotation);
  scale: 1;
  transition: rotate 0.3s var(--ease-out), scale 0.3s var(--ease-out),
    box-shadow 0.45s ease, border-color 0.3s ease;
}

.home-feat:nth-child(4n + 1) { --rotation: 0.8deg; }
.home-feat:nth-child(4n + 2) { --rotation: -0.6deg; }
.home-feat:nth-child(4n + 3) { --rotation: 0.5deg; }
.home-feat:nth-child(4n + 4) { --rotation: -0.4deg; }

.home-feat-glass {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  padding: 2px;
  background: linear-gradient(120deg, #ffd6f5, #e2cdfb, #bfe4ff);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0.5;
  pointer-events: none;
  transition: opacity 0.4s ease;
}

.home-feat > :not(.home-feat-glass) {
  position: relative;
  z-index: 2;
}

.home-feat-name {
  display: inline-block;
  font-size: 15px;
  font-weight: 700;
  color: var(--accent);
  margin-bottom: 4px;
  text-decoration: none;
  background-image: linear-gradient(var(--accent), var(--accent));
  background-repeat: no-repeat;
  background-position: 0 100%;
  background-size: 0% 2px;
  transition: background-size 0.22s var(--ease-out);
}

.home-feat-desc {
  display: block;
  font-size: 12px;
  color: #7d6c8e;
  line-height: 1.5;
  margin-bottom: 12px;
}

.home-feat-cmds {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 12px;
  border-top: 1px solid color-mix(in srgb, var(--accent) 15%, transparent);
}

.home-feat-cmd {
  display: inline-flex;
  align-items: center;
  min-height: 26px;
  padding: 4px 12px;
  border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--accent) 8%, transparent);
  color: var(--accent);
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
  transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease,
    transform 0.15s var(--ease-out);
}

.home-feat-cmd:active {
  transform: scale(0.94);
}

@media (hover: hover) and (pointer: fine) {
  .home-feat:hover {
    rotate: 0deg;
    scale: 1.03;
    border-color: rgba(255, 255, 255, 0.9);
    box-shadow: 0 15px 40px color-mix(in srgb, var(--accent) 18%, transparent),
      inset 0 1px 0 rgba(255, 255, 255, 0.8);
  }

  .home-feat:hover .home-feat-glass {
    opacity: 1;
  }

  .home-feat-name:hover {
    background-size: 100% 2px;
  }

  .home-feat-cmd:hover {
    background: color-mix(in srgb, var(--accent) 16%, transparent);
    border-color: color-mix(in srgb, var(--accent) 55%, transparent);
    transform: translateY(-2px);
  }
}

html.dark .home-feat {
  background: rgba(44, 44, 44, 0.6);
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

html.dark .home-feat-glass {
  opacity: 0.3;
}

html.dark .home-feat-desc {
  color: #a9a2b8;
}

html.dark .home-feat-cmds {
  border-top-color: rgba(255, 255, 255, 0.12);
}

html.dark .home-feat-cmd {
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  border-color: color-mix(in srgb, var(--accent) 35%, transparent);
}

@media (hover: hover) and (pointer: fine) {
  html.dark .home-feat:hover {
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.12);
  }

  html.dark .home-feat:hover .home-feat-glass {
    opacity: 0.6;
  }

  html.dark .home-feat-cmd:hover {
    background: color-mix(in srgb, var(--accent) 22%, transparent);
    border-color: color-mix(in srgb, var(--accent) 60%, transparent);
  }
}

/* ===== CTA ===== */
.home-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 20px;
}

.home-cta-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 22px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  color: var(--accent);
  background: linear-gradient(var(--vp-c-bg, #fff), var(--vp-c-bg, #fff)) padding-box,
    linear-gradient(135deg, #ff9ed5, #7fb0ff) border-box;
  border: 1px solid transparent;
  transition: transform 160ms var(--ease-out), box-shadow 160ms var(--ease-out);
}

.home-cta svg {
  width: 15px;
  height: 15px;
}

@media (hover: hover) and (pointer: fine) {
  .home-cta-ghost:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 24px rgba(255, 158, 213, 0.3);
  }
}

.home-cta-ghost:active {
  transform: scale(0.97);
}

.home-more {
  margin: 18px 0 0;
  font-size: 13px;
  color: #7d6c8e;
}

.home-more a {
  color: var(--accent);
  font-weight: 600;
  text-decoration: none;
  border-bottom: 1px solid color-mix(in srgb, var(--accent) 40%, transparent);
}

html.dark .home-more {
  color: #a9a2b8;
}

/* ===== 最近更新 ===== */
.home-recent {
  margin-top: 24px;
}

.home-recent-list {
  margin-left: 15px;
  padding-left: 25px;
  background: linear-gradient(var(--neko-edge) 95%, transparent) left center / 2px 100% no-repeat;
}
.home-recent-item {
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 20px;
  padding: 13px 4px;
}
.latest-stamp, .home-recent-item:not(:first-child)::before {
  position: absolute;
  left: -24px;
  top: 24px;
  transform: translate(-50%, -50%);
  background-color: var(--vp-c-bg);
}
.home-recent-item:not(:first-child)::before {
  content: '';
  width: 7px;
  height: 7px;
  border: 2px solid var(--neko-edge);
  border-radius: 50%;
}
.home-recent-item:first-child .home-recent-message { font-weight: 650; }

.home-recent-time {
  flex: none;
  font-size: 12px;
  /* 原来那版 #a397b2 在白色卡片上只有 2.76:1，换成站内已有的次级文字色，实测 4.76:1 */
  color: #7d6c8e;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.5px;
}

.home-recent-message {
  flex: 1;
  min-width: 0;
  font-size: .9rem;
  font-weight: 500;
  color: var(--neko-ink);
  line-height: 1.65;
  overflow-wrap: anywhere;
}

html.dark .home-recent-time {
  /* 跟着浅色一起换成站内次级文字色：在 rgba(44, 44, 44, 0.6) 的卡片底上实测约 5.7:1 */
  color: #a9a2b8;
}

@media (max-width: 768px) {
  .home-intro-title {
    flex-wrap: wrap;
    gap: 6px;
  }

  .home-intro-sub {
    margin-left: 0;
    width: 100%;
  }

  .home-feats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .home-feat {
    padding: 13px 14px;
  }

  .home-recent-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    padding: 12px 0;
  }

  .home-recent-message {
    white-space: normal;
    line-height: 1.6;
  }
}

@media (hover: none), (max-width: 768px) {
  .home-cta-ghost { box-sizing: border-box; min-height: 44px; font-size: 0.875rem; }
}

/* ===== 拎着卡片能落在哪儿 =====
   落点自己在 DOM 上标 data-drop，拖动时由 HomeLive 往上面写 data-drop-lit（扫过时点亮）
   和 data-drop-hit（松手接住时弹一下）。选择器写成两个属性，才盖得住各处的 :hover */
[data-drop] {
  transition: box-shadow 0.25s ease, border-color 0.25s ease, scale 0.25s var(--ease-out);
}

[data-drop][data-drop-lit] {
  border-color: color-mix(in srgb, var(--accent) 55%, transparent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 16%, transparent),
    0 12px 28px color-mix(in srgb, var(--accent) 20%, transparent);
  scale: 1.02;
}

@keyframes home-drop-hit {
  0%,
  100% {
    scale: 1;
  }

  40% {
    scale: 1.06;
  }
}

[data-drop][data-drop-hit] {
  animation: home-drop-hit 0.5s var(--ease-out);
}

/* 寄养处：拎过来放下，猫被收进去待一会儿又自己爬回来 */
.home-cta-bin {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 18px;
  border-radius: 999px;
  font-size: 13px;
  letter-spacing: 1px;
  color: #a397b2;
  border: 1px dashed color-mix(in srgb, var(--accent) 35%, transparent);
  background: color-mix(in srgb, var(--accent) 4%, transparent);
}

html.dark .home-cta-bin {
  color: #8d85a0;
}

@media (prefers-reduced-motion: reduce) {
  .home-feat,
  .home-feat-glass,
  .home-feat-name,
  .home-feat-cmd,
  .home-cta-ghost,
  [data-drop] {
    transition: none;
  }

  [data-drop][data-drop-hit] {
    animation: none;
  }

  .home-intro.entered .home-intro-title,
  .home-intro.entered .home-feat,
  .home-intro.entered .home-recent,
  .home-intro.entered .home-cta,
  .home-intro.entered .home-more {
    animation: none;
  }

  .home-feat {
    rotate: 0deg;
  }

  [data-drop][data-drop-lit] {
    scale: 1;
  }
  .home-intro :is(.home-feat-cmd, .home-cta-ghost):is(:hover, :active) { transform: none; }
}
</style>
