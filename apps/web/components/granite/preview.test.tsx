import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GranitePreview } from "./preview";

vi.mock("next/font/google", () => ({ Inter: () => ({ className: "inter" }) }));

const preview = {
  business: { name: "Example Roofing", industry: "Roofing", phone: null, email: null, website: null, city: null, state: null },
  headline: "Example Roofing",
  actions: {},
};

describe("Granite contact wording", () => {
  it.each([false, true])("does not invent offers when publicSite=%s", (publicSite) => {
    const { container } = render(<GranitePreview preview={preview} publicSite={publicSite} />);
    expect(container).not.toHaveTextContent(/free|estimate|guarantee|warranty|insured|licensed/i);
    expect(screen.getByRole("link", { name: "Contact us" })).toHaveAttribute("href", "#contact");
    if (publicSite) expect(screen.queryByRole("button", { name: "Contact us" })).not.toBeInTheDocument();
    else expect(screen.getByRole("button", { name: "Contact us" })).toBeDisabled();
  });

  it("keeps the demo form in the private preview but omits it from the public site", () => {
    const { rerender } = render(<GranitePreview preview={preview} />);
    expect(screen.getByText("Demo only — this form sends nothing.")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Demo contact form" })).toBeInTheDocument();

    rerender(<GranitePreview preview={preview} publicSite />);
    expect(screen.queryByText("Demo only — this form sends nothing.")).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Demo contact form" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Contact us" })).not.toBeInTheDocument();
  });

  it("uses a neutral private preview label", () => {
    render(<GranitePreview preview={preview} />);
    expect(screen.getByText("Website preview · Read-only")).toBeInTheDocument();
    expect(screen.queryByText(/Not published/)).not.toBeInTheDocument();
  });

  it.each([false, true])("applies a saved brand color to the CSS variable on %s site", (publicSite) => {
    render(<GranitePreview preview={{ ...preview, brandColor: "plum" }} publicSite={publicSite} />);
    expect(screen.getByRole("article")).toHaveStyle({ "--brand-color": "#6b21a8" });
  });

  it("keeps public call, email, and location contact information", () => {
    render(<GranitePreview publicSite preview={{
      ...preview,
      business: { ...preview.business, phone: "208-555-0100", email: "hello@example.test", city: "Boise", state: "ID" },
      actions: { phone: "tel:2085550100", email: "mailto:hello%40example.test" },
    }} />);
    expect(screen.getAllByText("208-555-0100").length).toBeGreaterThan(0);
    expect(screen.getAllByText("hello@example.test").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Boise, ID").length).toBeGreaterThan(0);
  });
});

describe("Granite public contact form", () => {
  it("renders the real contact form only for public sites", () => {
    const { rerender } = render(<GranitePreview preview={preview} publicSite />);
    expect(screen.getByRole("heading", { name: "Send us a message" })).toBeInTheDocument();

    rerender(<GranitePreview preview={preview} publicSite={false} />);
    expect(screen.queryByRole("heading", { name: "Send us a message" })).not.toBeInTheDocument();
  });
});
