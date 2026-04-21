"use client";

import { useSettings } from "@/components/providers/SettingsProvider";
import type { DominantHandSetting } from "@/lib/types";

export default function SettingsPage() {
  const { settings, setHighContrast, setFontScale, setDominantHand } =
    useSettings();

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[var(--sk-fg)]">Settings</h1>
        <p className="mt-1 text-[var(--sk-muted)]">
          Accessibility and hand tracking preferences.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--sk-fg)]">Display</h2>
        <label className="flex items-center gap-2 text-sm text-[var(--sk-fg)]">
          <input
            type="checkbox"
            checked={settings.highContrast}
            onChange={(e) => setHighContrast(e.target.checked)}
          />
          High contrast
        </label>
        <div>
          <label htmlFor="font" className="text-sm text-[var(--sk-fg)]">
            Font size ({settings.fontScale.toFixed(2)}×)
          </label>
          <input
            id="font"
            type="range"
            min={0.9}
            max={1.25}
            step={0.05}
            value={settings.fontScale}
            onChange={(e) => setFontScale(parseFloat(e.target.value))}
            className="mt-2 block w-full"
          />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--sk-fg)]">
          Hand tracking
        </h2>
        <fieldset>
          <legend className="text-sm text-[var(--sk-muted)]">
            Dominant hand (when two hands appear)
          </legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {(
              [
                ["auto", "Auto (larger hand)"],
                ["right", "Right"],
                ["left", "Left"],
              ] as const
            ).map(([v, label]) => (
              <label key={v} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="dom"
                  checked={settings.dominantHand === v}
                  onChange={() => setDominantHand(v as DominantHandSetting)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </section>
    </div>
  );
}
