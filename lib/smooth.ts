import type { Landmark } from "./types";

/** Exponential moving average on landmark streams to reduce jitter. */
export function smoothLandmarks(
  prev: Landmark[] | null,
  curr: Landmark[],
  alpha = 0.35,
): Landmark[] {
  if (!prev || prev.length !== curr.length) return curr;
  return curr.map((p, i) => {
    const q = prev[i];
    return {
      x: q.x * (1 - alpha) + p.x * alpha,
      y: q.y * (1 - alpha) + p.y * alpha,
      z: q.z * (1 - alpha) + p.z * alpha,
      visibility:
        p.visibility != null && q.visibility != null
          ? q.visibility * (1 - alpha) + p.visibility * alpha
          : p.visibility ?? q.visibility,
    };
  });
}

/** Rolling mean of numbers over maxAgeMs window (timestamps in ms). */
export function pushSmoothedConfidence(
  buffer: { t: number; v: number }[],
  value: number,
  now: number,
  maxAgeMs = 220,
): number {
  buffer.push({ t: now, v: value });
  while (buffer.length && now - buffer[0].t > maxAgeMs) buffer.shift();
  const sum = buffer.reduce((a, b) => a + b.v, 0);
  return buffer.length ? sum / buffer.length : value;
}
