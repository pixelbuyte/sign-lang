"use client";

import { HAND_CONNECTIONS } from "@/lib/hand-connections";
import type { Landmark } from "@/lib/types";

export function ReferenceSketch({
  landmarks,
  title,
}: {
  landmarks: Landmark[];
  title: string;
}) {
  const w = 280;
  const h = 280;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={`Reference hand sketch for ${title}`}
      className="h-auto w-full max-w-[280px] text-[var(--sk-fg)]"
    >
      <title>Reference sketch — {title}</title>
      {HAND_CONNECTIONS.map(([a, b], i) => {
        const p1 = landmarks[a];
        const p2 = landmarks[b];
        return (
          <line
            key={i}
            x1={p1.x * w}
            y1={p1.y * h}
            x2={p2.x * w}
            y2={p2.y * h}
            stroke="currentColor"
            strokeWidth={3}
            opacity={0.85}
          />
        );
      })}
      {landmarks.map((p, i) => (
        <circle
          key={i}
          cx={p.x * w}
          cy={p.y * h}
          r={5}
          fill="var(--sk-accent)"
          stroke="var(--sk-surface)"
          strokeWidth={1}
        />
      ))}
    </svg>
  );
}
