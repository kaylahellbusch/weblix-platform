import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { deleteBusyMessages, listMessagesForOwner } from "./messages";

type Query = {
  select: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
  eq: ReturnType<typeof vi.fn>;
  order: ReturnType<typeof vi.fn>;
  in: ReturnType<typeof vi.fn>;
};

function listQuery(data: []) {
  const query = {} as Query;
  query.select = vi.fn(() => query);
  query.eq = vi.fn(() => query);
  query.order = vi.fn()
    .mockImplementationOnce(() => query)
    .mockResolvedValueOnce({ data, error: null });
  return query;
}

function deleteQuery() {
  const query = {} as Query;
  query.delete = vi.fn(() => query);
  query.eq = vi.fn(() => query);
  query.in = vi.fn().mockResolvedValue({ error: null });
  return query;
}

describe("contact message queries", () => {
  it("orders unread messages first in both normal and overflow lists", async () => {
    const normal = listQuery([]);
    const overflow = listQuery([]);
    const from = vi.fn()
      .mockReturnValueOnce(normal)
      .mockReturnValueOnce(overflow);
    const client = { from } as unknown as SupabaseClient<Database>;

    await listMessagesForOwner(client, "business-1");

    for (const query of [normal, overflow]) {
      expect(query.eq).toHaveBeenCalledWith("business_id", "business-1");
      expect(query.eq).toHaveBeenCalledWith("is_overflow", query === normal ? false : true);
      expect(query.order).toHaveBeenNthCalledWith(1, "is_read");
      expect(query.order).toHaveBeenNthCalledWith(2, "created_at", { ascending: false });
    }
  });

  it("deletes more than 200 busy messages in exact, scoped chunks of 100", async () => {
    const ids = Array.from({ length: 205 }, (_, index) => `message-${index}`);
    const queries = ids.reduce<Query[][]>((chunks, _, index) => {
      if (index % 100 === 0) chunks.push([]);
      return chunks;
    }, []).map(() => deleteQuery());
    let queryIndex = 0;
    const from = vi.fn().mockImplementation(() => queries[queryIndex++]);
    const client = { from } as unknown as SupabaseClient<Database>;

    await deleteBusyMessages(client, "business-1", ids);

    expect(queries.map(query => query.in.mock.calls[0]?.[1])).toEqual([ids.slice(0, 100), ids.slice(100, 200), ids.slice(200)]);
    expect(queries.flatMap(query => query.in.mock.calls.map(call => call[1]))).toEqual([ids.slice(0, 100), ids.slice(100, 200), ids.slice(200)]);
    for (const query of queries) {
      expect(query.eq).toHaveBeenNthCalledWith(1, "business_id", "business-1");
      expect(query.eq).toHaveBeenNthCalledWith(2, "is_overflow", true);
      expect(query.in).toHaveBeenCalledTimes(1);
      expect(query.in.mock.calls[0]?.[0]).toBe("id");
      expect(query.in.mock.calls[0]?.[1]).toHaveLength(query === queries[2] ? 5 : 100);
    }
    expect(queries[2].in.mock.calls[0]?.[1]).toHaveLength(5);
  });
});
