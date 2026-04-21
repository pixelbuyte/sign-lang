import { RecallClient } from "./RecallClient";

export default function RecallPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--sk-fg)]">Recall</h1>
        <p className="mt-1 text-[var(--sk-muted)]">
          Watch the clip and type the sign (case-insensitive).
        </p>
      </div>
      <RecallClient />
    </div>
  );
}
