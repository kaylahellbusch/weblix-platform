import type { BusinessSummary } from "@/app/admin/business-views";
import type { WebsiteContent } from "@/lib/website-content/schema";

// Fictional examples only. No ownership IDs, credentials, or database records.
export const demoBusinesses: (BusinessSummary & { phone: string | null; email: string | null; content: WebsiteContent })[] = [
  { id: "juniper", name: "Juniper Flower Studio", industry: "Florist", website: "https://juniper.example", city: "Boise", state: "ID", phone: null, email: "hello@juniper.example",
    content: { headline: "Flowers for everyday moments", introduction: "Seasonal flowers, thoughtfully arranged for your home and celebrations.", services: [{ title: "Seasonal bouquets", description: "A changing selection of fresh arrangements." }, { title: "Event flowers", description: "Flowers chosen to suit your gathering." }], serviceAreas: ["Boise", "Meridian"] } },
  { id: "northline", name: "Northline Plumbing", industry: "Plumbing", website: "https://northline.example", city: "Meridian", state: "ID", phone: null, email: null,
    content: { headline: "Practical care for your home’s plumbing", introduction: "A fictional plumbing business serving the local community.", services: [{ title: "Fixture repairs", description: "Help with taps, sinks, and everyday plumbing repairs." }], serviceAreas: ["Meridian"] } },
  { id: "willow", name: "Willow Coffee House", industry: "Café", website: "https://willow.example", city: "Boise", state: "ID", phone: null, email: "hello@willow.example",
    content: { headline: "A little time for coffee", introduction: "Your fictional neighborhood stop for coffee and conversation.", services: [{ title: "Coffee & tea", description: "Hot drinks for quiet mornings and catch-ups." }], serviceAreas: ["Boise"] } },
];
export const demoCsv = "name,industry,email,city,state\nJuniper Flower Studio,Florist,hello@juniper.example,Boise,ID\nJuniper Flower Studio,Florist,hello@juniper.example,Boise,ID\nNorthline Plumbing,Plumbing,invalid-email,Meridian,ID";
