<template>
  <div :class="['qq-message', align]">
    <div v-if="align === 'left'" class="qq-avatar" :style="{ backgroundImage: `url(${avatar})` }"></div>
    <div class="qq-text">
      <span v-if="typing" class="qq-typing" role="status" aria-label="正在输入">
        <i></i><i></i><i></i>
      </span>
      <slot v-else></slot>
    </div>
    <div v-if="align === 'right'" class="qq-avatar" :style="{ backgroundImage: `url(${avatar})` }"></div>
  </div>
</template>

<script setup>
defineProps({
  typing: Boolean,
  time: String,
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
</script>

<style scoped>
.qq-typing {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 1.2em;
}

.qq-typing i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.45;
  animation: qq-typing-bounce 1s ease-in-out infinite;
}

.qq-typing i:nth-child(2) {
  animation-delay: 0.15s;
}

.qq-typing i:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes qq-typing-bounce {
  0%,
  60%,
  100% {
    opacity: 0.35;
    transform: translateY(0);
  }

  30% {
    opacity: 0.9;
    transform: translateY(-4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .qq-typing i {
    animation: none;
  }
}
</style>

