import { afterEach, describe, expect, it, vi } from "vitest";
import { getAppOrigin } from "./redirect";

afterEach(() => vi.unstubAllEnvs());

describe("app origin", () => {
  it.each(["localhost", "127.0.0.1", "[::1]"])("allows HTTP for local host %s in production", (host) => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", `http://${host}:3000`);
    expect(getAppOrigin()).toBe(`http://${host}:3000`);
  });

  it("rejects non-local HTTP origins in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://app.example.com");
    expect(getAppOrigin()).toBeNull();
  });
});
