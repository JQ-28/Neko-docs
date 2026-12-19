<template>
  <HopeLayout>
    <template #contentBefore>
      <CommandDemo v-if="examples" :key="data.path" :examples="examples" :title="data.title" />
    </template>
  </HopeLayout>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { usePageData } from "vuepress/client";
import { Layout as HopeLayout } from "vuepress-theme-hope/client";
import CommandDemo from "../components/qq/CommandDemo.vue";
import { examplesFor } from "../components/qq/demo-scenes";

const data = usePageData();
const examples = computed(() => examplesFor(data.value.path));
</script>
