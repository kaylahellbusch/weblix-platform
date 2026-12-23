import { describe, expect, it } from "vitest";
import { websiteContentSchema } from "./schema";
import { createStarterDraft, isRoofingIndustry, roofingStarterServices, type StarterDraftBusiness } from "./starter-draft";

const roofing: StarterDraftBusiness = { name: "Neutral Business", industry: "Residential roofing", city: "Boise", state: "ID" };
const nonRoofing: StarterDraftBusiness = { name: "Neutral Business", industry: "Waterproofing", city: "Boise", state: "ID" };
const allRoofingServices = roofingStarterServices();
const fixtures: Array<[StarterDraftBusiness, ReturnType<typeof roofingStarterServices>]> = [
  [roofing, allRoofingServices],
  [{ ...roofing, name: "N".repeat(120) }, allRoofingServices],
  [{ ...roofing, name: "🏠 Neutral Roofing" }, allRoofingServices],
  [{ ...roofing, city: "C".repeat(255), state: "S".repeat(255) }, allRoofingServices],
  [{ ...roofing, city: undefined }, allRoofingServices],
  [{ ...roofing, city: "Boise", state: undefined }, allRoofingServices],
  [{ ...roofing, industry: "Soundproofing" }, allRoofingServices],
  [nonRoofing, roofingStarterServices().slice(0, 2)],
];

describe("createStarterDraft", () => {
  it("passes the content schema for every fixture", () => {
    for (const [business, services] of fixtures) expect(websiteContentSchema.safeParse(createStarterDraft(business, services)).success).toBe(true);
  });

  it("is deterministic", () => {
    expect(createStarterDraft(roofing, roofingStarterServices())).toEqual(createStarterDraft(roofing, roofingStarterServices()));
  });

  it("recognizes only industries containing a word beginning with roof", () => {
    expect(isRoofingIndustry("Residential roofing")).toBe(true);
    expect(isRoofingIndustry("Waterproofing")).toBe(false);
    expect(isRoofingIndustry("Soundproofing")).toBe(false);
  });

  it("keeps generated text neutral", () => {
    const banned = /price|\$|rating|star|review|testimonial|years? in business|since|licensed|insured|bonded|certified|family[- ]owned|locally[- ]owned|warranty|guarantee|free estimate|free inspection|emergency|24\/7|experienced|trusted|expert|professional team|our crew|quality|reliable|best|affordable|fast|satisfaction|promise|years/i;
    for (const [business, services] of fixtures) {
      const content = createStarterDraft(business, services);
      const text = [content.headline, content.introduction, ...content.services.map(service => service.description)].join(" ");
      expect(text).not.toMatch(banned);
    }
  });

  it("does not use a state as a location without a city", () => {
    const content = createStarterDraft({ ...roofing, city: "   ", state: "ID" }, roofingStarterServices().slice(0, 1));
    expect(content.serviceAreas).toEqual([]);
    expect(content.headline).not.toContain("ID");
    expect(content.introduction).not.toContain("ID");
  });

  it("does not add roofing content for non-roofing industries", () => {
    const content = createStarterDraft(nonRoofing, roofingStarterServices());
    expect(content.services).toEqual([]);
    expect(`${content.headline} ${content.introduction}`).not.toMatch(/\broof/i);
    expect(content.serviceAreas).toEqual(["Boise, ID"]);
  });

  it("uses fallback headlines instead of truncating long locations", () => {
    const city = "C".repeat(255);
    expect(createStarterDraft({ ...roofing, city }, []).headline).toBe("Roofing services");
    expect(createStarterDraft({ ...nonRoofing, city }, []).headline).toBe("Services");
  });

  it("keeps the entered business name intact in the introduction", () => {
    const name = "🏠".repeat(120);
    const content = createStarterDraft({ ...roofing, name }, []);
    expect(content.headline).toBe("Roofing services in Boise, ID");
    expect(content.introduction).toContain(name);
  });

  it("only includes the entered city and safely omits an oversized area", () => {
    const content = createStarterDraft({ ...roofing, city: "🏠".repeat(200) }, []);
    expect(content.serviceAreas).toEqual([]);
    expect(content.headline).not.toContain("undefined");
    expect(content.headline).not.toContain("null");
    expect(content.headline).toBe("Roofing services");
  });
});
