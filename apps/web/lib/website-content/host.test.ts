import { describe, expect, it } from "vitest";
import { publicSubdomain, publicWebsiteAddress, publicWebsiteUrl } from "./host";

describe("public host routing", () => {
  it("is opt-in, preserves app hosts, and identifies tenant candidates", () => {
    expect(publicSubdomain("roof.localhost:3000", "localhost")).toBe("roof");
    expect(publicSubdomain("ROOF.EXAMPLE.COM", "example.com")).toBe("roof");
    for (const host of ["localhost", "www.localhost", "roof.localhost.evil.test", "roof.localhost:65536", "test.vercel.app"]) {
      expect(publicSubdomain(host, "localhost")).toBeNull();
    }
    expect(publicSubdomain("admin.localhost", "localhost")).toBe("admin");
    expect(publicSubdomain("foo.bar.localhost", "localhost")).toBe("foo.bar");
    expect(publicSubdomain("roof.localhost", undefined)).toBeNull();
    expect(publicSubdomain("roof.vercel.app", "vercel.app")).toBeNull();
  });
});

describe("public website URLs", () => {
  it("returns null when the root domain is unset or would not route", () => {
    expect(publicWebsiteUrl("roof", undefined, "localhost:3000")).toBeNull();
    expect(publicWebsiteUrl("roof", "vercel.app", "localhost:3000")).toBeNull();
    expect(publicWebsiteUrl("roof", "preview.vercel.app", "localhost:3000")).toBeNull();
  });

  it("keeps the request port for localhost", () => {
    const url = publicWebsiteUrl("roof", "localhost", "roof.localhost:3000");
    expect(url).toBe("http://roof.localhost:3000");
    expect(publicSubdomain(new URL(url!).host, "localhost")).toBe("roof");
    expect(publicWebsiteUrl("roof", "localhost", "roof.localhost:65536")).toBeNull();
  });

  it("uses https and only the configured real root domain", () => {
    const url = publicWebsiteUrl("roof", "example.com", "attacker.test:4444");
    expect(url).toBe("https://roof.example.com");
    expect(publicSubdomain(new URL(url!).host, "example.com")).toBe("roof");
  });
});

describe("public website addresses", () => {
  it("keeps a saved subdomain visible when no public domain is configured", () => {
    expect(publicWebsiteAddress("roof", null)).toBe("roof (no public domain set up yet)");
    expect(publicWebsiteAddress(null, null)).toBe("No address yet");
  });
});
