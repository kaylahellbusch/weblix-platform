import { afterEach, describe, expect, it, vi } from "vitest";
import SignupPage from "./page";

const { requireAppHost } = vi.hoisted(() => ({ requireAppHost: vi.fn() }));
vi.mock("@/lib/auth/canonical", () => ({ requireAppHost }));
vi.mock("@/app/ui/brand", () => ({ Brand: () => null }));
vi.mock("./signup-form", () => ({ SignupForm: () => null }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("signup page", () => {
  it("requires the app host when signup is enabled", async () => {
    vi.stubEnv("SIGNUP_ENABLED", "true");

    await SignupPage();

    expect(requireAppHost).toHaveBeenCalledWith("/signup");
  });
});
