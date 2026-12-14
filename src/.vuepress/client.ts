import { defineClientConfig, usePageData, useRouter } from "vuepress/client";
import NotFound from "./layouts/NotFound.vue";
import { setupReading } from "./components/motion/reading";
import { setupPageMotion, setupPointerLight } from "./components/motion/site-motion";
import { defineAsyncComponent, createApp, onBeforeUnmount, onMounted, watch } from "vue";
import Layout from "./layouts/Layout.vue";
import { copyText, showTip } from "./components/shared/copy-utils";
import NavbarToolsLink from "./components/NavbarToolsLink.vue";
import CustomOutlook from "./components/CustomOutlook.vue";
import MiaoToggle from "./components/MiaoToggle.vue";
import QQChat from "./components/qq/QQChat.vue";
import QQMessage from "./components/qq/QQMessage.vue";
import QQVoice from "./components/qq/QQVoice.vue";
import QQImage from "./components/qq/QQImage.vue";

import CopyCommand from "./components/CopyCommand.vue";
import CommandRouter from "./components/CommandRouter.vue";
import SearchExtras from "./components/SearchExtras.vue";
import AnnouncementPopup from "./components/AnnouncementPopup.vue";
import CardCourier from "./components/live/CardCourier.vue";
import EggCollection from "./components/eggs/EggCollection.vue";
import {
  EGGS,
  EGG_TOTAL,
  eggFound,
  initEggs,
  markEgg,
  onEggUnlocked,
  openEggPanel,
  showEggTip,
} from "./components/eggs/egg-utils";
import { initEggEvents, trackPageVisit } from "./components/eggs/egg-events";
import { EGG_THRESHOLDS } from "./components/neko-shared-eggs";
import { SEARCH_MIRROR_EGGS, matchSearchEgg } from "./components/neko-shared-search-eggs";
import { playSearchEggEffect } from "./components/eggs/search-egg-effects";
import { setupPwaUpdate } from "./components/shared/pwa-update";
import { applyMiaoTextToPage } from "./components/shared/miao";
import { setupFirefly } from "./components/motion/motion-firefly";
import { setupCopyBurst } from "./components/motion/motion-burst";
import { setupPawTrail } from "./components/motion/motion-cursor";
import { setupTypingTagline } from "./components/motion/motion-typing";

const COPY_TEXT = "复制代码";
const TIP_CONTENT = "复制成功";
const SEARCH_INPUT_CLASS = "slimsearch-input";

function injectCopyButtons(): void {
  document
    .querySelectorAll<HTMLElement>('div[class*="language-"] pre')
    .forEach((el) => {
      if (el.classList.contains("v-copy")) return;
      el.classList.add("v-copy");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "v-copy-code-btn";
      btn.textContent = COPY_TEXT;
      btn.addEventListener("click", () => {
        copyText(el.textContent ?? "")
          .then(() => showTip(TIP_CONTENT))
          .catch(() => showTip("复制失败"));
      });
      el.parentElement?.appendChild(btn);
    });
}

export default defineClientConfig({
  layouts: { Layout, NotFound },
  enhance: ({ app }) => {
    app.component("NavbarToolsLink", NavbarToolsLink);
    app.component("CustomOutlook", CustomOutlook);
    app.component("HomeIntro", defineAsyncComponent(() => import("./components/HomeIntro.vue")));
    app.component("QQChat", QQChat);
    app.component("QQMessage", QQMessage);
    app.component("QQVoice", QQVoice);
    app.component("QQImage", QQImage);
    app.component("TimelineGallery", defineAsyncComponent(() => import("./components/TimelineGallery.vue")));
    app.component("ApplyForm", defineAsyncComponent(() => import("./components/ApplyForm.vue")));
    app.component("CopyCommand", CopyCommand);
    app.component("CommandCheatsheet", defineAsyncComponent(() => import("./components/CommandCheatsheet.vue")));
    app.component("CommandRouter", CommandRouter);
    app.component("AnnouncementPopup", AnnouncementPopup);
    app.component("BotStatus", defineAsyncComponent(() => import("./components/BotStatus.vue")));
    app.component("EggCollection", EggCollection);
  },

  rootComponents: [CommandRouter, SearchExtras, EggCollection, CardCourier],

  setup() {
    let observer: MutationObserver | null = null;

    let themeObserver: MutationObserver | null = null;
    let themeFlips = 0;
    let lastDark = false;
    let cleanupEggEvents: (() => void) | null = null;
    let copyInjectScheduled = false;
    let miaoApp: ReturnType<typeof createApp> | null = null;
    let miaoHolder: HTMLElement | null = null;
    let cleanupMotions: Array<() => void> = [];
    let cleanupTyping: (() => void) | null = null;
    let decorations: Array<() => void> = [];
    function updateDecorations() {
      decorations.forEach(dispose => dispose());
      decorations = document.documentElement.dataset.motion === 'quiet' || matchMedia('(prefers-reduced-motion: reduce)').matches
        ? [] : [setupPointerLight(), setupPawTrail(), setupFirefly(), setupCopyBurst()];
    }

    // DOM 每次变动都全量重扫一遍太费，合并到下一帧统一处理
    function scheduleInjectCopyButtons(): void {
      if (copyInjectScheduled) return;
      copyInjectScheduled = true;
      requestAnimationFrame(() => {
        copyInjectScheduled = false;
        injectCopyButtons();
        mountMiaoToggle();
        // 路由切回首页时 hero 是新建的，需要重新接管副标题
        mountTypingTagline();
        // 路由切换后导航/侧边栏/正文重建，喵语模式需要对新文本补一次追加
        applyMiaoTextToPage();
      });
    }

    // 一次只接管一个副标题，离开首页时由路由监听释放
    function mountTypingTagline(): void {
      if (cleanupTyping) return;
      cleanupTyping = setupTypingTagline();
    }

    // 移动端汉堡菜单（NavScreen）由主题 v-if 每次开合重建，
    // 其内部外观区不含喵语开关，需跟随面板重建重新挂载
    function mountMiaoToggle(): void {
      const wrapper = document.querySelector<HTMLElement>(".vp-outlook-wrapper");
      if (!wrapper) {
        if (miaoHolder && !miaoHolder.isConnected) {
          miaoApp?.unmount();
          miaoApp = null;
          miaoHolder = null;
        }
        return;
      }
      if (miaoHolder && wrapper.contains(miaoHolder)) return;
      miaoApp?.unmount();
      miaoHolder = document.createElement("div");
      wrapper.appendChild(miaoHolder);
      miaoApp = createApp(MiaoToggle);
      miaoApp.mount(miaoHolder);
    }

    // SlimSearch 每次开合都会重建搜索框，
    // 故用文档级事件委托监听输入，命中关键词即翻开收集册
    function onSearchInput(event: Event): void {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (!target.classList.contains(SEARCH_INPUT_CLASS)) return;
      const keyword = target.value.trim().toLowerCase();
      if (!keyword) return;
      const id = matchSearchEgg(keyword);
      if (!id) return;
      markEgg(id);
      SEARCH_MIRROR_EGGS[id]?.forEach((mirrorId) => markEgg(mirrorId));
      playSearchEggEffect(id);
      if (id === "docsEggsSearch") {
        // 等 SlimSearch 的 input 处理器写完关键词再清空，避免重开时恢复触发词。
        queueMicrotask(() => {
          if (!target.isConnected) return;
          target.value = '';
          target.dispatchEvent(new Event('input', { bubbles: true }));
          document.querySelector<HTMLButtonElement>('.slimsearch-close-button')?.click();
          document.querySelector<HTMLButtonElement>('.slimsearch-button')?.focus({ preventScroll: true });
          openEggPanel();
        });
      }
    }

    function quickCommands(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.key !== '/') return;
      if (document.querySelector('dialog[open],.neko-mask.open,.egg-mask,.slimsearch-modal')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const input = document.querySelector<HTMLInputElement>('.cheatsheet-input');
      if (input) input.focus();
      else void router.push('/zhiling/cheatsheet#find-command');
    }

    // 深色/浅色切换由主题内部管理，只观察 html 上的 dark 类翻转来计数
    function countThemeFlip(): void {
      const isDark = document.documentElement.classList.contains("dark");
      if (isDark === lastDark) return;
      lastDark = isDark;
      if (++themeFlips >= EGG_THRESHOLDS.themeTen) markEgg("themeTen");
    }

    const pageData = usePageData();
    const router = useRouter();

    watch(
      () => pageData.value.path,
      (path) => {
        trackPageVisit(path);
        cleanupTyping?.();
        cleanupTyping = null;
      },
      { immediate: true }
    );

    onMounted(() => {
      // 纯装饰动效，各自内部判断设备能力（触屏没有指针轨迹）与减少动效偏好
      cleanupMotions = [
        setupReading(),
        setupPageMotion(router),
      ];
      updateDecorations();
      window.addEventListener('neko-motion-change', updateDecorations);
      matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', updateDecorations);

      injectCopyButtons();
      mountMiaoToggle();
      mountTypingTagline();
      applyMiaoTextToPage();
      observer = new MutationObserver((records) => {
        if (records.some(({ addedNodes }) => Array.from(addedNodes).some(node =>
          node instanceof Element && !node.matches('.neko-paw, .neko-burst, .neko-firefly-field')
        ))) scheduleInjectCopyButtons();
      });
      const app = document.getElementById("app");
      if (app) observer.observe(app, { childList: true, subtree: true });

      onEggUnlocked((id) => {
        const name = EGGS[id];
        if (name) showEggTip(`彩蛋发现：${name}（${eggFound.value.size}/${EGG_TOTAL}）`);
      });
      initEggs();
      cleanupEggEvents = initEggEvents();

      window.addEventListener('keydown', quickCommands, true);
      document.addEventListener("input", onSearchInput, true);
      setupPwaUpdate();
      lastDark = document.documentElement.classList.contains("dark");
      themeObserver = new MutationObserver(countThemeFlip);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
    });

    onBeforeUnmount(() => {
      window.removeEventListener('neko-motion-change', updateDecorations);
      matchMedia('(prefers-reduced-motion: reduce)').removeEventListener('change', updateDecorations);
      decorations.forEach(dispose => dispose());
      cleanupMotions.forEach((dispose) => dispose());
      cleanupMotions = [];
      cleanupTyping?.();
      cleanupTyping = null;
      observer?.disconnect();
      themeObserver?.disconnect();
      cleanupEggEvents?.();
      window.removeEventListener('keydown', quickCommands, true);
      document.removeEventListener("input", onSearchInput, true);
      miaoApp?.unmount();
    });
  },
});
