const RECOVERY_WINDOW_SECONDS = 15 * 60;

type VerifiedClaims = {
  amr?: unknown;
};

export function hasRecentRecoveryClaims(
  claims: VerifiedClaims | null | undefined,
  now = Date.now(),
): boolean {
  if (!claims || !Array.isArray(claims.amr)) return false;

  const nowSeconds = Math.floor(now / 1000);
  return claims.amr.some((entry) => {
    if (!entry || typeof entry !== "object") return false;
    const amr = entry as { method?: unknown; timestamp?: unknown };
    return (
      (amr.method === "recovery" || amr.method === "otp") &&
      typeof amr.timestamp === "number" &&
      Number.isFinite(amr.timestamp) &&
      amr.timestamp <= nowSeconds &&
      amr.timestamp >= nowSeconds - RECOVERY_WINDOW_SECONDS
    );
  });
}

export const RECOVERY_REQUIRED_MESSAGE =
  "Your reset link is expired or already used. Request a new link.";
