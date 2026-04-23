import { describe, expect, it } from "vitest";
import { computeFeatures, euclidean, normalizeLandmarks } from "@/lib/features";
import type { Landmark } from "@/lib/types";

function fakeHand(): Landmark[] {
  return Array.from({ length: 21 }, (_, i) => ({
    x: 0.5 + i * 0.001,
    y: 0.5 - i * 0.001,
    z: 0,
    visibility: 1,
  }));
}

describe("normalizeLandmarks", () => {
  it("centers on wrist", () => {
    const lm = fakeHand();
    const n = normalizeLandmarks(lm);
    expect(n[0].x).toBeCloseTo(0, 5);
    expect(n[0].y).toBeCloseTo(0, 5);
  });
});

describe("computeFeatures", () => {
  it("returns a fixed-length vector", () => {
    const f = computeFeatures(fakeHand());
    expect(f.length).toBeGreaterThan(40);
  });
});

describe("euclidean", () => {
  it("is zero for identical vectors", () => {
    expect(euclidean([1, 2], [1, 2])).toBe(0);
  });
});
