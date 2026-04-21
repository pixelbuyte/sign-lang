import Link from "next/link";
import { getCategories } from "@/lib/signs";

export default function LearnIndexPage() {
  const categories = getCategories();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--sk-fg)]">Learn</h1>
        <p className="mt-1 text-[var(--sk-muted)]">
          Pick a category to browse 50 core ASL signs.
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {categories.map((cat) => (
          <li key={cat}>
            <Link
              href={`/learn/${encodeURIComponent(cat)}`}
              className="block rounded-xl border border-[var(--sk-border)] bg-[var(--sk-surface)] p-5 font-medium text-[var(--sk-fg)] hover:bg-[var(--sk-surface-2)]"
            >
              {cat}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
