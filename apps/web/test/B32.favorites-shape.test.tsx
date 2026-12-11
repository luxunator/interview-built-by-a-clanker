import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";

const persona = {
  id: "p1", name: "Ada", tagline: "t", description: "d", specialty: "s",
  capabilities: ["x"], tier: "Pro", price: 10, rating: 4, reviewCount: 1, avatarUrl: "a.png",
};

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (o: object) => ({ ...o, useParams: () => ({ personaId: "p1" }) }),
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
}));
vi.mock("~/lib/auth", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("~/lib/queryClient", async () => {
  const { QueryClient } = await import("@tanstack/react-query");
  return { queryClient: new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 60000 } } }) };
});
vi.mock("~/lib/api", () => ({
  api: {
    get: vi.fn(async (p: string) => (p === "/favorites" ? { favorites: [persona] } : persona)),
    post: vi.fn(), delete: vi.fn(), put: vi.fn(),
  },
}));
vi.mock("~/components/PersonaCard", () => ({ PersonaCard: ({ persona }: { persona: { name: string } }) => <div>{persona.name}</div> }));

import { queryClient } from "~/lib/queryClient";
import { Route as PersonaRoute } from "~/routes/personas/$personaId";
import { Route as FavRoute } from "~/routes/favorites";

const comp = (R: unknown) => (R as { component: () => JSX.Element }).component;
const wrap = (C: () => JSX.Element) =>
  render(<QueryClientProvider client={queryClient}><C /></QueryClientProvider>);

describe("B32 shared favorites query shape", () => {
  beforeEach(() => queryClient.clear());

  it("persona page does not crash after the favorites page filled the cache", async () => {
    const fav = wrap(comp(FavRoute));
    await screen.findByText("Your Favorites");
    await screen.findByText("Ada");
    fav.unmount();
    wrap(comp(PersonaRoute));
    expect(await screen.findByText("(1 reviews)")).toBeInTheDocument();
  });

  it("favorites page does not show empty after the persona page filled the cache", async () => {
    const p = wrap(comp(PersonaRoute));
    await screen.findByText("(1 reviews)");
    await new Promise((r) => setTimeout(r, 20));
    p.unmount();
    wrap(comp(FavRoute));
    expect(await screen.findByText("Ada")).toBeInTheDocument();
    expect(screen.queryByText(/haven't favorited/)).toBeNull();
  });
});
