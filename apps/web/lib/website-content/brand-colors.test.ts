import { describe, expect, it } from "vitest";
import { BRAND_COLORS } from "./brand-colors";

function channel(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function contrastWithWhite(hex: string): number {
  const red = channel(Number.parseInt(hex.slice(1, 3), 16));
  const green = channel(Number.parseInt(hex.slice(3, 5), 16));
  const blue = channel(Number.parseInt(hex.slice(5, 7), 16));
  return 1.05 / (0.2126 * red + 0.7152 * green + 0.0722 * blue + 0.05);
}

describe("brand colors", () => {
  it("keeps every solid brand color WCAG AA against white text", () => {
    for (const color of BRAND_COLORS) expect(contrastWithWhite(color.value), color.name).toBeGreaterThanOrEqual(4.5);
  });
});
