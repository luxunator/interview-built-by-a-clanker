import { describe, it, expect, vi, afterEach } from "vitest";
import { api } from "~/lib/api";

afterEach(() => vi.unstubAllGlobals());

describe("B04 request helper headers", () => {
  it("does not send Content-Type on a DELETE without a body", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ items: [] }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    await api.delete("/cart/cart-1");
    const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>;
    expect(Object.keys(headers).map((h) => h.toLowerCase())).not.toContain("content-type");
  });

  it("sends Content-Type on a POST with a body", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await api.post("/cart", { a: 1 });
    expect(fetchMock.mock.calls[0][1].headers["Content-Type"]).toBe("application/json");
  });

  it("returns undefined for a 204 / empty response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
    await expect(api.delete("/x")).resolves.toBeUndefined();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 200 })));
    await expect(api.delete("/x")).resolves.toBeUndefined();
  });
});
