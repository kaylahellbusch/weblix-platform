import { render, screen, within } from "@testing-library/react";
import Home, { metadata } from "./page";

it("provides a public product introduction with working entry and section links", () => {
  render(<Home />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Your clients.");
  for (const link of screen.getAllByRole("link", { name: "Log in" })) expect(link).toHaveAttribute("href", "/login");
  const main = screen.getByRole("main");
  expect(within(main).getByRole("link", { name: "Try demo" })).toHaveAttribute("href", "/demo");
  expect(document.getElementById("workspace-examples")).toBeInTheDocument();
  expect(document.getElementById("how-it-works")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/kaylahellbusch/weblix-platform");
  expect(screen.queryByRole("link", { name: /get started|sign up/i })).not.toBeInTheDocument();
  expect(screen.getByText(/Owners can privately preview a roofing website from saved content\. Publishing to business subdomains is built but not turned on for this site yet\./)).toBeInTheDocument();
  expect(screen.getByText(/Illustrative app examples with fictional data/)).toBeInTheDocument();
  expect(metadata.description).not.toMatch(/website generation/i);
});
