<template>
  <component :is="inline ? 'div' : QQMessage" v-bind="inline ? {} : { align, avatar }">
    <div class="qq-image-container" :class="state" :aria-busy="state === 'loading'">
      <img
        v-if="state !== 'failed'"
        :key="src"
        ref="imageEl"
        :src="src"
        :alt="alt"
        :loading="inline ? 'lazy' : 'eager'"
        class="qq-chat-image"
        @load="state = 'loaded'"
        @error="state = 'failed'"
      />
      <div v-else class="chat-image-error" role="status">
        <span>{{ alt }}加载失败</span>
        <button type="button" @click="state = 'loading'">重新加载</button>
      </div>
    </div>
  </component>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import QQMessage from './QQMessage.vue'

const props = defineProps({
  inline: Boolean,
  align: {
    type: String,
    default: 'left',
    validator: (value) => ['left', 'right'].includes(value)
  },
  avatar: {
    type: String,
    default: '/assets/icon/robot.svg'
  },
  src: {
    type: String,
    required: true
  },
  alt: {
    type: String,
    default: '图片'
  }
})

const imageEl = ref(null)
const state = ref('loading')

watch(() => props.src, () => { state.value = 'loading' })

// 缓存命中和失败均可能在挂载前触发 complete。
onMounted(() => {
  const image = imageEl.value
  if (image?.complete) state.value = image.naturalWidth ? 'loaded' : 'failed'
})
</script>
