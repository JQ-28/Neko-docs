import { defineClientConfig, usePageData } from "vuepress/client";
import { defineAsyncComponent, createApp, h, nextTick, onBeforeUnmount, onMounted, watch } from "vue";
import { copyText, showTip } from "./components/shared/copy-utils";
import NavbarToolsLink from "./components/NavbarToolsLink.vue";
import CustomOutlook from "./components/CustomOutlook.vue";
import MiaoToggle from "./components/MiaoToggle.vue";
import VoiceToggle from "./components/VoiceToggle.vue";
import QQChat from "./components/qq/QQChat.vue";
import QQMessage from "./components/qq/QQMessage.vue";
import QQVoice from "./components/qq/QQVoice.vue";
import QQImage from "./components/qq/QQImage.vue";

import CopyCommand from "./components/CopyCommand.vue";
import CommandRouter from "./components/CommandRouter.vue";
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
import { applyMiaoTextToPage } from "./components/shared/miao";
import { setupCardTilt } from "./components/motion/motion-tilt";
import { setupFirefly } from "./components/motion/motion-firefly";
import { setupCopyBurst } from "./components/motion/motion-burst";
import { setupPawTrail } from "./components/motion/motion-cursor";
import { setupTypingTagline } from "./components/motion/motion-typing";
import { setupPointerLight } from "./components/motion/site-motion";
import Layout from "./layouts/Layout.vue";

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
  layouts: { Layout },
  enhance: ({ app }) => {
    app.component("NavbarToolsLink", NavbarToolsLink);
    app.component("CustomOutlook", CustomOutlook);
    app.component("HomeIntro", defineAsyncComponent(() => import("./components/HomeIntro.vue")));
    app.component("QQChat", QQChat);
    app.component("QQMessage", QQMessage);
    app.component("QQVoice", QQVoice);
    app.component("QQImage", QQImage);
    app.component("TimelineGallery", defineAsyncComponent(() => import("./components/TimelineGallery.vue")));
    app.component("GalleryTimeline", defineAsyncComponent(() => import("./components/GalleryTimeline.vue")));
    app.component("ApplyForm", defineAsyncComponent(() => import("./components/ApplyForm.vue")));
    app.component("CopyCommand", CopyCommand);
    app.component("CommandCheatsheet", defineAsyncComponent(() => import("./components/CommandCheatsheet.vue")));
    app.component("CommandRouter", CommandRouter);
    app.component("AnnouncementPopup", AnnouncementPopup);
    app.component("BotStatus", defineAsyncComponent(() => import("./components/BotStatus.vue")));
    app.component("ThankYouBoard", defineAsyncComponent(() => import("./components/ThankYouBoard.vue")));
    app.component("SponsorShowcase", defineAsyncComponent(() => import("./components/SponsorShowcase.vue")));
    app.component("EggCollection", EggCollection);
  },

  rootComponents: [CommandRouter, EggCollection, CardCourier],

  setup() {
    let observer: MutationObserver | null = null;

    let copyApp: ReturnType<typeof createApp> | null = null;
    let copyHolder: HTMLElement | null = null;
    let contentObserver: MutationObserver | null = null;
    let themeObserver: MutationObserver | null = null;
    let activePath = "";
    let themeFlips = 0;
    let lastDark = false;
    let cleanupEggEvents: (() => void) | null = null;
    let copyInjectScheduled = false;
    let miaoApp: ReturnType<typeof createApp> | null = null;
    let miaoHolder: HTMLElement | null = null;
    let cleanupMotions: Array<() => void> = [];
    let cleanupTyping: (() => void) | null = null;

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
    // 其内部外观区不含喵语与说话声开关，需跟随面板重建重新挂载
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
      miaoApp = createApp({ render: () => [h(MiaoToggle), h(VoiceToggle)] });
      miaoApp.mount(miaoHolder);
    }

    function mountCommandCard(command: string): void {
      if (typeof document === "undefined") return;
      const content = document.querySelector<HTMLElement>(".theme-hope-content");
      if (!content) return;
      // 内容容器在路由切换时会被整体重建，只有卡片仍挂在当前容器内才视为已注入
      if (copyHolder && content.contains(copyHolder)) return;
      clearCommandCard();
      copyHolder = document.createElement("div");
      copyHolder.className = "command-copy-card-root";
      content.prepend(copyHolder);
      copyApp = createApp(CopyCommand, { command });
      copyApp.mount(copyHolder);
    }

    function clearCommandCard(): void {
      copyApp?.unmount();
      copyApp = null;
      copyHolder?.remove();
      copyHolder = null;
    }

    // 搜索框由 @vuepress/plugin-slimsearch 内部渲染且每次开合都会重建，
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
        // 收起搜索模态，避免两层弹层叠在一起
        document.querySelector<HTMLButtonElement>(".slimsearch-close-button")?.click();
        openEggPanel();
      }
    }

    // 深色/浅色切换由主题内部管理，只观察 html 上的 dark 类翻转来计数
    function countThemeFlip(): void {
      const isDark = document.documentElement.classList.contains("dark");
      if (isDark === lastDark) return;
      lastDark = isDark;
      if (++themeFlips >= EGG_THRESHOLDS.themeTen) markEgg("themeTen");
    }

    const pageData = usePageData();

    watch(
      () => pageData.value.path,
      (path) => {
        const command = pageData.value.frontmatter?.command;
        activePath = path;
        trackPageVisit(path);
        cleanupTyping?.();
        cleanupTyping = null;
        contentObserver?.disconnect();
        contentObserver = null;
        clearCommandCard();
        if (typeof command !== "string" || !command) return;
        if (typeof document === "undefined") return;
        // 路由切换后页面为异步渲染，.theme-hope-content 会被销毁重建，
        // 故监听 body 而非该容器本身，待内容就绪或重建后重新注入
        contentObserver = new MutationObserver(() => {
          if (pageData.value.path !== activePath) return;
          mountCommandCard(command);
        });
        contentObserver.observe(document.body, { childList: true, subtree: true });
        nextTick(() => mountCommandCard(command));
      },
      { immediate: true }
    );

    onMounted(() => {
      // 纯装饰动效，各自内部判断设备能力（触屏没有指针轨迹）与减少动效偏好
      cleanupMotions = [
        setupPawTrail(),
        setupFirefly(),
        setupCopyBurst(),
        setupCardTilt(),
        setupPointerLight(),
      ];

      injectCopyButtons();
      mountMiaoToggle();
      mountTypingTagline();
      applyMiaoTextToPage();
      observer = new MutationObserver(scheduleInjectCopyButtons);
      observer.observe(document.body, { childList: true, subtree: true });

      onEggUnlocked((id) => {
        const name = EGGS[id];
        if (name) showEggTip(`彩蛋发现：${name}（${eggFound.value.size}/${EGG_TOTAL}）`);
      });
      initEggs();
      cleanupEggEvents = initEggEvents();

      document.addEventListener("input", onSearchInput, true);
      lastDark = document.documentElement.classList.contains("dark");
      themeObserver = new MutationObserver(countThemeFlip);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
    });

    onBeforeUnmount(() => {
      cleanupMotions.forEach((dispose) => dispose());
      cleanupMotions = [];
      cleanupTyping?.();
      cleanupTyping = null;
      observer?.disconnect();
      contentObserver?.disconnect();
      themeObserver?.disconnect();
      cleanupEggEvents?.();
      document.removeEventListener("input", onSearchInput, true);
      miaoApp?.unmount();
      clearCommandCard();
    });
  },
});
