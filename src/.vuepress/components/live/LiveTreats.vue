<template>
  <div class="tray">
    <div class="note">
      <span>{{ memory }}</span>
      <span>{{ action || routine }}</span>
    </div>
    <div class="gifts" role="group" aria-label="陪 neko 玩">
      <button v-for="gift in gifts" :key="gift.id" type="button"
        :disabled="busy" @click="give(gift.id)">
        <TreatPixel :name="gift.id" :size="32" />
        {{ gift.name }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from "vue";
import TreatPixel from "./TreatPixel.vue";

const props = defineProps<{ busy: boolean; days: number; streak: number; tick: number }>();
const emit = defineEmits<{ respond: [line: string, action: string] }>();
const gifts = [
  { id: "pudding", name: "焦糖布丁" },
  { id: "matcha", name: "抹茶冰淇淋" },
  { id: "blanket", name: "盖被子" },
] as const;
type Gift = typeof gifts[number]["id"];
type Snack = Exclude<Gift, "blanket">;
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
    const name = meal.snack === "pudding" ? "布丁" : "抹茶冰淇淋";
    return (age === 0 ? "今天收到的" : "还记得昨天的") + name;
  }
  if (props.streak > 1) return "连续见面 " + props.streak + " 天啦";
  return props.days ? "认识你的第 " + (props.days + 1) + " 天" : "初次见面喵";
});

function sync() {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    last.value = Number.isInteger(data?.day) && ["pudding", "matcha"].includes(data.snack)
      ? data : undefined;
  } catch { last.value = undefined; }
}
function changed(event: StorageEvent) {
  if (event.key === key || event.key === null) sync();
}
function give(id: Gift) {
  if (props.busy) return;
  const now = new Date();
  const day = localDay(now);
  const same = last.value?.snack === id;
  if (id === "blanket") {
    action.value = "把尾巴也塞进了被窝";
    reply.value = now.getHours() >= 22 || now.getHours() < 7
      ? "晚安喵。。。你也早点睡。" : "帮我看着点群，我眯五分钟。。。";
  } else {
    const full = same && last.value?.day === day;
    action.value = full ? "小心地把第二份收好" : id === "pudding" ? "舔掉了勺子上的焦糖" : "耳朵被冰得抖了一下";
    reply.value = full ? "还有一份？！这份留给你喵。"
      : same && last.value?.day === day - 1 ? "跟昨天一样的！你还记得呀喵。"
      : id === "pudding" ? "等一下。。。盖子上的焦糖也要！" : "好冰好冰。。。再来一口喵！";
    last.value = { day, snack: id };
    try { localStorage.setItem(key, JSON.stringify(last.value)); } catch { /* 本页仍可互动 */ }
  }
  emit("respond", reply.value, id);
  window.clearTimeout(timer);
  timer = window.setTimeout(() => { action.value = ""; }, 4800);
}
onMounted(() => {
  sync();
  window.addEventListener("storage", changed);
});
onBeforeUnmount(() => {
  window.clearTimeout(timer);
  window.removeEventListener("storage", changed);
});
</script>

<style scoped>
.tray { margin: 20px auto 0; max-width: 550px; text-align: center; }
.note, .gifts { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: .5rem; }
.note { font-size: .9rem; margin-bottom: 10px; }
.note span + span::before { content: "·"; margin-right: .5rem; }
.gifts button {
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
