// 复用主题已经算好的阅读进度，保留其按钮及对读屏器的语义。
export function setupReading() {
  const app = document.getElementById('app')!;
  let ring: HTMLElement | null = null;
  let current: HTMLElement | null = null;
  let lastPosition: number | null = null;
  let frame = 0;
  let saved = new Set<string>();
  const prefers = matchMedia('(prefers-reduced-motion: reduce)');
  function progress() {
    if (!ring) return;
    const percent = Number(ring.getAttribute('aria-valuenow'));
    const button = ring.closest('button');
    button?.style.setProperty('--neko-read', `${percent}%`);
    button?.classList.toggle('reached-end', percent >= 99.5);
  }
  const meter = new MutationObserver(progress);
  function refresh() {
    frame = 0;
    const next = document.querySelector<HTMLElement>('.vp-back-to-top-button .vp-scroll-progress');
    if (next !== ring) {
      meter.disconnect();
      ring = next;
      if (ring) meter.observe(ring, { attributes: true, attributeFilter: ['aria-valuenow'] });
      progress();
    }
    const sidebar = document.querySelector<HTMLElement>('#sidebar');
    if (!sidebar) return;
    sidebar.querySelectorAll<HTMLAnchorElement>('a.vp-sidebar-link').forEach(a => {
      a.classList.toggle('neko-saved', saved.has(a.pathname.replace(/\.html$/, '')));
    });
    const active = sidebar.querySelector<HTMLElement>('a.vp-sidebar-link.active, a.vp-sidebar-header.exact');
    if (!active || !active.offsetHeight) return;
    const y = active.getBoundingClientRect().top + sidebar.scrollTop - sidebar.getBoundingClientRect().top;
    if (active !== current && lastPosition !== null && !prefers.matches) {
      const delta = Math.max(-140, Math.min(140, lastPosition - y));
      active.animate([{transform:`translateY(${delta}px) rotate(-12deg)`,opacity:0}, {transform:'none',opacity:1}], {
        duration:280, easing:'ease-out', pseudoElement:'::after',
      });
    }
    current = active;
    lastPosition = y;
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(refresh); }
  function favorites() {
    try { saved = new Set(JSON.parse(localStorage.getItem('neko-favorite-commands') || '[]')); } catch { saved.clear(); }
    schedule();
  }
  const changes = new MutationObserver(records => {
    if (records.some(r => (r.target instanceof Element && r.target.closest('#sidebar')) ||
      [...r.addedNodes, ...r.removedNodes].some(el => el instanceof Element && (el.matches('#sidebar,.vp-back-to-top-button,main,.vp-sidebar') || el.querySelector('#sidebar, .vp-back-to-top-button'))))) schedule();
  });
  changes.observe(app, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  function back(event: MouseEvent) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('.vp-back-to-top-button');
    if (!button) return;
    if (prefers.matches) {
      event.stopPropagation();
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else button.animate([{translate:'0 0'}, {translate:'0 -6px'}, {translate:'0 0'}], {duration: 290});
  }
  favorites();
  window.addEventListener('storage', favorites);
  window.addEventListener('neko-favorites', favorites);
  document.addEventListener('click', back, true);
  return () => {
    changes.disconnect(); meter.disconnect(); cancelAnimationFrame(frame);
    window.removeEventListener('storage', favorites);
    window.removeEventListener('neko-favorites', favorites);
    document.removeEventListener('click', back, true);
  };
}
