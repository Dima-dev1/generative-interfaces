/** [night, morning] */
export const COLOR = {
  bg: ['#1A0F0A', '#F6EEE2'],
  type: ['#F4E9DA', '#2B1A11'],
  quiet: ['#BBA590', '#6E5645'],
  ember: ['#E8743B', '#E8743B'],
  'ember-type': ['#E8743B', '#A4461A'],
  line: ['#8C6B57', '#96775F'],
  dots: ['#4F392C', '#D5C2AA'],
  problem: ['#FF6B5E', '#B3261E'],
} as const;

export const SPACE = [8, 16, 24, 40, 64, 104] as const;

/** Sizes at 1280, 1440 and 1920. */
export const TYPE = {
  question: [64, 72, 88],
  sentence: [30, 34, 40],
  ask: [20, 22, 24],
  node: [15, 16, 18],
  caption: [13, 13, 14],
} as const;

export const MOTION = {
  leave: { duration: 0.24, ease: [0.4, 0, 1, 1] },
  travel: { duration: 0.8, ease: [0.65, 0, 0.25, 1] },
  arrive: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
  touch: { duration: 0.14, ease: [0.2, 0.8, 0.2, 1] },
  camera: { duration: 1.1, ease: [0.65, 0, 0.25, 1] },
} as const;
export const STAGGER = 0.04;
/** Seconds after a change at which travel and arrival start. */
export const ORDER = { travel: 0.16, arrive: 0.8 } as const;
export const FADE = 0.2;

export function contrast(a: string, b: string): number {
  const light = (hex: string) =>
    [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
      const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
      return sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    }, 0);
  const [high, low] = [light(a), light(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}
