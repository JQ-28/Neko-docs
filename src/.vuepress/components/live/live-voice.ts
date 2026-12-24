// 首页卡片说话声：把卡片逐字冒出来的字，用 bibibobo 合成成一声一声的「哔哔啵啵」。
// 开关默认关着，用户在外观面板里打开后才发声；页面没有用户手势之前浏览器不让出声，等第一次点按解锁。

import { ref } from "vue";
import type { CardKind } from "./live-peer";
import { synth, type VoiceParams } from "./bibibobo";

const STORAGE_KEY = "neko-live-voice";
const SAMPLE_RATE = 44100;
/** 短句整句直给时，每个字之间隔多久响一声（秒） */
const DIRECT_BLIP_STEP_S = 0.12;
/** 单字音频裁到这么长就够（秒）：最长的一声也不到 0.3 秒 */
const BLIP_TAIL_S = 0.36;

/**
 * 两个角色各一套声线，都改掉了原版「锯齿波 + 固定口型」的电子味：
 * 猫卡偏高偏亮、短促带一点猫叫似的弯音和轻颤，声音轻软；
 * 在线卡稍低一档、几乎不拐弯，平平静静像在报数，但又不像原版路墨那么低沉。
 */
const CARD_VOICES: Readonly<Record<CardKind, VoiceParams>> = {
  neko: {
    scale: [74, 77, 79, 81, 84],
    formant: 1.1,
    maxDur: 0.11,
    hold: 0.8,
    chirp: 0.7,
    fall: 0.4,
    gain: 0.15,
    step: 0.14,
    soft: 0.35,
    meow: 1.2,
    vibrato: 0.005,
    vibratoRate: 6.5,
    attack: 420,
    release: 55,
    q1: 3.5,
    q2: 4.5,
    mix: 0.9,
    vowels: [
      [800, 2000],
      [600, 2600],
      [500, 1400],
      [750, 2200],
      [450, 2800],
    ],
  },
  online: {
    scale: [72, 74, 76, 79],
    formant: 1.12,
    maxDur: 0.11,
    hold: 0.7,
    chirp: 0,
    fall: 0,
    gain: 0.16,
    step: 0.16,
    soft: 0.6,
    meow: 0,
    vibrato: 0.002,
    vibratoRate: 4.5,
    attack: 420,
    release: 55,
    q1: 2.8,
    q2: 3.6,
    mix: 0.7,
    vowels: [
      [600, 1400],
      [500, 1800],
      [650, 1200],
      [480, 2000],
      [700, 1600],
    ],
  },
};

/** 一个汉字、一个英文字母或一个数字算一声；标点和空白不出声 */
const SOUNDED_CHAR = /^[A-Za-z0-9\u4e00-\u9fff]$/;

type LineTone = "none" | "ask" | "shout" | "sad";

export const isVoiceOn = ref(false);
try {
  isVoiceOn.value = typeof window !== "undefined" && localStorage.getItem(STORAGE_KEY) === "1";
} catch {
  // 隐私模式下存储不可用，默认关着
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const activeSources = new Set<AudioBufferSourceNode>();

let currentChars: string[] = [];
let currentKind: CardKind = "neko";
let currentTone: LineTone = "none";
let lastSoundedIndex = -1;

function toneOf(line: string): LineTone {
  if (/[！!]/.test(line)) return "shout";
  if (/[？?]\s*$/.test(line)) return "ask";
  if (/(……|\.\.\.|…)\s*$/.test(line)) return "sad";
  return "none";
}

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined" || typeof AudioContext === "undefined") return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** 这一声用的声线：感叹号整句升 3 个半音，省略号整句降 3 个半音、最后一个字往下滑 */
function voiceFor(kind: CardKind, tone: LineTone, isLast: boolean): Partial<VoiceParams> {
  const base = CARD_VOICES[kind];
  if (tone === "shout") return { ...base, scale: base.scale.map((n) => n + 3) };
  if (tone === "sad") return { ...base, scale: base.scale.map((n) => n - 3), fall: isLast ? -4 : 0 };
  return base;
}

/** 播第 index 个字的那一声；delayS 是往后延多久再响（秒） */
function playChar(index: number, delayS: number): void {
  const char = currentChars[index];
  if (!char || !SOUNDED_CHAR.test(char)) return;
  if (!isVoiceOn.value) return;

  const audio = ensureContext();
  if (!audio || audio.state !== "running" || !master) return;

  const isLast = index === lastSoundedIndex;
  const ask = currentTone === "ask" && isLast;
  const text = ask ? `${char}？` : char;
  const samples = synth(text, {
    voice: voiceFor(currentKind, currentTone, isLast),
    gap: 0,
    sampleRate: SAMPLE_RATE,
  });
  const length = Math.min(samples.length, Math.ceil(BLIP_TAIL_S * SAMPLE_RATE));
  if (length === 0) return;

  const buffer = audio.createBuffer(1, length, SAMPLE_RATE);
  buffer.copyToChannel(samples.subarray(0, length), 0);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(master);
  activeSources.add(source);
  source.onended = () => activeSources.delete(source);
  source.start(audio.currentTime + delayS);
}

function clearLine(): void {
  currentChars = [];
  lastSoundedIndex = -1;
  currentTone = "none";
}

/** 停止当前还在响的声音，并把这一句的上下文清掉 */
export function stopVoice(): void {
  for (const source of activeSources) {
    try {
      source.stop();
    } catch {
      // 已经自然播完的再停会抛异常，忽略即可
    }
  }
  activeSources.clear();
  clearLine();
}

/** 一句话要开口了：先停掉上一句，再把这一句的声线、语气和字记下来 */
export function prepareVoice(kind: CardKind, line: string): void {
  stopVoice();
  currentKind = kind;
  currentChars = [...line];
  currentTone = toneOf(line);
  lastSoundedIndex = -1;
  for (let i = currentChars.length - 1; i >= 0; i -= 1) {
    if (SOUNDED_CHAR.test(currentChars[i] ?? "")) {
      lastSoundedIndex = i;
      break;
    }
  }
}

/** 打字机每冒出一个字就调一次：轮到哪个字就响哪一声 */
export function blipAt(index: number): void {
  if (index < 0 || index >= currentChars.length) return;
  playChar(index, 0);
}

/** 短句整句直给时用：把这一句的字按固定节奏依次排上 */
export function playPrepared(): void {
  let offset = 0;
  for (let i = 0; i < currentChars.length; i += 1) {
    if (!SOUNDED_CHAR.test(currentChars[i] ?? "")) continue;
    playChar(i, offset);
    offset += DIRECT_BLIP_STEP_S;
  }
}

export function toggleVoice(): void {
  isVoiceOn.value = !isVoiceOn.value;
  try {
    localStorage.setItem(STORAGE_KEY, isVoiceOn.value ? "1" : "0");
  } catch {
    // 存储不可用时仅本次会话内生效
  }
  if (isVoiceOn.value) {
    ensureContext();
    return;
  }
  stopVoice();
  if (ctx && ctx.state === "running") void ctx.suspend();
}

/** 浏览器要求用户点一下或按个键之后才允许出声：开着开关时等第一次手势把声音解锁 */
function unlockOnGesture(): void {
  if (!isVoiceOn.value) return;
  const audio = ensureContext();
  if (audio && audio.state === "suspended") void audio.resume();
}

if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", unlockOnGesture, { capture: true, passive: true });
  window.addEventListener("keydown", unlockOnGesture, { capture: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopVoice();
  });
}
