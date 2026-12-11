import { describe, it, expect, vi } from "vitest";
import { render, act } from "@testing-library/react";
import { AuthProvider, useAuth } from "~/lib/auth";
import { queryClient } from "~/lib/queryClient";

vi.mock("~/lib/api", async () => {
  const actual = await vi.importActual<typeof import("~/lib/api")>("~/lib/api");
  return { ...actual, api: { get: vi.fn().mockResolvedValue({ id: "u2", username: "b" }) } };
});

let auth: ReturnType<typeof useAuth>;
function Probe() {
  auth = useAuth();
  return null;
}

function setup() {
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );
}

describe("B33 query cache", () => {
  it("clears the cache on logout", () => {
    setup();
    queryClient.setQueryData(["cart"], { items: [1] });
    act(() => auth.logout());
    expect(queryClient.getQueryData(["cart"])).toBeUndefined();
  });

  it("clears the cache on login", () => {
    setup();
    queryClient.setQueryData(["cart"], { items: [1] });
    act(() => auth.login({ token: "t2", user: { id: "u2", username: "b" } } as never));
    expect(queryClient.getQueryData(["cart"])).toBeUndefined();
  });
});
