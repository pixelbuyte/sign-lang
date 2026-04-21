export default function PrivacyPage() {
  return (
    <div className="max-w-2xl space-y-4 text-[var(--sk-fg)]">
      <h1>Privacy</h1>
      <p>
        SignSketch MVP runs primarily in your browser. Lesson progress is stored
        in <strong>localStorage</strong> on your device.
      </p>
      <p>
        When you use <strong>Live camera</strong>, video stays on your device
        for landmark detection. This build does not upload raw camera frames or
        recordings unless you explicitly opt in to a future research program
        (not included in this MVP).
      </p>
      <p>
        Third-party scripts may load model assets (for example MediaPipe WASM
        from a CDN) when you start camera mode.
      </p>
    </div>
  );
}
