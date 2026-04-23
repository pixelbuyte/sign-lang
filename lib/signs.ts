import type { Sign } from "./types";
import signsData from "@/data/signs.json";

export const SIGNS: Sign[] = signsData as Sign[];

export function getSignBySlug(slug: string): Sign | undefined {
  return SIGNS.find((s) => s.slug === slug);
}

export function getCategories(): string[] {
  return [...new Set(SIGNS.map((s) => s.category))].sort();
}

export function getSignsByCategory(category: string): Sign[] {
  return SIGNS.filter((s) => s.category === category);
}

export function listSignMeta(): Omit<
  Sign,
  "canonical_skeleton" | "description" | "tips"
>[] {
  return SIGNS.map(
    ({
      canonical_skeleton: _c,
      description: _d,
      tips: _t,
      ...rest
    }) => rest,
  );
}
