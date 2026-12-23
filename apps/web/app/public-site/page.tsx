import { subdomainSchema } from "@/lib/businesses/publishing";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GranitePreview } from "@/components/granite/preview";
import { publicSubdomain } from "@/lib/website-content/host";
import { readPublicWebsite } from "@/lib/website-content/public";

export const dynamic = "force-dynamic";

const getPublicWebsite = cache(readPublicWebsite);

async function getPreview(searchParams: Promise<{ missing?: string }>) {
  const subdomain = publicSubdomain((await headers()).get("host"), process.env.ROOT_DOMAIN);
  if (!subdomain || !subdomainSchema.safeParse(subdomain).success || (await searchParams).missing) notFound();
  const preview = await getPublicWebsite(subdomain);
  if (!preview) notFound();
  return preview;
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ missing?: string }> }): Promise<Metadata> {
  const preview = await getPreview(searchParams);
  return { title: preview.business.name };
}

export default async function PublicSitePage({ searchParams }: { searchParams: Promise<{ missing?: string }> }) {
  const preview = await getPreview(searchParams);
  return <GranitePreview preview={preview} publicSite />;
}
