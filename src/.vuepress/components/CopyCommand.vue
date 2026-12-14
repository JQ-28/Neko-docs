<template>
  <div class="command-copy-card" data-miao-skip>
    <span class="copy-label"><TreatPixel name="fish" :size="24" />{{ template ? '指令模板' : '常用指令' }}</span>
    <code class="command-copy-text">{{ command }}</code>
    <button type="button" class="command-copy-btn" :aria-label="`复制${template ? '模板' : '指令'} ${command}`" @click="copy">
      {{ template ? '复制模板' : '复制' }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import TreatPixel from "./live/TreatPixel.vue";
import { copyText, showTip } from "./shared/copy-utils";

const props = defineProps<{ command: string }>();
const template = computed(() => /<[^>]+>|\[emoji\]/i.test(props.command));

function copy(): void {
  const message = template.value ? "模板已复制，请替换参数再发送" : "指令已复制";
  copyText(props.command).then(() => showTip(message)).catch(() => showTip("复制失败"));
}
</script>

<style scoped>
.command-copy-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px 10px 16px;
  margin: 16px 0 24px;
  border-radius: var(--neko-radius);
  background: var(--neko-wash);
  border: 1px solid var(--neko-edge);
  box-shadow: var(--neko-lift);
  font-size: 0.875rem;
  color: var(--neko-muted);
}
.copy-label { display: inline-flex; align-items: center; gap: 8px; font-weight: 500; }
.command-copy-card .command-copy-text {
  background: none;
  padding: 0;
  flex: 1;
  min-width: 0;
  font: 600 1rem/1.6 var(--neko-mono);
  color: var(--vp-c-text);
  overflow-wrap: anywhere;
}
.command-copy-btn {
  flex: none;
  min-height: 44px;
  padding: 0 16px;
  border: 0;
  border-radius: 10px;
  background: var(--neko-focus);
  color: var(--vp-c-bg);
  font: 600 0.875rem var(--neko-body);
  cursor: pointer;
  transition: box-shadow var(--neko-fast) var(--ease-out);
}
.command-copy-btn:hover { box-shadow: 0 0 0 3px color-mix(in srgb, var(--vp-c-accent) 22%, transparent); }
@media (max-width: 420px) {
  .command-copy-card { display: grid; grid-template-columns: 1fr auto; gap: 2px 10px; }
  .command-copy-text { margin-left: 32px; }
  .command-copy-btn { grid-area: 1 / 2 / 3; }
}
</style>
