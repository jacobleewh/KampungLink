import { describe, expect, it } from "vitest";
import { DEFAULT_TEXT_SIZE, resolveTextSize, textSizePx } from "./text-size";

describe("text size presets", () => {
  it("defaults to xl", () => {
    expect(DEFAULT_TEXT_SIZE).toBe("xl");
    expect(resolveTextSize(null)).toBe("xl");
    expect(resolveTextSize("nonsense")).toBe("xl");
  });

  it("maps presets to pixel sizes", () => {
    expect(textSizePx("large")).toBe("20px");
    expect(textSizePx("xl")).toBe("24px");
    expect(textSizePx("huge")).toBe("30px");
  });

  it("keeps a valid stored value", () => {
    expect(resolveTextSize("huge")).toBe("huge");
  });
});
