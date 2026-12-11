import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";

const order = {
  id: "o1", userId: "u1", items: [], total: 10,
  customerName: "J", customerEmail: "j@x.io", createdAt: "now",
};
const cart = { items: [{ id: "i1", persona: { id: "p1", name: "Ada", price: 10 }, quantity: 1 }], total: 10 };

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (o: object) => o,
  Link: ({ children, to, onClick }: { children: React.ReactNode; to: string; onClick?: () => void }) => (
    <a href={to} onClick={(e) => { e.preventDefault(); onClick?.(); }}>{children}</a>
  ),
  useNavigate: () => vi.fn(),
}));
vi.mock("~/lib/auth", () => ({ useAuth: () => ({ user: { id: "u1" } }) }));
vi.mock("~/lib/queryClient", async () => {
  const { QueryClient } = await import("@tanstack/react-query");
  return { queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }) };
});
vi.mock("~/lib/api", () => ({
  api: { get: vi.fn(async () => cart), post: vi.fn(async () => order), put: vi.fn(), delete: vi.fn() },
}));

import { queryClient } from "~/lib/queryClient";
import { Route } from "~/routes/checkout";

const renderPage = () => {
  const C = (Route as unknown as { component: () => JSX.Element }).component;
  return render(<QueryClientProvider client={queryClient}><C /></QueryClientProvider>);
};

describe("B68 order confirmation survives reload", () => {
  beforeEach(() => { queryClient.clear(); sessionStorage.clear(); });

  it("stores the order after checkout and restores it on a fresh mount", async () => {
    const first = renderPage();
    fireEvent.change(await screen.findByLabelText("Full Name"), { target: { value: "J" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "j@x.io" } });
    fireEvent.click(screen.getByText("Place Order"));
    await screen.findByText("Order Confirmed!");
    expect(JSON.parse(sessionStorage.getItem("last_order")!).id).toBe("o1");
    first.unmount();
    renderPage();
    expect(await screen.findByText("Order Confirmed!")).toBeInTheDocument();
  });

  it("clears the stored order when continuing shopping", async () => {
    sessionStorage.setItem("last_order", JSON.stringify(order));
    renderPage();
    fireEvent.click(await screen.findByText("Continue Shopping"));
    await waitFor(() => expect(sessionStorage.getItem("last_order")).toBeNull());
  });

  it("ignores a stored order that belongs to another user", async () => {
    sessionStorage.setItem("last_order", JSON.stringify({ ...order, userId: "other" }));
    renderPage();
    await screen.findByText("Checkout");
    expect(screen.queryByText("Order Confirmed!")).toBeNull();
  });
});
