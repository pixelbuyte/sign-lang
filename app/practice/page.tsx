import Link from "next/link";

export default function PracticeIndexPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--sk-fg)]">Practice</h1>
        <p className="mt-1 text-[var(--sk-muted)]">
          Recognition (multiple choice) and recall (type the word) cover all 50
          signs.
        </p>
      </div>
      <ul className="flex flex-wrap gap-4">
        <li>
          <Link
            href="/practice/recognition"
            className="inline-flex rounded-lg bg-[var(--sk-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--sk-on-accent)]"
          >
            Recognition
          </Link>
        </li>
        <li>
          <Link
            href="/practice/recall"
            className="inline-flex rounded-lg border border-[var(--sk-border)] px-5 py-2.5 text-sm font-medium text-[var(--sk-fg)]"
          >
            Recall
          </Link>
        </li>
      </ul>
    </div>
  );
}
