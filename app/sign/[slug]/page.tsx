import Link from "next/link";
import { notFound } from "next/navigation";
import { getSignBySlug } from "@/lib/signs";
import { MarkLearnedButton } from "./ui";

type Props = { params: Promise<{ slug: string }> };

export default async function SignDetailPage({ params }: Props) {
  const { slug } = await params;
  const sign = getSignBySlug(slug);
  if (!sign) notFound();

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-[var(--sk-muted)]">
          <Link href="/learn" className="underline">
            Learn
          </Link>
          {" / "}
          <Link
            href={`/learn/${encodeURIComponent(sign.category)}`}
            className="underline"
          >
            {sign.category}
          </Link>
        </p>
        <h1 className="mt-2 text-3xl font-bold text-[var(--sk-fg)]">
          {sign.label}
        </h1>
        <p className="mt-3 max-w-2xl text-[var(--sk-muted)]">{sign.description}</p>
      </div>

      <section aria-labelledby="video-heading">
        <h2 id="video-heading" className="sr-only">
          Reference video
        </h2>
        <video
          className="aspect-video w-full max-w-2xl rounded-xl border border-[var(--sk-border)] bg-black"
          src={sign.canonical_video_url}
          controls
          loop
          muted
          playsInline
          aria-describedby="video-desc"
        />
        <p id="video-desc" className="mt-2 text-sm text-[var(--sk-muted)]">
          Text equivalent: {sign.description} Tips: {sign.tips}
        </p>
      </section>

      <section className="rounded-xl border border-[var(--sk-border)] bg-[var(--sk-surface)] p-5">
        <h2 className="text-lg font-semibold text-[var(--sk-fg)]">Tips</h2>
        <p className="mt-2 text-[var(--sk-muted)]">{sign.tips}</p>
        <div className="mt-4">
          <MarkLearnedButton signId={sign.id} />
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/camera/${sign.slug}`}
          className="rounded-lg bg-[var(--sk-accent)] px-4 py-2 text-sm font-semibold text-[var(--sk-on-accent)]"
        >
          Practice with camera
        </Link>
        <Link
          href="/practice/recognition"
          className="rounded-lg border border-[var(--sk-border)] px-4 py-2 text-sm font-medium text-[var(--sk-fg)]"
        >
          Recognition practice
        </Link>
        <Link
          href="/practice/recall"
          className="rounded-lg border border-[var(--sk-border)] px-4 py-2 text-sm font-medium text-[var(--sk-fg)]"
        >
          Recall practice
        </Link>
      </div>
    </div>
  );
}
