<template>
  <section class="art-room" data-miao-skip>
    <div class="art-cover">
      <div class="cover-copy">
        <h1>Neko 的画廊</h1>
        <p>这里收录了 JQ 的 {{ works.length - emoteCount }} 件作品和 {{ emoteCount }} 张由 EmoteLab 制作的动态表情。<br>拖动分界线，看海边的日与夜。</p>
        <button type="button" @click="show(sea[0],sea)">看《海边》与《夜海》</button>
      </div>
      <div class="seascape" :style="{'--split':split+'%'}">
        <img v-for="art in sea" :key="art.file" :src="art.thumb" :alt="art.title" no-view draggable="false">
        <span class="division" aria-hidden="true"></span>
        <input v-model.number="split" min="0" max="100" type="range" aria-label="拖动分界线，对照海边和夜海" :aria-valuetext="`白天 ${split}%`">
      </div>
    </div>
    <div class="art-tools">
      <nav aria-label="作品类型">
        <button v-for="type in types" :key="type" type="button" :aria-pressed="kind===type" @click="kind=type">{{ type }}</button>
      </nav>
      <select v-model="year" aria-label="作品年份">
        <option value="">全部年份</option>
        <option v-for="y in years" :key="y" :value="y">{{ y }} 年</option>
      </select>
    </div>
    <p v-if="!visible.length" class="art-empty">这一年没有这一类作品。<button type="button" @click="year='';kind='全部'">显示全部</button></p>
    <section v-for="group in groups" :key="group.year" class="art-year">
      <h2>{{ group.year }} <small>{{ group.works.length }} 件</small></h2>
      <div class="masonry">
        <button v-for="art in group.works" :key="art.file" type="button" class="work" :data-file="art.file" @click="show(art)">
          <span class="paper" :style="{ '--tone': art.tone, aspectRatio: `${art.width} / ${art.height}` }">
            <img :src="art.thumb" :width="art.width" :height="art.height" loading="lazy" decoding="async" alt="" no-view>
            <span v-if="art.animated" class="motion-label">{{ art.credit }} · 动图</span>
            <span v-if="art.stamps.length" class="paw" aria-label="收集册印章"></span>
          </span>
          <span class="caption"><span>{{ art.title }}</span><time :datetime="art.date">{{ art.date.slice(5).replace('-', '.') }}</time></span>
        </button>
      </div>
    </section>
    <p class="emote-link">EmoteLab 系列共 131 张动态表情，这里展出其中 12 张。<a href="https://1820130831.share.123865.com/123pan/LkHojv-eEzF" target="_blank" rel="noopener">下载整套表情包</a></p>
    <dialog ref="viewer" class="art-viewer" aria-labelledby="work-title" @close="current=null" @click.self="viewer?.close()" @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)">
      <div v-if="current" class="art-stage" :style="{ '--tone':current.tone }">
        <header><span>{{ viewing.indexOf(current)+1 }} / {{ viewing.length }}</span><button type="button" autofocus aria-label="关闭原画" @click="viewer?.close()">×</button></header>
        <div class="art-focus" @touchstart.passive="touchStart" @touchend.passive="touchEnd">
          <button type="button" aria-label="上一幅" @click="step(-1)">‹</button>
          <img :key="current.file" no-view :src="failed || (still && current.animated) ? current.thumb : current.large || current.source" :alt="current.title" :width="current.width" :height="current.height" @error="failed=true">
          <button type="button" aria-label="下一幅" @click="step(1)">›</button>
        </div>
        <footer aria-live="polite">
          <div><h3 id="work-title">{{ current.title }}</h3><time :datetime="current.date">{{ current.date.replaceAll('-', '.') }}</time> · {{ current.type }} · {{ current.credit === 'EmoteLab' ? 'EmoteLab 制作' : 'JQ 绘制' }}</div>
          <a :href="current.source" target="_blank" rel="noopener">打开原图</a>
          <p v-if="current.stamps.length">收集册印章　{{ current.stamps.join('、') }}</p>
          <p v-if="failed">原图暂时无法加载，正在显示本地预览。</p>
        </footer>
      </div>
    </dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, shallowRef, watch } from 'vue';
import { useRoute } from 'vue-router';
import catalogue from './gallery.json';
import { stampsForArt } from './eggs/album-art';
import { EGGS } from './eggs/egg-utils';

const works = catalogue.map(art => ({
  ...art,
  animated: art.file.endsWith('.gif'),
  credit: art.credit ?? 'JQ',
  stamps: stampsForArt(art.file).map(id => EGGS[id as keyof typeof EGGS]),
}));
const emoteCount = works.filter(art => art.credit === 'EmoteLab').length;
type Art = typeof works[number];
const sea = works.filter(art => ['neko32.png','neko33.png'].includes(art.file));
const years = [...new Set(works.map(art => art.date.slice(0,4)))];
const types = ['全部','插画','立绘','头像','表情','印章'];
const split = ref(50);
const year = ref('');
const kind = ref('全部');
const visible = computed(() => works.filter(art => art.date.startsWith(year.value) &&
  (kind.value==='全部' || kind.value===art.type || (kind.value==='印章' && art.stamps.length))));
const groups = computed(() => years.map(y => ({year:y,works:visible.value.filter(a=>a.date.startsWith(y))})).filter(group=>group.works.length));
const current = shallowRef<Art | null>(null);
const viewing = shallowRef<Art[]>([]);
const viewer = ref<HTMLDialogElement | null>(null);
const failed = ref(false);
const still = ref(false);
async function show(art: Art, list=visible.value) {
  viewing.value = list;
  current.value = art;
  failed.value = false;
  still.value = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'quiet';
  await nextTick();
  if (!viewer.value?.open) viewer.value?.showModal();
}
function step(delta: number) {
  if (!current.value) return;
  const list = viewing.value;
  failed.value = false;
  current.value = list[(list.indexOf(current.value)+delta+list.length)%list.length];
}
const route=useRoute();
function showLinkedArt() {
  const match = works.find(a => a.file === route.query.art);
  if (match) void show(match,works);
}
onMounted(showLinkedArt);
watch(() => route.query.art,showLinkedArt);
let origin: Touch | undefined;
function touchStart(event: TouchEvent) { origin = event.touches.length === 1 ? event.touches[0] : undefined; }
function touchEnd(event: TouchEvent) {
  if (!origin || event.touches.length) return;
  const point = event.changedTouches[0];
  const dx = point.clientX-origin.clientX;
  if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(point.clientY-origin.clientY)*1.4) step(dx<0?1:-1);
  origin=undefined;
}
</script>

<style scoped>
.art-room { container: exhibition / inline-size; color:var(--neko-ink); margin-top:16px; }
.art-room button, .art-room select { cursor:pointer; font:inherit; color:inherit; background:none; border:0; padding:0; }
.art-cover { display:grid; grid-template-columns:1fr 51%; align-items:center; border-radius:28px; overflow:hidden; background:var(--neko-wash); }
.cover-copy { padding:clamp(20px,3vw,44px); }
.art-room h1 { font:500 clamp(2rem,5cqw,3.4rem)/1.25 var(--neko-display); margin:0; color:var(--neko-ink); }
.cover-copy p,.art-room .emote-link { color:var(--neko-muted); line-height:1.8; font-size:.94rem; }
.cover-copy button { color:var(--neko-focus); font-weight:600; font-size:.92rem; border-bottom:1px solid currentColor; padding-block:8px; }
.seascape { position:relative; aspect-ratio:1.15; align-self:stretch; min-height:100%; }
.seascape img,.seascape input { position:absolute; inset:0; width:100%; height:100%; margin:0; object-fit:cover; }
.seascape img:first-child { z-index:1; clip-path:inset(0 calc(100% - var(--split)) 0 0); }
.seascape input { z-index:3; opacity:0; cursor:ew-resize; touch-action:pan-y; }
.division { position:absolute; top:0; bottom:0; width:2px; left:var(--split); background:white; z-index:2; }
.division::after { content:'‹  ›'; position:absolute; top:50%; left:0; transform:translate(-50%,-50%); width:40px; text-align:center; font:600 22px/40px var(--neko-body); color:#4b5190; border-radius:50%; background:white; box-shadow:0 3px 15px #343a7036; white-space:pre; }
.seascape:focus-within .division::after { outline:3px solid var(--neko-focus); }
.art-tools,.art-tools nav,.caption,.art-stage :is(header,footer) { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
.art-tools { margin:22px 0; padding-bottom:12px; border-bottom:1px solid var(--neko-edge); }
.art-tools nav { gap:4px; }
.art-tools button,.art-tools select,.art-empty button { min-height:44px; font-size:.93rem; padding-inline:12px; border-radius:13px; }
.art-tools select { background:var(--neko-card); border:1px solid var(--neko-edge); }
.art-tools button[aria-pressed=true], .art-tools button:hover,.art-empty button { color:var(--neko-focus); background:var(--neko-wash); }
.art-year h2 { font:500 1.8rem var(--neko-display); margin:28px 0 16px; padding:0; border:none; }
.art-year small { font:400 .84rem var(--neko-body); color:var(--neko-muted); }
.masonry { columns:3; column-gap:20px; }
.art-room .work { display:block; break-inside:avoid; width:100%; margin-bottom:24px; text-align:left; border-radius:14px; }
.paper { position:relative; display:block; overflow:hidden; background:color-mix(in srgb,var(--tone) 40%,var(--neko-card)); border-radius:15px; box-shadow:var(--neko-lift); }
.paper img { display:block; width:100%; height:100%; object-fit:contain; }
.caption { padding:10px 3px 0; font-size:.92rem; font-weight:550; }
.caption time { font-size:.76rem; font-weight:400; font-variant-numeric:tabular-nums; color:var(--neko-muted); }
.motion-label,.paw { position:absolute; bottom:8px; padding:4px 8px; background:var(--neko-card); color:var(--neko-muted); font-size:.72rem; border-radius:10px; }
.motion-label { left:8px; }
.paw { right:8px; padding:6px; }
.paw::before { content:''; display:block; width:15px; height:15px; mask:var(--neko-paw-mask) center/contain no-repeat; background:var(--neko-gradient); }
.art-viewer { width:min(92vw,1040px); max-width:96vw; padding:0; border:0; color:white; border-radius:22px; background:#15182c; }
.art-viewer::backdrop { background:#0a0c20d6; }
.art-stage { background:radial-gradient(ellipse at top,color-mix(in srgb,var(--tone) 35%,transparent),transparent 82%); padding:14px 20px 22px; }
.art-stage header { font:500 .88rem var(--neko-body); font-variant-numeric:tabular-nums; }
.art-stage button { width:44px; height:44px; border-radius:50%; background:#10132766; color:white; font:400 28px/1 system-ui; }
.art-focus { display:grid; grid-template-columns:auto minmax(0,1fr) auto; gap:16px; align-items:center; touch-action:pan-y pinch-zoom; }
.art-focus img { display:block; max-width:100%; width:auto; height:auto; max-height:64dvh; margin:auto; object-fit:contain; background:none; }
.art-stage footer { padding:16px 6% 0; color:white; }
.art-stage h3 { font-size:1.2rem; margin:0; color:white; padding:0; }
.art-stage a { color:white; text-decoration:underline; text-underline-offset:5px; }
.art-stage :is(time,p) { color:#d7d9eb; font-size:.85rem; }
.art-stage p { flex-basis:100%; margin:0; }
@media (prefers-reduced-motion:no-preference) {
  .paper img { transition:transform .35s var(--ease-out); }
  .work:hover img { transform:scale(1.035); }
  .art-focus img { animation:art-in .24s var(--ease-out); }
  @keyframes art-in { from { opacity:.35; transform:scale(.96); } }
}
@container exhibition (max-width:600px) {
  .art-cover { grid-template-columns:100%; }
  .cover-copy { padding:20px; }
  .cover-copy p { margin:8px 0 0; }
  .cover-copy br { display:none; }
  .seascape { aspect-ratio:1.45; }
  .masonry { columns:2; column-gap:12px; }
  .art-tools nav { width:100%; justify-content:space-between; gap:0; }
  .art-tools button { padding:0 5px; font-size:.86rem; }
  .caption { gap:4px; font-size:.85rem; }
}
@media (max-width:620px) {
  .art-stage { padding:8px; }
  .art-focus { grid-template-columns:1fr 1fr; gap:8px; }
  .art-focus img { grid-row:1; grid-column:1/-1; max-height:50dvh; }
  .art-focus button { justify-self:center; }
  .art-stage footer { padding:8px 8px 16px; }
}
</style>
