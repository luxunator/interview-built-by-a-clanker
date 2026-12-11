import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, act, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "~/lib/auth";
import { api } from "~/lib/api";

afterEach(() => vi.unstubAllGlobals());

function Probe() {
  const { user } = useAuth();
  return <div>{user ? user.username : "anon"}</div>;
}

function stubFetch(handler: (url: string) => Response) {
  vi.stubGlobal("fetch", vi.fn(async (url: string) => handler(url)));
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe("B59 401 on a request with a token", () => {
  it("clears the token and signs the provider out", async () => {
    localStorage.setItem("auth_token", "good");
    stubFetch((url) =>
      url.endsWith("/auth/me") ? json({ id: "u1", username: "alice" }) : json({ error: "Unauthorized" }, 401),
    );
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await screen.findByText("alice");
    await act(async () => {
      await api.get("/cart").catch(() => undefined);
    });
    expect(localStorage.getItem("auth_token")).toBeNull();
    await waitFor(() => expect(screen.getByText("anon")).toBeInTheDocument());
  });

  it("does not sign out on a failed login", async () => {
    localStorage.setItem("auth_token", "keep");
    stubFetch(() => json({ error: "Invalid credentials" }, 401));
    await api.post("/auth/login", { a: 1 }).catch(() => undefined);
    await api.post("/auth/register", { a: 1 }).catch(() => undefined);
    expect(localStorage.getItem("auth_token")).toBe("keep");
  });

  it("does not remove a newer token than the one that was rejected", async () => {
    localStorage.setItem("auth_token", "old");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        localStorage.setItem("auth_token", "new");
        return json({ error: "Unauthorized" }, 401);
      }),
    );
    await api.get("/cart").catch(() => undefined);
    expect(localStorage.getItem("auth_token")).toBe("new");
  });
});
