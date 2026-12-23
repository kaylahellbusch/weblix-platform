import { afterEach, describe, expect, it, vi } from "vitest";
import { requireAppHost } from "./canonical";

const { get, redirect } = vi.hoisted(() => ({ get: vi.fn(), redirect: vi.fn() }));
vi.mock("next/headers", () => ({ headers: async () => ({ get }) }));
vi.mock("next/navigation", () => ({ redirect }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("requireAppHost", () => {
  it("sends another host to the app origin", async () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://app.example.com");
    get.mockReturnValue("www.app.example.com");

    await requireAppHost("/reset-password");

    expect(redirect).toHaveBeenCalledWith("https://app.example.com/reset-password");
  });

  it("stays on the app origin", async () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://app.example.com");
    get.mockReturnValue("App.Example.com");

    await requireAppHost("/reset-password");

    expect(redirect).not.toHaveBeenCalled();
  });

  it("leaves local servers on other ports alone", async () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000");
    get.mockReturnValue("localhost:3187");

    await requireAppHost("/reset-password");

    expect(redirect).not.toHaveBeenCalled();
  });
});
