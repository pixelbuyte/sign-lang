import { describe, expect, it } from "vitest";
import {
  classifyAgainstTarget,
  distanceToConfidence,
  feedbackBand,
  feedbackMessage,
} from "@/lib/classifier";
import type { Sign } from "@/lib/types";

const mockSign: Sign = {
  id: "1",
  slug: "test",
  label: "Test",
  category: "X",
  difficulty: "beginner",
  description: "d",
  tips: "Tip one. Tip two.",
  canonical_video_url: "https://example.com/v.mp4",
  canonical_skeleton: Array.from({ length: 21 }, (_, i) => ({
    x: 0.4 + i * 0.001,
    y: 0.45,
    z: 0,
    visibility: 1,
  })),
  created_at: "",
  updated_at: "",
};

describe("distanceToConfidence", () => {
  it("maps small distance to high confidence", () => {
    expect(distanceToConfidence(0)).toBe(1);
  });
});

describe("feedbackBand", () => {
  it("classifies bands", () => {
    expect(feedbackBand(0.8)).toBe("high");
    expect(feedbackBand(0.5)).toBe("mid");
    expect(feedbackBand(0.1)).toBe("low");
  });
});

describe("feedbackMessage", () => {
  it("includes label on high confidence", () => {
    const m = feedbackMessage("Hello", 0.9, "tips");
    expect(m).toContain("Hello");
  });
});

describe("classifyAgainstTarget", () => {
  it("matches identical canonical pose", () => {
    const r = classifyAgainstTarget(mockSign.canonical_skeleton, mockSign);
    expect(r.confidence).toBeGreaterThan(0.9);
    expect(r.predictedSlug).toBe("test");
  });
});
