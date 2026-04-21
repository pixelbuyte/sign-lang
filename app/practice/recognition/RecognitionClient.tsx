"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { SIGNS } from "@/lib/signs";
import type { Sign } from "@/lib/types";
import { loadProgress, recordAttempt } from "@/lib/progress-storage";
import { useProgress } from "@/components/providers/ProgressProvider";

function pickQuestion(): { target: Sign; choices: string[] } {
  const target = SIGNS[Math.floor(Math.random() * SIGNS.length)];
  const pool = SIGNS.filter((s) => s.id !== target.id);
  const wrong = new Set<string>();
  while (wrong.size < 3 && wrong.size < pool.length) {
    wrong.add(pool[Math.floor(Math.random() * pool.length)].label);
  }
  const choices = [target.label, ...wrong];
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return { target, choices };
}

export function RecognitionClient() {
  const { replace } = useProgress();
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const q = useMemo(() => pickQuestion(), [round]);

  const submit = useCallback(
    (label: string) => {
      if (selected) return;
      setSelected(label);
      const ok = label === q.target.label;
      setFeedback(
        ok
          ? `Correct — ${q.target.label}.`
          : `Not quite — the answer was ${q.target.label}.`,
      );
      replace(recordAttempt(loadProgress(), q.target.id, ok));
    },
    [q.target, selected],
  );

  const next = () => {
    setFeedback(null);
    setSelected(null);
    setRound((r) => r + 1);
  };

  return (
    <div className="space-y-6">
      <video
        className="aspect-video w-full max-w-xl rounded-xl border border-[var(--sk-border)] bg-black"
        src={q.target.canonical_video_url}
        controls
        loop
        muted
        playsInline
        aria-label={`Video for practice — guess the sign for ${q.target.label}`}
      />
      <p className="text-sm text-[var(--sk-muted)]">
        Which sign is shown? Choose one of four.
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.choices.map((c) => (
          <button
            key={c}
            type="button"
            disabled={!!selected}
            onClick={() => submit(c)}
            className={`rounded-lg border px-4 py-3 text-left text-sm font-medium ${
              selected === c
                ? c === q.target.label
                  ? "border-green-600 bg-green-500/10"
                  : "border-red-600 bg-red-500/10"
                : "border-[var(--sk-border)] text-[var(--sk-fg)] hover:bg-[var(--sk-surface-2)]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      {feedback && (
        <div
          className="rounded-lg border border-[var(--sk-border)] bg-[var(--sk-surface-2)] p-4 text-[var(--sk-fg)]"
          role="status"
          aria-live="polite"
        >
          {feedback}
        </div>
      )}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={next}
          className="rounded-lg border border-[var(--sk-border)] px-4 py-2 text-sm"
        >
          Next question
        </button>
        <Link href="/practice" className="rounded-lg px-4 py-2 text-sm underline">
          Back
        </Link>
      </div>
    </div>
  );
}
