<template>
  <HopeLayout>
    <template #contentBefore>
      <CopyCommand v-if="command" :command="command" />
      <CommandDemo v-if="examples" :key="data.path" :examples="examples" :title="data.title" />
    </template>
  </HopeLayout>
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from "vue";
import { useFrontmatter, usePageData } from "vuepress/client";
import CommandDemo from "../components/qq/CommandDemo.vue";
import { examplesFor } from '../components/qq/demo-scenes';
import { Layout as HopeLayout } from "vuepress-theme-hope/client";
import CopyCommand from "../components/CopyCommand.vue";

const data = usePageData();
const examples = computed(() => examplesFor(data.value.path));
const page = useFrontmatter<{ command?: string; commandMain?: string }>();
const command = computed(() => page.value.commandMain || page.value.command);
onMounted(() => {
  watch(() => data.value.path, path => {
    if (!command.value || !path.startsWith('/zhiling/')) return;
    const key = 'neko-visited-commands';
    const link = path.replace(/\.html$/, '');
    try {
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      const old = Array.isArray(list) ? list.filter(v => typeof v === 'string' && v !== link) : [];
      localStorage.setItem(key, JSON.stringify([link, ...old].slice(0, 12)));
    } catch { /* 不允许本地存储时仍可浏览。 */ }
  }, { immediate: true });
});
</script>
