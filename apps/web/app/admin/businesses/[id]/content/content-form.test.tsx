import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ContentForm } from "./content-form";
import type { ContentFormState } from "@/lib/website-content/form-state";
const initialContent = { headline: "Original", services: [{ title: "First", description: "Repair" }, { title: "Second", description: "Replace" }], serviceAreas: ["A", "B"] };
const roofingBusiness = { name: "Neutral Roofing", industry: "roofing", city: "Boise", state: "ID" };
describe("website content editor", () => {
  it("shows confirmation only for the latest successful save and dismisses it on edits or errors", async () => {
    const action = vi.fn<(_: ContentFormState, data: FormData) => Promise<ContentFormState>>()
      .mockResolvedValueOnce({ saved: true })
      .mockResolvedValueOnce({ formError: "Invalid headline.", errors: [{ path: "headline", message: "Too long." }] })
      .mockResolvedValue({ saved: true });
    render(<ContentForm initialContent={initialContent} action={action} cancelHref="/admin" />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/Headline/), { target: { value: "Updated" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByRole("status");
    // Nothing new to save until the next edit.
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/Headline/), { target: { value: "x".repeat(161) } });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByRole("alert");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    // Correcting back to the stored value still confirms the next successful save.
    fireEvent.change(screen.getByLabelText(/Headline/), { target: { value: "Original" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await screen.findByRole("status");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Move service 2 up" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
  it("adds, removes and reorders without writing; cancel is a navigation link", () => {
    const action = vi.fn();
    const { container } = render(<ContentForm initialContent={initialContent} action={action} cancelHref="/admin/businesses/example" />);
    fireEvent.click(screen.getByRole("button", { name: "Move service 2 up" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Move service area 1 down" }));
    fireEvent.click(screen.getByRole("button", { name: "Add service" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove service 3" }));
    fireEvent.click(screen.getByRole("button", { name: "Add service area" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove service area 3" }));
    const content = JSON.parse((container.querySelector('[name="content"]') as HTMLInputElement).value);
    expect(content.services.map((item: { title: string }) => item.title)).toEqual(["Second", "First"]);
    expect(content.serviceAreas).toEqual(["B", "A"]);
    expect(screen.getByRole("link", { name: "Cancel" })).toHaveAttribute("href", "/admin/businesses/example");
    expect(screen.getByRole("link", { name: "Preview" })).toHaveAttribute("href", "/admin/businesses/example/preview");
    expect(action).not.toHaveBeenCalled();
  });
  it("retains exact values and order after repeated server validation failures", async () => {
    const action = vi.fn(async (): Promise<ContentFormState> => ({ formError: "Please fix fields.", errors: [{ path: "services.0.title", message: "Title is required." }] }));
    render(<ContentForm initialContent={initialContent} action={action} cancelHref="/admin" />);
    fireEvent.change(screen.getByLabelText(/Service 1 title/), { target: { value: "  " } });
    fireEvent.change(screen.getByLabelText(/Headline/), { target: { value: " My edits " } });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    for (let i = 0; i < 2; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
      await waitFor(() => expect(action).toHaveBeenCalledTimes(i + 1));
      await waitFor(() => expect(screen.getByRole("button", { name: "Save changes" })).toBeEnabled());
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.getByLabelText(/Headline/)).toHaveValue(" My edits ");
      expect(screen.getByLabelText(/Service 1 title/)).toHaveValue("  ");
      expect(screen.getByLabelText(/Service 1 title/)).toHaveAttribute("aria-invalid", "true");
      expect(screen.getByText("Title is required.")).toHaveAttribute("id", "services.0.title-error");
    }
  });
  it("fills a selected starter draft and enables Save without calling the save action", () => {
    const action = vi.fn();
    render(<ContentForm business={roofingBusiness} initialContent={{ services: [], serviceAreas: [] }} action={action} cancelHref="/admin" />);
    fireEvent.click(screen.getByRole("button", { name: "Start with a draft" }));
    const repair = screen.getByRole("checkbox", { name: "Roof repair" });
    expect(screen.getAllByRole("checkbox").every(checkbox => !(checkbox as HTMLInputElement).checked)).toBe(true);
    expect(repair).not.toBeChecked();
    fireEvent.click(repair);
    fireEvent.click(screen.getByRole("button", { name: "Confirm draft" }));
    expect(screen.getByLabelText(/Headline/)).toHaveValue("Roofing services in Boise, ID");
    expect(screen.getByLabelText(/Service 1 title/)).toHaveValue("Roof repair");
    expect(screen.getByRole("button", { name: "Save changes" })).toBeEnabled();
    expect(action).not.toHaveBeenCalled();
  });
  it("keeps the selected brand color when applying a starter draft", () => {
    const action = vi.fn();
    const { container } = render(<ContentForm business={roofingBusiness} initialContent={{ brandColor: "plum", services: [], serviceAreas: [] }} action={action} cancelHref="/admin" />);
    fireEvent.click(screen.getByRole("button", { name: "Start with a draft" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm draft" }));
    expect((container.querySelector('[name="content"]') as HTMLInputElement).value).toContain('"brandColor":"plum"');
  });
  it("asks before replacing existing text and leaves it unchanged when declined", () => {
    const action = vi.fn();
    render(<ContentForm business={roofingBusiness} initialContent={initialContent} action={action} cancelHref="/admin" />);
    fireEvent.click(screen.getByRole("button", { name: "Start with a draft" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm draft" }));
    const confirmation = screen.getByRole("alert");
    expect(confirmation).toHaveTextContent("Existing headline, service areas will be replaced. Existing services will be kept.");
    expect(confirmation).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Keep editing" }));
    expect(screen.getByLabelText(/Headline/)).toHaveValue("Original");
    expect(screen.getByLabelText(/Service 1 title/)).toHaveValue("First");
    expect(action).not.toHaveBeenCalled();
  });
  it("keeps existing services and areas when the draft has neither", () => {
    const action = vi.fn();
    render(<ContentForm business={{ name: "Neutral Business", industry: "plumbing" }} initialContent={initialContent} action={action} cancelHref="/admin" />);
    fireEvent.click(screen.getByRole("button", { name: "Start with a draft" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm draft" }));
    expect(screen.getByLabelText(/Service 1 title/)).toHaveValue("First");
    expect(screen.getByLabelText(/Service area 1/)).toHaveValue("A");
  });
  it("describes exactly which existing fields are replaced and kept", () => {
    const action = vi.fn();
    render(<ContentForm business={{ name: "Neutral Business", industry: "plumbing" }} initialContent={initialContent} action={action} cancelHref="/admin" />);
    fireEvent.click(screen.getByRole("button", { name: "Start with a draft" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirm draft" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Existing headline will be replaced. Existing services, service areas will be kept.");
  });
  it("disables draft controls while saving", async () => {
    let resolveSave: (state: ContentFormState) => void = () => undefined;
    const action = vi.fn(() => new Promise<ContentFormState>(resolve => { resolveSave = resolve; }));
    render(<ContentForm business={roofingBusiness} initialContent={{ services: [], serviceAreas: [] }} action={action} cancelHref="/admin" />);
    fireEvent.click(screen.getByRole("button", { name: "Start with a draft" }));
    fireEvent.change(screen.getByLabelText(/Headline/), { target: { value: "Edited" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    await waitFor(() => expect(action).toHaveBeenCalled());
    expect(screen.getByRole("button", { name: "Start with a draft" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Confirm draft" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    await act(async () => resolveSave({ saved: true }));
  });
});
it("opens the collapsed Introduction panel when a server validation error targets it", async () => {
  const action = vi.fn(async (): Promise<ContentFormState> => ({ formError: "Please fix Introduction.", errors: [{ path: "introduction", message: "Introduction is too long." }] }));
  render(<ContentForm initialContent={initialContent} action={action} cancelHref="/admin" />);
  const introduction = screen.getByLabelText(/Introduction \(up to/);
  expect(introduction.closest("details")).not.toHaveAttribute("open");
  fireEvent.change(screen.getByLabelText(/Headline/), { target: { value: "Updated" } });
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await screen.findByRole("alert");
  expect(introduction.closest("details")).toHaveAttribute("open");
  expect(introduction).toHaveAttribute("aria-describedby", "introduction-error");
});
