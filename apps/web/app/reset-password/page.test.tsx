import { afterEach, describe, expect, it, vi } from "vitest";
import ResetPasswordPage from "./page";

const { requireAppHost } = vi.hoisted(() => ({ requireAppHost: vi.fn() }));
vi.mock("@/lib/auth/canonical", () => ({ requireAppHost }));
vi.mock("@/app/ui/brand", () => ({ Brand: () => null }));
vi.mock("./reset-password-form", () => ({ ResetPasswordForm: () => null }));

afterEach(() => vi.clearAllMocks());

describe("reset password page", () => {
  it("requires the app host before rendering", async () => {
    await ResetPasswordPage({ searchParams: Promise.resolve({}) });

    expect(requireAppHost).toHaveBeenCalledWith("/reset-password");
  });
});
