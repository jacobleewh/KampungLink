"use client";

import { TEXT_SIZES, TEXT_SIZE_PRESETS } from "@/lib/text-size";
import { useTextSize } from "./TextSizeProvider";

// Sample glyph size per preset, so each button previews its size.
const SAMPLE_CLASS = { large: "text-[20px]", xl: "text-[24px]", huge: "text-[30px]" } as const;

export function TextSizeSwitcher() {
  const { size, setSize } = useTextSize();

  return (
    <fieldset className="w-full">
      <legend className="font-display mb-3 text-xl font-semibold">Text size</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {TEXT_SIZES.map((option) => {
          const selected = option === size;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => setSize(option)}
              className={[
                "flex min-h-[60px] items-center justify-center gap-3 rounded-2xl border-[3px] px-4 py-3",
                "font-semibold transition-colors",
                selected
                  ? "border-teal bg-teal text-white"
                  : "border-teal bg-cream text-teal hover:bg-teal-light",
              ].join(" ")}
            >
              <span
                aria-hidden="true"
                className={`font-display leading-none ${SAMPLE_CLASS[option]}`}
              >
                Aa
              </span>
              <span>{TEXT_SIZE_PRESETS[option].label}</span>
              {selected && <span aria-hidden="true">✓</span>}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
