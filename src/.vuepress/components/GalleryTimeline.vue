<template>
  <section class="gallery-timeline" aria-label="Neko 作品时间线">
    <div class="gallery-grid"><slot /></div>
  </section>
</template>

<style scoped>
.gallery-timeline {
  --gallery-gap: 20px;
  width: 100%;
  min-width: 0;
  margin-top: 24px;
}

.gallery-grid {
  columns: 3 250px;
  column-gap: var(--gallery-gap);
  min-width: 0;
}

.gallery-grid :deep(.timeline-item) {
  display: inline-flex;
  width: 100%;
  margin: 0 0 var(--gallery-gap);
  break-inside: avoid;
  vertical-align: top;
}

@media (max-width: 620px) {
  .gallery-timeline { --gallery-gap: 12px; }
  .gallery-grid { columns: 2 145px; }
}

@media (max-width: 370px) {
  .gallery-grid { columns: 1; }
}
</style>
