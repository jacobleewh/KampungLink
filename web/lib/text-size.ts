export const TEXT_SIZE_PRESETS = {
  large: { label: "Large", px: 20 },
  xl: { label: "Extra large", px: 24 },
  huge: { label: "Huge", px: 30 },
} as const;

export type TextSize = keyof typeof TEXT_SIZE_PRESETS;

export const TEXT_SIZES = Object.keys(TEXT_SIZE_PRESETS) as TextSize[];
export const DEFAULT_TEXT_SIZE: TextSize = "xl";
export const TEXT_SIZE_STORAGE_KEY = "kl-text-size";
export const TEXT_SIZE_CSS_VAR = "--kl-base-size";

export function isTextSize(value: unknown): value is TextSize {
  return typeof value === "string" && value in TEXT_SIZE_PRESETS;
}

/** Turns whatever is in storage (or nothing) into a valid preset. */
export function resolveTextSize(stored: string | null | undefined): TextSize {
  return isTextSize(stored) ? stored : DEFAULT_TEXT_SIZE;
}

export function textSizePx(size: TextSize): string {
  return `${TEXT_SIZE_PRESETS[size].px}px`;
}

/**
 * Runs in <head> before React hydrates, so the saved size is applied on the
 * first paint and the page never jumps from one size to another.
 */
export const textSizeInitScript = `(function(){try{
var p=${JSON.stringify(Object.fromEntries(TEXT_SIZES.map((s) => [s, TEXT_SIZE_PRESETS[s].px])))};
var s=localStorage.getItem(${JSON.stringify(TEXT_SIZE_STORAGE_KEY)});
if(!p[s])s=${JSON.stringify(DEFAULT_TEXT_SIZE)};
var d=document.documentElement;
d.style.setProperty(${JSON.stringify(TEXT_SIZE_CSS_VAR)},p[s]+"px");
d.dataset.textSize=s;
}catch(e){}})();`;
