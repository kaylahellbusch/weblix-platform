import type { MetadataRoute } from "next";
import { getAppOrigin } from "@/lib/auth/redirect";

export default function robots(): MetadataRoute.Robots {
  const origin = getAppOrigin();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/auth", "/login", "/signup", "/reset-password", "/update-password", "/public-site"],
    },
    ...(origin ? { sitemap: `${origin}/sitemap.xml` } : {}),
  };
}
