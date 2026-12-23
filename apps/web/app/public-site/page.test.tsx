import { describe, expect, it, vi } from "vitest";
import { generateMetadata } from "./page";

vi.mock("@/components/granite/preview", () => ({ GranitePreview: () => null }));
vi.mock("next/headers", () => ({ headers: vi.fn(async () => new Headers({ host: "maria.localhost:3000" })) }));
vi.mock("@/lib/website-content/public", () => ({
  readPublicWebsite: vi.fn(async () => ({
    business: { name: "Maria's Roofing", industry: "roofing", phone: null, email: null, website: null, city: "Boise", state: "ID" },
    headline: "Reliable roofs",
    actions: {},
  })),
}));

describe("public site metadata", () => {
  it("uses the published business name as the document title", async () => {
    vi.stubEnv("ROOT_DOMAIN", "localhost");
    await expect(generateMetadata({ searchParams: Promise.resolve({}) })).resolves.toEqual({
      title: "Maria's Roofing",
      description: "Maria's Roofing is a roofing business in Boise, ID.",
      alternates: { canonical: "http://maria.localhost:3000" },
      openGraph: {
        title: "Maria's Roofing",
        description: "Maria's Roofing is a roofing business in Boise, ID.",
        url: "http://maria.localhost:3000",
      },
    });
  });
});
