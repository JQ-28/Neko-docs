<template>
  <div class="cheatsheet" :class="{ overview }">
    <div class="desk" :class="{ 'is-empty': !filteredFeats }">
      <span class="desk-glass" aria-hidden="true"></span>
      <div class="cheatsheet-hero">
        <h1>{{ overview ? '今天想玩什么喵？' : '指令速查' }}</h1>
        <div class="hero-stats">
          <span v-if="normalizedKeyword">找到</span>
          <span><b>{{ filteredFeats }}</b> 个功能</span>
          <span><b>{{ filteredCmds }}</b> 条指令</span>
        </div>
      </div>
      <button type="button" class="cheatsheet-ask" aria-label="问问neko" title="不知道用哪条指令？问问neko" @click="openRouter">
        <span class="ask-line" aria-hidden="true">{{ reaction || (!filteredFeats ? '帮你找找？' : '问问 neko') }}</span>
        <span class="cheatsheet-ask-ico" aria-hidden="true" :class="{ pleased: reaction }"></span>
      </button>
      <div class="cheatsheet-search search-shell">
        <div class="search-box">
          <svg viewBox="0 0 24 24" class="search-icon" aria-hidden="true">
            <path d="M21.53 20.47l-3.66-3.66C19.195 15.24 20 13.214 20 11c0-4.97-4.03-9-9-9s-9 4.03-9 9 4.03 9 9 9c2.215 0 4.24-.804 5.808-2.13l3.66 3.66c.147.146.34.22.53.22s.385-.073.53-.22c.295-.293.295-.767.002-1.06zM3.5 11c0-4.135 3.365-7.5 7.5-7.5s7.5 3.365 7.5 7.5-3.365 7.5-7.5 7.5-7.5-3.365-7.5-7.5z" />
          </svg>
          <input
            id="find-command"
            ref="searchInput"
            v-model="keyword"
            type="search"
            class="cheatsheet-input"
            placeholder="搜索指令或功能"
            aria-label="搜索指令或功能"
            aria-keyshortcuts="/"
            enterkeyhint="search"
            autocapitalize="off"
            :spellcheck="false"
            @keydown.esc="resetSearch"
          />
          <button v-if="keyword" type="button" class="search-clear" aria-label="清空搜索" @click="clearAndFocus">×</button>
          <kbd v-else aria-hidden="true">/</kbd>
        </div>
      </div>
    </div>
    <div v-if="!overview && !normalizedKeyword" class="category-tabs" role="group" aria-label="筛选指令分类">
      <button type="button" :aria-pressed="!category" @click="category = ''"><TreatPixel name="box" :size="22" />全部</button>
      <button v-for="cat in commandCategories" :key="cat.name" type="button" :aria-pressed="category === cat.name" @click="category = cat.name">
        <TreatPixel :name="categoryArt(cat.name)" :size="22" />{{ cat.name }}
      </button>
    </div>
    <div v-if="!normalizedKeyword && !overview" class="my-shelf" data-miao-skip>
      <button type="button" :aria-pressed="category === '我的收藏'" @click="category = category === '我的收藏' ? '' : '我的收藏'">我的收藏 {{ favorites.length }}</button>
      <button type="button" :aria-pressed="category === '最近浏览'" @click="category = category === '最近浏览' ? '' : '最近浏览'">最近浏览 {{ visited.length }}</button>
      <button v-if="category === '最近浏览' && visited.length" type="button" @click="clearVisits">清空浏览记录</button>
    </div>
    <p v-if="sections.length" class="copy-guide">点指令复制，点标题看用法。也可以先填参数。</p>
    <p v-if="offline" class="copy-guide" role="status">正在使用离线目录。可搜索、填参数和复制，打开完整文档需要联网。</p>
    <CommandBuilder ref="builder" />

    <div v-if="!category && !normalizedKeyword && recent.length" class="recent-row">
      <strong>最近复制</strong>
      <button v-for="cmd in recent" :key="cmd" type="button" :aria-label="cmdLabel(cmd)" @click="copy(cmd)">
        <span class="cmd-text">{{ cmd }}</span>
        <span v-if="paramLabel(cmd)" class="param-label">{{ paramLabel(cmd) }}</span>
      </button>
      <button type="button" class="clear-history" @click="clearRecent">清空记录</button>
    </div>

    <nav v-if="overview && !normalizedKeyword" class="help-index" aria-label="按分类浏览">
      <RouterLink v-for="cat in commandCategories" :key="cat.name"
        :to="cat.items[0].link.replace(/[^/]+$/, '')">
        <strong><TreatPixel :name="categoryArt(cat.name)" :size="24" />{{ cat.name }}</strong>
        <span>{{ cat.items.slice(0, 3).map(item => item.title).join(' · ') }}</span>
        <small>{{ cat.items.length }} 个功能</small>
      </RouterLink>
    </nav>

    <section
      v-for="cat in sections"
      :key="cat.name"
      class="cheatsheet-cat"
      :data-category="cat.name"
      :style="{ '--section-size': `${cat.items.reduce((height, item) => height + 82 + 49 * item.commands.length, 50)}px` }"
    >
      <h2 class="cat-head">
        <TreatPixel :name="categoryArt(cat.name)" :size="28" />
        {{ cat.name }}
        <span class="cat-count">{{ cat.items.length }} 个功能</span>
      </h2>
      <TransitionGroup tag="div" name="card" class="cheatsheet-grid">
        <div v-for="item in cat.items" :key="item.link" class="cheatsheet-card">
          <span class="card-glass" aria-hidden="true"></span>
          <div class="cheatsheet-card-head">
            <RouterLink :to="item.link" class="cheatsheet-name">
              <span class="feature-icon" aria-hidden="true" :style="{ '--glyph': `url('/assets/icon/${featureIcon(item.link)}.svg')` }"></span>
              <span>
                <template v-for="(seg, i) in highlight(item.title)" :key="i">
                  <mark v-if="seg.hit" class="cheatsheet-mark">{{ seg.text }}</mark>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </span>
            </RouterLink>
            <RouterLink v-if="examplesFor(item.link)" class="demo-link" :to="`${item.link}#command-demo`">看演示</RouterLink>
            <button type="button" class="cheatsheet-favorite"
              :aria-pressed="favorites.includes(item.link)"
              :aria-label="(favorites.includes(item.link) ? '取消收藏 ' : '收藏 ') + item.title"
              :title="favorites.includes(item.link) ? '取消收藏' : '收藏功能'"
              @click="toggleFavorite(item)">
              <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
                <path stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"
                  d="M12 2 15 8.5 22 9.5 17 14.5 18 22 12 18.5 6 22 7 14.5 2 9.5 9 8.5Z"/>
              </svg>
            </button>
          </div>
          <div class="cheatsheet-cmds">
            <div v-for="cmd in item.commands" :key="cmd" class="cmd-row">
            <button
              type="button"
              class="cheatsheet-cmd"
              :class="{ 'is-copied': copied === cmd }"
              :aria-label="cmdLabel(cmd, item.title)"
              @click="copy(cmd)"
            >
              <span class="cmd-text">
                <template v-for="(seg, i) in highlight(cmd)" :key="i">
                  <mark v-if="seg.hit" class="cheatsheet-mark">{{ seg.text }}</mark>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </span>
              <span class="cmd-hint">
                <span v-if="paramLabel(cmd)" class="param-label" :class="{ optional: paramLabel(cmd) === '可选' }">{{ paramLabel(cmd) }}</span>
                <template v-for="(seg, i) in highlight(hintFor(item.title, cmd) || '')" :key="i">
                  <mark v-if="seg.hit" class="cheatsheet-mark">{{ seg.text }}</mark>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </span>
              <span class="copy-sign" aria-hidden="true"></span>
            </button>
            <button v-if="fillable.has(cmd)" type="button" class="fill-command" aria-haspopup="dialog" :aria-label="`填参数 ${cmd}`" @click="builder?.show(cmd)">填参数</button>
            </div>
          </div>
        </div>
      </TransitionGroup>
    </section>

    <p v-if="filteredCategories.length === 0" class="cheatsheet-empty">
      {{ normalizedKeyword ? `没有找到与「${normalizedKeyword}」匹配的指令` : category === '我的收藏' ? '点功能标题旁的星星，就能在这里找到它。' : '打开指令详情后，最近看过的功能会出现在这里。' }}
      <button type="button" class="cheatsheet-empty-reset" @click="resetSearch(); category = ''">
        查看全部
      </button>
    </p>

    <p class="cheatsheet-live" role="status" aria-live="polite">{{ liveMessage }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from 'vue-router';
import { commandCategories, hintFor } from "../../../functions/_shared/command-catalog";
import { copyText, showTip } from "./shared/copy-utils";
import TreatPixel from "./live/TreatPixel.vue";
import { examplesFor } from './qq/demo-scenes';
import CommandBuilder from './CommandBuilder.vue';
import { commandFields } from './shared/command-fields';
const builder = ref<InstanceType<typeof CommandBuilder> | null>(null);

const categoryIcons = { 娱乐: 'pudding', 实用: 'coffee', 游戏: 'wand', 音游: 'phones', AI: 'mint', 我的收藏: 'heart' } as const;
function categoryArt(name: string) {
  return categoryIcons[name as keyof typeof categoryIcons] ?? 'box';
}

const featureIcons: Record<string, string> = {
  jrrp: 'wand-sparkles', pig: 'face-laugh-squint', miaoyan: 'heart', qiandao: 'credit-card',
  whateat: 'lightbulb', roll: 'box', ciyun: 'superpowers', bottle: 'bottle', mypower: 'superpowers',
  'poke-plugin': 'hand-pointer', music: 'features', githubcard: 'github', code: 'code', train: 'train-subway',
  otto: 'qq', doro: 'face-laugh-squint', yiyan: 'book', zhanbu: 'eye', groupmate_waifu: 'heart',
  bqb: 'image', bqbmaker: 'image', abook: 'book', emoji: 'face-kiss-wink-heart',
};
function featureIcon(link: string): string {
  const name = link.split('/').pop()?.toLowerCase() ?? '';
  return featureIcons[name] ?? (link.includes('/acg/') ? 'gamepad' : link.includes('/yinyou/') ? 'features'
    : link.includes('/shiyong/') ? 'lightbulb' : link.includes('/AI/') ? 'robot' : 'wand-sparkles');
}

interface HighlightSegment {
  text: string;
  hit: boolean;
}

const QUERY_KEY = "q";
const ANNOUNCE_DELAY = 400;
const OPEN_EVENT = "neko-open-router";

function openRouter(): void {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

const props = defineProps<{ overview?: boolean }>();
const keyword = ref("");
const category = ref("");
const reaction = ref("");
const copied = ref("");
let reactionTimer = 0;

function respond(line: string, cmd = "") {
  window.clearTimeout(reactionTimer);
  reaction.value = line;
  copied.value = cmd;
  reactionTimer = window.setTimeout(() => {
    reaction.value = "";
    copied.value = "";
  }, 1600);
}
const favorites = ref<string[]>([]);
const recent = ref<string[]>([]);
const visited = ref<string[]>([]);
const offline = ref(false);
function updateNetwork() { offline.value = !navigator.onLine; }
const liveMessage = ref("");
const searchInput = ref<HTMLInputElement | null>(null);

const normalizedKeyword = computed(() => keyword.value.trim().toLowerCase());

const allItems = commandCategories.flatMap(cat => cat.items);
const byLink = new Map(allItems.map(item => [item.link, item]));
const validCommands = new Set(allItems.flatMap(item => item.commands));
const fillable = new Set([...validCommands].filter(cmd => commandFields(cmd).length));
type Entry = typeof allItems[number];

function rank(item: Entry, kw: string) {
  const names = [item.title, item.command, ...item.commands].map(s => s.toLowerCase());
  if (names.includes(kw)) return 0;
  if (names.some(s => s.includes(kw))) return 1;
  if (item.keywords.some(s => s.toLowerCase().includes(kw))) return 2;
  if (item.commands.some(cmd => hintFor(item.title, cmd)?.toLowerCase().includes(kw))) return 3;
  return 4;
}

const filteredCategories = computed(() => {
  const kw = normalizedKeyword.value;
  if (!kw && (category.value === '我的收藏' || category.value === '最近浏览')) {
    const links = category.value === '我的收藏' ? favorites.value : visited.value;
    const items = links.flatMap(link => byLink.get(link) ?? []);
    return items.length ? [{name: category.value, items}] : [];
  }
  if (!kw) return category.value ? commandCategories.filter(cat => cat.name === category.value) : commandCategories;
  const scores = new Map(allItems.map(item => [item, rank(item, kw)]));
  const score = (item: Entry) => scores.get(item) ?? 4;
  return commandCategories.map(cat => ({
    name: cat.name,
    items: cat.items.filter(item => score(item) < 4 || cat.name.toLowerCase().includes(kw))
      .sort((a,b) => score(a) - score(b)),
  })).filter(cat => cat.items.length)
    .sort((a,b) => score(a.items[0]) - score(b.items[0]));
});

const sections = computed(() => {
  if (normalizedKeyword.value || category.value) return filteredCategories.value;
  if (!props.overview) return filteredCategories.value;
  const items = favorites.value.flatMap(link => byLink.get(link) ?? []);
  return items.length ? [{ name: '我的收藏', items }] : [];
});

const favoriteKey = "neko-favorite-commands";
const recentKey = "neko-recent-commands";

function readList(key: string, valid: (value: string) => boolean): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (Array.isArray(list)) return [...new Set<string>(list.filter(s => typeof s === "string" && valid(s)))];
  } catch { /* 存储不可用时仍可在当前页面操作 */ }
  return [];
}

function saveList(key: string, list: string[]) {
  try { localStorage.setItem(key, JSON.stringify(list)); }
  catch { showTip("浏览器无法保存，改动仅在本页有效"); }
}

function toggleFavorite(item: Entry) {
  const remove = favorites.value.includes(item.link);
  favorites.value = remove ? favorites.value.filter(link => link !== item.link) : [item.link, ...favorites.value];
  saveList(favoriteKey, favorites.value);
  window.dispatchEvent(new Event('neko-favorites'));
  respond(remove ? '取消收藏啦' : '替你收好啦');
  announce((remove ? "已取消收藏 " : "已收藏 ") + item.title);
}

function clearVisits() {
  visited.value = [];
  saveList('neko-visited-commands', []);
  announce('最近浏览已清空');
}

function clearRecent() {
  recent.value = [];
  saveList(recentKey, []);
  announce("最近复制已清空");
}

const filteredFeats = computed(() =>
  filteredCategories.value.reduce((sum, cat) => sum + cat.items.length, 0)
);

const filteredCmds = computed(() =>
  filteredCategories.value.reduce(
    (sum, cat) => sum + cat.items.reduce((total, item) => total + item.commands.length, 0),
    0
  )
);

function highlight(text: string): HighlightSegment[] {
  const kw = normalizedKeyword.value;
  if (!kw) return [{ text, hit: false }];
  const lowerText = text.toLowerCase();
  const segments: HighlightSegment[] = [];
  let cursor = 0;
  let index = lowerText.indexOf(kw);
  while (index !== -1) {
    if (index > cursor) segments.push({ text: text.slice(cursor, index), hit: false });
    segments.push({ text: text.slice(index, index + kw.length), hit: true });
    cursor = index + kw.length;
    index = lowerText.indexOf(kw, cursor);
  }
  if (!segments.length) return [{ text, hit: false }];
  if (cursor < text.length) segments.push({ text: text.slice(cursor), hit: false });
  return segments;
}

// 目录里部分旧模板没有使用尖括号，表情合成和战地的方括号也代表必填项。
const legacyTemplates = new Set([
  "[emoji]+[emoji]", "[emoji][emoji]", "[game] [玩家id]", "开始N次钓鱼", "狂乱X曜日",
]);

function paramLabel(cmd: string): string {
  const base = cmd.replace(/\[[^\]]+\]/g, "");
  if (legacyTemplates.has(cmd) || /<[^<>]+>|\s(?:关键词|@目标|@用户)(?:\s|$)/.test(base)) return "必填";
  return base !== cmd ? "可选" : "";
}

function cmdLabel(cmd: string, title?: string): string {
  const label = paramLabel(cmd);
  const action = label ? `复制模板，参数${label}` : "复制指令";
  const hint = title && hintFor(title, cmd);
  return `${action} ${cmd}${hint ? `：${hint}` : ""}`;
}

let cardObserver: IntersectionObserver | null = null;

function refreshCardObserver(): void {
  cardObserver?.disconnect();
  const cards = document.querySelectorAll<HTMLElement>(".cheatsheet-card");
  if (!cards.length) return;
  // 仅对进入视口的卡片启用悬浮动画，避免数十张卡片同时持续合成
  cardObserver ??= new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    },
    { rootMargin: "120px" },
  );
  cards.forEach((card) => cardObserver?.observe(card));
}

let announceTimer = 0;

function readKeywordFromUrl(): string {
  if (typeof window === "undefined") return "";
  return new URL(window.location.href).searchParams.get(QUERY_KEY) ?? "";
}

function writeKeywordToUrl(value: string): void {
  if (typeof window === "undefined") return;
  if (route.path !== sheetPath || readKeywordFromUrl() === value) return;
  // 只替换当前历史项，不重新导航。Vue Router 在跳转时会用自己记录的 current 回填上一页。
  const params = new URLSearchParams(location.search);
  if (value) params.set(QUERY_KEY, value);
  else params.delete(QUERY_KEY);
  const search = params.toString();
  router.options.history.replace(`${sheetPath}${search ? '?' + search : ''}${location.hash}`);
}

function announce(message: string): void {
  liveMessage.value = "";
  requestAnimationFrame(() => {
    liveMessage.value = message;
  });
}

function resetSearch(): void {
  keyword.value = "";
  searchInput.value?.blur();
}

function clearAndFocus(): void {
  keyword.value = "";
  searchInput.value?.focus();
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}

function handleGlobalKeydown(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.key !== "/" || isEditableTarget(event.target) || document.querySelector('dialog[open]')) return;
  if (event.target instanceof Element && event.target.closest('[aria-modal="true"]')) return;
  event.preventDefault();
  searchInput.value?.focus();
}

function copy(text: string): void {
  copyText(text)
    .then(() => {
      recent.value = [text, ...recent.value.filter(cmd => cmd !== text)].slice(0, 12);
      saveList(recentKey, recent.value);
      const label = paramLabel(text);
      const message = label === "必填" ? "模板已复制，请替换必填参数后再发送"
        : label === "可选" ? "模板已复制，请将方括号及其内容替换为实际值，或直接删去"
        : "指令已复制";
      respond(label ? '记得填参数' : '复制好啦', text);
      if (label) showTip(message);
      announce(`${message}：${text}`);
    })
    .catch(() => {
      showTip("复制失败");
      announce("复制失败");
    });
}

const route = useRoute();
const router = useRouter();
const sheetPath = route.path;
watch(() => route.query[QUERY_KEY], value => {
  if (route.path === sheetPath) keyword.value = typeof value === 'string' ? value : '';
});

watch(keyword, (value) => {
  writeKeywordToUrl(value.trim());
});

watch(normalizedKeyword, (value) => {
  window.clearTimeout(announceTimer);
  if (!value) return;
  announceTimer = window.setTimeout(() => {
    const count = filteredFeats.value;
    announce(count ? `找到 ${count} 个功能` : "没有找到匹配的指令");
  }, ANNOUNCE_DELAY);
});

watch(sections, () => {
  void nextTick(refreshCardObserver);
});

onMounted(() => {
  visited.value = readList('neko-visited-commands', link => byLink.has(link));
  favorites.value = readList(favoriteKey, link => byLink.has(link));
  recent.value = readList(recentKey, cmd => validCommands.has(cmd)).slice(0, 12);
  keyword.value = readKeywordFromUrl();
  if (route.hash === '#find-command') searchInput.value?.focus({ preventScroll: true });
  updateNetwork();
  window.addEventListener('online',updateNetwork);
  window.addEventListener('offline',updateNetwork);
  window.addEventListener("keydown", handleGlobalKeydown);
  void nextTick(refreshCardObserver);
});

onBeforeUnmount(() => {
  window.clearTimeout(reactionTimer);
  window.removeEventListener('online',updateNetwork);
  window.removeEventListener('offline',updateNetwork);
  window.removeEventListener("keydown", handleGlobalKeydown);
  window.clearTimeout(announceTimer);
  cardObserver?.disconnect();
  cardObserver = null;
});
</script>

<style scoped>
.cheatsheet {
  container: sheet / inline-size;
  margin: 16px 0 32px;
  --ink: var(--vp-c-text, #29243a);
  --paper: var(--neko-card);
  --lavender: #aea1fa;
  --peach: #fcaccf;
  --muted: var(--neko-muted, #58556b);
  --accent: var(--vp-c-accent, #7150ac);
  --link: color-mix(in srgb, var(--accent) 45%, var(--ink));
  --line: color-mix(in srgb, var(--ink) 16%, transparent);
  --tint: color-mix(in srgb, var(--accent) 7%, var(--paper));
  --template: #894408;
  font-family: var(--neko-body, inherit);
  color: var(--ink);
}

html.dark .cheatsheet,
[data-theme="dark"] .cheatsheet {
  --ink: var(--vp-c-text, #f4effa);
  --paper: var(--neko-card);
  --muted: var(--neko-muted, #c5c2d5);
  --template: #ffd196;
}

.cheatsheet button {
  box-sizing: border-box;
  min-width: 44px;
  min-height: 44px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  font-family: inherit;
  color: inherit;
  cursor: pointer;
}

.cheatsheet :is(a, button):focus-visible,
.search-shell:focus-within {
  outline: 2px solid var(--neko-focus, var(--link));
  outline-offset: 2px;
}

.desk {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: 24px clamp(18px, 3vw, 32px);
  border-radius: 22px;
  border: 1px solid rgba(255, 255, 255, 0.75);
  background: #ffffff;
  box-shadow:
    0 10px 25px color-mix(in srgb, var(--accent) 12%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}
.desk::before {
  content: '';
  position: absolute;
  z-index: 0;
  inset: 0;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23ad9cec' d='M12 20.1S4.5 15.6 4.5 9.8a4.4 4.4 0 0 1 7.5-3 4.4 4.4 0 0 1 7.5 3c0 5.8-7.5 10.3-7.5 10.3Z'/%3E%3C/svg%3E") 0 0 / 18px 18px repeat;
  opacity: 0.34;
  mask-image: linear-gradient(100deg, transparent 28%, black);
}
.desk-glass {
  position: absolute;
  inset: 0;
  z-index: 1;
  padding: 2px;
  border-radius: inherit;
  background: linear-gradient(120deg, #ffd6f5, #e2cdfb, #bfe4ff);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0.5;
  pointer-events: none;
}
.desk > :not(.desk-glass) {
  position: relative;
  z-index: 2;
}
html.dark .desk {
  background: rgba(44, 44, 44, 0.6);
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow:
    0 10px 25px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}
html.dark .desk::before {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23f1a5d1' d='M12 20.1S4.5 15.6 4.5 9.8a4.4 4.4 0 0 1 7.5-3 4.4 4.4 0 0 1 7.5 3c0 5.8-7.5 10.3-7.5 10.3Z'/%3E%3C/svg%3E");
  opacity: 0.26;
}
html.dark .desk-glass {
  opacity: 0.3;
}
.cheatsheet .cheatsheet-hero h1 {
  padding: 0;
  margin: 0;
  border: 0;
  color: var(--neko-ink);
  font: 600 clamp(1.7rem, 3.4vw, 2.25rem)/1.25 var(--neko-display);
  letter-spacing: .035em;
}
.cheatsheet-hero { margin-bottom: 18px; }
.hero-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 12px;
  margin-top: 6px;
}

.hero-stats,
.cheatsheet .copy-guide {
  color: var(--muted);
  font-size: .9rem;
}

.hero-stats span { white-space: nowrap; }
.hero-stats b {
  color: var(--ink);
  font-size: 1.1rem;
  font-variant-numeric: tabular-nums;
}

.cheatsheet .copy-guide {
  margin: 12px 2px 20px;
  text-wrap: balance;
  font-size: .85rem;
  line-height: 1.7;
}

.copy-guide strong { color: var(--template); }

/* 搜索 */
.cheatsheet-search {
  position: relative;
  box-sizing: border-box;
  width: 70%;
}

.cheatsheet .cheatsheet-ask {
  display: flex;
  position: absolute;
  align-items: flex-start;
  right: 3%;
  bottom: -4px;
  padding: 0;
  border: none;
  text-align: center;
  outline-offset: -6px;
}
.ask-line {
  margin: 20px -4px 0 0;
  padding: 6px 13px;
  background: var(--paper);
  color: var(--link);
  font-weight: 600;
  font-size: .9rem;
  border-radius: 16px 16px 3px 16px;
  box-shadow: var(--neko-lift);
  transform: rotate(-4deg);
}
.cheatsheet-ask-ico {
  width: 146px;
  height: 146px;
  background: url('/assets/image/neko.webp') center / contain no-repeat;
  transform-origin: 55% 94%;
  filter: saturate(1.22) contrast(1.05);
}
.desk.is-empty .cheatsheet-ask-ico {
  background-image: url('/assets/image/neko30.png');
  background-position: center 80%;
  mask-image: radial-gradient(ellipse 52% 44% at 50% 56%, black 65%, transparent 98%);
}

.search-shell {
  flex: 1;
  min-width: 0;
  border: 1px solid var(--neko-edge);
  border-radius: 14px;
  background: var(--paper);
  box-shadow: var(--neko-lift), inset 0 1px 0 var(--neko-shine);
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 2px 2px 12px;
}

.search-icon {
  width: 18px;
  height: 18px;
  flex: none;
  fill: var(--link);
}

.cheatsheet-input {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  font: inherit;
  font-size: max(16px, 1rem);
  color: var(--ink);
}

.cheatsheet-input::placeholder { color: var(--muted); opacity: 1; }
.cheatsheet-input::-webkit-search-cancel-button { display: none; }
.cheatsheet .search-clear { font-size: 1.4rem; color: var(--muted); }
.search-box kbd {
  margin-right: 10px;
  padding: 2px 8px;
  border: 1px solid var(--line);
  background: var(--tint);
  color: var(--muted);
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--neko-edge);
  margin: 12px 0;
  gap: 4px;
}
.category-tabs button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 0 12px;
  font-weight: 550;
  font-size: .95rem;
  color: var(--muted);
}
.category-tabs button[aria-pressed=true] { color: var(--link); font-weight: 700; }
.category-tabs button[aria-pressed=true]::after {
  content: '';
  position: absolute;
  inset: auto 8px -2px;
  height: 3px;
  background: var(--neko-gradient);
  border-radius: 3px;
}
@container sheet (max-width: 710px) {
  .cheatsheet-ask-ico { width: 120px; height: 120px; }
  .ask-line { margin-top: 8px; }
  .cheatsheet-search { width: 67%; }
}
@container sheet (max-width: 570px) {
  .desk { padding: 16px; border-radius: 18px; }
  .cheatsheet-hero { margin-bottom: 13px; }
  .cheatsheet-search { width: 100%; }
  .cheatsheet .cheatsheet-ask { bottom: 60px; right: 4px; }
  .cheatsheet-ask-ico { width: 84px; height: 84px; }
  .ask-line { font-size: .77rem; margin: 16px -5px 0 0; padding: 4px 9px; }
  .search-box kbd { display: none; }
  .category-tabs { justify-content: space-between; gap: 0; }
  .category-tabs button { padding: 0 4px; gap: 3px; font-size: .875rem; }
  .category-tabs button::after { inset-inline: 0 !important; }
  .category-tabs svg { width: 18px; }
  .hero-stats, .hero-stats b { font-size: .84rem; }
  .overview .ask-line { display: none; }
  .overview .cheatsheet-hero h1 { font-size: 1.36rem; }
}
@container sheet (max-width: 430px) {
  .category-tabs button { flex-direction: column; min-height: 58px; }
}
@container sheet (max-width: 318px) {
  .ask-line { display: none; }
  .cheatsheet-ask-ico { width: 72px; height: 72px; }
  .overview .cheatsheet-hero h1 { font-size: 1.1rem; }
}

/* ===== 分组标题 ===== */
.cheatsheet-cat {
  content-visibility: auto;
  contain-intrinsic-size: auto var(--section-size, 1100px);
  @container sheet (min-width: 638px) {
    contain-intrinsic-size: auto calc(var(--section-size, 1100px) * .54);
  }
  margin: 0 0 32px;
  --category: #b79afa;
}
[data-category='实用'] { --category: #61b9c3; }
[data-category='游戏'] { --category: #7aabfb; }
[data-category='音游'] { --category: #ed90b7; }
[data-category='AI'] { --category: #64b995; }
[data-category='我的收藏'] { --category: #e8ad4b; }

.cheatsheet .cat-head {
  display: flex;
  align-items: center;
  gap: 8px;
  font: 600 1.25rem/1.4 var(--neko-display);
  margin: 0 0 12px;
  color: var(--neko-ink);
  border: 0;
  padding: 0;
}
.cat-head::after {
  content: '';
  height: 1px;
  flex: 1;
  margin-left: 8px;
  background: linear-gradient(90deg, var(--neko-edge), transparent);
}

.cat-count {
  font: 400 .825rem var(--neko-body);
  color: var(--muted);
}

.cheatsheet-grid {
  column-width: 310px;
  column-gap: 18px;
}

.cheatsheet-grid:has(> :only-child) {
  columns: 1;
  @container sheet (min-width: 560px) {
    .cheatsheet-cmds { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .cmd-row:nth-child(2)::before { content: none; }
  }
}

.cheatsheet-card {
  position: relative;
  break-inside: avoid;
  margin-bottom: 18px;
  border-radius: 20px;
  background: var(--paper);
  border: 1px solid var(--neko-edge);
  box-shadow: var(--neko-lift);
  overflow: clip;
}
.cheatsheet-card-head {
  padding: 6px 8px 6px 16px;
  background: linear-gradient(105deg, color-mix(in srgb, var(--category) 18%, var(--paper)), color-mix(in srgb, var(--peach) 7%, var(--paper)));
  border-bottom: 1px solid color-mix(in srgb, var(--category) 20%, transparent);
}
.feature-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 31px;
  height: 31px;
  background: var(--paper);
  border-radius: 11px;
  box-shadow: var(--neko-lift);
}
.feature-icon::after {
  content: '';
  width: 16px;
  height: 16px;
  mask: var(--glyph) center / contain no-repeat;
  background: color-mix(in srgb, var(--category) 50%, var(--neko-ink));
}

.cheatsheet .demo-link {
  display: flex;
  align-items: center;
  min-height: 44px;
  font-size: .83rem;
  font-weight: 550;
  color: var(--neko-focus);
  white-space: nowrap;
}
.cheatsheet-name {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  display: flex;
  align-items: center;
  gap: 10px;
  overflow-wrap: anywhere;
  font-size: 1.04rem;
  font-weight: 700;
  color: var(--neko-ink);
  text-decoration: none;
}

.cheatsheet-cmds {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2px 10px;
  padding: 7px 9px;
}

.cheatsheet .cheatsheet-cmd,
.recent-row button {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  position: relative;
  gap: 3px 12px;
  padding: 9px 32px 9px 9px;
  border-radius: 11px;
  text-align: left;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.cmd-row { display:flex; align-items:center; position:relative; min-width:0; }
.cmd-row .cheatsheet-cmd { min-width:0; flex:1; }
.cmd-row .fill-command { padding:0 8px; font-size:.8rem; color:var(--neko-focus); background:var(--tint); }
.my-shelf { display:flex; flex-wrap:wrap; gap:4px; }
.my-shelf button { font-size:.87rem; color:var(--muted); padding-inline:10px; }
.my-shelf button[aria-pressed=true] { color:var(--neko-focus); background:var(--neko-wash); }
.cmd-row:not(:first-child)::before {
  content: '';
  position: absolute;
  inset: -2px 10px auto;
  height: 1px;
  background: color-mix(in srgb, var(--neko-edge) 70%, transparent);
}
.copy-sign {
  position: absolute;
  right: 12px;
  top: calc(50% - 7px);
  width: 10px;
  height: 12px;
  border: 1.5px solid currentColor;
  border-radius: 3px;
  color: var(--muted);
  opacity: .56;
}
.copy-sign::before {
  content: '';
  position: absolute;
  inset: -4px 2px 2px -4px;
  border: solid currentColor;
  border-width: 1.5px 0 0 1.5px;
  border-radius: 3px 0;
}
.cheatsheet .cheatsheet-cmd.is-copied {
  background: color-mix(in srgb, #5accb0 14%, var(--paper));
  border-color: color-mix(in srgb, #5accb0 52%, transparent);
}
.is-copied .copy-sign {
  width: 13px;
  height: 7px;
  border-width: 0 0 2px 2px;
  border-radius: 1px;
  transform: rotate(-45deg);
  opacity: 1;
  color: color-mix(in srgb, #05ab85 55%, var(--ink));
}
.is-copied .copy-sign::before { content: none; }
.recent-row button {
  background: var(--neko-surface);
  padding: 4px 12px;
  border: 1px solid var(--neko-edge);
}

.cmd-text {
  color: var(--link);
  font-family: var(--neko-mono, monospace);
  font-size: .94rem;
  font-weight: 600;
  white-space: pre-wrap;
  word-break: keep-all;
  overflow-wrap: anywhere;
}

.param-label {
  display: inline-block;
  margin-right: 6px;
  border-radius: 5px;
  padding: 1px 5px;
  background: color-mix(in srgb, #efaf62 19%, transparent);
  font-size: .75rem;
  font-weight: 600;
  color: var(--template);
  white-space: nowrap;
}
.param-label.optional { background: var(--tint); color: var(--link); }

.cmd-hint {
  text-align: left;
  font-size: .85rem;
  font-weight: 400;
  color: var(--muted);
}

.cheatsheet-mark {
  border-radius: 3px;
  background: linear-gradient(transparent 55%, color-mix(in srgb, var(--peach) 55%, transparent) 55%);
  color: var(--ink);
}

.cheatsheet-empty {
  text-align: center;
  color: var(--muted);
  padding: 32px 12px;
  overflow-wrap: anywhere;
  margin: 0;
}

.cheatsheet .cheatsheet-empty-reset {
  display: block;
  margin: 12px auto 0;
  padding: 6px 18px;
  background: var(--tint);
  color: var(--link);
  font-size: .9rem;
}

.cheatsheet-live {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

.cheatsheet-card-head, .recent-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cheatsheet .cheatsheet-favorite {
  display: grid;
  place-items: center;
  flex: none;
  fill: none;
  color: var(--muted);
}

.cheatsheet .cheatsheet-favorite[aria-pressed=true] {
  fill: #ffcf6c;
  color: #ad7026;
}
.cheatsheet-favorite svg { pointer-events: none; }
.help-index strong { display: flex; gap: 7px; align-items: center; }
@keyframes peek {
  0% { transform: rotate(0); }
  45% { transform: translateY(-4px) rotate(-6deg); }
  78% { transform: rotate(2deg); }
}
@keyframes star-pop {
  40% { transform: scale(1.28) rotate(12deg); }
  76% { transform: scale(.94) rotate(-4deg); }
}
@media (prefers-reduced-motion: no-preference) {
  .cheatsheet-ask-ico.pleased { animation: peek .48s var(--ease-out); }
  .cheatsheet-favorite[aria-pressed=true] svg { animation: star-pop .35s var(--ease-out); }
  .category-tabs button[aria-pressed=true] svg { animation: peek .35s var(--ease-out); }
  .cheatsheet-ask-ico, .feature-icon { transition: transform .24s var(--ease-out); }
  .desk:focus-within .cheatsheet-ask-ico { transform: rotate(-4deg); }
  .cheatsheet-card { transition: box-shadow .22s var(--ease-out), border-color .22s var(--ease-out); }
  @media (hover: hover) and (pointer: fine) {
    .cheatsheet-ask:hover .cheatsheet-ask-ico { transform: rotate(-6deg) translateY(-5px); }
    .cheatsheet-name:hover .feature-icon { transform: rotate(-9deg); }
  }
}

.recent-row { flex-wrap: wrap; margin-block: 16px; }
.recent-row button { max-width: 100%; }
.recent-row .clear-history { margin-inline-start: auto; background: transparent; font-size: .88rem; }
.help-index strong, .recent-row strong { color: var(--link); }

@media (prefers-reduced-motion: no-preference) {
  .cheatsheet :is(button, a) {
    transition: background-color var(--neko-fast, 140ms), border-color var(--neko-fast, 140ms);
  }
}

@media (hover: hover) and (pointer: fine) {
  .cheatsheet button:not(.cheatsheet-ask, .is-copied):hover, .help-index a:hover {
    background: color-mix(in srgb, var(--category, var(--lavender)) 12%, var(--paper));
  }
  .cheatsheet-card:hover, .cheatsheet-card:focus-within {
    border-color: color-mix(in srgb, var(--category) 54%, var(--neko-edge));
    box-shadow: 0 8px 24px color-mix(in srgb, var(--category) 14%, transparent);
  }
  .cheatsheet-name:hover { text-decoration: underline; text-underline-offset: 4px; }
  .cheatsheet-cmd:hover .copy-sign { opacity: 1; }
}

.cheatsheet button:active { border-color: var(--link); }
.help-index a {
  display: grid;
  grid-template-columns: 5.5em 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 18px 6px;
  border-bottom: 1px solid var(--vp-c-divider);
  color: inherit;
}
.help-index span, .help-index small { color: var(--muted); }
@media (max-width: 540px) {
  .help-index a { grid-template-columns: 1fr auto; gap: 4px; }
  .cheatsheet .cheatsheet-cmd { padding-block: 11px; }
  .help-index span { grid-row: 2; grid-column: 1 / -1; font-size: .9rem; }
}

/* ===== 本地卡片动效：漂浮、倾斜、悬停高光与筛选过渡 ===== */
.cheatsheet {
  --neko-glow: linear-gradient(120deg, #ffd6f5, #e2cdfb, #bfe4ff);
}

/* ===== 卡片外观：保留本地旧版的紧凑白卡与胶囊指令 ===== */
.cheatsheet-grid,
.cheatsheet-grid:has(> :only-child) {
  column-width: 240px;
  column-gap: 12px;
  columns: 240px;
}

.cheatsheet-card {
  overflow: hidden;
  margin-bottom: 12px;
  padding: 16px 18px;
  border-radius: 22px;
  background: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.75);
  box-shadow:
    0 10px 25px color-mix(in srgb, var(--accent) 12%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

html.dark .cheatsheet-card {
  background: rgba(44, 44, 44, 0.6);
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow:
    0 10px 25px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.cheatsheet-card-head {
  margin-bottom: 10px;
  padding: 0;
  gap: 8px;
  border: 0;
  background: none;
}

.feature-icon,
.copy-sign {
  display: none;
}

.cheatsheet-name {
  display: inline-block;
  flex: 1;
  min-width: 0;
  min-height: 0;
  margin: 0;
  gap: 0;
  overflow-wrap: anywhere;
  color: var(--accent);
  font-size: 15px;
  font-weight: 700;
}

.cheatsheet .demo-link {
  flex: none;
  min-height: 28px;
  padding: 2px 8px;
  border: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--accent) 6%, transparent);
  color: var(--accent);
  font-size: 11px;
  line-height: 1.4;
  text-decoration: none;
}

.cheatsheet .cheatsheet-favorite {
  width: 30px;
  min-width: 30px;
  height: 30px;
  min-height: 30px;
  border-radius: 50%;
  color: var(--muted);
}

.cheatsheet .cheatsheet-favorite[aria-pressed="true"] {
  fill: currentColor;
  color: var(--accent);
}

.cheatsheet-cmds {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 12px 0 0;
  border-top: 1px solid color-mix(in srgb, var(--accent) 15%, transparent);
}

.cmd-row {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  max-width: 100%;
}

.cmd-row:not(:first-child)::before {
  content: none;
}

.cheatsheet .cmd-row .cheatsheet-cmd,
.cheatsheet button.cheatsheet-cmd {
  position: relative;
  display: inline-flex;
  flex: 0 1 auto;
  align-items: center;
  flex-wrap: nowrap;
  gap: 6px;
  min-width: 0;
  min-height: 28px;
  padding: 4px 12px;
  border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--accent) 8%, transparent);
  color: var(--accent);
  font-size: 12px;
  line-height: 1.4;
  text-align: left;
  overflow-wrap: anywhere;
}

.cheatsheet-card .cmd-text {
  display: inline;
  color: inherit;
  font-family: inherit;
  font-size: inherit;
  font-weight: 600;
  white-space: pre-wrap;
  word-break: normal;
}

.cheatsheet-card .cmd-hint {
  display: none;
}

.cheatsheet button.fill-command {
  min-width: 0;
  min-height: 28px;
  padding: 4px 9px;
  border: 1px solid color-mix(in srgb, var(--accent) 20%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--accent) 6%, transparent);
  color: var(--accent);
  font-size: 11px;
  line-height: 1.4;
}

.cheatsheet button.cheatsheet-cmd.is-copied {
  border-color: color-mix(in srgb, var(--accent) 55%, transparent);
  background: color-mix(in srgb, var(--accent) 16%, transparent);
  color: var(--accent);
}

@media (hover: hover) and (pointer: fine) {
  .cheatsheet button.cheatsheet-cmd:hover {
    border-color: color-mix(in srgb, var(--accent) 55%, transparent);
    background: color-mix(in srgb, var(--accent) 16%, transparent);
    color: var(--accent);
    transform: translateY(-2px);
  }
}

@media (hover: none) {
  .cheatsheet .cmd-row .cheatsheet-cmd,
  .cheatsheet button.cheatsheet-cmd {
    flex-direction: column;
    align-items: flex-start;
    min-height: 44px;
    padding: 8px 14px;
    border-radius: 16px;
  }

  .cheatsheet-card .cmd-hint {
    display: block;
    color: color-mix(in srgb, var(--accent) 65%, transparent);
    font-size: 11px;
    font-weight: 400;
    line-height: 1.3;
  }
}

html.dark .cheatsheet-cmds {
  border-top-color: rgba(255, 255, 255, 0.12);
}

html.dark .cheatsheet button.cheatsheet-cmd {
  border-color: color-mix(in srgb, var(--accent) 35%, transparent);
  background: color-mix(in srgb, var(--accent) 12%, transparent);
}

html.dark .cheatsheet button.cheatsheet-cmd:hover {
  border-color: color-mix(in srgb, var(--accent) 60%, transparent);
  background: color-mix(in srgb, var(--accent) 22%, transparent);
}

.cheatsheet-card {
  --rotation: 0deg;
  --animation-delay: 0s;
  rotate: var(--rotation);
  scale: 1;
  transition:
    rotate 0.3s var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)),
    scale 0.3s var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)),
    box-shadow 0.45s ease,
    border-color 0.3s ease;
}

.cheatsheet-card.is-visible {
  animation: card-float 10s cubic-bezier(0.455, 0.03, 0.515, 0.955) infinite;
  animation-delay: var(--animation-delay);
}

.cheatsheet-card:nth-child(4n + 1) {
  --rotation: 0.8deg;
  --animation-delay: -1s;
}

.cheatsheet-card:nth-child(4n + 2) {
  --rotation: -0.6deg;
  --animation-delay: -3s;
}

.cheatsheet-card:nth-child(4n + 3) {
  --rotation: 0.5deg;
  --animation-delay: -5s;
}

.cheatsheet-card:nth-child(4n + 4) {
  --rotation: -0.4deg;
  --animation-delay: -2s;
}

@keyframes card-float {
  0%,
  100% {
    translate: 0 0;
  }

  50% {
    translate: 0 -5px;
  }
}

.card-glass {
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  padding: 2px;
  background: var(--neko-glow);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0.5;
  pointer-events: none;
  transition: opacity 0.4s ease;
}

.cheatsheet-card > :not(.card-glass) {
  position: relative;
  z-index: 2;
}

@media (hover: hover) and (pointer: fine) {
  .cheatsheet-card:hover {
    rotate: 0deg;
    scale: 1.03;
    border-color: color-mix(in srgb, var(--accent) 55%, white);
    box-shadow:
      0 15px 40px color-mix(in srgb, var(--accent) 18%, transparent),
      inset 0 1px 0 rgba(255, 255, 255, 0.8);
  }

  .cheatsheet-card:hover .card-glass {
    opacity: 1;
  }

  html.dark .cheatsheet-card:hover {
    box-shadow:
      0 15px 40px rgba(0, 0, 0, 0.5),
      inset 0 1px 0 rgba(255, 255, 255, 0.12);
  }

  html.dark .cheatsheet-card:hover .card-glass {
    opacity: 0.6;
  }
}

html.dark .card-glass {
  opacity: 0.3;
}

/* 搜索过滤时的卡片进出与重排 */
.card-enter-active {
  transition: opacity 0.2s ease-out, transform 0.2s ease-out;
}

.card-enter-from {
  opacity: 0;
  transform: scale(0.96);
}

.card-leave-active {
  transition: opacity 0.15s ease-in, transform 0.15s ease-in;
}

.card-leave-to {
  opacity: 0;
  transform: scale(0.94);
}

.card-move {
  transition: transform 0.2s ease-out;
}

/* 无限漂浮动画会让 Vue 误判过渡结束时间，离开期间必须停掉 */
.cheatsheet-card.card-enter-active,
.cheatsheet-card.card-leave-active {
  animation: none;
}

@media (prefers-reduced-motion: reduce) {
  .cheatsheet-card,
  .cheatsheet-card.is-visible {
    animation: none;
    transition: none;
  }

  .cheatsheet-card,
  .cheatsheet-card:hover {
    rotate: 0deg;
    scale: 1;
  }

  .card-glass {
    transition: none;
  }
}

/* ===== 顶部搜索卡片：静态指令卡风格，不加漂浮或悬停动效 ===== */
.cheatsheet .desk {
  padding: 16px 18px;
  border: 1px solid rgba(255, 255, 255, 0.75);
  border-radius: 22px;
  background: #ffffff;
  box-shadow:
    0 10px 25px color-mix(in srgb, var(--accent) 12%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.cheatsheet .desk::before {
  display: block;
}

html.dark .cheatsheet .desk {
  border-color: rgba(255, 255, 255, 0.12);
  background: rgba(44, 44, 44, 0.6);
  box-shadow:
    0 10px 25px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.cheatsheet-hero {
  margin-bottom: 18px;
  padding-right: 0;
}

.cheatsheet .cheatsheet-hero h1 {
  color: var(--accent);
  font: 700 clamp(1.35rem, 2.2vw, 1.65rem) / 1.35 var(--neko-body, inherit);
  letter-spacing: 0;
}

.hero-stats {
  margin-top: 5px;
}

.hero-stats b {
  color: var(--accent);
  font-size: 1rem;
}

.cheatsheet .cheatsheet-search {
  width: 70%;
  margin-top: 0;
}

.cheatsheet .search-shell {
  border-color: color-mix(in srgb, var(--accent) 24%, var(--neko-edge));
  border-radius: 14px;
  background: color-mix(in srgb, var(--accent) 4%, var(--paper));
  box-shadow: none;
}

.cheatsheet .cheatsheet-ask {
  position: absolute;
  top: auto;
  right: 3%;
  bottom: -4px;
  display: flex;
  align-items: flex-start;
  min-height: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: inherit;
  font-size: inherit;
  line-height: normal;
  text-align: center;
  transition: none;
}

.cheatsheet .ask-line,
.cheatsheet .overview .ask-line {
  display: inline;
  margin: 20px -4px 0 0;
  padding: 6px 13px;
  border-radius: 16px 16px 3px 16px;
  background: var(--paper);
  box-shadow: var(--neko-lift);
  color: var(--link);
  font-size: 0.9rem;
  font-weight: 600;
  line-height: inherit;
  transform: rotate(-4deg);
}

.cheatsheet .cheatsheet-ask-ico {
  display: block;
}

@container sheet (max-width: 570px) {
  .cheatsheet .desk {
    padding: 15px 16px;
    border-radius: 20px;
  }

  .cheatsheet-hero {
    padding-right: 0;
  }

  .cheatsheet .cheatsheet-ask {
    position: absolute;
    top: auto;
    right: 4px;
    bottom: 60px;
    margin-top: 0;
  }

  .cheatsheet .cheatsheet-search {
    margin-top: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cheatsheet .desk,
  .cheatsheet .cheatsheet-ask,
  .cheatsheet .search-shell {
    animation: none !important;
    transition: none !important;
  }
}
</style>
