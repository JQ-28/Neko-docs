<template>
  <div :class="['qq-message', 'chat-row', align]">
    <div
      v-if="align !== 'mid'"
      class="qq-avatar chat-avatar"
      aria-hidden="true"
      :style="{ backgroundImage: avatarBackground }"
    ></div>
    <div :class="['qq-text', 'chat-bubble', { 'chat-typing': typing }]">
      <span v-if="typing" role="status">正在输入<span class="chat-dots" aria-hidden="true"><i></i><i></i><i></i></span></span>
      <slot v-else></slot>
    </div>
    <span v-if="align !== 'mid' && !typing" class="chat-stamp" :class="{ 'sample-time': !time }">{{ time }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  time: String,
  typing: Boolean,
  align: {
    type: String,
    default: 'left',
    validator: (value) => ['left', 'right', 'mid'].includes(value)
  },
  avatar: {
    type: String,
    default: '/assets/icon/robot.svg'
  }
})

const avatarBackground = computed(() => {
  const url = props.avatar.replace(/^http:\/\/q2\.qlogo\.cn\//, 'https://q2.qlogo.cn/')
  return `url("${url}"), var(--chat-avatar)`
})
</script>

