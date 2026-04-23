"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { DominantHandSetting, UserSettings } from "@/lib/types";

const SETTINGS_KEY = "signsketch_settings_v1";

const defaultSettings: UserSettings = {
  highContrast: false,
  fontScale: 1,
  dominantHand: "auto",
};

type Ctx = {
  settings: UserSettings;
  setHighContrast: (v: boolean) => void;
  setFontScale: (v: number) => void;
  setDominantHand: (v: DominantHandSetting) => void;
};

const SettingsContext = createContext<Ctx | null>(null);

function load(): UserSettings {
  if (typeof window === "undefined") return defaultSettings;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    const p = JSON.parse(raw) as Partial<UserSettings>;
    return {
      highContrast: p.highContrast ?? defaultSettings.highContrast,
      fontScale: Math.min(
        1.25,
        Math.max(0.9, p.fontScale ?? defaultSettings.fontScale),
      ),
      dominantHand: p.dominantHand ?? defaultSettings.dominantHand,
    };
  } catch {
    return defaultSettings;
  }
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);

  useEffect(() => {
    setSettings(load());
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.style.setProperty(
      "--signsketch-font-scale",
      String(settings.fontScale),
    );
    document.documentElement.dataset.highContrast = settings.highContrast
      ? "true"
      : "false";
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  const setHighContrast = useCallback((v: boolean) => {
    setSettings((s) => ({ ...s, highContrast: v }));
  }, []);

  const setFontScale = useCallback((v: number) => {
    setSettings((s) => ({
      ...s,
      fontScale: Math.min(1.25, Math.max(0.9, v)),
    }));
  }, []);

  const setDominantHand = useCallback((v: DominantHandSetting) => {
    setSettings((s) => ({ ...s, dominantHand: v }));
  }, []);

  const value = useMemo(
    () => ({
      settings,
      setHighContrast,
      setFontScale,
      setDominantHand,
    }),
    [settings, setHighContrast, setFontScale, setDominantHand],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
}
