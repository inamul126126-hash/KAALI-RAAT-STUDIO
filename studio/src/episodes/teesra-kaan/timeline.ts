import { Easing, interpolate } from "remotion";
import audioMetaRaw from "./audioMeta.json";

export type AudioLine = {
  readonly name: string;
  readonly start: number;
  readonly dur: number;
  readonly end: number;
  readonly caption: string;
  readonly fx: string;
};

export type AudioMeta = {
  readonly lines: readonly AudioLine[];
  readonly frameAmp: readonly number[];
  readonly voAmp: readonly number[];
};

export const AUDIO_META = audioMetaRaw as AudioMeta;

export const FPS = 30;
export const TOTAL_FRAMES = 1200; // Strictly 40.00 seconds

// Contiguous 9-scene frame boundaries (matches 40s storyboard)
export const SCENES = {
  s1Hook: { start: 0, end: 90 }, // 00:00-00:03 (3s)
  s2Setup: { start: 90, end: 210 }, // 00:03-00:07 (4s)
  s3Anomaly: { start: 210, end: 330 }, // 00:07-00:11 (4s)
  s4Escalation: { start: 330, end: 480 }, // 00:11-00:16 (5s)
  s5Spectrogram: { start: 480, end: 630 }, // 00:16-00:21 (5s)
  s6Panic: { start: 630, end: 780 }, // 00:21-00:26 (5s)
  s7VoiceId: { start: 780, end: 900 }, // 00:26-00:30 (4s)
  s8Twist: { start: 900, end: 1080 }, // 00:30-00:36 (6s)
  s9Cliffhanger: { start: 1080, end: 1200 }, // 00:36-00:40 (4s)
} as const;

export const BLACK_CUT_FRAME = 1189; // 39.63s — third tap hard slam to black

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function rangeProgress(
  frame: number,
  start: number,
  end: number,
  easing: (t: number) => number = Easing.inOut(Easing.cubic),
): number {
  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
}

export function getAudioAmp(frame: number): number {
  const idx = Math.max(0, Math.min(AUDIO_META.frameAmp.length - 1, Math.round(frame)));
  return AUDIO_META.frameAmp[idx] ?? 0;
}

export function getVoAmp(frame: number): number {
  const idx = Math.max(0, Math.min(AUDIO_META.voAmp.length - 1, Math.round(frame)));
  return AUDIO_META.voAmp[idx] ?? 0;
}

export function getActiveCaption(frame: number): AudioLine | null {
  const sec = frame / FPS;
  // Prefer later overlapping voice (e.g., future distorted / talkback)
  const matches = AUDIO_META.lines.filter(
    (l) => l.caption.length > 0 && sec >= l.start - 0.05 && sec <= l.end + 0.14,
  );
  if (matches.length === 0) return null;
  return matches[matches.length - 1];
}

export function pseudoRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function getSceneNumber(frame: number): number {
  if (frame < 90) return 1;
  if (frame < 210) return 2;
  if (frame < 330) return 3;
  if (frame < 480) return 4;
  if (frame < 630) return 5;
  if (frame < 780) return 6;
  if (frame < 900) return 7;
  if (frame < 1080) return 8;
  return 9;
}
