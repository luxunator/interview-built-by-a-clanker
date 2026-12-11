import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";

const persona = { id: "p1", name: "Ada", price: 10 };
const cart = { items: [{ id: "i1", persona, quantity: 1 }], total: 10 };

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (o: object) => o,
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
    get: vi.fn(async () => cart),
    post: vi.fn(() => new Promise(() => {})),
    put: vi.fn(), delete: vi.fn(),
  },
}));

import { api } from "~/lib/api";
import { queryClient } from "~/lib/queryClient";
import { Route } from "~/routes/checkout";

describe("B56 double submit", () => {
  beforeEach(() => { queryClient.clear(); vi.clearAllMocks(); });

  it("two submits in the same tick send one POST /checkout", async () => {
    const C = (Route as unknown as { component: () => JSX.Element }).component;
    render(<QueryClientProvider client={queryClient}><C /></QueryClientProvider>);
    fireEvent.change(await screen.findByLabelText("Full Name"), { target: { value: "J" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "j@x.io" } });
    const form = screen.getByText("Place Order").closest("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    await waitFor(() => expect(api.post).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 30));
    expect(api.post).toHaveBeenCalledTimes(1);
  });
});
