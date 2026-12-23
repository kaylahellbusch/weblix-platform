function normalizedRootDomain(rootDomain: string | undefined): string | null {
  const root = rootDomain?.trim().toLowerCase().replace(/\.$/, "");
  if (!root || !/^[a-z0-9.-]+$/.test(root) || root === "vercel.app" || root.endsWith(".vercel.app")) return null;
  return root;
}

/** Recognize tenant hosts; the page validates the label before looking up data. */
export function publicSubdomain(host: string | null, rootDomain: string | undefined): string | null {
  const root = normalizedRootDomain(rootDomain);
  const normalizedHost = host?.toLowerCase().replace(/\.$/, "");
  const port = normalizedHost?.match(/:(\d+)$/)?.[1];
  if (port && Number(port) > 65535) return null;
  const hostname = normalizedHost?.replace(/:\d+$/, "");
  if (!root || !hostname || hostname === "vercel.app" || hostname.endsWith(".vercel.app")) return null;
  if (!hostname.endsWith(`.${root}`)) return null;
  const label = hostname.slice(0, -(root.length + 1));
  return label === "www" ? null : label;
}

/**
 * Build the public URL for a published subdomain using the configured root domain.
 * The request host only contributes localhost's development port.
 */
export function publicWebsiteUrl(
  subdomain: string | null,
  rootDomain: string | undefined,
  requestHost: string | null,
): string | null {
  const root = normalizedRootDomain(rootDomain);
  if (!root || !subdomain || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(subdomain)) return null;

  const protocol = root === "localhost" ? "http" : "https";
  const requestPort = root === "localhost" ? requestHost?.match(/:(\d+)$/)?.[1] : undefined;
  if (requestPort && Number(requestPort) > 65535) return null;
  const port = requestPort ? `:${requestPort}` : "";
  const url = `${protocol}://${subdomain}.${root}${port}`;

  return publicSubdomain(new URL(url).host, root) === subdomain ? url : null;
}

export function publicWebsiteAddress(subdomain: string | null, publicUrl: string | null): string {
  if (!subdomain) return "No address yet";
  return publicUrl ? new URL(publicUrl).host : `${subdomain} (no public domain set up yet)`;
}

export function publicWebsiteDescription(preview: {
  business: { name: string; industry: string; city: string | null; state: string | null };
  introduction?: string;
}): string {
  const introduction = preview.introduction?.trim();
  if (introduction) return introduction.slice(0, 160).trimEnd();

  const { name, industry, city, state } = preview.business;
  const location = [city, state].filter(Boolean).join(", ");
  const description = location
    ? `${name} is a ${industry} business in ${location}.`
    : `${name} is a ${industry} business.`;
  return description.slice(0, 160).trimEnd();
}
