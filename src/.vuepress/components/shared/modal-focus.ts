import { watch, type Ref } from "vue";

const focusable = 'a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex="-1"])';

export function useModalFocus(open: Ref<boolean>, panel: Ref<HTMLElement | null>): void {
  watch(open, (active, _, onCleanup) => {
    if (!active || !panel.value) return;
    const container = panel.value;
    const previous = document.activeElement;
    const controls = () => Array.from(container.querySelectorAll<HTMLElement>(focusable))
      .filter(el => el.tabIndex >= 0 && el.getClientRects().length && getComputedStyle(el).visibility === "visible");
    const cycle = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = controls();
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (!container.contains(current) || current === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener("keydown", cycle);
    const initial = container.querySelector<HTMLElement>('input:not(:disabled)') ?? controls()[0];
    initial?.focus({ preventScroll: true });
    onCleanup(() => {
      document.removeEventListener("keydown", cycle);
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    });
  }, { flush: "post" });
}
