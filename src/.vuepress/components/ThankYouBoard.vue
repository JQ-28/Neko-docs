<!--
From Uiverse.io by dylanharriscameron - https://uiverse.io/dylanharriscameron/stupid-mole-90
MIT License, Copyright (c) dylanharriscameron (Dylan)
-->

<script setup lang="ts">
import { onMounted, ref } from "vue";

type BoardPart = "stats" | "names";
type SponsorGlyph = "heart" | "star" | "flower";

defineProps<{
  part: BoardPart;
}>();

const BIRTH_YEAR = 2022;
const BIRTH_MONTH = 2;
const BIRTH_DAY = 22;

const TOTAL_SUPPORT = "¥600+";

const sponsors = [
  "心燃",
  "Nớvậ、星辰",
  "宝宝你是一个大葱",
  "世一晴",
  "守宸",
  "巡林官小小提",
  "八戒",
  "yee~",
  "Al8sN",
  "French wooden egg",
  "奕迟",
  "Napart",
  "彩叶",
  "whiteLT",
  "孤枫",
  "攸枫凝",
  "Meow!",
  "✞Fu聚乙烯✞",
  "isAe",
  "Cloud_Yume",
  "迷途归",
  "爱发电用户_86fb0",
  "一般路过Youkia",
] as const;

const SPONSOR_COUNT = sponsors.length;
const TONE_CLASSES = ["tone-sakura", "tone-sky", "tone-mint", "tone-lilac"] as const;
const GLYPHS: readonly SponsorGlyph[] = ["heart", "star", "flower"];

const ageText = ref("");

function formatAge(now: Date): string {
  let months =
    (now.getFullYear() - BIRTH_YEAR) * 12 + (now.getMonth() + 1 - BIRTH_MONTH);
  if (now.getDate() < BIRTH_DAY) months -= 1;
  if (months < 0) return "";

  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${rest} 个月`;
  return rest === 0 ? `${years} 岁` : `${years} 岁 ${rest} 个月`;
}

function toneOf(index: number): string {
  return TONE_CLASSES[index % TONE_CLASSES.length];
}

function glyphOf(index: number): SponsorGlyph {
  return GLYPHS[index % GLYPHS.length];
}

// SSR 首帧保持空值，挂载后再按用户本地日期计算，避免水合不一致。
onMounted(() => {
  ageText.value = formatAge(new Date());
});
</script>

<template>
  <section
    v-if="part === 'stats'"
    class="thanks-board thanks-board--stats"
    aria-label="赞助统计"
  >
    <div class="thanks-stats-grid">
      <article class="thanks-card thanks-stat-card tone-sky" style="--card-index: 0">
        <span class="thanks-card-orb" aria-hidden="true"></span>
        <span class="thanks-card-frost" aria-hidden="true"></span>
        <div class="thanks-stat-body">
          <span class="thanks-stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M15.8 20.1v-1.5a3.4 3.4 0 0 0-3.4-3.4H6.9a3.4 3.4 0 0 0-3.4 3.4v1.5" />
              <circle cx="9.6" cy="7.3" r="3.4" />
              <path d="M18.6 7.4c-1.7 1.25-2.8 2.45-2.8 3.9a2 2 0 0 0 2.8 1.7 2 2 0 0 0 2.8-1.7c0-1.45-1.1-2.65-2.8-3.9Z" />
            </svg>
          </span>
          <div class="thanks-stat-copy">
            <strong class="thanks-stat-value">{{ SPONSOR_COUNT }}</strong>
            <span class="thanks-stat-label">位赞助者</span>
          </div>
        </div>
      </article>

      <article class="thanks-card thanks-stat-card tone-mint" style="--card-index: 1">
        <span class="thanks-card-orb" aria-hidden="true"></span>
        <span class="thanks-card-frost" aria-hidden="true"></span>
        <div class="thanks-stat-body">
          <span class="thanks-stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="8.2" />
              <path d="m9.2 7.8 2.8 3.4 2.8-3.4M12 11.2v6M9.3 12.5h5.4M9.3 15h5.4" />
            </svg>
          </span>
          <div class="thanks-stat-copy">
            <strong class="thanks-stat-value">{{ TOTAL_SUPPORT }}</strong>
            <span class="thanks-stat-label">累计赞助</span>
          </div>
        </div>
      </article>

      <article class="thanks-card thanks-stat-card tone-sakura" style="--card-index: 2">
        <span class="thanks-card-orb" aria-hidden="true"></span>
        <span class="thanks-card-frost" aria-hidden="true"></span>
        <div class="thanks-stat-body">
          <span class="thanks-stat-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M5 19.2h14M6.4 19.2v-6.7h11.2v6.7" />
              <path d="M5.8 12.5h12.4a1 1 0 0 0 1-1v-1.1H4.8v1.1a1 1 0 0 0 1 1Z" />
              <path d="M8 10.4V7.8M12 10.4V7.2M16 10.4V7.8" />
              <path d="M8 4.6c0 .8.8 1.1.8 2M12 3.8c0 .8.8 1.1.8 2M16 4.6c0 .8.8 1.1.8 2" />
            </svg>
          </span>
          <div class="thanks-stat-copy">
            <strong class="thanks-stat-value">{{ ageText || "—" }}</strong>
            <span class="thanks-stat-label">她多大了</span>
          </div>
        </div>
      </article>
    </div>
  </section>

  <section
    v-else
    class="thanks-board thanks-board--names"
    aria-label="赞助者名单"
  >
    <ul class="thanks-names-grid">
      <li
        v-for="(name, index) in sponsors"
        :key="name"
        class="thanks-card thanks-name-card"
        :class="toneOf(index)"
        :style="{ '--card-index': index }"
      >
        <span class="thanks-card-orb" aria-hidden="true"></span>
        <span class="thanks-card-frost" aria-hidden="true"></span>
        <span class="thanks-name-body">
          <span class="thanks-name-mark" aria-hidden="true">
            <svg v-if="glyphOf(index) === 'heart'" viewBox="0 0 24 24">
              <path d="M12 20.1S4.5 15.6 4.5 9.8a4.4 4.4 0 0 1 7.5-3 4.4 4.4 0 0 1 7.5 3c0 5.8-7.5 10.3-7.5 10.3Z" />
            </svg>
            <svg v-else-if="glyphOf(index) === 'star'" viewBox="0 0 24 24">
              <path d="M10.5 3.2c.65 4.45 1.85 5.65 6.3 6.3-4.45.65-5.65 1.85-6.3 6.3-.65-4.45-1.85-5.65-6.3-6.3 4.45-.65 5.65-1.85 6.3-6.3Z" />
              <path d="M17.4 14.7c.3 2.05.95 2.7 3 3-2.05.3-2.7.95-3 3-.3-2.05-.95-2.7-3-3 2.05-.3 2.7-.95 3-3Z" />
            </svg>
            <svg v-else viewBox="0 0 24 24">
              <circle cx="12" cy="7.2" r="2.55" />
              <circle cx="16.55" cy="10.5" r="2.55" />
              <circle cx="14.85" cy="15.9" r="2.55" />
              <circle cx="9.15" cy="15.9" r="2.55" />
              <circle cx="7.45" cy="10.5" r="2.55" />
              <circle cx="12" cy="12.3" r="1.45" />
            </svg>
          </span>
          <span class="thanks-name-text">{{ name }}</span>
        </span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.thanks-board {
  --thanks-ink: #353044;
  --thanks-muted: #777086;
  --thanks-border: rgba(255, 255, 255, 0.9);
  --thanks-frost: rgba(255, 255, 255, 0.8);
  --thanks-card-bg: rgba(255, 255, 255, 0.38);
  margin: 26px 0 30px;
}

.thanks-stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.thanks-names-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(188px, 1fr));
  gap: 12px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.tone-sakura {
  --tone-a: #f1a5d1;
  --tone-b: #b9a5eb;
  --tone-ink: #b55c91;
}

.tone-sky {
  --tone-a: #86b7f5;
  --tone-b: #a8c2f4;
  --tone-ink: #4f7ec5;
}

.tone-mint {
  --tone-a: #8bcba9;
  --tone-b: #a4d7c5;
  --tone-ink: #4f916e;
}

.tone-lilac {
  --tone-a: #ad9cec;
  --tone-b: #e4b5df;
  --tone-ink: #7f66c5;
}

.thanks-card {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-width: 0;
  border: 1px solid var(--thanks-border);
  border-radius: 21px;
  background: color-mix(in srgb, var(--tone-a) 9%, var(--thanks-card-bg));
  box-shadow:
    0 10px 26px color-mix(in srgb, var(--tone-b) 16%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  transition:
    transform 0.28s var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)),
    box-shadow 0.28s ease,
    border-color 0.28s ease;
}

.thanks-card-orb {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 0;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: radial-gradient(
    circle closest-side,
    var(--tone-a) 0%,
    color-mix(in srgb, var(--tone-a) 62%, transparent) 43%,
    color-mix(in srgb, var(--tone-b) 42%, transparent) 66%,
    transparent 100%
  );
  filter: blur(16px);
  opacity: 0.52;
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.thanks-card-frost {
  position: absolute;
  inset: 4px;
  z-index: 1;
  border: 1px solid rgba(255, 255, 255, 0.88);
  border-radius: 16px;
  background: var(--thanks-frost);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.78);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
  pointer-events: none;
}

.thanks-stat-body,
.thanks-name-body {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
}

.thanks-stat-card {
  min-height: 116px;
}

.thanks-stat-card .thanks-card-orb {
  opacity: 0.7;
  animation: thanks-orb-path 8s ease-in-out infinite;
  animation-delay: calc(var(--card-index) * -2.4s);
  will-change: transform;
}

.thanks-stat-body {
  min-height: 114px;
  padding: 19px 21px;
  gap: 14px;
}

.thanks-stat-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 46px;
  height: 46px;
  border: 1px solid color-mix(in srgb, var(--tone-a) 30%, white);
  border-radius: 15px;
  color: var(--tone-ink);
  background: linear-gradient(
    145deg,
    color-mix(in srgb, var(--tone-a) 22%, white),
    color-mix(in srgb, var(--tone-b) 14%, white)
  );
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.85),
    0 7px 16px color-mix(in srgb, var(--tone-a) 20%, transparent);
}

.thanks-stat-icon svg {
  width: 25px;
  height: 25px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.thanks-stat-copy {
  min-width: 0;
}

.thanks-stat-value {
  display: block;
  color: var(--tone-ink);
  font-family: var(--vp-font, inherit);
  font-size: clamp(1.38rem, 2.2vw, 1.82rem);
  font-variant-numeric: tabular-nums;
  font-weight: 800;
  letter-spacing: 0.015em;
  line-height: 1.15;
  white-space: nowrap;
}

.thanks-stat-label {
  display: block;
  margin-top: 5px;
  color: var(--thanks-muted);
  font-size: 0.8rem;
  line-height: 1.35;
}

.thanks-name-card {
  min-height: 58px;
}

.thanks-name-card .thanks-card-orb {
  width: 122px;
  height: 122px;
  opacity: 0;
  animation: thanks-orb-path 5.6s ease-in-out infinite paused;
  transition: opacity 0.3s ease;
  will-change: transform;
}

.thanks-name-body {
  min-height: 56px;
  padding: 9px 12px 9px 10px;
  gap: 10px;
}

.thanks-name-mark {
  display: grid;
  flex: none;
  place-items: center;
  width: 35px;
  height: 35px;
  border: 1px solid color-mix(in srgb, var(--tone-a) 28%, white);
  border-radius: 12px;
  color: var(--tone-ink);
  background: linear-gradient(
    145deg,
    color-mix(in srgb, var(--tone-a) 18%, white),
    color-mix(in srgb, var(--tone-b) 10%, white)
  );
  transition:
    transform 0.28s var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)),
    box-shadow 0.28s ease;
}

.thanks-name-mark svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.thanks-name-text {
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--thanks-ink);
  font-size: 0.92rem;
  font-weight: 600;
  line-height: 1.4;
}

@keyframes thanks-orb-path {
  0% {
    transform: translate(-50%, -50%) translate3d(0, 0, 0);
  }

  25% {
    transform: translate(-50%, -50%) translate3d(96%, 0, 0);
  }

  50% {
    transform: translate(-50%, -50%) translate3d(96%, 96%, 0);
  }

  75% {
    transform: translate(-50%, -50%) translate3d(0, 96%, 0);
  }

  100% {
    transform: translate(-50%, -50%) translate3d(0, 0, 0);
  }
}

@media (hover: hover) and (pointer: fine) {
  .thanks-card:hover {
    border-color: color-mix(in srgb, var(--tone-a) 46%, white);
    transform: translateY(-3px);
    box-shadow:
      0 15px 32px color-mix(in srgb, var(--tone-b) 24%, transparent),
      inset 0 1px 0 rgba(255, 255, 255, 0.94);
  }

  .thanks-name-card:hover .thanks-card-orb {
    opacity: 0.58;
    animation-play-state: running;
  }

  .thanks-name-card:hover .thanks-name-mark {
    transform: rotate(-5deg) scale(1.06);
    box-shadow: 0 7px 16px color-mix(in srgb, var(--tone-a) 24%, transparent);
  }
}

html.dark .thanks-board {
  --thanks-ink: #f1edf7;
  --thanks-muted: #a9a1b8;
  --thanks-border: rgba(255, 255, 255, 0.1);
  --thanks-frost: rgba(38, 37, 50, 0.82);
  --thanks-card-bg: rgba(41, 40, 54, 0.5);
}

html.dark .thanks-card {
  background: color-mix(in srgb, var(--tone-a) 8%, var(--thanks-card-bg));
  box-shadow:
    0 12px 28px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

html.dark .thanks-card-frost {
  border-color: rgba(255, 255, 255, 0.1);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.07);
}

html.dark .thanks-card-orb {
  opacity: 0.46;
  filter: blur(17px) saturate(0.9);
}

html.dark .thanks-stat-card .thanks-card-orb {
  opacity: 0.58;
}

html.dark .thanks-stat-icon,
html.dark .thanks-name-mark {
  border-color: color-mix(in srgb, var(--tone-a) 24%, transparent);
  background: color-mix(in srgb, var(--tone-a) 12%, rgba(255, 255, 255, 0.04));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

html.dark .tone-sakura {
  --tone-ink: #f2b4dc;
}

html.dark .tone-sky {
  --tone-ink: #a9ccfb;
}

html.dark .tone-mint {
  --tone-ink: #a8ddc1;
}

html.dark .tone-lilac {
  --tone-ink: #cdbff8;
}

@media (max-width: 760px) {
  .thanks-stats-grid {
    gap: 11px;
  }

  .thanks-stat-body {
    padding: 16px;
    gap: 11px;
  }

  .thanks-stat-icon {
    width: 40px;
    height: 40px;
    border-radius: 13px;
  }

  .thanks-stat-icon svg {
    width: 22px;
    height: 22px;
  }

  .thanks-names-grid {
    grid-template-columns: repeat(auto-fill, minmax(165px, 1fr));
    gap: 10px;
  }
}

@media (max-width: 640px) {
  .thanks-stats-grid {
    grid-template-columns: 1fr;
  }

  .thanks-stat-card,
  .thanks-stat-body {
    min-height: 96px;
  }
}

@media (max-width: 560px) {
  .thanks-names-grid {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .thanks-stat-card .thanks-card-orb,
  .thanks-name-card .thanks-card-orb {
    animation: none;
  }

  .thanks-card,
  .thanks-name-mark {
    transition: none;
  }

  .thanks-card:hover {
    transform: none;
  }

  .thanks-name-card:hover .thanks-name-mark {
    transform: none;
  }
}
</style>
