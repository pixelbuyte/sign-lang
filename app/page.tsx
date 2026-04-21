import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--sk-fg)]">
          SignSketch
        </h1>
        <p className="mt-2 max-w-2xl text-[var(--sk-muted)]">
          Learn core ASL signs with short lessons, recognition and recall practice,
          and a live camera mode that sketches your hand pose against a reference
          — with immediate feedback. Progress stays in your browser (localStorage).
        </p>
      </div>
      <ul className="flex flex-wrap gap-3">
        <li>
          <Link
            href="/learn"
            className="inline-flex rounded-lg bg-[var(--sk-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--sk-on-accent)]"
          >
            Start learning
          </Link>
        </li>
        <li>
          <Link
            href="/practice"
            className="inline-flex rounded-lg border border-[var(--sk-border)] px-5 py-2.5 text-sm font-medium text-[var(--sk-fg)]"
          >
            Practice modes
          </Link>
        </li>
        <li>
          <Link
            href="/camera"
            className="inline-flex rounded-lg border border-[var(--sk-border)] px-5 py-2.5 text-sm font-medium text-[var(--sk-fg)]"
          >
            Live camera
          </Link>
        </li>
      </ul>
      <section className="rounded-xl border border-[var(--sk-border)] bg-[var(--sk-surface)] p-6">
        <h2 className="text-lg font-semibold text-[var(--sk-fg)]">Privacy</h2>
        <p className="mt-2 text-sm text-[var(--sk-muted)]">
          The camera runs only when you start it. Landmarks are computed in your
          browser; this MVP does not upload video by default.
        </p>
      </section>
    </div>
  );
}
