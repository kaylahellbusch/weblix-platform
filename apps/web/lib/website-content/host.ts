function normalizedRootDomain(rootDomain: string | undefined): string | null {
  const root = rootDomain?.trim().toLowerCase().replace(/\.$/, "");
  if (!root || !/^[a-z0-9.-]+$/.test(root) || root === "vercel.app" || root.endsWith(".vercel.app")) return null;
  return root;
}

/** Recognize tenant hosts; the page validates the label before looking up data. */
export function publicSubdomain(host: string | null, rootDomain: string | undefined): string | null {
  const root = normalizedRootDomain(rootDomain);
  const hostname = host?.toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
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
  const port = root === "localhost" ? requestHost?.match(/:(\d+)$/)?.[0] ?? "" : "";
  const url = `${protocol}://${subdomain}.${root}${port}`;

  return publicSubdomain(new URL(url).host, root) === subdomain ? url : null;
}

export function publicWebsiteAddress(subdomain: string | null, publicUrl: string | null): string {
  if (!subdomain) return "No address yet";
  return publicUrl ? new URL(publicUrl).host : `${subdomain} (no public domain set up yet)`;
}
