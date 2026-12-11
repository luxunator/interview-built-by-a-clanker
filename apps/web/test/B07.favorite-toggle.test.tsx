import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";

const persona = {
  id: "p1", name: "Ada", tagline: "t", description: "d", specialty: "s",
  capabilities: ["x"], tier: "Pro", price: 10, rating: 4, reviewCount: 1, avatarUrl: "a.png",
};
let favorites: unknown[] = [];

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (o: object) => ({ ...o, useParams: () => ({ personaId: "p1" }) }),
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("~/lib/auth", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("~/lib/queryClient", async () => {
  const { QueryClient } = await import("@tanstack/react-query");
  return { queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }) };
});
vi.mock("~/lib/api", () => ({
  api: {
    get: vi.fn(async (p: string) => (p === "/favorites" ? { favorites } : persona)),
    post: vi.fn(async () => ({})),
    delete: vi.fn(async () => undefined),
    put: vi.fn(),
  },
}));

import { api } from "~/lib/api";
import { queryClient } from "~/lib/queryClient";
import { Route } from "~/routes/personas/$personaId";

function renderPage() {
  const C = (Route as unknown as { component: () => JSX.Element }).component;
  return render(<QueryClientProvider client={queryClient}><C /></QueryClientProvider>);
}

describe("B07 favorite toggle direction", () => {
  beforeEach(() => {
    queryClient.clear();
    vi.clearAllMocks();
  });

  it("POSTs when the persona is not yet a favorite", async () => {
    favorites = [];
    renderPage();
    await screen.findByText("Ada");
    fireEvent.click(screen.getAllByRole("button")[1]);
    await waitFor(() => expect(api.post).toHaveBeenCalledWith("/favorites", { personaId: "p1" }));
    expect(api.delete).not.toHaveBeenCalled();
  });

  it("DELETEs when the persona is already a favorite", async () => {
    favorites = [persona];
    renderPage();
    await screen.findByText("Ada");
    await waitFor(() => expect(api.get).toHaveBeenCalledWith("/favorites"));
    await new Promise((r) => setTimeout(r, 20));
    fireEvent.click(screen.getAllByRole("button")[1]);
    await waitFor(() => expect(api.delete).toHaveBeenCalledWith("/favorites/p1"));
    expect(api.post).not.toHaveBeenCalled();
  });
});
