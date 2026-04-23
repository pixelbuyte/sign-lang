import type { Landmark } from "./types";

/**
 * Normalization: wrist-relative positions, scaled by hand size (max distance
 * wrist → middle finger MCP, index 9 in MediaPipe order).
 */
const WRIST = 0;
const MIDDLE_MCP = 9;

export function handScale(landmarks: Landmark[]): number {
  const w = landmarks[WRIST];
  const m = landmarks[MIDDLE_MCP];
  const dx = m.x - w.x;
  const dy = m.y - w.y;
  const dz = m.z - w.z;
  const d = Math.hypot(dx, dy, dz);
  return Math.max(d, 1e-6);
}

export function normalizeLandmarks(landmarks: Landmark[]): Landmark[] {
  const w = landmarks[WRIST];
  const scale = handScale(landmarks);
  return landmarks.map((p) => ({
    x: (p.x - w.x) / scale,
    y: (p.y - w.y) / scale,
    z: (p.z - w.z) / scale,
    visibility: p.visibility,
  }));
}

function angle(a: Landmark, b: Landmark, c: Landmark): number {
  const abx = b.x - a.x;
  const aby = b.y - a.y;
  const abz = b.z - a.z;
  const cbx = b.x - c.x;
  const cby = b.y - c.y;
  const cbz = b.z - c.z;
  const dot = abx * -cbx + aby * -cby + abz * -cbz;
  const m1 = Math.hypot(abx, aby, abz);
  const m2 = Math.hypot(cbx, cby, cbz);
  const cos = Math.min(1, Math.max(-1, dot / (m1 * m2 || 1)));
  return Math.acos(cos);
}

/** Finger chain angles: thumb(1-3), index(1-3), middle, ring, pinky — 15 angles. */
const CHAINS: [number, number, number][] = [
  [1, 2, 3],
  [2, 3, 4],
  [5, 6, 7],
  [6, 7, 8],
  [9, 10, 11],
  [10, 11, 12],
  [13, 14, 15],
  [14, 15, 16],
  [17, 18, 19],
  [18, 19, 20],
];

export function computeFeatures(landmarks: Landmark[]): number[] {
  const n = normalizeLandmarks(landmarks);
  const features: number[] = [];
  for (let i = 1; i < n.length; i++) {
    features.push(n[i].x, n[i].y, n[i].z);
  }
  for (const [i, j, k] of CHAINS) {
    features.push(angle(n[i], n[j], n[k]));
  }
  const palmA = n[5];
  const palmB = n[17];
  const palmC = n[0];
  const ex = palmB.x - palmA.x;
  const ey = palmB.y - palmA.y;
  const ez = palmB.z - palmA.z;
  const fx = palmC.x - palmA.x;
  const fy = palmC.y - palmA.y;
  const fz = palmC.z - palmA.z;
  const nx = ey * fz - ez * fy;
  const ny = ez * fx - ex * fz;
  const nz = ex * fy - ey * fx;
  const nm = Math.hypot(nx, ny, nz) || 1;
  features.push(nx / nm, ny / nm, nz / nm);
  return features;
}

export function euclidean(a: number[], b: number[]): number {
  let s = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const d = a[i] - b[i];
    s += d * d;
  }
  return Math.sqrt(s);
}
