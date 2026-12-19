<script setup lang="ts">
import { computed, ref } from "vue";

type ShowcasePart = "methods" | "perks" | "alternatives";
type MethodId = "wechat" | "qq" | "alipay" | "afdian";
type Tone = "mint" | "sky" | "lilac" | "sakura";
type MethodIcon = "wechat" | "qq" | "alipay" | "afdian";
type PerkIcon = "heart" | "badge" | "priority" | "eye";
type AlternativeIcon = "star" | "feedback" | "invite" | "bug";

interface QrCode {
  src: string;
  alt: string;
  label: string;
}

interface MethodAction {
  label: string;
  href: string;
}

interface SponsorMethod {
  id: MethodId;
  label: string;
  tone: Tone;
  icon: MethodIcon;
  codes: readonly QrCode[];
  note: string;
  action?: MethodAction;
}

interface PerkLink {
  label: string;
  href: string;
  external?: boolean;
}

interface SponsorPerk {
  title: string;
  tone: Tone;
  icon: PerkIcon;
  description?: string;
  before?: string;
  link?: PerkLink;
  after?: string;
}

interface AlternativeSupport {
  label: string;
  tone: Tone;
  icon: AlternativeIcon;
}

defineProps<{
  part: ShowcasePart;
}>();

const methods: readonly SponsorMethod[] = [
  {
    id: "wechat",
    label: "微信",
    tone: "mint",
    icon: "wechat",
    codes: [
      {
        src: "https://assets.nekodayo.top/nekodocs/image/nekom.jpg",
        alt: "微信赞助码",
        label: "微信赞助码",
      },
      {
        src: "https://assets.nekodayo.top/nekodocs/image/jqwx.png",
        alt: "JQ 的微信",
        label: "JQ 的微信",
      },
    ],
    note: "扫码使用微信赞助",
  },
  {
    id: "qq",
    label: "QQ",
    tone: "sky",
    icon: "qq",
    codes: [
      {
        src: "https://assets.nekodayo.top/nekodocs/image/nekoqq.png",
        alt: "QQ 赞助码",
        label: "QQ 赞助码",
      },
      {
        src: "https://assets.nekodayo.top/nekodocs/image/jqqq.png",
        alt: "JQ QQ",
        label: "JQ QQ",
      },
    ],
    note: "扫码使用 QQ 赞助",
  },
  {
    id: "alipay",
    label: "支付宝",
    tone: "lilac",
    icon: "alipay",
    codes: [
      {
        src: "https://assets.nekodayo.top/nekodocs/image/jqzfb.jpg",
        alt: "支付宝赞助码",
        label: "支付宝赞助码",
      },
    ],
    note: "扫码使用支付宝赞助",
  },
  {
    id: "afdian",
    label: "爱发电",
    tone: "sakura",
    icon: "afdian",
    codes: [
      {
        src: "https://assets.nekodayo.top/nekodocs/image/afd.jpg",
        alt: "爱发电",
        label: "爱发电",
      },
    ],
    note: "扫码或点击下方按钮前往爱发电",
    action: {
      label: "前往爱发电主页",
      href: "https://afdian.com/a/nekodayo0228",
    },
  },
];

const perks: readonly SponsorPerk[] = [
  {
    title: "进入感谢名单",
    tone: "sky",
    icon: "heart",
    before: "你的名字会出现在 ",
    link: { label: "感谢名单", href: "/thankU" },
    after: " 页面",
  },
  {
    title: "获得专属称号",
    tone: "sakura",
    icon: "badge",
    description: "在群内获得特殊身份标识（可选）",
  },
  {
    title: "优先处理",
    tone: "lilac",
    icon: "priority",
    description: "你的功能建议和反馈会优先处理",
  },
  {
    title: "神秘福利",
    tone: "mint",
    icon: "eye",
    before: "据说赞助的人有 ",
    link: {
      label: "Neko 色图",
      href: "https://assets.nekodayo.top/nekodocs/video/nibeipianle.mp4",
      external: true,
    },
    after: " 看？！ 👀",
  },
];

const alternatives: readonly AlternativeSupport[] = [
  { label: "给项目点个 Star", tone: "lilac", icon: "star" },
  { label: "提供使用反馈", tone: "sky", icon: "feedback" },
  { label: "邀请朋友使用", tone: "sakura", icon: "invite" },
  { label: "帮助发现 Bug", tone: "mint", icon: "bug" },
];

const activeId = ref<MethodId>("wechat");
const activeMethod = computed<SponsorMethod>(
  () => methods.find((method) => method.id === activeId.value) ?? methods[0]!,
);

function selectMethod(id: MethodId): void {
  activeId.value = id;
}

function onTabKeydown(event: KeyboardEvent, index: number): void {
  let nextIndex: number;

  if (event.key === "Home") nextIndex = 0;
  else if (event.key === "End") nextIndex = methods.length - 1;
  else {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    if (step === 0) return;
    nextIndex = (index + step + methods.length) % methods.length;
  }

  event.preventDefault();
  const nextMethod = methods[nextIndex]!;
  activeId.value = nextMethod.id;

  const tablist = (event.currentTarget as HTMLElement).closest('[role="tablist"]');
  const tabs = tablist?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  tabs?.[nextIndex]?.focus();
}
</script>

<template>
  <section
    v-if="part === 'methods'"
    class="sponsor-showcase sponsor-methods"
    aria-label="赞助方式"
  >
    <div class="sponsor-method-stage">
      <span class="sponsor-stage-aura" aria-hidden="true"></span>

      <div class="sponsor-method-tabs" role="tablist" aria-label="选择赞助方式">
        <button
          v-for="(method, index) in methods"
          :id="`sponsor-tab-${method.id}`"
          :key="method.id"
          type="button"
          role="tab"
          class="sponsor-method-tab"
          :class="`tone-${method.tone}`"
          :aria-selected="activeId === method.id"
          :aria-controls="`sponsor-panel-${method.id}`"
          :tabindex="activeId === method.id ? 0 : -1"
          @click="selectMethod(method.id)"
          @keydown="onTabKeydown($event, index)"
        >
          <span class="sponsor-tab-icon" aria-hidden="true">
            <svg v-if="method.icon === 'wechat'" viewBox="0 0 24 24">
              <path d="M4.2 8.4c0-2.2 2.2-3.9 5-3.9s5 1.7 5 3.9-2.2 3.9-5 3.9c-.6 0-1.2-.1-1.7-.2l-2.1 1.4.7-2.2c-1.2-.7-1.9-1.7-1.9-2.9Z" />
              <path d="M10.2 13.9c.7 1.6 2.5 2.7 4.8 2.7.5 0 1-.1 1.5-.2l2 1-.5-1.8c.9-.6 1.4-1.4 1.4-2.3 0-1.5-1-2.7-2.5-3.3" />
            </svg>
            <svg v-else-if="method.icon === 'qq'" viewBox="0 0 24 24">
              <path d="M5 6.2h14v9.1h-5.2L9.6 18v-2.7H5Z" />
              <circle cx="9" cy="10.8" r="0.9" />
              <circle cx="12" cy="10.8" r="0.9" />
              <circle cx="15" cy="10.8" r="0.9" />
            </svg>
            <svg v-else-if="method.icon === 'alipay'" viewBox="0 0 24 24">
              <path d="M4.5 8.2h13.8a1.2 1.2 0 0 1 1.2 1.2v8.2a1.2 1.2 0 0 1-1.2 1.2H6.8a2.3 2.3 0 0 1-2.3-2.3Z" />
              <path d="M4.5 8.2V7.1a2 2 0 0 1 1.6-2l10.4-1.5v4.6" />
              <circle cx="16.2" cy="13.5" r="1.1" />
            </svg>
            <svg v-else viewBox="0 0 24 24">
              <path d="M12 3.2c.5 3.8 1.4 4.7 5.2 5.2-3.8.5-4.7 1.4-5.2 5.2-.5-3.8-1.4-4.7-5.2-5.2 3.8-.5 4.7-1.4 5.2-5.2Z" />
              <path d="M17.2 14.2c.3 2 .8 2.5 2.8 2.8-2 .3-2.5.8-2.8 2.8-.3-2-.8-2.5-2.8-2.8 2-.3 2.5-.8 2.8-2.8Z" />
            </svg>
          </span>
          <span>{{ method.label }}</span>
        </button>
      </div>

      <div
        class="sponsor-method-panel-shell"
        :class="`tone-${activeMethod.tone}`"
      >
        <span class="sponsor-method-panel-orb" aria-hidden="true"></span>

        <Transition name="sponsor-panel" mode="out-in">
          <div
            :id="`sponsor-panel-${activeMethod.id}`"
            :key="activeMethod.id"
            class="sponsor-method-panel"
            role="tabpanel"
            :aria-labelledby="`sponsor-tab-${activeMethod.id}`"
          >
            <div
              class="sponsor-qr-grid"
              :class="{ 'is-single': activeMethod.codes.length === 1 }"
            >
              <figure
                v-for="code in activeMethod.codes"
                :key="code.src"
                class="sponsor-qr-card"
              >
                <div class="sponsor-qr-frame">
                  <img
                    :src="code.src"
                    :alt="code.alt"
                    width="360"
                    height="360"
                    decoding="async"
                  />
                </div>
                <figcaption>{{ code.label }}</figcaption>
              </figure>
            </div>

            <div class="sponsor-panel-foot">
              <p class="sponsor-panel-note">{{ activeMethod.note }}</p>
              <a
                v-if="activeMethod.action"
                class="sponsor-afdian-link"
                :href="activeMethod.action.href"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3.2c.5 3.8 1.4 4.7 5.2 5.2-3.8.5-4.7 1.4-5.2 5.2-.5-3.8-1.4-4.7-5.2-5.2 3.8-.5 4.7-1.4 5.2-5.2Z" />
                </svg>
                <span>{{ activeMethod.action.label }}</span>
              </a>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </section>

  <section
    v-else-if="part === 'perks'"
    class="sponsor-showcase sponsor-perks"
    aria-label="赞助者福利"
  >
    <div class="sponsor-perk-ledger">
      <div
        v-for="perk in perks"
        :key="perk.title"
        class="sponsor-perk-row"
        :class="`tone-${perk.tone}`"
      >
        <span class="sponsor-perk-icon" aria-hidden="true">
          <svg v-if="perk.icon === 'heart'" viewBox="0 0 24 24">
            <path d="M12 20.1S4.5 15.6 4.5 9.8a4.4 4.4 0 0 1 7.5-3 4.4 4.4 0 0 1 7.5 3c0 5.8-7.5 10.3-7.5 10.3Z" />
          </svg>
          <svg v-else-if="perk.icon === 'badge'" viewBox="0 0 24 24">
            <circle cx="12" cy="9" r="5" />
            <path d="m8.7 13.2-1.2 6 4.5-2.2 4.5 2.2-1.2-6" />
            <path d="m10.2 9 1.2 1.2 2.4-2.4" />
          </svg>
          <svg v-else-if="perk.icon === 'priority'" viewBox="0 0 24 24">
            <path d="m13.2 2.8-6 9.1h4.7l-1.1 9.3 6-10h-4.7Z" />
          </svg>
          <svg v-else viewBox="0 0 24 24">
            <path d="M2.8 12s3.3-5.6 9.2-5.6 9.2 5.6 9.2 5.6-3.3 5.6-9.2 5.6S2.8 12 2.8 12Z" />
            <circle cx="12" cy="12" r="2.7" />
          </svg>
        </span>

        <div class="sponsor-perk-copy">
          <strong>{{ perk.title }}</strong>
          <p v-if="perk.description">{{ perk.description }}</p>
          <p v-else>
            {{ perk.before }}<a
              :href="perk.link?.href"
              :target="perk.link?.external ? '_blank' : undefined"
              :rel="perk.link?.external ? 'noopener noreferrer' : undefined"
              >{{ perk.link?.label }}</a>{{ perk.after }}
          </p>
        </div>
      </div>
    </div>
  </section>

  <section
    v-else
    class="sponsor-showcase sponsor-alternatives"
    aria-label="其他支持方式"
  >
    <div class="sponsor-alt-dock">
      <div
        v-for="item in alternatives"
        :key="item.label"
        class="sponsor-alt-item"
        :class="`tone-${item.tone}`"
      >
        <span class="sponsor-alt-icon" aria-hidden="true">
          <svg v-if="item.icon === 'star'" viewBox="0 0 24 24">
            <path d="m12 3.1 2.75 5.57 6.15.9-4.45 4.33 1.05 6.12L12 17.13l-5.5 2.89 1.05-6.12L3.1 9.57l6.15-.9Z" />
          </svg>
          <svg v-else-if="item.icon === 'feedback'" viewBox="0 0 24 24">
            <path d="M4.2 5.2h15.6v11.2h-7.2l-4.2 3.2v-3.2H4.2Z" />
            <path d="M8 9h8M8 12.3h5.2" />
          </svg>
          <svg v-else-if="item.icon === 'invite'" viewBox="0 0 24 24">
            <circle cx="9" cy="8" r="3" />
            <path d="M3.8 19v-1.6A4.4 4.4 0 0 1 8.2 13h1.6a4.4 4.4 0 0 1 4.4 4.4V19" />
            <path d="M16.5 8.5h4M18.5 6.5v4" />
            <path d="M16 14.2a3.2 3.2 0 0 1 4.2 3v1.3" />
          </svg>
          <svg v-else viewBox="0 0 24 24">
            <path d="M8.2 7.5 6.7 5.8M12 6V3.7M15.8 7.5l1.5-1.7" />
            <path d="M7.1 13.2a4.9 4.9 0 0 1 9.8 0v2.2a4.9 4.9 0 0 1-1.5 3.5l-.8.8H9.4l-.8-.8a4.9 4.9 0 0 1-1.5-3.5Z" />
            <path d="M12 13.2v6.5M9.3 10.2h5.4" />
          </svg>
        </span>
        <span>{{ item.label }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.sponsor-showcase {
  --sponsor-ink: #353044;
  --sponsor-muted: #716a80;
  --sponsor-line: rgba(255, 255, 255, 0.82);
  --sponsor-panel: rgba(255, 255, 255, 0.72);
  --sponsor-soft: rgba(255, 255, 255, 0.48);
  margin: 24px 0 28px;
}

.tone-mint {
  --tone-a: #8bcba9;
  --tone-b: #a9d8c5;
  --tone-ink: #4c8e6c;
}

.tone-sky {
  --tone-a: #86b7f5;
  --tone-b: #a8c5f4;
  --tone-ink: #4f7ec5;
}

.tone-lilac {
  --tone-a: #ad9cec;
  --tone-b: #d0b5ec;
  --tone-ink: #7c64c3;
}

.tone-sakura {
  --tone-a: #f1a5d1;
  --tone-b: #e8b7dc;
  --tone-ink: #b45b90;
}

/* ===== 赞助方式：纵向渠道栏 + 二维码展示台 ===== */
.sponsor-method-stage {
  position: relative;
  display: grid;
  grid-template-columns: 184px minmax(0, 1fr);
  gap: 12px;
  overflow: hidden;
  padding: 12px;
  border: 1px solid var(--sponsor-line);
  border-radius: 30px;
  background: linear-gradient(
    135deg,
    rgba(241, 165, 209, 0.17),
    rgba(134, 183, 245, 0.13) 50%,
    rgba(139, 203, 169, 0.14)
  );
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.sponsor-stage-aura {
  position: absolute;
  top: -86px;
  left: 22%;
  width: 290px;
  height: 190px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.72),
    rgba(255, 255, 255, 0) 70%
  );
  filter: blur(10px);
  opacity: 0.8;
  pointer-events: none;
}

.sponsor-method-tabs {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-self: start;
  padding: 6px;
  border: 1px solid rgba(255, 255, 255, 0.78);
  border-radius: 21px;
  background: rgba(255, 255, 255, 0.5);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.75);
}

.sponsor-method-tab {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 10px 11px;
  border: 1px solid transparent;
  border-radius: 15px;
  appearance: none;
  background: transparent;
  color: var(--sponsor-ink);
  font: inherit;
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.3;
  text-align: left;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    color 0.2s ease;
}

.sponsor-method-tab:hover {
  background: rgba(255, 255, 255, 0.56);
}

.sponsor-method-tab[aria-selected="true"] {
  border-color: color-mix(in srgb, var(--tone-a) 34%, white);
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--tone-a) 27%, white),
    color-mix(in srgb, var(--tone-b) 18%, white)
  );
  color: var(--tone-ink);
  box-shadow:
    0 7px 16px color-mix(in srgb, var(--tone-a) 20%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.sponsor-method-tab:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--tone-a) 70%, white);
  outline-offset: 2px;
}

.sponsor-tab-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 31px;
  height: 31px;
  border: 1px solid color-mix(in srgb, var(--tone-a) 24%, white);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.58);
  color: var(--tone-ink);
}

.sponsor-tab-icon svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.sponsor-method-panel-shell {
  position: relative;
  z-index: 1;
  min-width: 0;
  min-height: 430px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.86);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.74);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.84);
  -webkit-backdrop-filter: blur(18px);
  backdrop-filter: blur(18px);
}

.sponsor-method-panel-orb {
  position: absolute;
  top: -54px;
  right: -42px;
  width: 210px;
  height: 210px;
  border-radius: 50%;
  background: radial-gradient(
    circle closest-side,
    var(--tone-a) 0%,
    color-mix(in srgb, var(--tone-a) 52%, transparent) 46%,
    transparent 100%
  );
  filter: blur(25px);
  opacity: 0.4;
  pointer-events: none;
}

.sponsor-method-panel {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  min-height: 428px;
  padding: 24px 24px 19px;
}

.sponsor-qr-grid {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  align-items: center;
  justify-items: center;
}

.sponsor-qr-grid.is-single {
  grid-template-columns: minmax(0, 1fr);
}

.sponsor-qr-card {
  width: 100%;
  min-width: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
}

.sponsor-qr-frame {
  display: grid;
  place-items: center;
  width: min(100%, 226px);
  aspect-ratio: 1 / 1.08;
  padding: 9px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--tone-a) 26%, white);
  border-radius: 20px;
  background: #fff;
}

.sponsor-qr-frame img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 13px;
  background: #fff;
  object-fit: contain;
}

.sponsor-qr-card figcaption {
  color: var(--sponsor-ink);
  font-size: 0.88rem;
  font-weight: 600;
  line-height: 1.45;
  text-align: center;
}

.sponsor-panel-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 44px;
  margin-top: 14px;
}

.sponsor-panel-note {
  margin: 0;
  color: var(--sponsor-muted);
  font-size: 0.88rem;
  line-height: 1.6;
  text-align: center;
}

.sponsor-afdian-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 18px;
  border: 1px solid rgba(255, 255, 255, 0.78);
  border-radius: 999px;
  background: linear-gradient(135deg, #cfc0f6, #efb6da);
  color: #372f4f;
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.2;
  text-decoration: none;
  box-shadow:
    0 9px 20px rgba(157, 137, 213, 0.25),
    inset 0 1px 0 rgba(255, 255, 255, 0.78);
  transition:
    transform 0.2s var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1)),
    box-shadow 0.2s ease;
}

.sponsor-afdian-link:hover {
  transform: translateY(-2px);
  box-shadow:
    0 12px 25px rgba(157, 137, 213, 0.34),
    inset 0 1px 0 rgba(255, 255, 255, 0.84);
}

.sponsor-afdian-link:focus-visible {
  outline: 3px solid #8dbbee;
  outline-offset: 3px;
}

.sponsor-afdian-link svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.sponsor-panel-enter-active,
.sponsor-panel-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.18s var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1));
}

.sponsor-panel-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.sponsor-panel-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

/* ===== 福利：一体式清单，不重复堆卡片 ===== */
.sponsor-perk-ledger {
  overflow: hidden;
  border: 1px solid var(--sponsor-line);
  border-radius: 24px;
  background: var(--sponsor-panel);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.82);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
}

.sponsor-perk-row {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
  padding: 17px 20px;
}

.sponsor-perk-row + .sponsor-perk-row {
  border-top: 1px solid color-mix(in srgb, var(--tone-a) 13%, rgba(95, 87, 119, 0.08));
}

.sponsor-perk-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid color-mix(in srgb, var(--tone-a) 28%, white);
  border-radius: 13px;
  background: linear-gradient(
    145deg,
    color-mix(in srgb, var(--tone-a) 20%, white),
    color-mix(in srgb, var(--tone-b) 11%, white)
  );
  color: var(--tone-ink);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.sponsor-perk-icon svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.sponsor-perk-copy {
  min-width: 0;
  padding-top: 1px;
}

.sponsor-perk-copy strong {
  display: block;
  color: var(--sponsor-ink);
  font-size: 0.96rem;
  font-weight: 700;
  line-height: 1.4;
}

.sponsor-perk-copy p {
  margin: 3px 0 0;
  color: var(--sponsor-muted);
  font-size: 0.89rem;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.sponsor-perk-copy a {
  color: var(--tone-ink);
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--tone-a) 58%, transparent);
  text-decoration-thickness: 1.5px;
  text-underline-offset: 3px;
}

.sponsor-perk-copy a:hover {
  text-decoration-color: currentColor;
}

.sponsor-perk-copy a:focus-visible {
  border-radius: 4px;
  outline: 2px solid var(--tone-a);
  outline-offset: 3px;
}

/* ===== 替代支持：一块连续的底栏 ===== */
.sponsor-alt-dock {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  overflow: hidden;
  border: 1px solid var(--sponsor-line);
  border-radius: 24px;
  background: var(--sponsor-panel);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.82);
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
}

.sponsor-alt-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  min-width: 0;
  padding: 18px 13px;
  color: var(--sponsor-ink);
  font-size: 0.87rem;
  font-weight: 600;
  line-height: 1.45;
  text-align: center;
}

.sponsor-alt-item + .sponsor-alt-item {
  border-left: 1px solid color-mix(in srgb, var(--tone-a) 13%, rgba(95, 87, 119, 0.08));
}

.sponsor-alt-icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid color-mix(in srgb, var(--tone-a) 28%, white);
  border-radius: 14px;
  background: linear-gradient(
    145deg,
    color-mix(in srgb, var(--tone-a) 20%, white),
    color-mix(in srgb, var(--tone-b) 11%, white)
  );
  color: var(--tone-ink);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.sponsor-alt-icon svg {
  width: 21px;
  height: 21px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

html.dark .sponsor-showcase {
  --sponsor-ink: #f1edf7;
  --sponsor-muted: #aaa2b8;
  --sponsor-line: rgba(255, 255, 255, 0.1);
  --sponsor-panel: rgba(39, 38, 52, 0.78);
  --sponsor-soft: rgba(255, 255, 255, 0.04);
}

html.dark .tone-mint {
  --tone-ink: #a9dec3;
}

html.dark .tone-sky {
  --tone-ink: #afd0fb;
}

html.dark .tone-lilac {
  --tone-ink: #cec0f8;
}

html.dark .tone-sakura {
  --tone-ink: #f2b6dd;
}

html.dark .sponsor-method-stage {
  border-color: rgba(255, 255, 255, 0.11);
  background: linear-gradient(
    135deg,
    rgba(241, 165, 209, 0.1),
    rgba(134, 183, 245, 0.08) 50%,
    rgba(139, 203, 169, 0.09)
  );
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.07);
}

html.dark .sponsor-stage-aura {
  opacity: 0.15;
}

html.dark .sponsor-method-tabs {
  border-color: rgba(255, 255, 255, 0.1);
  background: rgba(43, 42, 58, 0.72);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

html.dark .sponsor-method-tab:hover {
  background: rgba(255, 255, 255, 0.06);
}

html.dark .sponsor-method-tab[aria-selected="true"] {
  border-color: color-mix(in srgb, var(--tone-a) 30%, transparent);
  background: color-mix(in srgb, var(--tone-a) 15%, rgba(255, 255, 255, 0.04));
  box-shadow:
    0 7px 16px rgba(0, 0, 0, 0.22),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

html.dark .sponsor-tab-icon {
  border-color: color-mix(in srgb, var(--tone-a) 24%, transparent);
  background: rgba(255, 255, 255, 0.05);
}

html.dark .sponsor-method-panel-shell {
  border-color: rgba(255, 255, 255, 0.1);
  background: rgba(37, 36, 50, 0.82);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

html.dark .sponsor-method-panel-orb {
  opacity: 0.28;
}

html.dark .sponsor-perk-ledger,
html.dark .sponsor-alt-dock {
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

html.dark .sponsor-perk-row + .sponsor-perk-row,
html.dark .sponsor-alt-item + .sponsor-alt-item {
  border-color: rgba(255, 255, 255, 0.08);
}

html.dark .sponsor-perk-icon,
html.dark .sponsor-alt-icon {
  border-color: color-mix(in srgb, var(--tone-a) 24%, transparent);
  background: color-mix(in srgb, var(--tone-a) 12%, rgba(255, 255, 255, 0.04));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.07);
}

@media (max-width: 760px) {
  .sponsor-method-stage {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    padding: 10px;
    border-radius: 25px;
  }

  .sponsor-method-tabs {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 4px;
    padding: 5px;
    border-radius: 19px;
  }

  .sponsor-method-tab {
    flex-direction: column;
    justify-content: center;
    gap: 4px;
    padding: 8px 4px;
    border-radius: 14px;
    font-size: 0.83rem;
    text-align: center;
  }

  .sponsor-tab-icon {
    width: 28px;
    height: 28px;
    border-radius: 10px;
  }

  .sponsor-tab-icon svg {
    width: 16px;
    height: 16px;
  }

  .sponsor-method-panel-shell {
    min-height: 0;
    border-radius: 19px;
  }

  .sponsor-method-panel {
    min-height: 0;
    padding: 20px 18px 18px;
  }
}

@media (max-width: 620px) {
  .sponsor-qr-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }

  .sponsor-qr-frame {
    width: min(100%, 242px);
    aspect-ratio: 1 / 1.06;
  }

  .sponsor-panel-foot {
    margin-top: 17px;
  }

  .sponsor-perk-row {
    grid-template-columns: 38px minmax(0, 1fr);
    gap: 12px;
    padding: 16px 15px;
  }

  .sponsor-perk-icon {
    width: 36px;
    height: 36px;
  }

  .sponsor-alt-dock {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .sponsor-alt-dock .sponsor-alt-item {
    border-left: 0;
    border-top: 0;
  }

  .sponsor-alt-dock .sponsor-alt-item:nth-child(even) {
    border-left: 1px solid color-mix(in srgb, var(--tone-a) 13%, rgba(95, 87, 119, 0.08));
  }

  .sponsor-alt-dock .sponsor-alt-item:nth-child(n + 3) {
    border-top: 1px solid color-mix(in srgb, var(--tone-a) 13%, rgba(95, 87, 119, 0.08));
  }

  html.dark .sponsor-alt-dock .sponsor-alt-item:nth-child(even),
  html.dark .sponsor-alt-dock .sponsor-alt-item:nth-child(n + 3) {
    border-color: rgba(255, 255, 255, 0.08);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sponsor-method-tab,
  .sponsor-afdian-link,
  .sponsor-panel-enter-active,
  .sponsor-panel-leave-active {
    transition: none;
  }

  .sponsor-afdian-link:hover {
    transform: none;
  }

  .sponsor-panel-enter-from,
  .sponsor-panel-leave-to {
    transform: none;
  }
}
</style>
