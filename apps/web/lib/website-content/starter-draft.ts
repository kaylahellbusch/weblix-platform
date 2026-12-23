import type { WebsiteContent } from "./schema";

export type StarterDraftBusiness = {
  name: string;
  industry: string;
  city?: string | null;
  state?: string | null;
};

export type StarterDraftService = { id: string; title: string };
type DraftService = StarterDraftService & { description: string };

const ROOFING_SERVICES: DraftService[] = [
  { id: "roof-repair", title: "Roof repair", description: "Repair work for damaged or worn roofing." },
  { id: "roof-replacement", title: "Roof replacement", description: "Removal and replacement of existing roofing." },
  { id: "roof-inspection", title: "Roof inspection", description: "An assessment of visible roof condition." },
  { id: "roof-maintenance", title: "Roof maintenance", description: "Routine work to keep roofing in usable condition." },
  { id: "shingle-repair", title: "Shingle repair", description: "Repair or replacement of damaged shingles." },
  { id: "metal-roofing", title: "Metal roofing", description: "Roofing made with metal panels or sheets." },
  { id: "tile-roofing", title: "Tile roofing", description: "Roofing made with tile materials." },
  { id: "flat-roofing", title: "Flat roofing", description: "Roofing systems for low-slope surfaces." },
  { id: "skylight-service", title: "Skylight service", description: "Service for skylights installed in a roof." },
  { id: "gutter-service", title: "Gutter service", description: "Cleaning, repair, or replacement of gutters." },
  { id: "roof-drainage", title: "Roof drainage", description: "Work on roof drains and water flow paths." },
  { id: "flashing-repair", title: "Flashing repair", description: "Repair of metal or membrane flashing around roof openings." },
  { id: "chimney-flashing", title: "Chimney flashing", description: "Flashing work where a roof meets a chimney." },
  { id: "roof-ventilation", title: "Roof ventilation", description: "Installation or service of roof ventilation components." },
  { id: "ice-dam-work", title: "Ice dam work", description: "Removal or repair work for ice dams on roofs." },
  { id: "storm-damage", title: "Storm damage repair", description: "Repair work for roof damage after a storm." },
  { id: "leak-repair", title: "Roof leak repair", description: "Repair work for water entry through a roof." },
  { id: "membrane-roofing", title: "Membrane roofing", description: "Roofing made with flexible membrane materials." },
  { id: "roof-coating", title: "Roof coating", description: "Application of a coating to a roof surface." },
  { id: "roof-deck-repair", title: "Roof deck repair", description: "Repair of the structural deck beneath roofing." },
];

function firstNonBlank(...values: Array<string | null | undefined>): string {
  return values.find(value => typeof value === "string" && value.trim() !== "")?.trim() ?? "";
}
function serviceArea(city: string, state: string): string[] {
  const area = state ? `${city}, ${state}` : city;
  return area.length <= 120 ? [area] : [];
}

export function roofingStarterServices(): ReadonlyArray<StarterDraftService> {
  return ROOFING_SERVICES.map(({ id, title }) => ({ id, title }));
}

export function isRoofingIndustry(industry: string | null | undefined): boolean {
  return /\broof/i.test(industry ?? "");
}

export function createStarterDraft(
  business: StarterDraftBusiness,
  chosenServices: readonly StarterDraftService[] = [],
): WebsiteContent {
  const name = firstNonBlank(business.name);
  const city = firstNonBlank(business.city);
  const state = firstNonBlank(business.state);
  const isRoofing = isRoofingIndustry(business.industry);
  const location = city ? (state ? `${city}, ${state}` : city) : "";
  const locationHeadline = isRoofing ? `Roofing services in ${location}` : `Services in ${location}`;
  const headline = location && locationHeadline.length <= 160
    ? locationHeadline
    : isRoofing ? "Roofing services" : "Services";
  const introduction = isRoofing
    ? name ? (location ? `${name} provides roofing services in ${location}.` : `${name} provides roofing services.`) : "Roofing services."
    : name ? (location ? `${name} provides services in ${location}.` : `${name} provides services.`) : "Services.";

  return {
    headline,
    introduction,
    services: isRoofing
      ? chosenServices.slice(0, 20).map(service => ({
        title: firstNonBlank(service.title),
        description: ROOFING_SERVICES.find(item => item.id === service.id)?.description ?? "A roofing service selected for this business.",
      })).filter(service => service.title !== "" && service.title.length <= 120)
      : [],
    serviceAreas: city ? serviceArea(city, state) : [],
  };
}
