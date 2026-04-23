import type { Landmark } from "./types";
import { normalizeLandmarks } from "./features";

export type JointMatch = "match" | "near" | "mismatch";

function jointStatus(live: Landmark, ref: Landmark): JointMatch {
  const d = Math.hypot(live.x - ref.x, live.y - ref.y, live.z - ref.z);
  if (d < 0.32) return "match";
  if (d < 0.62) return "near";
  return "mismatch";
}

export function perJointStatus(
  live: Landmark[],
  canonical: Landmark[],
): JointMatch[] {
  const ln = normalizeLandmarks(live);
  const rn = normalizeLandmarks(canonical);
  return ln.map((p, i) => jointStatus(p, rn[i]));
}

const COLORS: Record<JointMatch, string> = {
  match: "rgba(34, 197, 94, 0.95)",
  near: "rgba(234, 179, 8, 0.95)",
  mismatch: "rgba(239, 68, 68, 0.9)",
};

const LINE_COLORS: Record<JointMatch, string> = {
  match: "rgba(34, 197, 94, 0.75)",
  near: "rgba(234, 179, 8, 0.75)",
  mismatch: "rgba(239, 68, 68, 0.65)",
};

export function drawSkeletonOverlay(
  ctx: CanvasRenderingContext2D,
  landmarks: Landmark[],
  connections: ReadonlyArray<readonly [number, number]>,
  width: number,
  height: number,
  canonical: Landmark[] | null,
): void {
  ctx.clearRect(0, 0, width, height);
  const jointColors = canonical
    ? perJointStatus(landmarks, canonical)
    : landmarks.map(() => "match" as JointMatch);

  for (const [a, b] of connections) {
    const ja = jointColors[a] ?? "mismatch";
    const jb = jointColors[b] ?? "mismatch";
    const rank =
      ja === "mismatch" || jb === "mismatch"
        ? "mismatch"
        : ja === "near" || jb === "near"
          ? "near"
          : "match";
    const p1 = landmarks[a];
    const p2 = landmarks[b];
    ctx.beginPath();
    ctx.strokeStyle = LINE_COLORS[rank];
    ctx.lineWidth = 3;
    ctx.moveTo(p1.x * width, p1.y * height);
    ctx.lineTo(p2.x * width, p2.y * height);
    ctx.stroke();
  }

  landmarks.forEach((p, i) => {
    const rank = jointColors[i] ?? "match";
    ctx.beginPath();
    ctx.arc(p.x * width, p.y * height, 5, 0, Math.PI * 2);
    ctx.fillStyle = COLORS[rank];
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();
  });
}
