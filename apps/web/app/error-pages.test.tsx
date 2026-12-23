import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import RootError from "./error";
import RootNotFound from "./not-found";
import GlobalError from "./global-error";
import PublicSiteError from "./public-site/error";
import PublicSiteNotFound from "./public-site/not-found";
import AdminError from "./admin/error";
import AdminNotFound from "./admin/not-found";
import DemoNotFound from "./demo/not-found";

const error = new Error("private implementation detail");

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  document.title = "Weblix Platform";
});

describe("error and not-found pages", () => {
  it.each([
    ["the Weblix not-found page", RootNotFound],
    ["the admin not-found page", AdminNotFound],
    ["the demo not-found page", DemoNotFound],
  ])("renders %s with a heading", (_name, Component) => {
    render(<Component />);
    expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
  });

  it.each([
    ["the global error page", GlobalError],
    ["the public-site error page", PublicSiteError],
  ])("renders %s with a heading", (_name, Component) => {
    render(<Component error={error} retry={vi.fn()} />);
    expect(screen.getByRole("heading", { level: 1 })).toBeVisible();
  });

  it("renders the public-site not-found sentence exactly once", () => {
    render(<PublicSiteNotFound />);
    expect(screen.getAllByText("This page could not be found.")).toHaveLength(1);
    expect(document.body.textContent).not.toContain("Weblix");
    expect(document.title).toBe("Page not found");
  });

  it.each([
    ["the root error page", RootError],
    ["the global error page", GlobalError],
    ["the public-site error page", PublicSiteError],
    ["the admin error page", AdminError],
  ])("calls retry from %s", (_name, Component) => {
    const retry = vi.fn();
    render(<Component error={error} retry={retry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it.each([
    ["root error", RootError],
    ["global error", GlobalError],
    ["public-site error", PublicSiteError],
    ["admin error", AdminError],
  ])("does not leak the error message from %s", (_name, Component) => {
    render(<Component error={error} retry={vi.fn()} />);
    expect(document.body.textContent).not.toContain(error.message);
  });

  it("keeps the public-site error neutral", () => {
    render(<PublicSiteError error={error} retry={vi.fn()} />);
    expect(document.body.textContent).not.toContain("Weblix");
    expect(document.title).toBe("Something went wrong");
  });
});
