<template>
  <div class="reader-prefs" data-miao-skip>
    <label>正文字号<select v-model="size"><option value="normal">默认</option><option value="large">大</option><option value="larger">特大</option></select></label>
    <label>行间距<select v-model="spacing"><option value="normal">标准</option><option value="loose">宽松</option></select></label>
    <label>装饰动效<select v-model="motion"><option value="auto">跟随系统</option><option value="quiet">精简</option></select></label>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
const size = ref('normal');
const spacing = ref('normal');
const motion = ref('auto');
const key = 'neko-reader';
onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '{}');
    if (['large','larger'].includes(saved.size)) size.value = saved.size;
    if (saved.spacing === 'loose') spacing.value = 'loose';
    if (saved.motion === 'quiet') motion.value = 'quiet';
  } catch { /* 禁用存储时仍可调整当前页。 */ }
});
watch([size, spacing, motion], ([size, spacing, motion]) => {
  const root = document.documentElement;
  Object.assign(root.dataset, { size, spacing, motion });
  window.dispatchEvent(new Event('neko-motion-change'));
  try { localStorage.setItem(key, JSON.stringify({size, spacing, motion})); } catch { /* 仅在当前页生效 */ }
});
</script>

<style scoped>
.reader-prefs { padding: 8px 0; border-top: 1px solid var(--neko-edge); }
.reader-prefs label { display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:42px; color:var(--neko-muted); font-size:.85rem; }
.reader-prefs select { font:inherit; color:var(--neko-ink); background:var(--neko-surface); border-radius:9px; border:1px solid var(--neko-edge); padding:6px; min-width:100px; }
</style>
