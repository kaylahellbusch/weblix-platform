// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { cookieSet, createServerClient } = vi.hoisted(() => ({
  cookieSet: vi.fn(),
  createServerClient: vi.fn(),
}));
let setAll: (cookies: { name: string; value: string; options?: object }[]) => void;

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    getAll: vi.fn(() => []),
    set: cookieSet,
  })),
}));
vi.mock("@supabase/ssr", () => ({ createServerClient }));
vi.mock("@/lib/supabase/env", () => ({
  getSupabaseConfig: () => ({ url: "https://example.supabase.co", publishableKey: "test-key" }),
}));

import { createSupabaseServerClient } from "./server";

beforeEach(() => {
  vi.clearAllMocks();
  createServerClient.mockImplementation((_url, _key, options) => {
    setAll = options.cookies.setAll;
    return {};
  });
});

afterEach(() => vi.unstubAllEnvs());

describe("server Supabase client cookies", () => {
  it.each([
    ["test", "http://localhost:3000", false],
    ["production", "https://app.example.com", true],
  ])("sets httpOnly cookies and secure cookies only for production HTTPS", async (nodeEnv, appUrl, secure) => {
    vi.stubEnv("NODE_ENV", nodeEnv);
    vi.stubEnv("NEXT_PUBLIC_APP_URL", appUrl);
    await createSupabaseServerClient();

    setAll([{ name: "sb-auth", value: "session", options: { path: "/" } }]);

    expect(cookieSet).toHaveBeenCalledWith("sb-auth", "session", {
      path: "/",
      httpOnly: true,
      ...(secure ? { secure: true } : {}),
    });
  });
});
