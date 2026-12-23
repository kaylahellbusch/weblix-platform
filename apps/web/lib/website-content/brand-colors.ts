import { z } from "zod";

export const BRAND_COLORS = [
  { name: "evergreen", label: "Evergreen", value: "#1e4f32" },
  { name: "ocean", label: "Ocean", value: "#1e40af" },
  { name: "plum", label: "Plum", value: "#6b21a8" },
  { name: "ruby", label: "Ruby", value: "#b91c1c" },
  { name: "ember", label: "Ember", value: "#9a3412" },
  { name: "slate", label: "Slate", value: "#334155" },
] as const;

export type BrandColor = (typeof BRAND_COLORS)[number]["name"];
export const brandColorNames = BRAND_COLORS.map(color => color.name) as [BrandColor, ...BrandColor[]];
export const brandColorSchema = z.enum(brandColorNames);

export function brandColorValue(color?: BrandColor): string {
  return BRAND_COLORS.find(item => item.name === color)?.value ?? BRAND_COLORS[0].value;
}
