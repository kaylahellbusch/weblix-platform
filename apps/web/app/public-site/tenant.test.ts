import { describe, expect, it, vi } from "vitest";
import { publicWebsiteDescription } from "@/lib/website-content/host";

vi.mock("@/lib/website-content/public", () => ({ readPublicWebsite: vi.fn() }));
import { xmlEscape } from "./tenant";

describe("public site sharing helpers", () => {
  it("uses owner introduction and trims it to a metadata-safe length", () => {
    const introduction = "  " + "Owner supplied description. ".repeat(20) + "  ";
    const description = publicWebsiteDescription({
      introduction,
      business: { name: "Synthetic Roofing", industry: "roofing", city: "Boise", state: "ID" },
    });
    expect(description).toHaveLength(160);
    expect(description).toMatch(/^Owner supplied description\./);
  });

  it("falls back to factual business details without inventing claims", () => {
    expect(publicWebsiteDescription({
      business: { name: "Synthetic Roofing", industry: "roofing", city: "Boise", state: "ID" },
    })).toBe("Synthetic Roofing is a roofing business in Boise, ID.");
  });

  it("escapes XML values", () => {
    expect(xmlEscape("https://roof.example.test/?a=1&b=2")).toBe("https://roof.example.test/?a=1&amp;b=2");
  });
});
