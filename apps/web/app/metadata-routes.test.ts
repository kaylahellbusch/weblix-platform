import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "./robots";
import sitemap from "./sitemap";

const originalAppUrl = process.env.NEXT_PUBLIC_APP_URL;
const originalNodeEnv = process.env.NODE_ENV;

afterEach(() => {
  if (originalAppUrl === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
  else process.env.NEXT_PUBLIC_APP_URL = originalAppUrl;
  vi.stubEnv("NODE_ENV", originalNodeEnv);
});

describe("metadata routes", () => {
  it("returns the public pages in the sitemap", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://app.example.test/";
    vi.stubEnv("NODE_ENV", "production");

    expect(sitemap()).toEqual([{ url: "https://app.example.test" }, { url: "https://app.example.test/demo" }]);
  });

  it("returns an empty sitemap and no Sitemap directive when the URL is unset in production", () => {
    delete process.env.NEXT_PUBLIC_APP_URL;
    vi.stubEnv("NODE_ENV", "production");

    expect(sitemap()).toEqual([]);
    expect(robots()).not.toHaveProperty("sitemap");
  });

  it("returns an empty sitemap and no Sitemap directive for an invalid production URL", () => {
    process.env.NEXT_PUBLIC_APP_URL = "not a URL";
    vi.stubEnv("NODE_ENV", "production");

    expect(sitemap()).toEqual([]);
    expect(robots()).not.toHaveProperty("sitemap");
  });

  it("allows the root and disallows private app paths", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://app.example.test";
    vi.stubEnv("NODE_ENV", "production");

    expect(robots()).toEqual({
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/auth", "/login", "/signup", "/reset-password", "/update-password", "/public-site"],
      },
      sitemap: "https://app.example.test/sitemap.xml",
    });
  });
});
