import { describe, it, expect, vi, afterEach } from "vitest";
import { api } from "~/lib/api";

afterEach(() => vi.unstubAllGlobals());

function failWith(error: unknown) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(JSON.stringify({ error }), { status: 400 })),
  );
}

describe("B35 object errors", () => {
  it("turns zod flatten output into readable text", async () => {
    failWith({
      formErrors: [],
      fieldErrors: { username: ["String must contain at most 30 character(s)"] },
    });
    const err = await api.post("/auth/register", { a: 1 }).catch((e) => e);
    expect(err.message).not.toContain("[object Object]");
    expect(err.message).toContain("username");
    expect(err.message).toContain("at most 30");
  });

  it("includes form errors", async () => {
    failWith({ formErrors: ["Bad form"], fieldErrors: {} });
    const err = await api.post("/x", { a: 1 }).catch((e) => e);
    expect(err.message).toBe("Bad form");
  });

  it("keeps string errors", async () => {
    failWith("Nope");
    const err = await api.post("/x", { a: 1 }).catch((e) => e);
    expect(err.message).toBe("Nope");
  });
});
