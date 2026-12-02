// Pure helpers ported from the Remotion source. Every scene is a pure function of t (seconds).

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const prog = (t: number, t0: number, dur: number) => clamp((t - t0) / dur);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// Remotion's Easing.out(Easing.cubic) / Easing.inOut(Easing.cubic)
export const eOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const eIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export const appear = (t: number, t0: number, dur: number) => eOut(prog(t, t0, dur));
export const vanish = (t: number, t0: number, dur: number) => eIO(prog(t, t0, dur));

export const mulberry32 = (a: number) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const DURATION = 15;
