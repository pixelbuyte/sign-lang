import type { DominantHandSetting } from "./types";

export type NormalizedPoint = {
  x: number;
  y: number;
  z: number;
  visibility?: number;
};

export type NormalizedLandmarkList = NormalizedPoint[];

export interface Handedness {
  index: number;
  score: number;
  label: "Right" | "Left";
}

function bboxArea(landmarks: NormalizedLandmarkList): number {
  let minX = 1,
    maxX = 0,
    minY = 1,
    maxY = 0;
  for (const p of landmarks) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  return (maxX - minX) * (maxY - minY);
}

/**
 * Choose one hand from MediaPipe results. In selfie mode, MediaPipe "Left"/"Right"
 * is from the camera's perspective; we map user dominant-hand preference loosely.
 */
export function pickHandLandmarks(
  multiHandLandmarks: NormalizedLandmarkList[],
  multiHandedness: Handedness[],
  dominant: DominantHandSetting,
): NormalizedLandmarkList | null {
  if (!multiHandLandmarks?.length) return null;
  if (multiHandLandmarks.length === 1) return multiHandLandmarks[0];

  if (dominant === "left" || dominant === "right") {
    const wantLabel = dominant === "right" ? "Right" : "Left";
    const idx = multiHandedness.findIndex((h) => h.label === wantLabel);
    if (idx >= 0 && multiHandLandmarks[idx]) {
      return multiHandLandmarks[idx];
    }
  }

  let best = 0;
  let bestArea = -1;
  for (let i = 0; i < multiHandLandmarks.length; i++) {
    const a = bboxArea(multiHandLandmarks[i]);
    if (a > bestArea) {
      bestArea = a;
      best = i;
    }
  }
  return multiHandLandmarks[best];
}
