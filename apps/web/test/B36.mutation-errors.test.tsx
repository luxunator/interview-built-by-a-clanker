import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";

const persona = {
  id: "p1", name: "Ada", tagline: "t", description: "d", specialty: "s",
  capabilities: ["x"], tier: "Pro", price: 10, rating: 4, reviewCount: 1, avatarUrl: "a.png",
};
const cart = { items: [{ id: "i1", persona, quantity: 1 }], total: 10 };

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
    get: vi.fn(async (p: string) =>
      p === "/favorites" ? { favorites: [persona] } : p === "/cart" ? cart : persona),
    post: vi.fn(async () => { throw new Error("boom"); }),
    put: vi.fn(async () => { throw new Error("boom"); }),
    delete: vi.fn(async () => { throw new Error("boom"); }),
  },
}));
vi.mock("~/components/PersonaCard", () => ({ PersonaCard: ({ persona }: { persona: { name: string } }) => <div>{persona.name}</div> }));
vi.mock("~/components/CartItem", () => ({
  CartItem: ({ item, onUpdateQuantity, onRemove }: { item: { id: string }; onUpdateQuantity: (n: number) => void; onRemove: () => void }) => (
    <div key={item.id}>
      <button onClick={() => onUpdateQuantity(2)}>qty</button>
      <button onClick={onRemove}>remove</button>
    </div>
  ),
}));

import { queryClient } from "~/lib/queryClient";
import { Route as PersonaRoute } from "~/routes/personas/$personaId";
import { Route as FavRoute } from "~/routes/favorites";
import { Route as CartRoute } from "~/routes/cart";
import { Route as CheckoutRoute } from "~/routes/checkout";

const wrap = (R: unknown) => {
  const C = (R as { component: () => JSX.Element }).component;
  return render(<QueryClientProvider client={queryClient}><C /></QueryClientProvider>);
};

describe("B36 failed mutations show an alert", () => {
  beforeEach(() => queryClient.clear());

  it("persona: add to cart", async () => {
    wrap(PersonaRoute);
    fireEvent.click(await screen.findByText("Add to Cart"));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("persona: favorite toggle", async () => {
    wrap(PersonaRoute);
    await screen.findByText("Add to Cart");
    fireEvent.click(screen.getAllByRole("button")[1]);
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("favorites: remove", async () => {
    wrap(FavRoute);
    fireEvent.click(await screen.findByTitle("Remove from favorites"));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("cart: quantity", async () => {
    wrap(CartRoute);
    fireEvent.click(await screen.findByText("qty"));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("cart: remove", async () => {
    wrap(CartRoute);
    fireEvent.click(await screen.findByText("remove"));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("checkout: place order", async () => {
    wrap(CheckoutRoute);
    fireEvent.change(await screen.findByLabelText("Full Name"), { target: { value: "J" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "j@x.io" } });
    fireEvent.click(screen.getByText("Place Order"));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });
});
