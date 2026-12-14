import { scheduleToastDismiss } from "../shared/toast-utils";

const EGG_TIP_ROOT_ID = "neko-egg-tips";
const EGG_TIP_DURATION = 3400;
const EGG_TIP_LEAVE_MS = 320;

const pending: string[] = [];

export function showEggTip(text: string): void {
  if (typeof document === "undefined" || !text) return;
  pending.push(text);
  if (pending.length === 1) displayNext();
}

function displayNext(): void {
  const text = pending[0];
  if (!text) return;
  let root = document.getElementById(EGG_TIP_ROOT_ID);
  if (!root) {
    root = document.createElement("div");
    root.id = EGG_TIP_ROOT_ID;
    root.className = "neko-egg-tips";
    root.setAttribute("role", "status");
    document.body.appendChild(root);
  }
  const card = document.createElement("div");
  card.className = "neko-egg-tip";
  const tag = document.createElement("span");
  tag.className = "neko-egg-tip-tag";
  tag.textContent = "彩蛋";
  const body = document.createElement("span");
  body.className = "neko-egg-tip-text";
  body.textContent = text;
  card.append(tag, body);
  root.appendChild(card);
  scheduleToastDismiss(card, "is-leaving", EGG_TIP_DURATION, EGG_TIP_LEAVE_MS, () => {
    pending.shift();
    displayNext();
  });
}
