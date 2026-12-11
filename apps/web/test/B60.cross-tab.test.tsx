import { describe, it, expect, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { AuthProvider, useAuth } from "~/lib/auth";
import { queryClient } from "~/lib/queryClient";

vi.mock("~/lib/api", async () => {
  const actual = await vi.importActual<typeof import("~/lib/api")>("~/lib/api");
  return {
    ...actual,
    api: {
      get: async () => ({
        id: "u",
        username: `user-of-${localStorage.getItem("auth_token")}`,
      }),
    },
  };
});

function Probe() {
  const { user, token } = useAuth();
  return <div>{user ? user.username : token ? "loading" : "anon"}</div>;
}

function storageEvent(newValue: string | null) {
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: "auth_token", newValue }));
  });
}

describe("B60 two tabs", () => {
  it("follows a sign-in from another tab and clears the cache", async () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    expect(screen.getByText("anon")).toBeInTheDocument();
    queryClient.setQueryData(["cart"], { items: [1] });
    localStorage.setItem("auth_token", "tab2");
    storageEvent("tab2");
    expect(await screen.findByText("user-of-tab2")).toBeInTheDocument();
    expect(queryClient.getQueryData(["cart"])).toBeUndefined();
  });

  it("follows a sign-out from another tab", async () => {
    localStorage.setItem("auth_token", "tab1");
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    expect(await screen.findByText("user-of-tab1")).toBeInTheDocument();
    localStorage.removeItem("auth_token");
    storageEvent(null);
    expect(await screen.findByText("anon")).toBeInTheDocument();
  });

  it("ignores other keys", async () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: "other", newValue: "x" }));
    });
    expect(screen.getByText("anon")).toBeInTheDocument();
  });
});
