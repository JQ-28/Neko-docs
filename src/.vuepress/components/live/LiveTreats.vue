<template>
  <div class="tray">
    <div class="note">
      <span>{{ memory }}</span>
      <span>{{ action || routine }}</span>
    </div>
    <div class="choices">
      <div role="group" aria-label="道具分类">
        <button v-for="(label,i) in groups" :key="label" type="button"
          :aria-pressed="group === i" @click="group = i">{{ label }}</button>
      </div>
      <button v-if="cards.length > 1" type="button" class="recipient"
        :aria-label="'当前给' + recipient + '，点击换一只猫'" @click="nextCat">给 {{ recipient }}
        <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor"
          stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
          <path d="M1 4h13l-3-3M15 8H2l3 3"/>
        </svg>
      </button>
    </div>
    <div class="gifts" role="group" aria-label="陪 neko 玩">
      <button v-for="gift in gifts.slice(group*3, group*3+3)" :key="gift.id" type="button"
        :disabled="busy" @pointerdown="pick($event, gift.id)" @pointermove="move"
        @pointerup="drop" @pointercancel="cancel" @lostpointercapture="cancel"
        @contextmenu.prevent @click="clickGift($event, gift.id)">
        <TreatPixel :name="gift.id" :size="32" />
        {{ gift.name }}
      </button>
    </div>
    <div class="hint">{{ busy ? '猫猫正忙，等一下再送喵' : pointer?.moving ? '在卡片上松手，按 Esc 取消' : '点一下送给' + recipient + '，也可以直接拖到猫猫身上' }}</div>
    <Teleport to="body">
      <TreatPixel v-if="pointer?.moving" class="carried" :name="pointer.gift" :size="48"
        :style="{left: pointer.x+'px', top: pointer.y+'px'}"/>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, watch } from "vue";
import TreatPixel from "./TreatPixel.vue";

const props = defineProps<{ cards: { id: string; kind: string }[];
  hit: (x: number, y: number) => string;
  busy: boolean; days: number; streak: number; tick: number }>();
const emit = defineEmits<{ respond: [line: string, gift: Gift, target: string, follow: string];
  aim: [moving: boolean, target: string, x: number, y: number, wand: boolean] }>();
const groups = ["零食", "玩具", "休息"];
const group = ref(0);
const gifts = [
  { id: "pudding", name: "焦糖布丁" },
  { id: "matcha", name: "抹茶冰淇淋" },
  { id: "fish", name: "小鱼干" },
  { id: "mint", name: "猫薄荷" },
  { id: "wand", name: "逗猫棒" },
  { id: "box", name: "纸箱" },
  { id: "phones", name: "耳机" },
  { id: "coffee", name: "咖啡" },
  { id: "blanket", name: "盖被子" },
] as const;
type Gift = typeof gifts[number]["id"];
type Snack = "pudding" | "matcha" | "fish";
type Meal = { day: number; snack: Snack };
const key = "neko-live-last-snack";
const last = ref<Meal>();
const action = ref("");
const reply = ref("");
let timer = 0;

function localDay(now: Date) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}

const clock = computed(() => {
  void props.tick;
  return new Date();
});
const routine = computed(() => {
  const hour = clock.value.getHours();
  if (hour < 6 || hour >= 23) return "抱着枕头偷偷看群聊";
  if (hour < 10) return "刚睡醒，还在梳尾巴";
  if (hour < 14) return "翻菜单挑午饭";
  if (hour < 18) return "戴着耳机打音游";
  return "趴在桌上看大家聊天";
});
const memory = computed(() => {
  const meal = last.value;
  const age = meal && localDay(clock.value) - meal.day;
  if (meal && (age === 0 || age === 1)) {
    const name = meal.snack === "fish" ? "小鱼干" : meal.snack === "pudding" ? "布丁" : "抹茶冰淇淋";
    return (age === 0 ? "今天收到了" : "还记得昨天的") + name;
  }
  if (props.streak > 1) return "连续见面 " + props.streak + " 天啦";
  return props.days ? "认识你的第 " + (props.days + 1) + " 天" : "初次见面喵";
});

function sync() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    last.value = Number.isInteger(data?.day) && ["pudding", "matcha", "fish"].includes(data.snack)
      ? data : undefined;
  } catch { last.value = undefined; }
}
function changed(event: StorageEvent) {
  if (event.key === key || event.key === null) sync();
}
const selected = ref("");
const target = computed(() => props.cards.find(c => c.id === selected.value)
  ?? props.cards.find(c => c.kind === "neko") ?? props.cards[0]);
const recipient = computed(() => target.value?.kind === "online" ? "在线猫猫" : "neko");
function nextCat() {
  const index = props.cards.findIndex(c => c.id === target.value?.id);
  selected.value = props.cards[(index+1) % props.cards.length].id;
}

const pointer = ref<{ id: number; x: number; y: number; moving: boolean; gift: Gift }>();
let suppress = false;
function pick(e: PointerEvent, gift: Gift) {
  if (e.button || !e.isPrimary || pointer.value || props.busy) return;
  suppress = false;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  pointer.value = { id: e.pointerId, x: e.clientX, y: e.clientY, moving: false, gift };
}
function move(e: PointerEvent) {
  const p = pointer.value;
  if (!p || e.pointerId !== p.id) return;
  if (!p.moving && Math.hypot(e.clientX-p.x, e.clientY-p.y) < 7) return;
  p.moving = true;
  p.x = e.clientX;
  p.y = e.clientY;
  emit("aim", true, props.hit(p.x,p.y), p.x, p.y, p.gift === "wand");
}
function cancel() {
  if (!pointer.value) return;
  suppress = true;
  pointer.value = undefined;
  emit("aim", false, "", 0, 0, false);
}
function drop(e: PointerEvent) {
  const p = pointer.value;
  if (!p || e.pointerId !== p.id) return;
  cancel();
  if (props.busy) return;
  const to = p.moving ? props.hit(e.clientX,e.clientY) : target.value?.id;
  if (to) give(p.gift, to);
  else emit("respond", "我在这边喵。。。差一点！", p.gift, "", "");
}
function clickGift(e: MouseEvent, id: Gift) {
  if (!suppress || !e.detail) give(id, target.value?.id);
  suppress = false;
}
function escape(e: KeyboardEvent) { if (e.key === "Escape") cancel(); }
watch(() => props.busy, busy => { if (busy) cancel(); });

const scenes = {
  mint: ["兴奋得原地蹦了两下", "这包先别收走。。。我再闻一下！"],
  wand: ["盯住了羽毛", "抓到了！这次不许说我扑空喵。"],
  box: ["只露出一对耳朵", "这里没有猫，只有一箱空气。"],
  phones: ["跟着节拍点头", "左耳给你。副歌要来啦！"],
  coffee: ["一下子清醒了", "醒了醒了！谁把我的糖换成盐了？"],
};
function give(id: Gift, to: string) {
  const cat = props.cards.find(c => c.id === to);
  if (props.busy || !cat) return;
  let follow = "";
  const now = new Date();
  const day = localDay(now);
  const same = last.value?.snack === id;
  if (id !== "pudding" && id !== "matcha" && id !== "fish" && id !== "blanket") {
    [action.value, reply.value] = scenes[id];
  } else if (id === "blanket") {
    action.value = "把尾巴也塞进了被窝";
    reply.value = now.getHours() >= 22 || now.getHours() < 7
      ? "晚安喵。。。你也早点睡。" : "帮我看着点群，我眯五分钟。。。";
  } else {
    const full = same && last.value?.day === day;
    action.value = full ? "小心地把第二份收好" : id === "pudding" ? "舔掉了勺子上的焦糖" : "耳朵被冰得抖了一下";
    reply.value = full ? "还有一份？！这份留给你喵。"
      : same && last.value?.day === day - 1 ? "跟昨天一样的！你还记得呀喵。"
      : id === "pudding" ? "等一下。。。盖子上的焦糖也要！" : "好冰好冰。。。再来一口喵！";
    if (id === "fish") {
      action.value = "把小鱼干掰成了两半";
      reply.value = "这半截有尾巴，归我喵！";
      follow = "上次也是你挑的尾巴！";
    } else if (cat.kind === "online") {
      reply.value = id === "pudding" ? "给我的？那我先吃焦糖啦！" : "抹茶的！我先舔一口。。。";
      follow = id === "pudding" ? "等等！盖子留给我喵！" : "说好一口的，怎么少了一半？";
    }
    last.value = { day, snack: id };
    try { localStorage.setItem(key, JSON.stringify(last.value)); } catch { /* 本页仍可互动 */ }
  }
  emit("respond", reply.value, id, to, follow);
  window.clearTimeout(timer);
  timer = window.setTimeout(() => { action.value = ""; }, 4800);
}
onMounted(() => {
  sync();
  window.addEventListener("blur", cancel);
  window.addEventListener("keydown", escape);
  window.addEventListener("storage", changed);
});
onBeforeUnmount(() => {
  window.clearTimeout(timer);
  cancel();
  window.removeEventListener("keydown", escape);
  window.removeEventListener("blur", cancel);
  window.removeEventListener("storage", changed);
});
</script>

<style scoped>
.tray { margin: 20px auto 0; max-width: 550px; text-align: center; }
.note, .gifts { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: .5rem; }
.note { font-size: .9rem; margin-bottom: 10px; }
.note span + span::before { content: "·"; margin-right: .5rem; }
.choices { display: flex; justify-content: space-between; margin: 0 0 8px; align-items: center; }
.choices button { font: inherit; background: transparent; border: 0; color: inherit; padding: 8px; cursor: pointer; font-size: .9rem; }
.choices [aria-pressed=true] { box-shadow: inset 0 -2px var(--vp-c-accent, #096dd9); }
.choices [aria-pressed=true], .choices .recipient { color: var(--vp-c-accent, #096dd9); }
.hint { font-size: .8rem; margin-top: 9px; opacity: .8; }
.carried { position: fixed; pointer-events: none; z-index: 9999; transform: translate(-50%, -72%); filter: drop-shadow(0 3px 4px #39204144); }
.gifts { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); }
.gifts button {
  touch-action: none; user-select: none; -webkit-touch-callout: none;
  display: flex; align-items: center; justify-content: center; gap: 5px;
  min-height: 48px; padding: 5px 13px; font: inherit; color: inherit;
  background: linear-gradient(120deg, #ff9ed522, #7fb0ff22);
  border: 1px solid #9899cd52; border-radius: 16px;
  box-shadow: inset 0 1px #ffffff50; cursor: pointer;
}
.gifts button:enabled:hover, .gifts button:focus-visible { border-color: var(--vp-c-accent, #096dd9); }
.gifts button:disabled { opacity: .6; cursor: default; }
@media (max-width: 540px) {
  .gifts { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 6px; }
  .gifts button { flex-direction: column; font-size: .84rem; padding: 6px 0; }
  .note { font-size: .8rem; }
}
@media (prefers-reduced-motion: no-preference) {
  .gifts button:active svg { transform: translateY(-3px) rotate(-8deg); }
}
</style>
