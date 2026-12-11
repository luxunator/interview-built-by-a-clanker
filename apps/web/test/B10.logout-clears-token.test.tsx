import { describe, it, expect, vi } from "vitest";
import { render, screen, act, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "~/lib/auth";

vi.mock("~/lib/api", async () => {
  const actual = await vi.importActual<typeof import("~/lib/api")>("~/lib/api");
  return { ...actual, api: { get: vi.fn().mockResolvedValue({ id: "u1", username: "a" }) } };
});

let auth: ReturnType<typeof useAuth>;
function Probe() {
  auth = useAuth();
  return <div>{auth.user ? auth.user.username : "anon"}</div>;
}

describe("B10 logout", () => {
  it("removes auth_token from localStorage", async () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    act(() => auth.login({ token: "t1", user: { id: "u1", username: "a" } } as never));
    expect(localStorage.getItem("auth_token")).toBe("t1");
    act(() => auth.logout());
    await waitFor(() => expect(screen.getByText("anon")).toBeInTheDocument());
    expect(localStorage.getItem("auth_token")).toBeNull();
  });
});
