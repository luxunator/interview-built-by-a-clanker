import { describe, it, expect, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { AuthProvider, useAuth } from "~/lib/auth";
import { api } from "~/lib/api";

vi.mock("~/lib/api", async () => {
  const actual = await vi.importActual<typeof import("~/lib/api")>("~/lib/api");
  return { ...actual, api: { get: vi.fn() } };
});

let auth: ReturnType<typeof useAuth>;
function Probe() {
  auth = useAuth();
  return <div>{auth.user ? auth.user.username : "anon"}</div>;
}

describe("B58 late /auth/me", () => {
  it("does not restore a signed-out user", async () => {
    let resolve!: (u: unknown) => void;
    vi.mocked(api.get).mockReturnValue(new Promise((r) => (resolve = r)) as never);
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    act(() => auth.login({ token: "t1", user: { id: "u1", username: "a" } } as never));
    act(() => auth.logout());
    await act(async () => {
      resolve({ id: "u1", username: "late" });
    });
    expect(screen.getByText("anon")).toBeInTheDocument();
    expect(localStorage.getItem("auth_token")).toBeNull();
  });
});
