import Link from "next/link";
import { notFound } from "next/navigation";
import { getSignsByCategory } from "@/lib/signs";

type Props = { params: Promise<{ category: string }> };

export default async function CategoryPage({ params }: Props) {
  const { category: raw } = await params;
  const category = decodeURIComponent(raw);
  const signs = getSignsByCategory(category);
  if (!signs.length) notFound();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--sk-fg)]">{category}</h1>
        <p className="mt-1 text-[var(--sk-muted)]">{signs.length} signs</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {signs.map((s) => (
          <li key={s.id}>
            <Link
              href={`/sign/${s.slug}`}
              className="block rounded-lg border border-[var(--sk-border)] bg-[var(--sk-surface)] px-4 py-3 text-[var(--sk-fg)] hover:bg-[var(--sk-surface-2)]"
            >
              <span className="font-medium">{s.label}</span>
              <span className="ml-2 text-xs uppercase text-[var(--sk-muted)]">
                {s.difficulty}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
