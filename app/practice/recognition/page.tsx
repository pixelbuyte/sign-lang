import { RecognitionClient } from "./RecognitionClient";

export default function RecognitionPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--sk-fg)]">Recognition</h1>
        <p className="mt-1 text-[var(--sk-muted)]">
          Watch the video and pick the correct label.
        </p>
      </div>
      <RecognitionClient />
    </div>
  );
}
