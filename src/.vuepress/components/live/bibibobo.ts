// bibibobo —— 把一句话变成「哔哔啵啵」的小人说话声。零依赖，浏览器和 Node 都能用。
// 做法只有五步：一条锯齿波 → 两个带通滤波器捏出口型 → 一个字一声（按字算出音高和口型）→ 每个角色一组音阶 → 标点管语气。
// 出自《路墨小剧场》（哈基科技 / Lumoswitch）每期配乐脚本里的同一段代码。MIT 协议。
// 原仓库：https://github.com/hakihakii/bibibobo

const TAU = Math.PI * 2;
const mtof = (m: number): number => 440 * 2 ** ((m - 69) / 12);

export interface VoiceParams {
  readonly scale: readonly number[];
  readonly formant: number;
  readonly maxDur: number;
  readonly hold: number;
  readonly chirp: number;
  readonly fall: number;
  readonly gain: number;
  readonly step: number;
  /** 0 = 纯锯齿波（原版），1 = 纯三角波；中间值是两者混合，越高越圆润 */
  readonly soft?: number;
  /** 每个字中间拱起再落下的弯音幅度（半音），像猫「喵」一下的起伏 */
  readonly meow?: number;
  /** 颤音深度（频率比例）与速度（Hz） */
  readonly vibrato?: number;
  readonly vibratoRate?: number;
  /** 起音与收尾的陡峭程度：越小越慢越柔 */
  readonly attack?: number;
  readonly release?: number;
  /** 两个带通滤波器的共振强度，越高越有「鼻音」 */
  readonly q1?: number;
  readonly q2?: number;
  /** 第二个共振峰的混合比例，越高越亮 */
  readonly mix?: number;
  /** 自定义口型表（两个共振峰频率），不传就用原版五种 */
  readonly vowels?: readonly (readonly [number, number])[];
}

export type VoiceName = "fish" | "lumo";

export interface SynthOptions {
  readonly voice?: VoiceName | Partial<VoiceParams>;
  readonly step?: number;
  readonly sampleRate?: number;
  readonly gap?: number;
}

/** 五种口型：每种只是两个共振峰频率（Hz）。 */
export const VOWELS: readonly (readonly [number, number])[] = [
  [800, 1200],
  [400, 2200],
  [350, 800],
  [600, 1700],
  [300, 2600],
];

/** 声线：音阶（MIDI 音高）、共振峰倍率、每个字的时长上限、字头小滑音、默认语速。 */
export const VOICES: Readonly<Record<VoiceName, VoiceParams>> = {
  fish: { scale: [76, 79, 81, 83, 84], formant: 1.25, maxDur: 0.13, hold: 0.8, chirp: 1.5, fall: 0, gain: 0.16, step: 0.13 },
  lumo: { scale: [62, 64, 67, 69], formant: 0.9, maxDur: 0.2, hold: 0.7, chirp: 0, fall: -2, gain: 0.17, step: 0.16 },
};

/** 同一个字永远得到同一个数，所以同一个字永远是同一声。 */
export const hash = (s: string): number =>
  [...s].reduce((h, c) => (h * 31 + (c.codePointAt(0) ?? 0)) % 9973, 7);

/** 一个汉字算一声，一串英文或数字算一声。 */
export const syllables = (s: string): string[] => s.match(/[A-Za-z_/.0-9]+|[\u4e00-\u9fff]/g) ?? [];

/** 抗混叠锯齿波（polyBLEP），按 soft 比例混入三角波让音色更圆 */
function wave(sampleRate: number, soft: number): (f: number) => number {
  let ph = 0;
  return (f: number): number => {
    const dt = f / sampleRate;
    ph += dt;
    if (ph >= 1) ph -= 1;
    let v = 2 * ph - 1;
    if (ph < dt) {
      const t = ph / dt;
      v -= t + t - t * t - 1;
    } else if (ph > 1 - dt) {
      const t = (ph - 1) / dt;
      v -= t * t + t + t + 1;
    }
    if (soft > 0) {
      const tri = 1 - 4 * Math.abs(ph - 0.5);
      v = v * (1 - soft) + tri * soft;
    }
    return v;
  };
}

/** 状态变量滤波器，取带通输出 */
function bandpass(sampleRate: number): (x: number, fc: number, q: number) => number {
  let lp = 0;
  let bp = 0;
  return (x: number, fc: number, q: number): number => {
    const f = 2 * Math.sin((Math.PI * Math.min(fc, sampleRate / 6)) / sampleRate);
    const hp = x - lp - bp / q;
    bp += f * hp;
    lp += f * bp;
    return bp;
  };
}

/** 把一声写进 out：音高 m，时长 dur 秒，glide 是结尾滑多少个半音，vowel 选口型。 */
export function voice(
  out: Float32Array,
  sampleRate: number,
  t: number,
  m: number,
  dur: number,
  v: VoiceParams,
  glide = 0,
  vowel = 0
): void {
  const osc = wave(sampleRate, v.soft ?? 0);
  const f1 = bandpass(sampleRate);
  const f2 = bandpass(sampleRate);
  const vowelSet = v.vowels ?? VOWELS;
  const shape = vowelSet[vowel % vowelSet.length];
  if (!shape) return;
  const [a, b] = shape;
  const meow = v.meow ?? 0;
  const vibrato = v.vibrato ?? 0.012;
  const vibratoRate = v.vibratoRate ?? 6;
  const attack = v.attack ?? 200;
  const release = v.release ?? 40;
  const q1 = v.q1 ?? 4;
  const q2 = v.q2 ?? 5;
  const mix = v.mix ?? 0.7;
  const start = Math.floor(t * sampleRate);
  const n = Math.floor(dur * sampleRate);
  for (let i = 0; i < n && start + i < out.length; i++) {
    const x = i / sampleRate;
    const contour =
      m +
      glide * (x / dur) +
      v.chirp * Math.exp(-x * 30) +
      meow * Math.sin(Math.PI * (x / dur));
    const pitch = mtof(contour) * (1 + vibrato * Math.sin(TAU * vibratoRate * x));
    const s = osc(pitch);
    const env = Math.min(1, x * attack) * Math.min(1, (dur - x) * release);
    out[start + i] += (f1(s, a * v.formant, q1) + mix * f2(s, b * v.formant, q2)) * env * v.gain;
  }
}

/**
 * 把一句话合成为单声道采样（Float32Array，范围 -1..1）。
 * @param text 要说的话。问号结尾尾音上扬；带感叹号整句升高；省略号结尾整句压低、尾音下滑。
 */
export function synth(text: string, opts: SynthOptions = {}): Float32Array {
  const voiceOpt = opts.voice;
  const v: VoiceParams =
    typeof voiceOpt === "object" ? { ...VOICES.fish, ...voiceOpt } : VOICES[voiceOpt ?? "fish"];
  const sampleRate = opts.sampleRate ?? 44100;
  const step = opts.step ?? v.step;
  const gap = opts.gap ?? 0.22;
  // 按标点切成句子，每句各自套一条语气规则
  const sentences = (text.match(/[^？?！!。.，,、；;…\n]+[？?！!。.，,、；;…]*/g) ?? [])
    .map((s) => ({ text: s, tk: syllables(s) }))
    .filter((s) => s.tk.length > 0);
  const total = sentences.reduce((n, s) => n + s.tk.length * step + gap, 0) + 0.4;
  const out = new Float32Array(Math.ceil(total * sampleRate));
  let t = 0.02;
  for (const { text: sentence, tk } of sentences) {
    const ask = /[？?]$/.test(sentence);
    const shout = /[！!]/.test(sentence);
    const sad = /(……|\.\.\.|…)$/.test(sentence);
    tk.forEach((w, i) => {
      const last = i === tk.length - 1;
      const m = (v.scale[hash(w) % v.scale.length] ?? 69) + (shout ? 3 : 0) - (sad ? 3 : 0);
      const dur = Math.min(step * v.hold, v.maxDur) + (last && (ask || shout || sad) ? 0.1 : 0);
      voice(
        out,
        sampleRate,
        t + i * step,
        m,
        dur,
        v,
        last && ask ? 5 : last && sad ? -4 : last ? v.fall : 0,
        hash(w)
      );
    });
    t += tk.length * step + gap;
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh((out[i] ?? 0) * 2.4);
  return out;
}
