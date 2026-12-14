<template>
  <Teleport v-if="modal" :to="modal">
    <div v-if="!query || empty" class="search-extras" @keydown.enter.stop @keydown.space.stop data-miao-skip>
      <template v-if="!query">
        <div class="shortcut-group"><strong>快捷指令</strong><div><RouterLink to="/zhiling/cheatsheet#find-command" @click="dismiss">指令速查　Ctrl /</RouterLink></div></div>
        <div v-for="group in groups" :key="group.label" class="shortcut-group">
          <strong>{{ group.label }}</strong>
          <div>
            <RouterLink v-for="item in group.items" :key="item.link" :to="item.link" @click="dismiss">{{ item.title }}</RouterLink>
          </div>
        </div>
      </template>
      <div v-else class="empty-search">
        <span aria-hidden="true"></span>
        <div>试试功能名，或者换一个短些的关键词。<br>
          <RouterLink :to="{ path:'/zhiling/cheatsheet', query:{ q: query } }" @click="dismiss">在指令速查里找</RouterLink>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import { commandCategories } from '../../../functions/_shared/command-catalog';

const modal = shallowRef<HTMLElement | null>(null);
const query = ref('');
const empty = ref(false);
const items = commandCategories.flatMap(group => group.items);
const groups = shallowRef<{ label: string; items: {title:string; link:string}[] }[]>([]);
let watcher: MutationObserver;
let results: MutationObserver;
let input: HTMLInputElement | null = null;
function read(key: string): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(saved) ? saved.filter(s => typeof s === 'string') : [];
  } catch { return []; }
}
function dismiss() {
  if (input) {
    input.value = '';
    input.dispatchEvent(new Event('input', {bubbles: true}));
  }
  modal.value?.querySelector<HTMLButtonElement>('.slimsearch-close-button')?.click();
}
function sync() {
  query.value = input?.value.trim() || '';
  const box = modal.value?.querySelector('.slimsearch-result-wrapper');
  empty.value = !!box?.classList.contains('empty') && !!box.textContent?.includes('没有找到');
  modal.value?.classList.toggle('no-history', !query.value && !!box?.classList.contains('empty'));
}
function connect() {
  const wrapper = document.querySelector<HTMLElement>('.slimsearch-modal');
  if (wrapper === modal.value) return;
  input?.removeEventListener('input', sync);
  results.disconnect();
  modal.value = wrapper;
  input = wrapper?.querySelector<HTMLInputElement>('.slimsearch-input') ?? null;
  if (!wrapper || !input) return;
  const favorites = read('neko-favorite-commands').flatMap(link => items.filter(i => i.link === link)).slice(0, 5);
  const recent = read('neko-recent-commands').filter(cmd => items.some(i => i.commands.includes(cmd)));
  groups.value = [
    { label: '我的收藏', items: favorites },
    { label: '最近浏览', items: read('neko-visited-commands').flatMap(link => items.filter(i => i.link === link && !favorites.includes(i))).slice(0, 4) },
    { label: '最近复制', items: recent.slice(0, 3).map(cmd => ({title:cmd, link:'/zhiling/cheatsheet?q=' + encodeURIComponent(cmd)})) },
    { label: '常用指令', items: items.filter(i => !favorites.includes(i) && ['签到', '今天吃什么', '答案之书', 'Roll 随机选择'].includes(i.title)) },
  ].filter(g => g.items.length);
  input.addEventListener('input', sync);
  results.observe(wrapper, { subtree:true, childList:true, characterData:true });
  sync();
}
onMounted(() => {
  results = new MutationObserver(sync);
  watcher = new MutationObserver(connect);
  watcher.observe(document.getElementById('app')!, {childList:true});
  connect();
});
onBeforeUnmount(() => { watcher.disconnect(); results.disconnect(); input?.removeEventListener('input', sync); });
</script>

<style>
.slimsearch-modal-wrapper .slimsearch-mask { background: #16163352; backdrop-filter: blur(5px); }
.slimsearch-modal-wrapper .slimsearch-modal {
  border: 1px solid var(--neko-edge); border-radius: 22px;
  background: var(--neko-card); color: var(--neko-ink);
  box-shadow: 0 22px 60px #19193840;
  display:flex; flex-direction:column; overflow:hidden;
}
.slimsearch-modal .slimsearch-box { padding: 16px; background: var(--neko-wash); flex: none; }
.slimsearch-modal .slimsearch-box form { border-radius: 14px; min-width:0; background:var(--neko-card); }
.slimsearch-modal .slimsearch-box form:focus-within { border-color:var(--neko-focus); box-shadow: 0 0 0 2px #b899ef66, 0 4px 16px #8aaef52b; }
.slimsearch-modal .slimsearch-box input:focus-visible { outline: none; }
.slimsearch-modal .slimsearch-record-matches.active { background:var(--neko-wash); box-shadow: inset 3px 0 var(--neko-focus); }
.slimsearch-modal .slimsearch-record-matches mark { color: var(--neko-ink); background: linear-gradient(transparent 54%, #f39ed185 54%); }
.slimsearch-modal .slimsearch-input { min-width: 0; color: var(--neko-ink); }
.slimsearch-modal.no-history .slimsearch-result-wrapper.empty { display:none; }
.slimsearch-modal .slimsearch-hints { order: 4; }
.slimsearch-modal .slimsearch-result-wrapper { min-height:0; }
.slimsearch-record .slimsearch-record-matches.active > a, .slimsearch-record-matches[aria-selected=true] > a {
  background: var(--neko-wash); color: var(--neko-focus); border-radius: 12px;
}
.search-extras { overflow:auto; padding: 6px 18px 16px; max-height: 38dvh; }
.shortcut-group { display:flex; align-items:baseline; gap: 10px; flex-wrap:wrap; margin-top: 12px; }
.shortcut-group strong { font-size:.85rem; color:var(--neko-muted); }
.shortcut-group > div { display:flex; flex-wrap:wrap; gap: 6px; }
.shortcut-group a { display:inline-flex; align-items:center; min-height: 38px; padding:0 12px; border-radius:12px; background:var(--neko-surface); font-size:.9rem; overflow-wrap:anywhere; }
.search-extras a { color: var(--neko-focus); }
.search-extras a:is(:hover,:focus-visible) { text-decoration:underline; text-underline-offset:4px; }
.empty-search { display:flex; gap:14px; align-items:center; justify-content:center; font-size:.94rem; line-height:1.8; }
.empty-search span { width:72px; height:72px; flex:none; background:url('/assets/image/neko.webp') center / contain no-repeat; }
@media (max-width:719px) {
  .slimsearch-modal-wrapper .slimsearch-modal { border-radius:0; max-height:100dvh; }
  .shortcut-group a { min-height:44px; }
  .slimsearch-modal .slimsearch-box { padding:10px; }
}
@media (prefers-reduced-motion:no-preference) {
  .slimsearch-modal { animation: search-arrive .2s var(--ease-out); }
  @keyframes search-arrive { from { opacity:0; translate:0 -9px; } }
  .slimsearch-record-matches > a { transition: background-color .15s, color .15s; }
}
</style>
