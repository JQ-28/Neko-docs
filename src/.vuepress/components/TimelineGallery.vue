<template>
  <article ref="root" class="timeline-item" :data-year="year" :data-date="date">
    <div class="timeline-marker" aria-hidden="true"><span class="timeline-dot"></span></div>
    <div class="timeline-content">
      <time class="timeline-date">{{ date }}</time>
      <div class="timeline-images"><slot /></div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

const props = defineProps<{ date: string; tags?: string }>();
const year = computed(() => props.date.slice(0, 4));
const root = ref<HTMLElement | null>(null);

function labelsFor(image: HTMLImageElement): string[] {
  return (image.dataset.tags ?? props.tags ?? '未标注')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => `#${tag}`);
}

onMounted(() => {
  const container = root.value?.querySelector('.timeline-images');
  if (!container) return;

  const images = Array.from(container.querySelectorAll<HTMLImageElement>('img'))
    .filter((image) => !image.closest('.gallery-emotes'));
  const notes = Array.from(container.querySelectorAll<HTMLElement>(':scope > p'));
  if (!images.length) return;

  const perImage = notes.length === images.length;
  images.forEach((image, index) => {
    image.loading = 'lazy';
    image.decoding = 'async';
    const note = notes[perImage ? index : 0] ?? document.createElement('p');
    if (!notes.length) note.textContent = '创作方式未标注，来源未记录。';
    const wrapper = document.createElement('div');
    wrapper.className = 'timeline-image';
    wrapper.setAttribute('data-gallery-image', '');
    if (!image.complete) wrapper.classList.add('is-image-pending');
    image.parentNode?.insertBefore(wrapper, image);
    wrapper.appendChild(image);

    const showImage = (): void => {
      wrapper.classList.remove('is-image-pending');
    };
    const imageFailed = (): void => {
      wrapper.classList.remove('is-image-pending');
      wrapper.classList.add('is-image-error');
    };
    image.addEventListener('load', showImage, { once: true });
    image.addEventListener('error', imageFailed, { once: true });
    if (image.complete && !image.naturalWidth) imageFailed();

    const overlay = document.createElement('div');
    overlay.className = 'image-meta';
    overlay.setAttribute('role', 'group');
    overlay.setAttribute('data-gallery-meta', '');
    overlay.setAttribute('aria-label', `${image.alt || props.date} 的创作说明`);

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'image-tags';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', `查看 ${image.alt || props.date} 的创作说明`);
    labelsFor(image).forEach((label) => {
      const tag = document.createElement('span');
      tag.className = 'image-tag';
      tag.textContent = label;
      toggle.appendChild(tag);
    });

    const details = document.createElement('div');
    details.className = 'image-details';
    details.appendChild(note.cloneNode(true));
    toggle.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const expanded = !wrapper.classList.contains('is-open');
      wrapper.classList.toggle('is-open', expanded);
      wrapper.classList.toggle('is-dismissed', !expanded);
      toggle.setAttribute('aria-expanded', String(expanded));
    });
    wrapper.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch') return;
      wrapper.classList.remove('is-open', 'is-dismissed');
      toggle.setAttribute('aria-expanded', 'false');
    });
    overlay.append(toggle, details);
    wrapper.appendChild(overlay);
  });

  notes.forEach((note) => note.remove());
});

</script>

<style scoped>
.timeline-item {
  position: relative;
  display: flex;
  min-width: 0;
  align-items: flex-start;
  gap: 11px;
}

.timeline-marker {
  display: flex;
  flex: none;
  justify-content: center;
  width: 13px;
  min-height: 30px;
  padding-top: 7px;
}

.timeline-dot {
  position: relative;
  z-index: 1;
  width: 10px;
  height: 10px;
  border: 2px solid color-mix(in srgb, #bd8ce8 58%, var(--neko-card, #fff));
  border-radius: 50%;
  background: var(--neko-card, #fff);
  box-shadow: 0 0 0 3px color-mix(in srgb, #bd8ce8 13%, transparent);
}

.timeline-content {
  flex: 1;
  min-width: 0;
  overflow: visible;
  border: 1px solid var(--neko-edge, #dfe3f1);
  border-radius: 15px;
  background: var(--neko-card, #fff);
  box-shadow: var(--neko-lift, 0 4px 16px #4646900b);
}

.timeline-date {
  display: block;
  padding: 10px 13px 8px;
  color: var(--neko-ink, #303757);
  font-size: 0.95rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.timeline-images {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 8px;
  padding: 0 9px 11px;
}

.timeline-images :deep(.timeline-image) {
  position: relative;
  flex: 0 1 auto;
  min-width: 0;
  max-width: 100%;
  overflow: visible;
  border: 1px solid color-mix(in srgb, var(--neko-edge, #dfe3f1) 72%, transparent);
  border-radius: 9px;
  isolation: isolate;
  background: color-mix(in srgb, var(--neko-surface, #f5f8fe) 60%, transparent);
}

.timeline-images :deep(.timeline-image.is-image-pending),
.timeline-images :deep(.timeline-image.is-image-error) {
  width: min(100%, 256px);
  aspect-ratio: 4 / 3;
  background: color-mix(in srgb, var(--neko-surface, #f5f8fe) 86%, #bd8ce8 14%);
}

.timeline-images :deep(.timeline-image.is-image-pending img),
.timeline-images :deep(.timeline-image.is-image-pending .image-meta),
.timeline-images :deep(.timeline-image.is-image-error img) {
  visibility: hidden;
}

.timeline-images :deep(.timeline-image.is-image-error::after) {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: var(--neko-ink, #5b6078);
  content: "图片暂时无法加载";
  font-size: 0.8rem;
}

.timeline-images :deep(img) {
  display: block;
  border-radius: 8px;
  width: auto;
  max-width: 100%;
  max-height: 360px;
  height: auto;
  object-fit: contain;
  cursor: zoom-in;
  transition: filter 180ms ease;
}

.timeline-images :deep(.image-meta) {
  position: absolute;
  right: 7px;
  bottom: 7px;
  z-index: 2;
  display: flex;
  flex-direction: column-reverse;
  width: max-content;
  max-width: 100%;
  align-items: flex-end;
  gap: 6px;
}

.timeline-images :deep(.image-tags) {
  display: flex;
  max-width: 100%;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px;
  padding: 4px;
  border: 1px solid rgba(255, 255, 255, 0.68);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.68);
  box-shadow: 0 2px 10px rgba(35, 40, 70, 0.12);
  color: #41445b;
  font: inherit;
  font-size: 0.68rem;
  line-height: 1.2;
  -webkit-backdrop-filter: blur(12px) saturate(1.35);
  backdrop-filter: blur(12px) saturate(1.35);
  cursor: pointer;
}

.timeline-images :deep(.image-tags[aria-expanded="true"]) {
  border-color: rgba(126, 91, 176, 0.55);
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 0 0 2px rgba(159, 122, 211, 0.22), 0 3px 12px rgba(35, 40, 70, 0.16);
}

.timeline-images :deep(.image-tag) {
  padding: 3px 6px;
  border: 1px solid rgba(255, 255, 255, 0.58);
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.78);
  white-space: nowrap;
}

.timeline-images :deep(.image-tags:focus-visible) {
  outline: 2px solid #7355a6;
  outline-offset: 2px;
}

.timeline-images :deep(.image-details) {
  display: none;
  box-sizing: border-box;
  width: min(320px, 100%);
  max-height: none;
  overflow: visible;
  overflow-wrap: anywhere;
  padding: 9px 11px;
  border: 1px solid rgba(255, 255, 255, 0.72);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.86);
  box-shadow: 0 6px 22px rgba(24, 27, 48, 0.2);
  color: #303247;
  font-size: 0.8rem;
  line-height: 1.55;
  text-align: left;
  -webkit-backdrop-filter: blur(16px) saturate(1.35);
  backdrop-filter: blur(16px) saturate(1.35);
}

.timeline-images :deep(.image-details p) { margin: 0; }
.timeline-images :deep(.image-details a) { color: #61499a; text-underline-offset: 2px; }

@media (hover: hover) and (pointer: fine) {
  .timeline-images :deep(.image-meta:hover .image-details),
  .timeline-images :deep(.image-tags:focus-visible ~ .image-details) { display: block; }
}

.timeline-images :deep(.timeline-image:hover),
.timeline-images :deep(.timeline-image.is-open) { z-index: 5; }
.timeline-images :deep(.timeline-image.is-open .image-details) { display: block; }
.timeline-images :deep(.timeline-image.is-dismissed .image-details) { display: none !important; }

:global(html.dark) .timeline-images :deep(.image-tags) {
  border-color: rgba(255, 255, 255, 0.24);
  background: rgba(38, 39, 53, 0.72);
  color: #f4f1ff;
}

:global(html.dark) .timeline-images :deep(.image-tag) {
  border-color: rgba(255, 255, 255, 0.16);
  background: rgba(70, 69, 91, 0.72);
}

:global(html.dark) .timeline-images :deep(.image-details) {
  border-color: rgba(255, 255, 255, 0.2);
  background: rgba(37, 38, 51, 0.92);
  color: #f1efff;
}

:global(html.dark) .timeline-images :deep(.image-details a) { color: #c6abff; }

@media (max-width: 480px) {
  .timeline-content { border-radius: 12px; }
  .timeline-date { padding: 8px 10px 7px; font-size: 0.9rem; }
  .timeline-images { gap: 6px; padding: 0 7px 9px; }
  .timeline-images :deep(img) { max-height: 280px; }
  .timeline-images :deep(.image-meta) { right: 5px; bottom: 5px; width: 100%; max-width: 100%; gap: 4px; }
  .timeline-images :deep(.image-tags) { gap: 3px; padding: 3px; font-size: 0.62rem; }
  .timeline-images :deep(.image-tag) { padding: 3px 5px; }
  .timeline-images :deep(.image-details) { width: min(320px, 100%); max-height: none; padding: 8px 9px; font-size: 0.76rem; }
}

@media (prefers-reduced-motion: reduce) {
  .timeline-images :deep(img) { transition: none; }
}
</style>
