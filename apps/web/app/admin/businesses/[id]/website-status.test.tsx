import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { publishBusinessAction } from "./actions";
import { WebsiteStatus } from "./website-status";

vi.mock("./actions", () => ({ publishBusinessAction: vi.fn() }));

const props = {
  businessId: "29d25f3f-2a5c-4c43-bdd5-6b84b8687d21",
  published: false,
  subdomain: "example-roof",
  address: "example-roof (no public domain set up yet)",
  publicUrl: null,
  detailsHref: "/admin/businesses/29d25f3f-2a5c-4c43-bdd5-6b84b8687d21",
  contentHref: "/admin/businesses/29d25f3f-2a5c-4c43-bdd5-6b84b8687d21/content",
  variant: "bar" as const,
};

describe("WebsiteStatus preview bar", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(publishBusinessAction).mockResolvedValue({ formError: "Publishing failed." });
  });

  it("renders publishing failures as an alert", async () => {
    render(<WebsiteStatus {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "Publish" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Publishing failed.");
  });

  it("describes and preserves the publish subdomain input", () => {
    render(<WebsiteStatus {...props} subdomain={null} variant="card" />);
    const subdomain = screen.getByLabelText("Subdomain");
    expect(subdomain).toHaveAttribute("aria-describedby", "card-subdomain-help");
    expect(subdomain).toHaveAttribute("autocapitalize", "none");
    expect(subdomain).toHaveAttribute("autocorrect", "off");
    expect(subdomain).toHaveAttribute("spellcheck", "false");
    expect(screen.getByText("3–40 lowercase letters, digits and single hyphens. No leading or trailing hyphen.")).toBeInTheDocument();
  });

  it.each(["bar", "card"] as const)("shows the unpublished warning and hides View site when no public URL exists (%s)", (variant) => {
    render(<WebsiteStatus {...props} published subdomain="example-roof" variant={variant} />);

    expect(screen.getByText("Marked published, but public website addresses are not set up yet, so it is not reachable.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "View site" })).not.toBeInTheDocument();
  });

  it.each(["bar", "card"] as const)("shows View site and no warning when a public URL exists (%s)", (variant) => {
    render(<WebsiteStatus {...props} published subdomain="example-roof" publicUrl="https://example-roof.example.test" variant={variant} />);

    expect(screen.getByRole("link", { name: "View site" })).toHaveAttribute("href", "https://example-roof.example.test");
    expect(screen.queryByText("Marked published, but public website addresses are not set up yet, so it is not reachable.")).not.toBeInTheDocument();
  });
});
