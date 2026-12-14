import { nextTick } from 'vue';
import type { Router } from 'vue-router';

const reduced = () => document.documentElement.dataset.motion === 'quiet' || matchMedia('(prefers-reduced-motion: reduce)').matches;

export function changeAppearance(button: HTMLElement, apply: () => void) {
  if (!document.startViewTransition || reduced()) return apply();
  const rect = button.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement;
  root.classList.add('neko-switching');
  const transition = document.startViewTransition(async () => {
    apply();
    await nextTick();
  });
  transition.ready.then(() => {
    root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, {
      duration: 510, easing: 'cubic-bezier(.22,.65,.3,1)', pseudoElement: '::view-transition-new(root)',
    });
  }).catch(() => {});
  transition.finished.finally(() => root.classList.remove('neko-switching'));
}

const sheet = (path: string) => /^\/zhiling\/(cheatsheet(?:\.html)?)?$/.test(path);

function findHeading(path: string, detail: string) {
  if (!sheet(path)) return document.querySelector<HTMLElement>('.vp-page-title h1');
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.cheatsheet-name')];
  return links.find(a => a.pathname === detail && a.getBoundingClientRect().bottom > 0 && a.getBoundingClientRect().top < innerHeight)
    ?? links.find(a => a.pathname === detail);
}

export function setupPageMotion(router: Router) {
  let frame = 0;
  function clear() {
    cancelAnimationFrame(frame);
    document.documentElement.classList.remove('neko-routing');
  }
  // Hope 的 out-in 过渡需要浏览器继续绘制才能挂载新页面。只记录旧标题的位置，避免冻结路由。
  const remove = router.afterEach((to, from, failure) => {
    if (failure || to.path === from.path) return;
    clear();
    if (reduced() || document.hidden || to.hash || sheet(to.path) === sheet(from.path)) return;
    if (!from.path.startsWith('/zhiling/') || !to.path.startsWith('/zhiling/')) return;
    const detail = sheet(from.path) ? to.path : from.path;
    const source = findHeading(from.path, detail);
    if (!source) return;
    const start = source.getBoundingClientRect();
    if (!start.height || start.bottom <= 0 || start.top >= innerHeight) return;
    const size = parseFloat(getComputedStyle(source).fontSize);
    const deadline = performance.now() + 600;
    document.documentElement.classList.add('neko-routing');
    function enter() {
      if (performance.now() > deadline || reduced()) return clear();
      const target = findHeading(to.path, detail);
      if (source.isConnected || !target?.offsetHeight) {
        frame = requestAnimationFrame(enter);
        return;
      }
      const end = target.getBoundingClientRect();
      if (sheet(to.path) && (end.top >= innerHeight || end.bottom <= 0)) {
        frame = requestAnimationFrame(enter);
        return;
      }
      if (end.top < innerHeight && end.bottom > 0) {
        const ratio = size / parseFloat(getComputedStyle(target).fontSize);
        const dx = start.left - end.left;
        const dy = start.top + start.height / 2 - end.top - end.height / 2;
        const animation = target.animate([
          { transform: `translate(${dx}px,${dy}px) scale(${ratio})`, transformOrigin: 'left center' },
          { transform: 'none', transformOrigin: 'left center' },
        ], { duration: 340, easing: 'cubic-bezier(.22,.75,.24,1)' });
        animation.id = 'neko-heading';
        if (sheet(to.path)) {
          const card = target.closest<HTMLElement>('.cheatsheet-card');
          if (card) {
            card.style.overflow = 'visible';
            animation.finished.then(() => card.style.removeProperty('overflow'), () => card.style.removeProperty('overflow'));
          }
        }
      }
      document.querySelector('#markdown-content')?.animate([{opacity: .3}, {opacity: 1}], { duration: 220 });
      requestAnimationFrame(clear);
    }
    frame = requestAnimationFrame(enter);
  });
  return () => { clear(); remove(); };
}

export function setupPointerLight() {
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let active: HTMLElement | null = null;
  let pointer: PointerEvent;
  function clear() {
    if (!active) return;
    active.classList.remove('neko-lit');
    if (active.classList.contains('vp-hero-info-wrapper')) {
      active.style.removeProperty('--light-x');
      active.style.removeProperty('--light-y');
    }
    active = null;
  }
  function paint() {
    frame = 0;
    const target = pointer.target;
    const card = target instanceof Element ? target.closest<HTMLElement>('.cheatsheet-card,.home-feat,.vp-hero-info-wrapper') : null;
    if (active !== card) clear();
    if (!card) return;
    active = card;
    const rect = card.getBoundingClientRect();
    const x = pointer.clientX - rect.left;
    const y = pointer.clientY - rect.top;
    const hero = card.classList.contains('vp-hero-info-wrapper');
    card.style.setProperty('--light-x', `${hero ? (x / rect.width - .5) * 14 : x}px`);
    card.style.setProperty('--light-y', `${hero ? (y / rect.height - .5) * 10 : y}px`);
    card.classList.add('neko-lit');
  }
  function move(event: PointerEvent) {
    if (!fine.matches || motion.matches || document.documentElement.dataset.motion === 'quiet' || event.pointerType === 'touch') return;
    pointer = event;
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function reset() { cancelAnimationFrame(frame); frame = 0; clear(); }
  motion.addEventListener('change', reset);
  document.addEventListener('pointermove', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', reset);
  window.addEventListener('scroll', reset, { passive: true });
  return () => {
    reset();
    motion.removeEventListener('change', reset);
    document.removeEventListener('pointermove', move);
    document.documentElement.removeEventListener('pointerleave', reset);
    window.removeEventListener('scroll', reset);
  };
}
