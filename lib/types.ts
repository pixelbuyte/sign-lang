export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface Landmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface Sign {
  id: string;
  slug: string;
  label: string;
  category: string;
  difficulty: Difficulty;
  description: string;
  tips: string;
  canonical_video_url: string;
  canonical_skeleton: Landmark[];
  created_at: string;
  updated_at: string;
}

/** Per-sign progress aligned with spec UserProgress (client-only: no user_id). */
export interface SignProgress {
  sign_id: string;
  attempts: number;
  correct_count: number;
  last_attempted_at: string | null;
  learned: boolean;
}

export interface AppProgress {
  signs: Record<string, SignProgress>;
  streak_days: number;
  last_active_date: string | null;
  /** Practice + camera interactions (engagement counter). */
  total_interactions: number;
}

export type DominantHandSetting = "left" | "right" | "auto";

export interface UserSettings {
  highContrast: boolean;
  /** 0.9 – 1.25 */
  fontScale: number;
  dominantHand: DominantHandSetting;
}
