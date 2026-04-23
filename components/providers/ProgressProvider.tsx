"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AppProgress } from "@/lib/types";
import {
  emptyProgressState,
  loadProgress,
  saveProgress,
} from "@/lib/progress-storage";

type Ctx = {
  progress: AppProgress;
  refresh: () => void;
  replace: (p: AppProgress) => void;
};

const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<AppProgress>(emptyProgressState);

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const refresh = useCallback(() => {
    setProgress(loadProgress());
  }, []);

  const replace = useCallback((p: AppProgress) => {
    setProgress(p);
  }, []);

  const value = useMemo(
    () => ({ progress, refresh, replace }),
    [progress, refresh, replace],
  );

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}
