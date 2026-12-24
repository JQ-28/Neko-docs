// beepblips.js 的类型声明。
//
// 引擎本身零依赖；这里只描述公共 API。手写 plan 时用 Plan / PlanEvent，
// render() 会在使用前校验它。

export type Mode = 'auto' | 'text' | 'pinyin';
export type Language = 'auto' | 'zh' | 'en' | 'ja';
export type NoteMarks = 'off' | 'auto';
export type Granularity = 'syllable' | 'char';
export type Normalize = false | true | number;
export type VowelName = 'a' | 'e' | 'i' | 'o' | 'u' | 'y' | 'ə' | 'æ' | 'ɛ' | 'apical' | (string & {});
export type OnsetType = 'none' | 'stop' | 'fric' | 'nasal' | 'liquid';
export type SyllableKind = 'latin' | 'pinyin' | 'cjk' | 'kana' | 'other';

export type BeepErrorCode =
  | 'BEEP_VOICE'
  | 'BEEP_OPTION'
  | 'BEEP_CONTOURS'
  | 'BEEP_PLAN'
  | 'BEEP_PITCH'
  | 'BEEP_SAMPLE_RATE'
  | 'BEEP_NORMALIZE'
  | 'BEEP_NO_AUDIO'
  | 'BEEP_NO_BLOB';

export interface BeepError extends TypeError {
  code: BeepErrorCode;
}

export interface Contours {
  decline: [number, number];
  comma: number;
  question: number;
  exclaim: number;
  statement: number;
  ellipsis: number;
  accent: number;
  cjkAccent: number;
}

export interface Vibrato {
  rate: number;
  depth: number;
  onset: number;
}

export interface Articulation {
  consonant: number;
  attack: number;
  release: number;
}

export interface Voice {
  register: number;
  tempo: number;
  formantScale: number;
  tilt: number;
  breath: number;
  jitter: number;
  vibrato: Vibrato;
  source: 'saw' | 'pulse';
  pulseWidth: number;
  articulation: Articulation;
  drive: number;
  gain: number;
  reverb: number;
  contours: Contours;
  vowels?: Record<string, [number, number, number]>;
}

export type VoiceOverrides =
  Partial<Omit<Voice, 'vibrato' | 'articulation' | 'contours' | 'vowels'>>
  & {
    vibrato?: Partial<Vibrato>;
    articulation?: Partial<Articulation>;
    contours?: Partial<Contours>;
    vowels?: Record<string, [number, number, number]>;
  };

export interface AnalyzeOptions {
  /** 每秒音节数，默认取声线的 tempo，钳在 1..30。 */
  tempo?: number;
  mode?: Mode;
  noteMarks?: NoteMarks;
  /** 音名解析用的 MIDI 音域；speak() 默认用声线自己的 register。 */
  register?: number;
  language?: Language | (string & {});
  readNumbers?: boolean;
  readAcronyms?: boolean;
  pauseScale?: number;
  /** 分析阶段的上限，默认 600 秒。 */
  maxDuration?: number;
  /** 把整条时间轴缩放到这个秒数（音高不变）。最后执行，优先于 maxDuration。 */
  targetDuration?: number;
  /** 拉丁词的切分密度：逐音节（默认）或逐字母。 */
  granularity?: Granularity;
  contours?: Partial<Contours>;
}

export interface RenderOptions {
  voice?: string | Voice;
  /** 整体移调，单位半音。 */
  pitch?: number;
  reverb?: number;
  sampleRate?: number;
  seed?: number;
  cues?: boolean;
  /** 峰值归一化：true 对齐到 0.98，数字表示目标峰值。 */
  normalize?: Normalize;
}

export interface SpeakOptions extends AnalyzeOptions, RenderOptions {}

export interface Onset {
  type: OnsetType;
  freq?: number;
  q?: number;
  closure?: number;
  burst?: number;
  lead?: number;
}

export interface Mouth {
  open: number;
  wide: number;
}

export interface SyllableEvent {
  kind: 'syl';
  t0: number;
  t1: number;
  text: string;
  wordId: number;
  vowels: VowelName[];
  onset: Onset;
  coda: 'n' | 'ng' | null;
  /** 相对声线 register 的半音锚点。 */
  pitch: number[];
  amp: number;
  stress: 0 | 1;
  tone: number | null;
  jitter: number;
  kindOf: SyllableKind;
  phraseId: number;
  terminal: boolean;
  finalSyl: boolean;
  /** 绝对 MIDI 音高，只在写了音名时出现。 */
  notes?: number[];
  /** 在 plan.text 里的字符区间 [srcStart, srcEnd)。 */
  srcStart?: number;
  srcEnd?: number;
  moras?: number;
  nasalOnly?: boolean;
}

export interface PauseEvent {
  kind: 'pause';
  t0: number;
  t1: number;
  reason: string;
  after: 'mora' | 'clause' | 'terminal';
  srcStart?: number;
  srcEnd?: number;
}

export type PlanEvent = SyllableEvent | PauseEvent;

export interface Cue {
  i: number;
  text: string;
  t0: number;
  t1: number;
  /** 相对 register 的半音。 */
  pitch: number;
  note?: string;
  vowel: VowelName;
  onset: OnsetType;
  stress: 0 | 1;
  tone: number | null;
  mouth: Mouth;
  srcStart?: number;
  srcEnd?: number;
  /** render() 加上去的绝对 MIDI 音高。 */
  midi?: number;
}

export interface Plan {
  version: 1;
  text: string;
  mode: 'text' | 'pinyin';
  language: string;
  granularity: Granularity;
  tempo: number;
  register?: number;
  events: PlanEvent[];
  cues: Cue[];
  duration: number;
  truncated: boolean;
  warnings: string[];
}

export interface RenderResult {
  samples: Float32Array;
  sampleRate: number;
  duration: number;
  cues: Cue[];
}

export interface SpeakResult extends RenderResult {
  plan: Plan;
}

/** render() 也接受手写的最小 plan：只有 version / duration / events 是必需的。 */
export interface RenderablePlan {
  version: number;
  duration: number;
  events: Array<
    (Partial<Omit<SyllableEvent, 'kind' | 't0' | 't1'>> & {kind: 'syl'; t0: number; t1: number})
    | (Partial<Omit<PauseEvent, 'kind' | 't0' | 't1'>> & {kind: 'pause'; t0: number; t1: number})
  >;
  cues?: Cue[];
  text?: string;
}

export const VOICES: Readonly<Record<string, Readonly<Voice>>>;
export const VOWELS: Readonly<Record<string, readonly [number, number, number]>>;

export function hash(text: string): number;
export function mouthOf(vowel: string): Mouth;
export function defineVoice(overrides: VoiceOverrides, base?: string | Voice): Voice;
export function analyze(text: string, opts?: AnalyzeOptions): Plan;
export function render(plan: RenderablePlan, opts?: RenderOptions): RenderResult;
export function speak(text: string, opts?: SpeakOptions): SpeakResult;
export function toWav(samples: ArrayLike<number>, sampleRate?: number): Uint8Array;
