import type { MetadataRoute } from "next";
import { getAppOrigin } from "@/lib/auth/redirect";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getAppOrigin();
  if (!origin) return [];

  return [{ url: origin }, { url: `${origin}/demo` }];
}
