<template>
  <Transition name="egg-fade">
    <div
      v-if="eggPanelOpen"
      ref="panel"
      class="egg-mask"
      role="dialog"
      aria-modal="true"
      aria-label="彩蛋收集册"
      @click.self="closeEggPanel"
      @keydown="onPageKey"
    >
      <div class="egg-panel" data-miao-skip>
        <header class="egg-head">
          <span class="egg-mascot" aria-hidden="true"></span>
          <h2 class="egg-title">彩蛋收集册</h2>
          <span class="egg-count" aria-live="polite">已收集 <b>{{ foundCount }}</b> / {{ total }}</span>
          <button class="egg-close" type="button" aria-label="关闭收集册" @click="closeEggPanel">
            <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path
                fill="currentColor"
                d="M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z"
              />
            </svg>
          </button>
        </header>

        <div class="egg-progress" aria-hidden="true">
          <span v-for="n in pageCount" :key="n" :style="{ '--fill': pawFill(n) }" />
        </div>
        <p v-if="selected" class="egg-guide">第 {{ selected.no }} 枚 · 原画欣赏</p>
        <p v-else-if="allDone" class="egg-done">彩蛋全收集达成，你是 neko 认证的资深铲屎官</p>
        <p v-else class="egg-guide">点彩色章看原画，戳戳淡色章找线索</p>

        <div ref="body" class="egg-stack" @pointerdown="finishTurn">
          <div v-if="selected" class="egg-detail">
            <button ref="backButton" class="egg-back" type="button" @click="leavePrint">返回本页</button>
            <figure>
              <img :src="`/assets/image/${selected.art.file}`" :alt="selected.art.title" no-view>
              <figcaption>
                <strong>{{ selected.name }}</strong>
                <span>画廊 · {{ selected.art.date }} · {{ selected.art.title }}</span>
                <p>{{ eggHintOf(selected.id) }}</p>
              </figcaption>
            </figure>
          </div>
          <template v-else>
            <div
              v-for="leaf in leaves" :key="leaf" class="egg-leaf" :data-leaf="leaf"
              :inert="leaf !== page" :aria-hidden="leaf !== page"
            >
              <div class="egg-face">
                <div class="egg-body">
                  <div class="egg-page">
                    <button
                      v-for="item in itemsOn(leaf)"
                      :key="item.id"
                      type="button"
                      class="egg-item"
                      :data-egg="item.id"
                      :class="{
                        locked: !eggFound.has(item.id),
                        'show-hint': revealed.has(item.id),
                        fresh: fresh.has(item.id),
                        foil: special.has(item.id) && eggFound.has(item.id),
                      }"
                      :aria-disabled="!eggFound.has(item.id) && revealed.has(item.id)"
                      @click="eggFound.has(item.id) ? viewPrint(item) : reveal(item.id)"
                    >
                      <span class="egg-sticker" aria-hidden="true">
                        <span class="egg-cutout">
                          <span class="egg-art" :style="{ backgroundImage: `url('/assets/stamps/${item.art.file}.webp')`, backgroundPosition: item.art.position }"></span>
                          <span class="egg-edition"><span>№ {{ item.no }}</span>Neko</span>
                        </span>
                        <span v-if="eggFound.has(item.id)" class="egg-stamp"><span>已收集</span></span>
                        <span v-else class="egg-question">?</span>
                      </span>
                      <span class="egg-sr">{{ eggFound.has(item.id) ? '已收集，查看原画' : '未收集' }}</span>
                      <span
                        :key="shaking?.id === item.id ? shaking.token : 0"
                        class="egg-name"
                        :class="{ 'egg-poke': shaking?.id === item.id }"
                      >{{ item.name }}</span>
                      <span v-if="!eggFound.has(item.id) && revealed.has(item.id)" class="egg-hint">{{ eggHintOf(item.id) }}</span>
                    </button>
                  </div>
                </div>
                <div v-if="folding === leaf" class="egg-verso" aria-hidden="true"></div>
              </div>
              <div v-if="folding === leaf" class="egg-crease" aria-hidden="true"></div>
            </div>
          </template>
        </div>

        <nav v-if="!selected" class="egg-pages" aria-label="收集册翻页">
          <button type="button" :aria-disabled="page === 1" @click="turnPage(page - 1)">上一页</button>
          <select ref="pageSelect" aria-label="跳转到页" :value="page" @change="turnPage(Number(($event.target as HTMLSelectElement).value))">
            <option v-for="n in pageCount" :key="n" :value="n">{{ n }} / {{ pageCount }}</option>
          </select>
          <span class="egg-sr" aria-live="polite">第 {{ page }} 页，共 {{ pageCount }} 页</span>
          <button type="button" :aria-disabled="page === pageCount" @click="turnPage(page + 1)">下一页</button>
        </nav>
        <p class="egg-foot">原画 · JQ　<RouterLink :to="selected ? { path: '/draw', query: { art: selected.art.file } } : '/draw'" @click="closeEggPanel">去画廊看看</RouterLink></p>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useModalFocus } from "../shared/modal-focus";
import { albumArt } from './album-art';
import { foldPaper } from './fold-paper';

import {
  EGGS,
  EGG_TOTAL,
  closeEggPanel,
  eggFound,
  eggHintOf,
  eggPanelOpen,
  showEggTip,
} from "./egg-utils";
import { EGG_POKE_1, EGG_POKE_2, EGG_REVEAL_TIP } from "../neko-shared-eggs";

function pick(lines: string[]): string {
  return lines[Math.floor(Math.random() * lines.length)] ?? "";
}

const special = new Set(["eggAll", "festival", "accentTen", "docsEggsSearch", "crossHandoff", "twinDance"]);
const catalogue = Object.entries(EGGS).map(([id, name], index) => ({
  id, name, no: String(index + 1).padStart(2, '0'), art: albumArt(id),
}));
const items = ref(catalogue);
const pageSize = 6;
const pageCount = Math.ceil(EGG_TOTAL / pageSize);
const page = ref(1);
function itemsOn(n: number) {
  return items.value.slice((n - 1) * pageSize, n * pageSize);
}
const previous = ref(0);
// 装订在左侧，页码较小的纸始终在上面。反翻时只需反向播放同一个折页动作。
const folding = computed(() => Math.min(page.value, previous.value));
const leaves = computed(() => previous.value
  ? [Math.max(page.value, previous.value), folding.value]
  : [page.value]);
const body = ref<HTMLElement | null>(null);
const pageSelect = ref<HTMLSelectElement | null>(null);
function currentBody() {
  return body.value?.querySelector<HTMLElement>(`[data-leaf="${page.value}"] .egg-body`);
}
type Print = (typeof catalogue)[number];
const selected = ref<Print | null>(null);
const backButton = ref<HTMLButtonElement | null>(null);
let savedScroll = 0;

async function viewPrint(item: Print) {
  savedScroll = currentBody()?.scrollTop ?? 0;
  finishTurn();
  selected.value = item;
  fresh.value.clear();
  await nextTick();
  backButton.value?.focus({ preventScroll: true });
}

async function leavePrint() {
  const id = selected.value?.id;
  selected.value = null;
  await nextTick();
  const scroll = currentBody();
  if (!scroll) return;
  scroll.scrollTop = savedScroll;
  scroll.querySelector<HTMLButtonElement>(`[data-egg="${id}"]`)?.focus({ preventScroll: true });
}
const fresh = ref(new Set<string>());
const pending = new Set<string>();

function stampVisible(): void {
  for (const { id } of itemsOn(page.value)) {
    if (pending.delete(id)) fresh.value.add(id);
  }
}

// 初始化时载入的历史进度不盖章。开册前同步的新增项和当次访问解锁的贴纸只盖一次。
let initialized = false;
onMounted(() => nextTick(() => { initialized = true; }));
watch(eggFound, (found, before) => {
  if (!initialized) return;
  for (const id of found) {
    if (!before.has(id)) pending.add(id);
  }
  if (eggPanelOpen.value) stampVisible();
}, { flush: "sync" });

watch(eggPanelOpen, (open) => {
  finishTurn();
  if (!open) return;
  // 只在开册时排序，翻阅中解锁不会让正在戳的贴纸换页。
  selected.value = null;
  const rank = (id: string) => pending.has(id) ? -1 : Number(!eggFound.value.has(id));
  items.value = [...catalogue].sort((a, b) => rank(a.id) - rank(b.id));
  page.value = 1;
  fresh.value.clear();
  shaking.value = null;
  stampVisible();
});

let animations: Animation[] = [];

function finishTurn() {
  for (const animation of animations) animation.cancel();
  animations = [];
  previous.value = 0;
}

async function turnPage(next: number) {
  if (next < 1 || next > pageCount || next === page.value) return;
  if (body.value?.contains(document.activeElement)) pageSelect.value?.focus({ preventScroll: true });
  const quick = !!previous.value;
  finishTurn();
  const from = page.value;
  if (document.documentElement.dataset.motion !== 'quiet' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) previous.value = from;
  page.value = next;
  fresh.value.clear();
  shaking.value = null;
  stampVisible();
  if (!previous.value) return;
  await nextTick();
  if (previous.value !== from || page.value !== next) return;
  const leaf = body.value?.querySelector<HTMLElement>(`[data-leaf="${folding.value}"]`);
  if (!leaf) return finishTurn();
  animations = foldPaper(leaf, next < from, quick);
  const turn = animations[0];
  turn.onfinish = () => { if (animations[0] === turn) finishTurn(); };
}

function onPageKey(event: KeyboardEvent): void {
  if (selected.value || event.target === pageSelect.value || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  turnPage(page.value + (event.key === "ArrowRight" ? 1 : -1));
}

const revealed = ref<Set<string>>(new Set());
const shaking = ref<{ id: string; token: number } | null>(null);
const pokeCounts = new Map<string, number>();
let shakeToken = 0;
const total = EGG_TOTAL;
const foundCount = computed(() => eggFound.value.size);
const allDone = computed(() => foundCount.value >= total);

function pawFill(n: number): string {
  const left = (n - 1) * pageSize;
  const portion = (foundCount.value - left) / Math.min(pageSize, total - left);
  return `${Math.min(1, Math.max(0, portion)) * 100}%`;
}

/* 未收集的彩蛋可以戳：1 次抖一下，2 次 neko 吐槽，3 次欲言又止，4 次揭晓答案 */
function reveal(id: string): void {
  if (eggFound.value.has(id) || revealed.value.has(id)) return;
  const pokes = (pokeCounts.get(id) ?? 0) + 1;
  pokeCounts.set(id, pokes);
  shaking.value = { id, token: ++shakeToken };
  if (pokes === 2) showEggTip(pick(EGG_POKE_1));
  else if (pokes === 3) showEggTip(pick(EGG_POKE_2));
  else if (pokes >= 4) {
    revealed.value = new Set([...revealed.value, id]);
    showEggTip(EGG_REVEAL_TIP);
  }
}

const panel = ref<HTMLElement | null>(null);
useModalFocus(eggPanelOpen, panel);

function onKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !eggPanelOpen.value) return;
  if (selected.value) void leavePrint();
  else closeEggPanel();
}

onMounted(() => document.addEventListener("keydown", onKeydown));
onBeforeUnmount(() => {
  finishTurn();
  document.removeEventListener('keydown', onKeydown);
});
</script>

<style scoped>
.egg-mask {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(28, 29, 55, .48);
  backdrop-filter: blur(5px);
}

.egg-panel {
  --paper: #fffcfa;
  --ink: #333956;
  --muted: #666783;
  --blue: #48599b;
  --pink: #ac456e;
  --line: #dbd9ed;
  --dots: #9693cc21;
  --cover: #a6afe4;
  --shadow: #30325038;
  --paw: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 640'%3E%3Cpath d='M298.5 156.9C312.8 199.8 298.2 243.1 265.9 253.7C233.6 264.3 195.8 238.1 181.5 195.2C167.2 152.3 181.8 109 214.1 98.4C246.4 87.8 284.2 114 298.5 156.9zM164.4 262.6C183.3 295 178.7 332.7 154.2 346.7C129.7 360.7 94.5 345.8 75.7 313.4C56.9 281 61.4 243.3 85.9 229.3C110.4 215.3 145.6 230.2 164.4 262.6zM133.2 465.2C185.6 323.9 278.7 288 320 288C361.3 288 454.4 323.9 506.8 465.2C510.4 474.9 512 485.3 512 495.7L512 497.3C512 523.1 491.1 544 465.3 544C453.8 544 442.4 542.6 431.3 539.8L343.3 517.8C328 514 312 514 296.7 517.8L208.7 539.8C197.6 542.6 186.2 544 174.7 544C148.9 544 128 523.1 128 497.3L128 495.7C128 485.3 129.6 474.9 133.2 465.2zM485.8 346.7C461.3 332.7 456.7 295 475.6 262.6C494.5 230.2 529.6 215.3 554.1 229.3C578.6 243.3 583.2 281 564.3 313.4C545.4 345.8 510.3 360.7 485.8 346.7zM374.1 253.7C341.8 243.1 327.2 199.8 341.5 156.9C355.8 114 393.6 87.8 425.9 98.4C458.2 109 472.8 152.3 458.5 195.2C444.2 238.1 406.4 264.3 374.1 253.7z'/%3E%3C/svg%3E");
  --neko-body: "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
  --neko-display: "ZCOOL KuaiLe", var(--neko-body);
  --neko-mono: "JetBrains Mono", Consolas, ui-monospace, monospace;
  --neko-paw-mask: var(--paw);
  position: relative;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: min(100%, 760px);
  height: min(100%, 710px);
  padding: 20px 30px 16px 52px;
  border: 1px solid var(--line);
  border-radius: 10px 22px 22px 10px;
  background:
    linear-gradient(90deg, var(--dots), transparent 32px),
    linear-gradient(150deg, #919bf51a, transparent 32%, transparent 72%, #ee97c315),
    radial-gradient(var(--dots) 0.8px, transparent 1px) 0 0 / 13px 13px,
    var(--paper);
  color: var(--ink);
  box-shadow: 1px 3px var(--line), 2px 5px var(--paper), 0 3px 0 8px var(--cover), 0 25px 55px var(--shadow);
}

.egg-panel::before {
  position: absolute;
  inset: 6% auto 6% -15px;
  width: 40px;
  background:
    linear-gradient(transparent 4px, #969acb 4px, #fff 7px, #b5bbe6 10px, #8388b6 11px, transparent 11px) 0 0 / 32px 42px repeat-y,
    radial-gradient(circle at 29px 7px, #65678f 5px, var(--cover) 6px, transparent 7px) 0 0 / 40px 42px;
  content: "";
  pointer-events: none;
}

.egg-panel :is(button, select):focus-visible {
  outline: 2px solid var(--blue);
  outline-offset: 1px;
}

.egg-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.egg-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.egg-mascot {
  width: 42px;
  height: 42px;
  flex: none;
  background: url('/assets/image/neko.webp') center / contain no-repeat;
  transform: rotate(-9deg);
}
.egg-title {
  margin: 0 auto 0 0;
  font-family: var(--neko-display);
  padding: 0 5px;
  border: 0;
  background: linear-gradient(transparent 62%, #f69ec958 62%, #f69ec958 94%, transparent 94%);
  color: var(--ink);
  font-size: clamp(17px, 4.6vw, 25px);
  white-space: nowrap;
  line-height: 1.45;
  transform: rotate(-2deg);
}

.egg-close {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: var(--dots);
  color: var(--ink);
  cursor: pointer;
}

.egg-close svg {
  width: 15px;
  height: 15px;
}

.egg-count {
  color: var(--muted);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.egg-count b {
  color: var(--pink);
  font-size: 18px;
}

.egg-progress {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(2px, 1.2vw, 12px);
  margin: 8px 0 12px;
}
.egg-progress::before, .egg-progress::after {
  content: '';
  flex: 1;
  border-top: 1px dashed var(--line);
}

.egg-progress span {
  width: clamp(18px, 5vw, 26px);
  aspect-ratio: 1;
  background: linear-gradient(90deg, #eb89b5, #a697ec var(--fill), var(--line) var(--fill));
  -webkit-mask: var(--paw) center / contain no-repeat;
  mask: var(--paw) center / contain no-repeat;
  transform: translateY(2px) rotate(16deg);
}

.egg-progress span:nth-child(even) {
  transform: translateY(-2px) rotate(-16deg);
}

.egg-guide,
.egg-done {
  margin: 0;
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--line);
  color: var(--muted);
  font-size: 13px;
  line-height: 1.5;
  text-align: center;
}

.egg-done {
  color: var(--pink);
  font-weight: 600;
}

.egg-stack {
  position: relative;
  isolation: isolate;
  flex: 1;
  min-height: 0;
  overflow: clip;
}
.egg-leaf, .egg-face, .egg-body, .egg-verso, .egg-detail {
  position: absolute;
  inset: 0;
}
.egg-body, .egg-detail {
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
  overflow: hidden auto;
  overscroll-behavior: contain;
}
.egg-stack:has(.egg-crease) .egg-leaf { pointer-events: none; }
.egg-face:has(.egg-verso) {
  background: radial-gradient(var(--dots) .8px, transparent 1px) 0 0 / 13px 13px, var(--paper);
}
.egg-verso {
  transform-origin: 0 0;
  background:
    linear-gradient(to left, var(--shadow) 0, transparent 1px),
    radial-gradient(var(--dots) .8px, transparent 1px) 0 0 / 13px 13px,
    color-mix(in srgb, var(--paper) 90%, var(--cover));
  box-shadow: 4px 2px 14px var(--shadow);
  pointer-events: none;
}
.egg-verso::before {
  content: '';
  position: absolute;
  right: 10%;
  bottom: 10%;
  width: min(14%, 64px);
  aspect-ratio: 1;
  mask: var(--neko-paw-mask) center / contain no-repeat;
  background: var(--cover);
  opacity: .26;
  transform: rotate(18deg);
}
.egg-crease {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 23%;
  transform-origin: 0 0;
  background: linear-gradient(90deg, transparent, #fff2 26%, #fff4 37%, #716e8c26 49%, var(--shadow) 50%, #39355429 53%, transparent 90%);
  pointer-events: none;
}

.egg-page {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-content: space-around;
  gap: 16px 10px;
  min-height: 100%;
  padding: 15px 5px;
  box-sizing: border-box;
}

.egg-item {
  --tilt: -3deg;
  --shade: #858ac6;
  min-width: 0;
  align-self: start;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 5px 2px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--ink);
  font: inherit;
  text-align: center;
  cursor: default;
}

.egg-item[aria-disabled="false"] {
  cursor: pointer;
}

.egg-item:nth-child(even) {
  --tilt: 3deg;
  --shade: #c683a8;
}
.egg-item:nth-child(3n) { --shade: #719bba; --tilt: -1.5deg; }
.egg-item:nth-child(4) { --tilt: 2deg; }

.egg-sticker {
  display: grid;
  place-items: center;
  position: relative;
  width: min(85%, clamp(94px, 18.5dvh, 157px));
  aspect-ratio: 1.12;
  margin: 3px 0 8px;
  transform: rotate(var(--tilt));
  transform-origin: center;
  transition: transform 220ms ease-out, filter 220ms ease-out;
  filter: drop-shadow(0 1px 1px var(--shadow)) drop-shadow(1px 5px 5px var(--dots));
}

.egg-cutout {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  padding: 7% 7% 4%;
  background: #fffeff;
  /* 两组半圆沿纸边打孔，round 保证每一边都以完整齿孔收尾。 */
  mask: radial-gradient(circle at 50% 0, transparent 2px, #000 2.6px) top / 10px 51% round no-repeat,
    radial-gradient(circle at 50% 100%, transparent 2px, #000 2.6px) bottom / 10px 51% round no-repeat;
}
.egg-art {
  display: block;
  flex: 1;
  background-size: cover;
  background-repeat: no-repeat;
  box-shadow: inset 0 0 0 1px #37396718;
}
.egg-edition {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  margin-top: 3px;
  color: #505473;
  font: italic 600 12px/1.1 Georgia, serif;
}
.egg-edition span { font: 600 10px/1 var(--neko-mono); letter-spacing: .05em; }
.locked .egg-cutout { background: color-mix(in srgb, var(--shade) 13%, var(--paper)); }
.locked .egg-art {
  filter: grayscale(1) brightness(.65) contrast(1.85);
  opacity: .47;
  border: 1px dashed var(--muted);
}
.locked .egg-edition { color: var(--muted); }
.egg-cutout::after {
  content: '';
  position: absolute;
  inset: 0;
  display: none;
}

.egg-question,
.egg-stamp {
  position: absolute;
  display: grid;
  place-items: center;
  border-radius: 50%;
  box-sizing: border-box;
  transform: rotate(-14deg);
}
.egg-question {
  right: 0;
  bottom: 16%;
  width: 28px;
  height: 28px;
  color: var(--ink);
  border: 1px dashed var(--shade);
  background: var(--paper);
  font: italic 700 19px/1 Georgia, serif;
}
.egg-stamp {
  right: -7%;
  bottom: 15%;
  width: 48px;
  height: 48px;
  align-content: center;
  gap: 1px;
  border: 3px double currentColor;
  background: #fff7f1e8;
  color: #b64566;
  font: 700 10px/1.2 var(--neko-body);
  letter-spacing: 1px;
}
.egg-stamp::before {
  content: '';
  width: 19px;
  height: 17px;
  mask: var(--neko-paw-mask) center / contain no-repeat;
  background: currentColor;
}
.foil .egg-stamp { background: #fff6daee; color: #91602b; }
.egg-item:not(.locked) .egg-sticker { cursor: zoom-in; }
.egg-detail { padding: 10px 6px; }
.egg-detail figure { margin: 6px auto; text-align: center; }
.egg-detail img {
  display: block;
  width: auto;
  height: auto;
  max-width: 96%;
  max-height: min(39dvh, 330px);
  margin: auto;
  border: 6px solid white;
  box-sizing: border-box;
  box-shadow: 1px 5px 15px var(--shadow);
}
.egg-detail figcaption { display: grid; gap: 6px; margin: 18px auto 0; max-width: 28em; }
.egg-detail strong { font-size: 18px; }
.egg-detail figcaption span { font-size: 13px; color: var(--muted); }
.egg-detail p { font-size: 14px; line-height: 1.6; margin: 4px 0; }
.egg-back { background: var(--dots); color: var(--blue); border: none; border-radius: 12px; padding: 0 14px; min-height: 44px; cursor: pointer; font: 600 14px var(--neko-body); }

.foil .egg-cutout::after {
  display: block;
  background: linear-gradient(115deg, transparent 32%, #8ef8ff52 41%, #fff9 48%, #fbe59855 51%, #dfadff6b 56%, transparent 64%);
  background-size: 320% 100%;
  transition: background-position 620ms ease;
}

.foil:is(:hover, :focus-visible, :active) .egg-cutout::after {
  background-position: 100% 0;
}

@media (hover: hover) {
  .egg-item:hover .egg-sticker {
    transform: perspective(360px) rotate(var(--tilt)) rotateX(-10deg) rotateY(-14deg);
    filter: drop-shadow(4px 8px 4px var(--shadow));
  }
}

.fresh .egg-sticker {
  animation: egg-press 420ms ease-out backwards;
}

.fresh .egg-stamp {
  animation: egg-press 310ms 300ms ease-out backwards;
}

@keyframes egg-press {
  from { opacity: 0; scale: 1.5; translate: 0 -12px; }
  68% { opacity: 1; scale: 0.91; translate: 0 1px; }
  to { scale: 1; translate: 0; }
}

.egg-name {
  max-width: 100%;
  font-size: 15px;
  font-weight: 650;
  line-height: 1.45;
  text-wrap: balance;
  overflow-wrap: anywhere;
}

.egg-poke {
  animation: egg-poke-shake 0.36s var(--ease-out, ease-out);
}

@keyframes egg-poke-shake {
  0%,
  100% {
    transform: translateX(0);
  }

  20% {
    transform: translateX(-4px);
  }

  40% {
    transform: translateX(4px);
  }

  60% {
    transform: translateX(-3px);
  }

  80% {
    transform: translateX(3px);
  }
}

.egg-hint,
.egg-foot {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.egg-foot {
  margin: 6px 0 0;
  text-align: center;
}
.egg-foot a { color: var(--blue); text-decoration: underline; text-underline-offset: 3px; }
.egg-foot a:focus-visible { outline-offset: 3px; }

.egg-pages {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 8px;
  border-top: 1px dashed var(--line);
}

.egg-pages :is(button, select) {
  min-height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: 12px;
  background-color: var(--dots);
  color: var(--blue);
  font: inherit;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
}

.egg-pages select {
  background-color: var(--paper);
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}

.egg-pages button[aria-disabled="true"] {
  opacity: 0.46;
  cursor: default;
}

.egg-close:hover,
.egg-pages button[aria-disabled="false"]:hover {
  background-color: var(--line);
}

.egg-fade-enter-active,
.egg-fade-leave-active {
  transition: opacity 0.28s var(--ease-out, ease-out);
}

.egg-fade-enter-active .egg-panel,
.egg-fade-leave-active .egg-panel {
  transition: transform 0.28s var(--ease-out, ease-out);
}

.egg-fade-enter-from,
.egg-fade-leave-to {
  opacity: 0;
}

.egg-fade-enter-from .egg-panel,
.egg-fade-leave-to .egg-panel {
  transform: translateY(12px);
}

html.dark .egg-panel {
  --paper: #29293c;
  --ink: #f0eeff;
  --muted: #c2c2dd;
  --blue: #b3cbff;
  --pink: #ffacd5;
  --line: #50506e;
  --dots: #c6bef01d;
  --cover: #464364;
  --shadow: #03041869;
  color-scheme: dark;
}

@media (max-width: 560px) {
  .egg-mask {
    padding: max(16px, env(safe-area-inset-top)) 13px max(18px, env(safe-area-inset-bottom)) 19px;
  }

  .egg-panel {
    height: min(100%, 768px);
    padding: 12px 10px 10px 24px;
  }

  .egg-panel::before {
    transform: scaleX(0.7);
  }

  .egg-head { gap: 6px; }
  .egg-close:focus-visible { outline-offset: -4px; }

  .egg-count {
    font-size: 12px;
  }

  .egg-page {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 6px;
    padding: 10px 4px;
  }

  .egg-mascot { width: 31px; height: 31px; }
  .egg-edition { gap: 6px; }
  .egg-sticker { width: min(84%, clamp(80px, 14dvh, 126px)); margin-bottom: 4px; }
  .egg-stamp { scale: .82; right: -12%; bottom: 12%; }
  .egg-question { width: 23px; height: 23px; font-size: 16px; }
  .egg-edition, .egg-edition span { font-size: 9px; }
  .egg-name { font-size: 13px; }
  .egg-pages :is(button, select) { padding: 0 9px; }
  .egg-progress { margin: 4px 0 8px; }
  .egg-progress span { width: 16px; }
  .egg-page { gap: 6px; }
  .egg-guide { font-size: 12px; }
}
@media (max-width: 370px) {
  .egg-mascot { display: none; }
  .egg-count { white-space: nowrap; }
  .egg-head { gap: 4px; }
  .egg-title { font-size: 16px; }
  .egg-progress { gap: 3px; }
  .egg-stamp { scale: .72; right: -16%; }
  .egg-pages :is(button, select) { padding: 0 5px; }
  .egg-panel { padding-left: 21px; padding-right: 8px; }
}

@media (max-height: 640px) and (max-width: 560px) {
  .egg-page { gap: 3px 6px; padding-block: 6px; }
  .egg-item { gap: 3px; padding: 2px; }
  .egg-sticker { margin: 2px 0; width: clamp(68px, 13.5dvh, 84px); }
  .egg-edition { gap: 5px; margin-top: 1px; }
  .egg-stamp { scale: .62; bottom: 6%; right: -20%; }
  .egg-detail img { max-height: 32dvh; }
}
@media (max-height: 500px) {
  .egg-mask {
    padding-block: 15px;
  }

  .egg-panel {
    padding-block: 6px;
  }

  .egg-foot {
    display: none;
  }

  .egg-progress {
    margin: 3px 0;
  }

  .egg-sticker { width: 82px; }
  .egg-stamp { scale: .68; right: -18%; }
  .egg-guide { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .egg-fade-enter-active,
  .egg-fade-leave-active,
  .egg-mask *,
  .egg-mask *::before,
  .egg-mask *::after {
    transition: none !important;
    animation: none !important;
  }

  .egg-item:hover .egg-sticker {
    transform: rotate(var(--tilt));
    filter: drop-shadow(1px 3px 2px var(--shadow));
  }
}
</style>
