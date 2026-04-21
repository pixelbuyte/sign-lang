import Link from "next/link";
import { SIGNS } from "@/lib/signs";

export default function CameraIndexPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--sk-fg)]">Live camera</h1>
        <p className="mt-1 max-w-2xl text-[var(--sk-muted)]">
          Choose a sign to compare your hand pose to the reference sketch and
          looping video. The camera stays off until you press Start on the next
          screen. MediaPipe and TensorFlow.js load only when you start the
          session.
        </p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {SIGNS.map((s) => (
          <li key={s.id}>
            <Link
              href={`/camera/${s.slug}`}
              className="block rounded-lg border border-[var(--sk-border)] bg-[var(--sk-surface)] px-3 py-2 text-sm font-medium text-[var(--sk-fg)] hover:bg-[var(--sk-surface-2)]"
            >
              {s.label}
              <span className="ml-2 text-xs text-[var(--sk-muted)]">
                {s.category}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
