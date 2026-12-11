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
vi.mock("~/lib/auth", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("~/lib/queryClient", async () => {
  const { QueryClient } = await import("@tanstack/react-query");
  return { queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }) };
});
vi.mock("~/lib/api", () => ({
  api: { get: vi.fn(async () => persona), post: vi.fn(), delete: vi.fn(), put: vi.fn() },
}));

import { api } from "~/lib/api";
import { queryClient } from "~/lib/queryClient";
import { Route } from "~/routes/personas/$personaId";

describe("B18 signed-out persona page", () => {
  beforeEach(() => { queryClient.clear(); vi.clearAllMocks(); });

  it("does not request /favorites when signed out", async () => {
    const C = (Route as unknown as { component: () => JSX.Element }).component;
    render(<QueryClientProvider client={queryClient}><C /></QueryClientProvider>);
    await screen.findByText("Ada");
    await new Promise((r) => setTimeout(r, 30));
    expect(api.get).not.toHaveBeenCalledWith("/favorites");
  });
});
