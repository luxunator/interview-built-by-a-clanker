import { describe, it, expect, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { AuthProvider } from "~/lib/auth";
import { ApiError } from "~/lib/api";

// A plain function, not vi.fn: vitest's spy would report the rejection as unhandled.
const state = { err: null as unknown, calls: 0 };
vi.mock("~/lib/api", async () => {
  const actual = await vi.importActual<typeof import("~/lib/api")>("~/lib/api");
  return {
    ...actual,
    api: {
      get: async () => {
        state.calls++;
        throw state.err;
      },
    },
  };
});

function mount(err: unknown) {
  localStorage.setItem("auth_token", "dead");
  state.err = err;
  state.calls = 0;
  render(
    <AuthProvider>
      <div />
    </AuthProvider>,
  );
}

describe("B19 dead token", () => {
  it("removes the token on 404", async () => {
    mount(new ApiError(404, "User not found"));
    await waitFor(() => expect(localStorage.getItem("auth_token")).toBeNull());
  });

  it("removes the token on 401", async () => {
    mount(new ApiError(401, "Unauthorized"));
    await waitFor(() => expect(localStorage.getItem("auth_token")).toBeNull());
  });

  it("keeps the token on a 500", async () => {
    mount(new ApiError(500, "boom"));
    await waitFor(() => expect(state.calls).toBeGreaterThan(0));
    await new Promise((r) => setTimeout(r, 20));
    expect(localStorage.getItem("auth_token")).toBe("dead");
  });

  it("keeps the token on a network error", async () => {
    mount(new TypeError("Failed to fetch"));
    await waitFor(() => expect(state.calls).toBeGreaterThan(0));
    await new Promise((r) => setTimeout(r, 20));
    expect(localStorage.getItem("auth_token")).toBe("dead");
  });
});
