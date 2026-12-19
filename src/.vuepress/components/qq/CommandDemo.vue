<template>
  <section class="command-demo" aria-label="群聊演示" data-miao-skip>
    <span id="command-demo" aria-hidden="true"></span>
    <div class="demo-options" role="group" aria-label="选择示例">
      <button v-for="(scene, i) in examples" :key="scene.title" type="button" :aria-pressed="selected === i" @click="play(i)">{{ scene.title }}</button>
    </div>
    <QQChat :title="title">
      <div ref="log" role="log" aria-label="示例消息" aria-live="polite">
        <TransitionGroup name="neko-msg">
          <QQMessage
            v-for="(line, i) in lines.slice(0, shown)"
            :key="`${run}-${i}`"
            :style="{ '--i': i }"
            :align="i % 2 ? 'left' : 'right'"
            :avatar="avatars[i % 2]"
            :time="`+${i * interval / 1000} 秒`"
          >
            <div>{{ line }}</div>
          </QQMessage>
          <QQMessage
            v-if="shown < lines.length"
            :key="`${run}-typing-${shown}`"
            class="typing"
            :style="{ '--i': shown }"
            :align="shown % 2 ? 'left' : 'right'"
            :avatar="avatars[shown % 2]"
            typing
          />
        </TransitionGroup>
      </div>
      <template #composer>
        <input class="qq-input" readonly aria-label="示例指令" :value="lines[0]" @keydown.enter="play(selected)" />
        <button type="button" class="qq-send-button chat-send" @click="play(selected)">重播</button>
      </template>
    </QQChat>
    <p>仅作演示，不会发送到 QQ。{{ examples[selected].note }}</p>
  </section>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import type { Scene } from './demo-scenes';
import QQChat from './QQChat.vue';
import QQMessage from './QQMessage.vue';

const props = defineProps<{ title: string; examples: Scene[] }>();
const avatars = ['/assets/image/neko11.jpg', '/assets/image/neko.webp'];
const interval = 620;
const log = ref<HTMLElement | null>(null);
const selected = ref(0);
const lines = ref<string[]>([]);
const shown = ref(0);
const run = ref(0);
let timer = 0;

function play(index: number, initial = false) {
  window.clearTimeout(timer);
  selected.value = index;
  run.value++;
  lines.value = props.examples[index].lines();
  const instant = initial || document.documentElement.dataset.motion === 'quiet' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  shown.value = instant ? lines.value.length : 1;
  nextTick(() => {
    const chat = log.value?.parentElement;
    if (chat) chat.scrollTop = 0;
  });
  function advance() {
    if (shown.value === lines.value.length) return;
    timer = window.setTimeout(() => {
      shown.value++;
      nextTick(() => {
        const chat = log.value?.parentElement;
        if (chat) chat.scrollTop = chat.scrollHeight;
      });
      advance();
    }, interval);
  }
  advance();
}
onMounted(() => play(0, true));
onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<style scoped>
.command-demo { position: relative; max-width: 600px; margin: 24px auto; }
/* 主题路由按锚点的绝对位置滚动，给固定导航和移动目录留出空间。 */
#command-demo { position: absolute; top: calc(-1 * var(--navbar-height, 60px) - 56px); }
.demo-options { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
.demo-options button {
  min-height: 44px;
  padding: 6px 12px;
  border: 1px solid var(--neko-edge);
  background: var(--neko-card);
  font: 550 .875rem var(--neko-body);
  color: var(--neko-muted);
  border-radius: 12px;
  cursor: pointer;
}
.demo-options button:hover { color: var(--neko-focus); }
.demo-options button[aria-pressed=true] {
  background: var(--neko-wash);
  color: var(--neko-focus);
  border-color: currentColor;
}
.command-demo p { color: var(--neko-muted); font-size: .85rem; margin: 12px 0; }

/* 与「问问 neko」聊天窗口一致：窗口弹入、消息上浮、头像弹出和错峰离场 */
.command-demo :deep(.qq-chat-interface) {
  animation: demo-modal-pop 0.28s var(--ease-out) both;
}

.command-demo :deep(.qq-message) {
  animation: demo-msg-in 0.18s var(--ease-out) both;
}

.command-demo :deep(.qq-message.left) {
  animation-delay: 0.25s;
}

.command-demo :deep(.qq-message.typing) {
  animation: none;
}

.command-demo :deep(.qq-avatar) {
  animation: demo-avatar-pop 0.25s var(--ease-out) both;
}

.command-demo :deep(.neko-msg-leave-active) {
  animation: none;
  transition:
    opacity 0.22s var(--ease-out),
    transform 0.22s var(--ease-out);
  transition-delay: calc(var(--i, 0) * 26ms);
}

.command-demo :deep(.neko-msg-leave-to) {
  opacity: 0;
  transform: translateY(-6px) scale(0.9);
}

@keyframes demo-modal-pop {
  0% {
    opacity: 0;
    transform: scale(0.92) translateY(10px);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes demo-msg-in {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.96);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes demo-avatar-pop {
  0% {
    transform: scale(0.5);
  }

  to {
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .command-demo :deep(.qq-chat-interface),
  .command-demo :deep(.qq-message),
  .command-demo :deep(.qq-avatar) {
    animation: none;
  }

  .command-demo :deep(.neko-msg-leave-active) {
    transition: none;
  }
}
</style>
