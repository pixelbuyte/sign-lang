import Link from "next/link";
import { notFound } from "next/navigation";
import { getSignBySlug } from "@/lib/signs";
import { CameraView } from "./CameraView";

type Props = { params: Promise<{ slug: string }> };

export default async function CameraSlugPage({ params }: Props) {
  const { slug } = await params;
  const sign = getSignBySlug(slug);
  if (!sign) notFound();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-[var(--sk-muted)]">
          <Link href="/camera" className="underline">
            Live camera
          </Link>
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[var(--sk-fg)]">
          Practice — {sign.label}
        </h1>
      </div>
      <CameraView sign={sign} />
    </div>
  );
}
