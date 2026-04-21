"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SIGNS } from "@/lib/signs";
import { loadProgress, recordAttempt } from "@/lib/progress-storage";
import { useProgress } from "@/components/providers/ProgressProvider";

function normalize(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

function synonyms(label: string): string[] {
  const n = normalize(label);
  const out = new Set<string>([n]);
  if (n === "thank you") out.add("thank-you");
  if (n === "nice to meet you") out.add("nice-to-meet-you");
  return [...out];
}

export function RecallClient() {
  const [round, setRound] = useState(0);
  const target = useMemo(
    () => SIGNS[Math.floor(Math.random() * SIGNS.length)],
    [round],
  );
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);

  const check = () => {
    if (locked) return;
    const v = normalize(value);
    const ok = synonyms(target.label).some((s) => v === s || v === s.replace(/-/g, " "));
    setFeedback(
      ok
        ? `Correct — ${target.label}.`
        : `Not quite — the answer was ${target.label}.`,
    );
    setLocked(true);
    replace(recordAttempt(loadProgress(), target.id, ok));
  };

  const next = () => {
    setValue("");
    setFeedback(null);
    setLocked(false);
    setRound((r) => r + 1);
  };

  return (
    <div className="space-y-6">
      <video
        className="aspect-video w-full max-w-xl rounded-xl border border-[var(--sk-border)] bg-black"
        src={target.canonical_video_url}
        controls
        loop
        muted
        playsInline
      />
      <label className="block text-sm font-medium text-[var(--sk-fg)]">
        Type the word or phrase for this sign
        <input
          className="mt-2 w-full max-w-md rounded-lg border border-[var(--sk-border)] bg-[var(--sk-surface)] px-3 py-2 text-[var(--sk-fg)]"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={locked}
          autoComplete="off"
          onKeyDown={(e) => {
            if (e.key === "Enter") check();
          }}
        />
      </label>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={check}
          disabled={locked}
          className="rounded-lg bg-[var(--sk-accent)] px-4 py-2 text-sm font-semibold text-[var(--sk-on-accent)] disabled:opacity-50"
        >
          Check
        </button>
        <button
          type="button"
          onClick={next}
          className="rounded-lg border border-[var(--sk-border)] px-4 py-2 text-sm"
        >
          Next
        </button>
        <Link href="/practice" className="rounded-lg px-4 py-2 text-sm underline">
          Back
        </Link>
      </div>
      {feedback && (
        <p className="text-[var(--sk-fg)]" role="status" aria-live="polite">
          {feedback}
        </p>
      )}
    </div>
  );
}
