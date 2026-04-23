import type { AppProgress, SignProgress } from "./types";

const KEY = "signsketch_progress_v1";

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function emptyProgressState(): AppProgress {
  return emptyProgress();
}

export function loadProgress(): AppProgress {
  if (typeof window === "undefined") {
    return emptyProgress();
  }
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    const p = JSON.parse(raw) as AppProgress;
    return {
      signs: p.signs ?? {},
      streak_days: p.streak_days ?? 0,
      last_active_date: p.last_active_date ?? null,
      total_interactions: p.total_interactions ?? 0,
    };
  } catch {
    return emptyProgress();
  }
}

function emptyProgress(): AppProgress {
  return {
    signs: {},
    streak_days: 0,
    last_active_date: null,
    total_interactions: 0,
  };
}

export function saveProgress(p: AppProgress): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function bumpStreak(p: AppProgress): AppProgress {
  const t = todayISO();
  if (p.last_active_date === t) return p;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const y = yesterday.toISOString().slice(0, 10);
  const nextStreak =
    p.last_active_date === y ? p.streak_days + 1 : p.last_active_date ? 1 : 1;
  return { ...p, last_active_date: t, streak_days: nextStreak };
}

export function ensureSignProgress(
  p: AppProgress,
  signId: string,
): SignProgress {
  return (
    p.signs[signId] ?? {
      sign_id: signId,
      attempts: 0,
      correct_count: 0,
      last_attempted_at: null,
      learned: false,
    }
  );
}

export function recordAttempt(
  p: AppProgress,
  signId: string,
  correct: boolean,
): AppProgress {
  let next = bumpStreak(p);
  const prev = ensureSignProgress(next, signId);
  const sp: SignProgress = {
    ...prev,
    attempts: prev.attempts + 1,
    correct_count: prev.correct_count + (correct ? 1 : 0),
    last_attempted_at: new Date().toISOString(),
    learned: prev.learned || correct,
  };
  next = {
    ...next,
    signs: { ...next.signs, [signId]: sp },
    total_interactions: next.total_interactions + 1,
  };
  return next;
}

export function setLearned(
  p: AppProgress,
  signId: string,
  learned: boolean,
): AppProgress {
  const prev = ensureSignProgress(p, signId);
  const sp: SignProgress = { ...prev, learned };
  return { ...p, signs: { ...p.signs, [signId]: sp } };
}
