"use client";

import Link from "next/link";
import { useProgress } from "@/components/providers/ProgressProvider";
import { SIGNS } from "@/lib/signs";

export function AppHeader() {
  const { progress } = useProgress();
  const learned = SIGNS.filter((s) => progress.signs[s.id]?.learned).length;
  const total = SIGNS.length;

  return (
    <header className="border-b border-[var(--sk-border)] bg-[var(--sk-surface)] px-4 py-3">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-[var(--sk-fg)]"
        >
          SignSketch
        </Link>
        <p className="text-sm text-[var(--sk-muted)]">
          Learned {learned}/{total} · Streak {progress.streak_days} day
          {progress.streak_days === 1 ? "" : "s"} · Interactions{" "}
          {progress.total_interactions}
        </p>
        <Link
          href="/settings"
          className="rounded-md border border-[var(--sk-border)] px-3 py-1.5 text-sm font-medium text-[var(--sk-fg)] hover:bg-[var(--sk-muted-bg)]"
        >
          Settings
        </Link>
      </div>
    </header>
  );
}
