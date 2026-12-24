<!--
From Uiverse.io by dylanharriscameron - https://uiverse.io/dylanharriscameron/stupid-mole-90
MIT License, Copyright (c) dylanharriscameron (Dylan)
From Uiverse.io by ali-sazzad - https://uiverse.io/ali-sazzad/plastic-shrimp-23
MIT License, Copyright (c) dylanharriscameron (Dylan), ali-sazzad (Sazzad ALI)
-->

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
        :data-motion="gift.motion"
        :style="{ '--treat-glow': gift.glow, '--treat-dur': gift.dur, '--treat-delay': gift.delay }"
        :disabled="busy" @pointerdown="pick($event, gift.id)" @pointermove="move"
        @pointerup="drop" @pointercancel="cancel" @lostpointercapture="cancel"
        @contextmenu.prevent @click="clickGift($event, gift.id)">
        <span class="gift-inner">
          <TreatPixel :name="gift.id" :size="32" />
          <span>{{ gift.name }}</span>
        </span>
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
const emit = defineEmits<{ respond: [line: string, gift: string, target: string, follow: string];
  aim: [moving: boolean, target: string, x: number, y: number, wand: boolean] }>();
const groups = ["零食", "玩具", "休息", "加餐", "陪伴"];
const group = ref(0);
// glow 是极光的物品本色（RGB 三元组）；motion / dur / delay 让每张卡的极光各演各的，
// 负延迟直接落在周期中段，三张卡并排时不会同频起步
const gifts = [
  { id: "pudding", name: "焦糖布丁", glow: "224, 150, 64", motion: "roam", dur: "6.2s", delay: "-0.4s" },
  { id: "matcha", name: "抹茶冰淇淋", glow: "126, 196, 98", motion: "breathe", dur: "5.4s", delay: "-1.9s" },
  { id: "fish", name: "小鱼干", glow: "244, 138, 76", motion: "drift", dur: "7.4s", delay: "-2.7s" },
  { id: "mint", name: "猫薄荷", glow: "64, 200, 168", motion: "breathe", dur: "6.3s", delay: "-0.8s" },
  { id: "wand", name: "逗猫棒", glow: "255, 122, 172", motion: "orbit", dur: "5.7s", delay: "-3.5s" },
  { id: "box", name: "纸箱", glow: "196, 148, 96", motion: "drift", dur: "6.9s", delay: "-1.1s" },
  { id: "phones", name: "耳机", glow: "112, 148, 255", motion: "orbit", dur: "6.6s", delay: "-0.5s" },
  { id: "coffee", name: "咖啡", glow: "156, 100, 62", motion: "breathe", dur: "7.8s", delay: "-3.1s" },
  { id: "blanket", name: "盖被子", glow: "152, 136, 236", motion: "drift", dur: "8.6s", delay: "-4.3s" },
  { id: "catStick", name: "一根猫条", glow: "255, 113, 148", motion: "drift", dur: "5.8s", delay: "-1.3s" },
  { id: "kibble", name: "一袋猫粮", glow: "84, 130, 199", motion: "roam", dur: "7.1s", delay: "-3.2s" },
  { id: "noodles", name: "一份夜宵", glow: "255, 195, 88", motion: "breathe", dur: "6.8s", delay: "-0.7s" },
  { id: "heart", name: "摸摸头", glow: "255, 154, 203", motion: "breathe", dur: "5.2s", delay: "-2.1s" },
  { id: "cola", name: "一瓶可乐", glow: "216, 53, 106", motion: "orbit", dur: "6.1s", delay: "-0.9s" },
  { id: "boba", name: "一杯奶茶", glow: "202, 141, 90", motion: "drift", dur: "7.6s", delay: "-4.2s" },
] as const;
type Gift = typeof gifts[number]["id"];
const memoryNames = {
  pudding: "布丁", matcha: "抹茶冰淇淋", fish: "小鱼干",
  catStick: "猫条", kibble: "猫粮", noodles: "夜宵", heart: "摸摸头", cola: "可乐", boba: "奶茶",
} satisfies Partial<Record<Gift, string>>;
type Meal = { day: number; snack: keyof typeof memoryNames };
const remembered = (id: unknown): id is Meal["snack"] =>
  typeof id === "string" && Object.hasOwn(memoryNames, id);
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
    const name = memoryNames[meal.snack];
    return (age === 0 ? "今天收到了" : "还记得昨天的") + name;
  }
  if (props.streak > 1) return "连续见面 " + props.streak + " 天啦";
  return props.days ? "认识你的第 " + (props.days + 1) + " 天" : "初次见面喵";
});

function sync() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    last.value = Number.isInteger(data?.day) && remembered(data.snack)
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
  if (p.gift === "wand" && p.moving) {
    if (to) {
      emit("respond", "扑到了！羽毛被我按住了喵！", "wandCatch", to, "我也要玩！");
    } else {
      emit("respond", "扑空啦！羽毛从爪尖溜走了，再来一次喵。", "wandMiss", target.value?.id ?? "", "");
    }
    return;
  }
  if (to) give(p.gift, to);
  else emit("respond", "我在这边喵。。。差一点！", p.gift, "", "");
}
function clickGift(e: MouseEvent, id: Gift) {
  if (!suppress || !e.detail) give(id, target.value?.id);
  suppress = false;
}
function escape(e: KeyboardEvent) { if (e.key === "Escape") cancel(); }
watch(() => props.busy, busy => { if (busy) cancel(); });

type Scene = [action: string, line: string, follow?: string, onlineLine?: string];
const scenes: Record<Gift, Scene[]> = {
  pudding: [
    ["先把焦糖舔干净了", "布丁还没吃，盖子已经被我舔亮了喵。"],
    ["小勺子挖了个圆圆的坑", "这口要慢慢吃，甜味要留久一点喵。"],
    ["抱着布丁不肯松爪", "你也想吃？那我分你一点点。。。真的只有一点喵。"],
  ],
  matcha: [
    ["耳朵被冰得抖了一下", "嘶——冰到鼻尖了！不过抹茶味好香喵。"],
    ["小心地舔了一小口", "先含一会儿再咽下去，凉凉的好舒服喵。"],
    ["把冰淇淋举高躲太阳", "快点吃，不然要化成抹茶牛奶了喵！"],
  ],
  fish: [
    ["把小鱼干掰成了两半", "这半截有尾巴，归我喵！", "上次也是你挑的尾巴！"],
    ["咔嚓咔嚓嚼得很认真", "听见没有？这是小鱼干在夸我喵。"],
    ["把小鱼干藏进爪子底下", "我没有藏起来，只是在替你保管喵。"],
  ],
  mint: [
    ["兴奋得原地蹦了两下", "这包先别收走。。。我再闻一下！"],
    ["鼻尖追着猫薄荷转了一圈", "刚才那片叶子是不是在动？我再确认一次喵。"],
    ["在地上滚了半圈", "我很冷静。。。只是地板刚好很舒服喵。"],
  ],
  wand: [
    ["盯住了羽毛", "抓到了！这次不许说我扑空喵。"],
    ["压低身子悄悄瞄准", "三、二、一——咦，羽毛怎么跑到那边了喵？"],
    ["扑出去又轻巧落地", "这次是我故意没抓住的，再来一次喵！"],
  ],
  box: [
    ["只露出一对耳朵", "这里没有猫，只有一箱空气。"],
    ["把纸箱转了一圈才钻进去", "尺寸刚刚好！尾巴先放外面也算进去喵。"],
    ["从纸箱另一边探出头", "咦？这个洞通到哪里？你也来看看喵。"],
  ],
  phones: [
    ["跟着节拍点头", "左耳给你。副歌要来啦！"],
    ["听到喜欢的地方竖起耳朵", "这段再放一次，我要记住节奏喵。"],
    ["轻轻晃着尾巴打拍子", "别告诉在线猫猫，我偷偷把音量调大了喵。"],
  ],
  coffee: [
    ["一下子清醒了", "醒了醒了！谁把我的糖换成盐了？"],
    ["闻了一下咖啡香", "闻起来像大人，喝起来还是给我牛奶喵。"],
    ["捧着杯子暖爪爪", "这杯先放一会儿，太烫了我可不逞强喵。"],
  ],
  blanket: [
    ["把尾巴也塞进了被窝", "晚安喵。。。你也早点睡。"],
    ["把被角压在爪子下面", "这个位置刚刚好，不许偷偷把被子拿走喵。"],
    ["缩成一团，只剩耳朵露在外面", "我只眯一小会儿。。。真的只是一小会儿喵。"],
  ],
  catStick: [
    ["舔了舔鼻尖", "再挤挤，袋角还藏着一口喵！", "胡子上也有一口哦。", "猫条一开，我就上线啦！"],
  ],
  kibble: [
    ["把小碗推了过来", "哗啦啦！是我最爱听的下饭曲喵。", "我的碗也到位啦！", "我来数猫粮！咔嚓。。。数到哪了？"],
  ],
  noodles: [
    ["给你摆好了筷子", "夜宵你吃，我陪你等面凉喵。", "小心烫嘴呀。", "你慢慢吃面，我在线陪你守夜。"],
  ],
  heart: [
    ["脑袋往掌心蹭了蹭", "呼噜噜。。。另一边耳朵也要喵。", "下一位是我！", "刚才掉线了一秒，舒服得闭眼啦。"],
  ],
  cola: [
    ["耳朵跟着气泡动了动", "可乐你喝，啵啵声归我听喵！", "嘘，又冒泡啦。", "你喝可乐，我数泡泡，谁先结束呀？"],
  ],
  boba: [
    ["把吸管递给了你", "奶茶给你，纸袋给我钻好不好喵？", "记得戳正中间！", "你喝奶茶，我盯着最后那颗珍珠！"],
  ],
};
const pickScene = (id: Gift): Scene => {
  const options = scenes[id];
  return options[Math.floor(Math.random() * options.length)] ?? options[0]!;
};
function give(id: Gift, to: string) {
  const cat = props.cards.find(c => c.id === to);
  if (props.busy || !cat) return;
  const now = new Date();
  const day = localDay(now);
  const [scene, line, extra, onlineLine] = pickScene(id);
  action.value = scene;
  reply.value = cat.kind === "online" && onlineLine ? onlineLine : line;
  let follow = extra ?? "";
  if (id === "blanket" && now.getHours() >= 7 && now.getHours() < 22) {
    reply.value = Math.random() < .5 ? "帮我看着点群，我眯五分钟。。。" : "白天也可以休息嘛，叫我吃饭再醒喵。";
  }
  if (id === "pudding" || id === "matcha" || id === "fish") {
    const same = last.value?.snack === id;
    if (same && last.value?.day === day) {
      action.value = "小心地把第二份收好";
      reply.value = Math.random() < .5 ? "还有一份？！这份留给你喵。" : "今天已经吃过一份啦。。。不过这口不许浪费喵。";
    } else if (same && last.value?.day === day - 1) {
      reply.value = Math.random() < .5 ? "跟昨天一样的！你还记得呀喵。" : "昨天也是这个味道。。。你很会挑喵。";
    }
    if (cat.kind === "online" && id !== "fish") {
      reply.value = id === "pudding" ? "给我的？那我先吃焦糖啦！" : "抹茶的！我先舔一口。。。";
      follow = id === "pudding" ? "等等！盖子留给我喵！" : "说好一口的，怎么少了一半？";
    }
  }
  if (remembered(id)) {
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
.choices { display: flex; flex-wrap: wrap; margin: 0 0 8px; align-items: center; }
.choices [role=group] { display: grid; grid-template-columns: repeat(5, 1fr); }
.choices .recipient { margin-left: auto; }
/* 分类与收件人是纯文字按钮，不带底卡 */
.choices button {
  font: inherit;
  padding: 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  box-shadow: none;
  cursor: pointer;
  font-size: .9rem;
  transition: color .2s ease;
}
.choices button:enabled:hover { color: var(--vp-c-accent, #096dd9); }
.choices button:focus-visible {
  outline: 2px solid var(--vp-c-accent, #096dd9);
  outline-offset: 2px;
}
.choices [aria-pressed=true] { box-shadow: inset 0 -2px var(--vp-c-accent, #096dd9); }
.choices [aria-pressed=true], .choices .recipient { color: var(--vp-c-accent, #096dd9); }
.hint { font-size: .8rem; margin-top: 9px; opacity: .8; }
.carried { position: fixed; pointer-events: none; z-index: 9999; transform: translate(-50%, -72%); filter: drop-shadow(0 3px 4px #39204144); }
.gifts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px 14px; }
/* 道具卡：外框沿用 Neko 卡片的实心白底 / 18px 圆角 / 主题色柔影，去掉玻璃质感；
   内嵌面板保留物品本色极光（Uiverse plastic-shrimp-23 的层叠结构） */
.gifts button {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  touch-action: none; user-select: none; -webkit-touch-callout: none;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  min-height: 66px; padding: 9px 12px; font: inherit; color: #303757;
  background: #ffffff;
  border: 1px solid rgba(255, 255, 255, .75);
  border-radius: 18px;
  box-shadow:
    0 8px 20px color-mix(in srgb, var(--vp-c-accent, #096dd9) 10%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, .8);
  cursor: pointer;
  transition: transform .3s var(--ease-out, ease), box-shadow .45s ease, border-color .3s ease;
}
.gifts button::before {
  content: "";
  position: absolute;
  inset: 5px;
  z-index: 2;
  border-radius: 13px;
  background: linear-gradient(145deg, rgba(255, 255, 255, .88), rgba(255, 255, 255, .58));
  border: 1px solid rgba(255, 255, 255, .7);
  pointer-events: none;
}
.gifts button::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 104px;
  height: 104px;
  border-radius: 50%;
  filter: blur(20px);
  z-index: 1;
  background: radial-gradient(
    circle,
    rgba(var(--treat-glow, 255, 158, 213), .85),
    rgba(var(--treat-glow, 255, 158, 213), .4),
    transparent
  );
  opacity: .9;
  transform: translate(-50%, -50%);
  animation: treat-aurora-roam var(--treat-dur, 6.5s) ease-in-out var(--treat-delay, 0s) infinite;
  pointer-events: none;
}
/* 四套极光走位：漫游 / 呼吸 / 横向漂移 / 绕圈，每张卡按物品气质各取一套 */
.gifts button[data-motion="roam"]::after { animation-name: treat-aurora-roam; }
.gifts button[data-motion="breathe"]::after {
  animation-name: treat-aurora-breathe;
  width: 92px; height: 92px;
}
.gifts button[data-motion="drift"]::after {
  animation-name: treat-aurora-drift;
  width: 112px; height: 112px;
}
.gifts button[data-motion="orbit"]::after {
  animation-name: treat-aurora-orbit;
  width: 96px; height: 96px;
}
@keyframes treat-aurora-roam {
  0% { transform: translate(-62%, -58%) scale(1); opacity: .85; }
  22% { transform: translate(16%, -46%) scale(1.18); opacity: .95; }
  41% { transform: translate(24%, 12%) scale(.96); opacity: .8; }
  63% { transform: translate(-28%, 24%) scale(1.12); opacity: 1; }
  82% { transform: translate(-52%, -20%) scale(1.04); opacity: .88; }
  100% { transform: translate(-62%, -58%) scale(1); opacity: .85; }
}
@keyframes treat-aurora-breathe {
  0%, 100% { transform: translate(-52%, -50%) scale(.88); opacity: .68; }
  35% { transform: translate(-42%, -56%) scale(1.24); opacity: .95; }
  58% { transform: translate(-56%, -44%) scale(1.02); opacity: .8; }
  78% { transform: translate(-46%, -50%) scale(1.14); opacity: .92; }
}
@keyframes treat-aurora-drift {
  0% { transform: translate(-74%, -46%) scale(1.06); opacity: .82; }
  28% { transform: translate(-22%, -64%) scale(.94); opacity: .95; }
  52% { transform: translate(22%, -38%) scale(1.2); opacity: .86; }
  76% { transform: translate(-26%, -56%) scale(1.02); opacity: .98; }
  100% { transform: translate(-74%, -46%) scale(1.06); opacity: .82; }
}
@keyframes treat-aurora-orbit {
  0% { transform: translate(-50%, -92%) scale(1); opacity: .88; }
  25% { transform: translate(6%, -50%) scale(1.16); opacity: .96; }
  50% { transform: translate(-50%, -8%) scale(.94); opacity: .8; }
  75% { transform: translate(-106%, -50%) scale(1.12); opacity: .94; }
  100% { transform: translate(-50%, -92%) scale(1); opacity: .88; }
}
.gift-inner {
  position: relative;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  line-height: 1.2;
}
.gifts button svg {
  position: relative;
  z-index: 3;
  flex: none;
}
.gifts button:enabled:hover, .gifts button:focus-visible {
  transform: translateY(-2px) scale(1.03);
  border-color: rgba(255, 255, 255, .9);
  box-shadow:
    0 15px 40px color-mix(in srgb, var(--vp-c-accent, #096dd9) 18%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, .8);
}
.gifts button:enabled:active { transform: translateY(0) scale(.97); }
.gifts button:focus-visible {
  outline: 2px solid var(--vp-c-accent, #096dd9);
  outline-offset: 3px;
}
.gifts button:disabled { opacity: .6; cursor: default; }
html.dark .gifts button {
  color: #e8ecf8;
  background: rgba(30, 34, 42, .86);
  border-color: rgba(255, 255, 255, .08);
  box-shadow:
    0 8px 20px rgba(0, 0, 0, .34),
    inset 0 1px 0 rgba(255, 255, 255, .05);
}
html.dark .gifts button::before {
  background: linear-gradient(145deg, rgba(44, 49, 60, .82), rgba(30, 34, 42, .5));
  border-color: rgba(255, 255, 255, .06);
}
html.dark .gifts button:enabled:hover,
html.dark .gifts button:focus-visible {
  border-color: rgba(255, 255, 255, .18);
  box-shadow:
    0 15px 40px rgba(0, 0, 0, .5),
    inset 0 1px 0 rgba(255, 255, 255, .08);
}
@media (prefers-reduced-motion: reduce) {
  .gifts button { transition: none; }
  .gifts button::after { animation: none; transform: translate(-50%, -50%); }
  .gifts button:enabled:hover, .gifts button:focus-visible,
  .gifts button:enabled:active { transform: none; }
}
@media (max-width: 540px) {
  .choices [role=group] { width: 100%; }
  .choices button { padding-inline: 3px; }
  .gifts { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 8px; }
  .gifts button { min-height: 60px; padding: 7px 4px; font-size: .84rem; }
  .gifts button[data-motion]::after { width: 84px; height: 84px; filter: blur(16px); }
  .gift-inner { flex-direction: column; gap: 3px; }
  .note { font-size: .8rem; }
}
</style>
