import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--sk-border)] px-4 py-6 text-sm text-[var(--sk-muted)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:justify-between">
        <p>
          Camera runs locally in your browser. No video is uploaded unless you
          later opt in to research features.
        </p>
        <div className="flex gap-4">
          <Link href="/privacy" className="underline hover:text-[var(--sk-fg)]">
            Privacy
          </Link>
          <Link href="/terms" className="underline hover:text-[var(--sk-fg)]">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}
