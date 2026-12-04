"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  DEFAULT_TEXT_SIZE,
  TEXT_SIZE_CSS_VAR,
  TEXT_SIZE_STORAGE_KEY,
  resolveTextSize,
  textSizePx,
  type TextSize,
} from "@/lib/text-size";

type TextSizeContextValue = {
  size: TextSize;
  setSize: (size: TextSize) => void;
};

const TextSizeContext = createContext<TextSizeContextValue | null>(null);

function applyToDocument(size: TextSize) {
  const html = document.documentElement;
  html.style.setProperty(TEXT_SIZE_CSS_VAR, textSizePx(size));
  html.dataset.textSize = size;
}

export function TextSizeProvider({ children }: { children: ReactNode }) {
  const [size, setSizeState] = useState<TextSize>(DEFAULT_TEXT_SIZE);

  // Pick up the saved size after hydration (the init script has already
  // applied it to <html>, so there is no visible jump).
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(TEXT_SIZE_STORAGE_KEY);
    } catch {
      // localStorage can be blocked (private mode); fall back to the default.
    }
    const resolved = resolveTextSize(stored);
    setSizeState(resolved);
    applyToDocument(resolved);
  }, []);

  const setSize = useCallback((next: TextSize) => {
    setSizeState(next);
    applyToDocument(next);
    try {
      localStorage.setItem(TEXT_SIZE_STORAGE_KEY, next);
    } catch {
      // Not saved, but the size still applies for this visit.
    }
  }, []);

  return <TextSizeContext.Provider value={{ size, setSize }}>{children}</TextSizeContext.Provider>;
}

export function useTextSize(): TextSizeContextValue {
  const ctx = useContext(TextSizeContext);
  if (!ctx) throw new Error("useTextSize must be used inside <TextSizeProvider>");
  return ctx;
}
