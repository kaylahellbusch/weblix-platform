import { describe, expect, it, vi } from "vitest";
import {
  getBusinessByIdForOwner,
  listBusinessesByOwner,
  updatePublishingForOwner,
} from "@/lib/businesses/repository";

function createMockSupabaseForBusinessLookup(response: {
  data: unknown;
  error: unknown;
}) {
  const maybeSingle = vi.fn().mockResolvedValue(response);
  const eqById = vi.fn().mockReturnValue({ maybeSingle });
  const eqByOwner = vi.fn().mockReturnValue({ eq: eqById });
  const select = vi.fn().mockReturnValue({ eq: eqByOwner });
  const from = vi.fn().mockReturnValue({ select });

  return {
    client: { from } as unknown as Parameters<typeof getBusinessByIdForOwner>[0],
    from,
    select,
    eqByOwner,
    eqById,
  };
}

function createMockSupabaseForBusinessList(response: {
  data: unknown;
  error: unknown;
}) {
  const order = vi.fn().mockResolvedValue(response);
  const eq = vi.fn().mockReturnValue({ order });
  const select = vi.fn().mockReturnValue({ eq });
  const from = vi.fn().mockReturnValue({ select });

  return {
    client: { from } as unknown as Parameters<typeof listBusinessesByOwner>[0],
    from,
    select,
    eq,
    order,
  };
}

function createMockSupabaseForPublishing(response: { data: unknown; error: unknown }) {
  const query = {
    update: vi.fn(),
    eq: vi.fn(),
    select: vi.fn(),
    maybeSingle: vi.fn().mockResolvedValue(response),
  };
  query.update.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  query.select.mockReturnValue(query);
  const from = vi.fn().mockReturnValue(query);
  return { client: { from } as unknown as Parameters<typeof updatePublishingForOwner>[0], from, ...query };
}

describe("updatePublishingForOwner", () => {
  it("updates only publishing fields and scopes by owner and ID", async () => {
    const mock = createMockSupabaseForPublishing({ data: { id: "business-1" }, error: null });
    await updatePublishingForOwner(mock.client, "business-1", "owner-1", { published: true, subdomain: "roof" });
    expect(mock.from).toHaveBeenCalledWith("businesses");
    expect(mock.update).toHaveBeenCalledWith({ published: true, subdomain: "roof" });
    expect(mock.eq).toHaveBeenNthCalledWith(1, "owner_id", "owner-1");
    expect(mock.eq).toHaveBeenNthCalledWith(2, "id", "business-1");
  });

  it("leaves the subdomain untouched when unpublishing", async () => {
    const mock = createMockSupabaseForPublishing({ data: { id: "business-1" }, error: null });
    await updatePublishingForOwner(mock.client, "business-1", "owner-1", { published: false });
    expect(mock.update).toHaveBeenCalledWith({ published: false });
  });

  it("returns null when no owner-scoped row was updated", async () => {
    const mock = createMockSupabaseForPublishing({ data: null, error: null });
    await expect(updatePublishingForOwner(mock.client, "business-1", "owner-1", { published: false })).resolves.toBeNull();
  });
});

describe("getBusinessByIdForOwner", () => {
  it("filters by owner id to prevent cross-user access", async () => {
    const { client, from, select, eqByOwner, eqById } =
      createMockSupabaseForBusinessLookup({ data: null, error: null });

    await getBusinessByIdForOwner(client, "business-1", "owner-1");

    expect(from).toHaveBeenCalledWith("businesses");
    expect(select).toHaveBeenCalledWith("*");
    expect(eqByOwner).toHaveBeenCalledWith("owner_id", "owner-1");
    expect(eqById).toHaveBeenCalledWith("id", "business-1");
  });

  it("throws generic error on database failures", async () => {
    const { client } = createMockSupabaseForBusinessLookup({
      data: null,
      error: { message: "db broken" },
    });

    await expect(
      getBusinessByIdForOwner(client, "business-1", "owner-1"),
    ).rejects.toThrow("Unable to load business.");
  });
});

describe("listBusinessesByOwner", () => {
  it("filters by owner id and newest-first ordering", async () => {
    const { client, from, select, eq, order } = createMockSupabaseForBusinessList({
      data: [],
      error: null,
    });

    await listBusinessesByOwner(client, "owner-1");

    expect(from).toHaveBeenCalledWith("businesses");
    expect(select).toHaveBeenCalledWith("*");
    expect(eq).toHaveBeenCalledWith("owner_id", "owner-1");
    expect(order).toHaveBeenCalledWith("created_at", { ascending: false });
  });

  it("throws generic error on list failures", async () => {
    const { client } = createMockSupabaseForBusinessList({
      data: null,
      error: { message: "db broken" },
    });

    await expect(listBusinessesByOwner(client, "owner-1")).rejects.toThrow(
      "Unable to load businesses.",
    );
  });
});
