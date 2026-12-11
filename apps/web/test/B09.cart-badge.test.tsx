import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";
import { api } from "~/lib/api";
import { Route } from "~/routes/__root";

vi.mock("@tanstack/react-router", () => ({
  createRootRoute: (options: object) => ({ options }),
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
  Outlet: () => null,
  useRouter: () => ({ navigate: vi.fn() }),
}));

vi.mock("~/lib/auth", () => ({
  useAuth: () => ({ user: { username: "Shopper" } }),
}));

vi.mock("~/lib/api", () => ({ api: { get: vi.fn() } }));

it("refreshes the badge when the cart query is invalidated", async () => {
  const get = vi.mocked(api.get);
  get.mockResolvedValueOnce({ items: [], total: 0 });
  get.mockResolvedValueOnce({ items: [{ quantity: 2 }], total: 40 });

  const RootLayout = Route.options.component!;
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } });
  render(
    <QueryClientProvider client={queryClient}>
      <RootLayout />
    </QueryClientProvider>,
  );
  await waitFor(() => expect(queryClient.isFetching()).toBe(0));
  expect(get).toHaveBeenCalledWith("/cart");
  expect(screen.queryByText("2")).toBeNull();

  await act(async () => {
    await queryClient.invalidateQueries({ queryKey: ["cart"] });
  });

  expect(await screen.findByText("2")).toBeVisible();
  expect(get).toHaveBeenNthCalledWith(2, "/cart");
});
