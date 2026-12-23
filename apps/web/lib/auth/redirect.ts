const LOCAL_APP_ORIGIN = "http://localhost:3000";

export function getAppOrigin(): string | null {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    try {
      const url = new URL(configured);
      const localHost = new Set(["localhost", "127.0.0.1", "[::1]"]).has(url.hostname);
      const allowedProtocol =
        url.protocol === "https:" ||
        (url.protocol === "http:" && (process.env.NODE_ENV !== "production" || localHost));
      if (allowedProtocol) {
        return url.origin;
      }
    } catch {
      // Treat an invalid value like an unset value below.
    }
  }

  return process.env.NODE_ENV === "production" ? null : LOCAL_APP_ORIGIN;
}

export function getAuthRedirectUrl(path: string): string | null {
  const origin = getAppOrigin();
  return origin ? `${origin}${path}` : null;
}

export const PASSWORD_RESET_MESSAGE =
  "If an account exists for that email, you will receive a password reset link. Open it in the same browser where you requested it.";
