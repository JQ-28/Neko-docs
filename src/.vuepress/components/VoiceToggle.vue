<template>
  <div class="vp-voice-mode">
    <label class="vp-voice-mode-title" for="voice-mode-switch">卡片说话声</label>
    <button
      id="voice-mode-switch"
      type="button"
      class="vp-voice-mode-switch"
      :aria-pressed="isVoiceOn"
      :aria-label="switchLabel"
      :title="switchLabel"
      @click="toggleVoice"
    >
      <svg
        class="voice-ico voice-ico--off"
        :class="{ show: !isVoiceOn }"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
        <path d="m16 9 5 6M21 9l-5 6" />
      </svg>
      <svg
        class="voice-ico voice-ico--on"
        :class="{ show: isVoiceOn }"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" />
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
        <path d="M18.5 5.5a9 9 0 0 1 0 13" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { isVoiceOn, toggleVoice } from "./live/live-voice";

const switchLabel = computed(() =>
  isVoiceOn.value ? "卡片说话声已开启，点击关闭" : "开启卡片说话声"
);
</script>

<style scoped>
.vp-voice-mode {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.25rem 0;
}

.vp-voice-mode-title {
  margin: 0;
  padding: 0 0.25rem;
  color: var(--vp-c-text-subtle);
  font-weight: 600;
  font-size: 0.75rem;
  line-height: 2;
}

.vp-voice-mode-switch {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 1.9rem;
  height: 1.9rem;
  padding: 0;
  border: 1px solid var(--vp-c-gutter);
  border-radius: 50%;
  background: transparent;
  color: var(--vp-c-text-mute);
  cursor: pointer;
  transition: color 0.2s, background 0.2s, border-color 0.2s, transform 0.15s var(--ease-out);
}

.voice-ico {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 1em;
  height: 1em;
  font-size: 1.15rem;
  opacity: 0;
  transform: scale(0.8);
  transition: opacity 0.2s var(--ease-out, ease-out), transform 0.2s var(--ease-out, ease-out);
}

.voice-ico.show {
  opacity: 1;
  transform: scale(1);
}

.vp-voice-mode-switch[aria-pressed="true"] {
  border-color: var(--vp-c-accent);
  background: var(--vp-c-accent-soft);
  color: var(--vp-c-accent);
}

@media (hover: hover) and (pointer: fine) {
  .vp-voice-mode-switch:hover {
    transform: scale(1.06);
  }
}

/* 移动端：触控区放大，图标同步变大 */
@media (max-width: 719px) {
  .vp-voice-mode-switch {
    width: 2.4rem;
    height: 2.4rem;
    flex: none;
  }

  .voice-ico {
    font-size: 1.3rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .vp-voice-mode-switch,
  .voice-ico {
    transition: none;
  }

  .voice-ico,
  .voice-ico.show {
    transform: none;
  }
}
</style>
