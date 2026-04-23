import type { Landmark } from "./types";
import type { Sign } from "./types";
import { computeFeatures, euclidean } from "./features";

export interface ClassificationResult {
  /** Best-matching sign slug when over threshold; else null */
  predictedSlug: string | null;
  /** 0–1 confidence (inverse distance, smoothed) */
  confidence: number;
  /** Raw distance in feature space to target sign (if target provided) */
  distanceToTarget?: number;
}

const HIGH = 0.72;
const MID = 0.42;

/**
 * Distance-based “classifier” comparing live features to canonical skeletons.
 * TensorFlow.js can replace the scoring function later (see `runTfPlaceholder`).
 */
export function classifyAgainstCatalog(
  landmarks: Landmark[],
  catalog: Sign[],
): ClassificationResult {
  if (!landmarks?.length) {
    return { predictedSlug: null, confidence: 0 };
  }
  const live = computeFeatures(landmarks);
  let bestSlug: string | null = null;
  let bestDist = Infinity;
  for (const sign of catalog) {
    const canon = computeFeatures(sign.canonical_skeleton);
    const d = euclidean(live, canon);
    if (d < bestDist) {
      bestDist = d;
      bestSlug = sign.slug;
    }
  }
  const confidence = distanceToConfidence(bestDist);
  return {
    predictedSlug: confidence >= MID ? bestSlug : null,
    confidence,
  };
}

export function classifyAgainstTarget(
  landmarks: Landmark[],
  target: Sign,
): ClassificationResult {
  if (!landmarks?.length) {
    return { predictedSlug: null, confidence: 0, distanceToTarget: undefined };
  }
  const live = computeFeatures(landmarks);
  const canon = computeFeatures(target.canonical_skeleton);
  const d = euclidean(live, canon);
  return {
    predictedSlug: d < 2.8 ? target.slug : null,
    confidence: distanceToConfidence(d),
    distanceToTarget: d,
  };
}

/** Map feature-space distance to a pseudo-probability. */
export function distanceToConfidence(distance: number): number {
  return Math.max(0, Math.min(1, 1 / (1 + distance * 0.85)));
}

export function feedbackBand(confidence: number): "high" | "mid" | "low" {
  if (confidence >= HIGH) return "high";
  if (confidence >= MID) return "mid";
  return "low";
}

export function feedbackMessage(
  label: string,
  confidence: number,
  tips: string,
): string {
  const band = feedbackBand(confidence);
  if (band === "high") {
    return `Correct! This is ${label}.`;
  }
  if (band === "mid") {
    return `Almost — adjust to match the reference. Tip: ${tips.split(".")[0]}.`;
  }
  return "Try again — match the reference pose in the panel.";
}

/** Lazy TF.js warmup for future MLP/KNN (placeholder). */
export async function runTfPlaceholder(confidence: number): Promise<number> {
  const tf = await import("@tensorflow/tfjs");
  const t = tf.scalar(confidence);
  const out = tf.relu(t);
  const v = (await out.data())[0];
  t.dispose();
  out.dispose();
  return v;
}
