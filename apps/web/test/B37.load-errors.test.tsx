import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (o: object) => ({ ...o, useParams: () => ({ personaId: "p1" }) }),
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
  useNavigate: () => vi.fn(),
}));
vi.mock("~/lib/auth", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("~/lib/queryClient", async () => {
  const { QueryClient } = await import("@tanstack/react-query");
  return { queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }) };
});
vi.mock("~/lib/api", () => ({
  api: {
    get: vi.fn(async () => { throw Object.assign(new Error("server down"), { status: 500 }); }),
    post: vi.fn(), put: vi.fn(), delete: vi.fn(),
  },
}));

import { api } from "~/lib/api";
import { queryClient } from "~/lib/queryClient";
import { Route as PersonaRoute } from "~/routes/personas/$personaId";
import { Route as FavRoute } from "~/routes/favorites";
import { Route as CartRoute } from "~/routes/cart";
import { Route as CheckoutRoute } from "~/routes/checkout";

const wrap = (R: unknown) => {
  const C = (R as { component: () => JSX.Element }).component;
  return render(<QueryClientProvider client={queryClient}><C /></QueryClientProvider>);
};

describe("B37 failed loads show an error with retry", () => {
  beforeEach(() => { queryClient.clear(); vi.clearAllMocks(); });

  const cases: [string, unknown, RegExp][] = [
    ["cart", CartRoute, /your cart is empty/i],
    ["favorites", FavRoute, /haven't favorited/i],
    ["checkout", CheckoutRoute, /nothing to checkout/i],
    ["persona", PersonaRoute, /persona not found/i],
  ];

  for (const [name, route, wrong] of cases) {
    it(`${name}: shows error + retry, not the empty message`, async () => {
      wrap(route);
      expect(await screen.findByRole("alert")).toBeInTheDocument();
      expect(screen.queryByText(wrong)).toBeNull();
      const before = (api.get as ReturnType<typeof vi.fn>).mock.calls.length;
      fireEvent.click(screen.getByRole("button", { name: /retry/i }));
      await vi.waitFor(() =>
        expect((api.get as ReturnType<typeof vi.fn>).mock.calls.length).toBeGreaterThan(before));
    });
  }
});
