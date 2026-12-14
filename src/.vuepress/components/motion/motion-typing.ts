// 只揭示一次，完整文本始终参与排版和读屏，避免按钮随换行跳动。
export function setupTypingTagline(): (() => void) | null {
  const el = document.querySelector<HTMLElement>(".vp-project-home #main-description");
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  const reveal = el.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: 380,
    easing: "ease-out",
  });
  return () => reveal.cancel();
}
