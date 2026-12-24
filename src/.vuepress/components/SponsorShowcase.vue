<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import HomeLive from "./live/HomeLive.vue";
import TreatPixel from "./live/TreatPixel.vue";
import { sponsors } from "./sponsors";

const snacks = [
  ['摸摸头', 0, '呼噜呼噜……这份摸摸头免费，还可以无限续杯！', 'heart'],
  ['一根猫条', 1, '听到撕包装的声音了！我从键盘上爬起来啦。', 'catStick'],
  ['一瓶可乐', 3, '这瓶是给 JQ 的，我喝清水就好。', 'cola'],
  ['一袋猫粮', 6, '可以把袋子留给我当隧道吗？', 'kibble'],
  ['一杯奶茶', 12, 'JQ 要少冰，我要旁边那个纸袋！', 'boba'],
  ['一份夜宵', 20, '夜宵吃完就睡觉，不许偷偷改 Bug 啦。', 'noodles'],
] as const;
const channels = [
  {
    name: '微信', line: '绿色的……是猫薄荷嘛？',
    codes: [{ owner: 'Neko', file: 'nekom.jpg' }, { owner: 'JQ', file: 'jqwx.png' }],
  },
  {
    name: 'QQ', line: '企鹅也会送猫粮嘛？',
    codes: [{ owner: 'Neko', file: 'nekoqq.png' }, { owner: 'JQ', file: 'jqqq.png' }],
  },
  {
    name: '支付宝', line: '先看看自己的钱包，别把明天的早餐也投进来啦。',
    codes: [{ owner: 'JQ', file: 'jqzfb.jpg' }],
  },
] as const;
const channel = ref<(typeof channels)[number]>(channels[0]);
const neko = ref<InstanceType<typeof HomeLive>>();
const chosen = ref(-1);
const menu = ref<HTMLElement>();
const stage = ref<HTMLElement>();
const ownerIndex = ref(0);
const notes = ref<string[]>([]);
const preview = ref<HTMLDialogElement>();
const original = ref({ file: '', label: '', platform: '' });
let recentChanges: number[] = [];
let lastSwitchHint = 0;
const hintTimes = new Map<string, number>();
let pendingHint = '';

function speak(line: string, hearts = false, reveal = false) {
  const rect = stage.value?.getBoundingClientRect();
  if (reveal && rect && (rect.top < 80 || rect.bottom > innerHeight)) {
    stage.value?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  neko.value?.saySponsorLine(line, hearts);
}
function feed(index: number) {
  chosen.value = index;
  speak(snacks[index][2], true, true);
}
function switchChannel(item: (typeof channels)[number]) {
  const now = Date.now();
  if (item.name !== channel.value.name) {
    recentChanges = [...recentChanges.filter(time => now - time < 10000), now];
    ownerIndex.value = 0;
  }
  channel.value = item;
  chosen.value = -1;
  if (recentChanges.length >= 3 && now - lastSwitchHint > 15000) {
    recentChanges = [];
    lastSwitchHint = now;
    speak('挑花眼啦？选一个顺手的就好，也可以只摸摸头。');
  } else speak(item.line);
}
function enlarge(file: string, label: string, platform: string = channel.value.name) {
  original.value = { file, label, platform };
  pendingHint = platform === '爱发电' ? '这是爱发电主页，先看看就好喵。' : '看清收款人再决定，选一个码就够啦。';
  preview.value?.showModal();
}
function saveHint() {
  pendingHint = '如果没找到图片，可以打开原图再长按保存。';
  if (!preview.value?.open) showHint();
}
function showHint() {
  const hint = pendingHint;
  pendingHint = '';
  if (!hint || Date.now() - (hintTimes.get(hint) ?? 0) < 4500) return;
  hintTimes.set(hint, Date.now());
  speak(hint, false, true);
}

const pointer = ref<{ id: number; x: number; y: number; index: number; moving: boolean; scrolling: boolean }>();
let holdTimer = 0;
let suppressClick = false;
let handle: HTMLElement | undefined;
function pick(e: PointerEvent, index: number) {
  if (!e.isPrimary || e.button || pointer.value) return;
  suppressClick = false;
  handle = e.currentTarget as HTMLElement;
  handle.setPointerCapture(e.pointerId);
  pointer.value = { id: e.pointerId, x: e.clientX, y: e.clientY, index, moving: false, scrolling: false };
  if (e.pointerType === 'touch') holdTimer = window.setTimeout(() => {
    const p = pointer.value;
    if (!p || p.scrolling) return;
    p.moving = true;
    neko.value?.aimSnack(true, p.x, p.y);
  }, 220);
}
function move(e: PointerEvent) {
  const p = pointer.value;
  if (!p || e.pointerId !== p.id) return;
  if (!p.moving && !p.scrolling && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 7) return;
  if (!p.moving && e.pointerType === 'touch') {
    window.clearTimeout(holdTimer);
    p.scrolling = true;
    window.scrollBy({ top: p.y - e.clientY, behavior: 'instant' });
  } else {
    p.moving = true;
    neko.value?.aimSnack(true, e.clientX, e.clientY);
  }
  p.x = e.clientX;
  p.y = e.clientY;
}
function cancel() {
  const p = pointer.value;
  if (!p) return;
  window.clearTimeout(holdTimer);
  pointer.value = undefined;
  suppressClick = true;
  if (handle?.hasPointerCapture(p.id)) handle.releasePointerCapture(p.id);
  handle = undefined;
  neko.value?.aimSnack(false);
}
function drop(e: PointerEvent) {
  const p = pointer.value;
  if (!p || p.id !== e.pointerId) return;
  const hit = !p.moving || neko.value?.aimSnack(true, e.clientX, e.clientY);
  cancel();
  if (!p.scrolling && hit) feed(p.index);
}
function escape(e: KeyboardEvent) {
  if (e.key !== 'Escape') return;
  cancel();
  neko.value?.cancelSponsorDrag();
}
onMounted(() => {
  const pool = [...sponsors];
  for (let i = 0; i < 6 && pool.length; i++) {
    notes.value.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  window.addEventListener('keydown', escape);
  window.addEventListener('blur', cancel);
});
onBeforeUnmount(() => {
  cancel();
  window.removeEventListener('keydown', escape);
  window.removeEventListener('blur', cancel);
});
</script>

<template>
  <section class="station">
    <div class="snack-tray">
      <div ref="menu" class="menu">
        <button v-for="([name, price, , icon], index) in snacks" :key="name" type="button"
          :data-snack="index" :data-icon="icon"
          :class="{ chosen: chosen === index, moving: pointer?.moving && pointer.index === index }"
          @pointerdown="pick($event, index)" @pointermove="move" @pointerup="drop"
          @pointercancel="cancel" @lostpointercapture="cancel" @contextmenu.prevent
          @click="!suppressClick || !$event.detail ? feed(index) : undefined">
          <span class="gift-inner">
            <TreatPixel :name="icon" :size="32" />
            <span>{{ name }}<span class="price">¥{{ price }}</span></span>
          </span>
        </button>
      </div>
      <small>点一点，或把零食和 Neko 拖到一起（手机先长按）。互动不会扣款，金额仅供参考。</small>
    </div>
    <Teleport to="body" v-if="pointer?.moving">
      <TreatPixel class="carried" :name="snacks[pointer.index][3]" :size="48"
        :style="{ left: `${pointer.x}px`, top: `${pointer.y}px` }" />
    </Teleport>
    <div ref="stage" class="sponsor-neko">
      <HomeLive ref="neko" neko-only floating :snack-menu="menu" @snack="feed" />
    </div>
    <div class="counter" :data-channel="channel.name">
      <div class="switch" role="group" aria-label="选择投喂方式">
        <button v-for="item in channels" :key="item.name" type="button"
          :data-channel="item.name" :aria-pressed="channel.name === item.name" @click="switchChannel(item)">
          {{ item.name }}
        </button>
      </div>
      <p class="instructions"><strong v-if="channel.codes.length > 1">两个都是收款码，只选一个就好。</strong>用{{ channel.name }}扫一扫，或保存后从相册识别，核对收款人后再付款。</p>
      <div v-if="channel.codes.length > 1" class="owners" role="group" aria-label="选择收款人">
        <button v-for="({ owner }, index) in channel.codes" :key="owner" type="button"
          :aria-pressed="ownerIndex === index" @click="ownerIndex = index">
          {{ owner === 'Neko' ? '投喂 Neko' : '请 JQ 喝可乐' }}
        </button>
      </div>
      <div class="payment" :key="channel.name">
        <figure v-for="({ owner, file }, index) in channel.codes" :key="file" :class="{ selected: ownerIndex === index }">
          <figcaption>{{ owner === 'Neko' ? '投喂 Neko' : '请 JQ 喝可乐' }} · {{ channel.name }}收款码</figcaption>
          <button type="button" class="qr" :aria-label="`放大 ${owner} 的${channel.name}收款码`"
            @click="enlarge(file, `${owner} 的${channel.name}收款码`)">
            <img :src="`/assets/image/${file}`" :alt="`${owner} 的${channel.name}收款码`" />
          </button>
          <a class="action" :href="`/assets/image/${file}`" :download="file" @click="saveHint"
            :aria-label="`保存 ${owner} 的${channel.name}收款码`">保存收款码</a>
        </figure>
      </div>
    </div>
    <div class="power" data-channel="爱发电">
      <span class="bolt" aria-hidden="true"></span>
      <div><b>爱发电</b>
        <button class="power-qr" type="button" @click="enlarge('afd.jpg', '爱发电主页二维码', '爱发电')">查看爱发电二维码</button>
      </div>
      <a class="action" href="https://afdian.com/a/nekodayo0228" target="_blank" rel="noopener noreferrer">去爱发电投喂</a>
    </div>
    <dialog ref="preview" :data-channel="original.platform" aria-labelledby="qr-title" @close="showHint" @click.self="preview?.close()">
      <div v-if="original.file">
        <b id="qr-title">{{ original.label }}</b>
        <img :src="`/assets/image/${original.file}`" :alt="original.label" />
        <small>长按图片保存。若下载受限，请打开原图或截图。</small>
        <div class="tools">
          <a :href="`/assets/image/${original.file}`" :download="original.file" @click="saveHint">保存图片</a>
          <a :href="`/assets/image/${original.file}`" target="_blank" rel="noopener">打开原图</a>
          <button type="button" autofocus @click="preview?.close()">关闭</button>
        </div>
      </div>
    </dialog>
  </section>

  <slot />
  <div class="station thanks">
    <b>谢谢名单上的 {{ sponsors.length }} 位朋友，也谢谢每一位匿名投喂的人。</b>
    <p>从名单里随机抽出六张纸条。点一下，让 Neko 念声谢谢。</p>
    <div class="names">
      <button v-for="name in notes" type="button" :key="name" @click="speak(`谢谢 ${name} 的支持，送你一颗小爱心！`, true, true)">{{ name }}</button>
    </div>
    <a href="/thankU">查看完整感谢名单</a>
    <dl>
      <dt>群里的小称号</dt><dd>想戴一枚特别的名牌？可以联系 JQ 申请群内称号，不想公开也没关系。</dd>
      <dt>一起养大 Neko</dt><dd>不管有没有投喂，都欢迎提建议。JQ 会按实际需求和时间安排开发。</dd>
      <dt>猫爪下的秘密</dt><dd>Neko 藏了一份<a href="https://assets.nekodayo.top/nekodocs/video/nibeipianle.mp4" target="_blank" rel="noopener noreferrer">小小的恶作剧（视频）</a>，所有人都可以打开。</dd>
    </dl>
  </div>
</template>

<style scoped>
.station {
  --ink: #39314f;
  --muted: #645b76;
  --berry: #914069;
  --paper: #fff9fc;
  --tint: #f6e2ee;
  --edge: #dfcbdb;
  color: var(--ink);
  margin: 1.25rem 0;
  line-height: 1.65;
  container-type: inline-size;
}
html.dark .station {
  --ink: #f7effc;
  --muted: #d0bfd7;
  --berry: #ffb4dc;
  --paper: #2c2636;
  --tint: #483344;
  --edge: #64536c;
}
.station button { font: inherit; color: inherit; border: 0; background: none; cursor: pointer; padding: 0; }
.station :is(button,a):focus-visible { outline: 3px solid #648ae0; outline-offset: 3px; }
.station img { display: block; margin: 0; }
.station small, .station p, .thanks dd { color: var(--muted); font-size: .91rem; }
.station a, .station .power-qr { text-decoration: underline; text-underline-offset: 4px; }
.station a { color: var(--berry); }
/* 猫卡改成悬浮在视口上（见 HomeLive），这里留出原来那行的高度，下面的内容不往上跳 */
.sponsor-neko { padding-top: 5rem; min-height: calc(5rem + 118px); box-sizing: border-box; line-height: normal; color: var(--vp-c-text); }
.power, .tools, .switch { display: flex; align-items: center; gap: 14px; }
.snack-tray { text-align: center; }
.snack-tray small { display: block; margin-top: 15px; font-size: .8rem; }
.menu {
  --accent: var(--vp-c-accent, #096dd9);
  --shadow: #53446726;
  --lift: #53446738;
  --rim: #ffffffcc;
  --rail: #e2cddd;
  --rail-edge: #baa4bf;
  --shelf-top: #fff5fc;
  --back: #eee7f3;
  --recess: #68547838;
  --inset: 12px;
  position: relative;
  display: grid;
  grid-template-columns: repeat(6,minmax(0,1fr));
  grid-auto-rows: 1fr;
  gap: 26px 10px;
  padding: 16px var(--inset) 14px;
  border: 10px solid var(--rail);
  border-radius: 24px;
  background: var(--back);
  box-shadow: inset 0 5px 12px var(--recess), inset 0 0 0 1px var(--rail-edge),
    0 0 0 1px var(--rail-edge), 0 4px 0 var(--rail-edge), 0 9px 16px var(--shadow);
}
.menu::before, .menu::after {
  position: absolute;
  grid-column: 1 / -1;
  inset-inline: calc(-1 * var(--inset));
  bottom: -12px;
  height: 10px;
  border-radius: 3px;
  background: linear-gradient(var(--shelf-top) 0 30%, var(--rail) 30% 85%, var(--rail-edge) 85%);
  box-shadow: 0 3px 5px var(--recess);
  pointer-events: none;
}
.menu::after { content: ''; grid-row: 1 / 2; }
.menu button {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  display: grid;
  place-items: center;
  min-height: 66px;
  padding: 9px 4px;
  color: #303757;
  background: white;
  border: 1px solid transparent;
  border-radius: 16px;
  box-shadow: 0 3px 5px var(--shadow), inset 0 1px var(--rim);
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-touch-callout: none;
  transition: transform .3s var(--ease-out, ease), box-shadow .45s ease, border-color .3s ease;
}
.menu button::before, .menu button::after { content: ''; position: absolute; pointer-events: none; }
.menu button::before {
  inset: 5px;
  z-index: 2;
  border-radius: 13px;
  background: linear-gradient(145deg, #ffffffe0, #ffffff94);
  border: 1px solid #ffffff40;
}
.menu [data-icon="heart"] { --glow: #ff9ed5; }
.menu [data-icon="catStick"] { --glow: #ff876e; animation-delay: -1s; }
.menu [data-icon="cola"] { --glow: #ff686d; animation-delay: -4s; }
.menu [data-icon="kibble"] { --glow: #72c4ff; animation-delay: -2s; }
.menu [data-icon="boba"] { --glow: #ffbc67; animation-delay: -5s; }
.menu [data-icon="noodles"] { --glow: #ffda70; animation-delay: -3s; }
.menu button::after {
  z-index: 1;
  width: 104px;
  height: 104px;
  border-radius: 50%;
  filter: blur(20px);
  background: radial-gradient(circle, var(--glow), transparent 75%);
  animation: snack-glow 6.5s ease-in-out infinite alternate;
  animation-delay: inherit;
}
@keyframes snack-glow {
  0% { transform: translate(-28%, -10%) scale(.95); opacity: .8; }
  55% { transform: translate(24%, -16%) scale(1.18); opacity: .95; }
  100% { transform: translate(-10%, 24%); opacity: .85; }
}
.gift-inner { position: relative; z-index: 3; display: inline-flex; align-items: center; gap: 6px; line-height: 1.2; font-size: .9rem; }
.gift-inner svg { flex: none; }
.price { display: block; margin-top: 3px; color: var(--muted); font-size: .75rem; font-variant-numeric: tabular-nums; }
.menu button.chosen { border-color: color-mix(in srgb, var(--accent) 45%, transparent); }
.menu button:is(:hover,:focus-visible,[data-drop-lit]) {
  transform: translateY(-2px) scale(1.03);
  box-shadow: 0 6px 12px var(--lift), inset 0 1px var(--rim);
}
.menu button:is(:active,.moving) { cursor: grabbing; transform: scale(.97); }
.menu button.moving .gift-inner { opacity: .5; }
.station .menu button:is(:focus-visible,[data-drop-lit]) { outline: 2px solid var(--accent); outline-offset: 3px; }
html.dark .menu {
  --shadow: #00000057;
  --lift: #00000080;
  --rim: #ffffff0d;
  --rail: #53455f;
  --rail-edge: #392e45;
  --shelf-top: #897794;
  --back: #312b3d;
  --recess: #100c1a99;
}
html.dark .menu button { background: #1e222adb; color: #e8ecf8; border-color: #ffffff14; }
html.dark .menu button.chosen { border-color: #ffffff50; }
html.dark .menu button::before { background: linear-gradient(145deg, #2c313cd1, #1e222a80); border-color: #ffffff0f; }
@media (prefers-reduced-motion: reduce) {
  .menu button { transition: none; }
  .menu button::after { animation: none; }
  .menu button:is(:hover,:focus-visible,:active,.moving,[data-drop-lit]) { transform: none; }
}
.carried { position: fixed; z-index: 9999; pointer-events: none; transform: translate(-50%, -72%); filter: drop-shadow(0 3px 4px #39204144); }
.owners { display: none; }
.owners button { flex: 1; color: var(--label); padding: 10px 2px; border-radius: 12px; }
.owners button[aria-pressed=true] { background: var(--wash); box-shadow: inset 0 0 0 2px var(--label); font-weight: 650; }
[data-channel="微信"] { --brand: #087746; --light: #70e3ae; }
[data-channel="QQ"] { --brand: #006f99; --light: #70daff; }
[data-channel="支付宝"] { --brand: #2254cb; --light: #a1bcff; }
[data-channel="爱发电"] { --brand: #7347c6; --light: #decaff; }
[data-channel] {
  --label: var(--brand);
  --wash: color-mix(in srgb, var(--label) 9%, white);
}
html.dark [data-channel] {
  --label: var(--light);
  --wash: color-mix(in srgb, var(--label) 12%, #191824);
}
.counter { border: 1px solid color-mix(in srgb, var(--label) 40%, transparent); border-radius: 18px; overflow: hidden; }
.switch { padding: 8px; gap: 6px; background: var(--wash); }
.switch button { flex: 1; padding: 10px 0; border-radius: 12px; font-weight: 600; color: var(--label); background: var(--wash); }
.switch button:hover { box-shadow: inset 0 0 0 2px var(--label); }
.switch button[aria-pressed=true], .station .action, .tools button { background: var(--brand); color: white; }
.instructions { margin: 16px 20px; text-align: center; }
.payment { display: flex; justify-content: center; gap: 24px; padding: 0 22px 22px; }
.payment figure { flex: 1; min-width: 0; max-width: 320px; margin: 0; text-align: center; }
.payment figcaption { font-weight: 650; color: var(--label); margin-bottom: 10px; }
.payment .action { margin-top: 10px; }
.station .qr { cursor: zoom-in; background: white; width: 100%; border-radius: 12px; }
.qr img { width: 100%; height: 280px; object-fit: contain; }
.station .action { display: inline-block; text-decoration: none; padding: 10px 20px; border-radius: 12px; font-weight: 650; }
.power { margin-top: 16px; padding: 16px 20px; background: var(--wash); color: var(--label); border-radius: 18px; flex-wrap: wrap; }
.bolt { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: #946ce6; }
.bolt::before { content: ''; width: 23px; height: 30px; background: white; clip-path: polygon(57% 0, 8% 58%, 43% 58%, 31% 100%, 96% 38%, 59% 38%, 76% 0); }
.power b { font-size: 1.15rem; }
.station .power-qr { display: block; font-size: .9rem; min-height: 36px; }
.power .action { margin-left: auto; border-radius: 999px; box-sizing: border-box; }
.station .action:hover { background: color-mix(in srgb, var(--brand) 85%, black); }
.station dialog { width: min(92vw, 470px); max-height: 92dvh; border: none; border-radius: 16px; background: var(--wash); color: var(--label); padding: 0; text-align: center; margin: auto; }
dialog::backdrop { background: #191324b8; }
dialog > div { padding: 16px; }
.station dialog img { width: 100%; height: auto; max-height: 58vh; object-fit: contain; background: white; margin: 12px auto; -webkit-touch-callout: default; user-select: auto; }
.tools { margin-top: 10px; justify-content: space-around; gap: 4px; }
.station .tools a { color: var(--label); }
.tools button { padding: 9px 14px; border-radius: 10px; }
.names { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 24px 16px; margin: 26px 4px; }
.names button { position: relative; background: #fff1be; color: #56384a; box-shadow: 0 3px 6px #38223b22; padding: 18px 8px 12px; min-height: 76px; overflow-wrap: anywhere; rotate: -2deg; }
.names button:nth-child(even) { rotate: 2deg; background: #ffdeeb; }
.names button:nth-child(3n) { background: #d8f1ef; rotate: -1deg; }
.names button::before { content: ''; position: absolute; width: 44px; height: 15px; top: -7px; left: calc(50% - 22px); background: #c3b5e6ba; rotate: -5deg; }
.names button:hover { rotate: 0deg; box-shadow: 0 4px 9px #38223b44; }
html.dark .names button { filter: brightness(.85); }
.thanks dl { display: grid; grid-template-columns: auto 1fr; gap: 14px 20px; padding-top: 18px; border-top: 1px dashed var(--edge); }
.thanks dt { font-weight: bold; }
.thanks dd { margin: 0; }
@container (max-width: 735px) {
  .menu { --inset: 9px; column-gap: 8px; border-width: 8px; }
  .menu button { min-height: 60px; padding: 7px 4px; }
  .menu button::after { width: 84px; height: 84px; filter: blur(16px); }
  .gift-inner { flex-direction: column; gap: 3px; font-size: .84rem; }
}
@container (max-width: 510px) {
  .menu { grid-template-columns: repeat(3,minmax(0,1fr)); }
  .menu::before { content: ''; grid-row: 2 / 3; }
  .names { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .owners { display: flex; margin: 0 12px 16px; gap: 6px; }
  .payment { padding: 0 12px 16px; }
  .payment figure:not(.selected) { display: none; }
  .qr img { height: auto; max-height: 420px; }
  .power .action { width: 100%; text-align: center; }
  .thanks dl { display: block; }
  .thanks dd { margin-bottom: 12px; }
}
</style>
