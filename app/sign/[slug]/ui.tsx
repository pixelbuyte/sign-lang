"use client";

import { setLearned } from "@/lib/progress-storage";
import { useProgress } from "@/components/providers/ProgressProvider";

export function MarkLearnedButton({ signId }: { signId: string }) {
  const { progress, replace } = useProgress();
  const learned = !!progress.signs[signId]?.learned;

  return (
    <button
      type="button"
      className="rounded-lg border border-[var(--sk-border)] px-4 py-2 text-sm font-medium text-[var(--sk-fg)]"
      aria-pressed={learned}
      onClick={() => {
        replace(setLearned(progress, signId, !learned));
      }}
    >
      {learned ? "Marked as learned" : "Mark as learned"}
    </button>
  );
}
