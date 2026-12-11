import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, it, vi } from "vitest";
import { Route } from "~/routes/__root";

vi.mock("@tanstack/react-router", () => ({
  createRootRoute: (options: object) => ({ options }),
  Link: ({ to, className, children }: { to: string; className: string; children: ReactNode }) => (
    <a href={to} className={className}>{children}</a>
  ),
  Outlet: () => null,
  useRouter: () => ({ navigate: vi.fn() }),
}));

vi.mock("~/lib/auth", () => ({
  useAuth: () => ({ user: { username: "Shopper" } }),
}));

vi.mock("~/lib/api", () => ({
  api: { get: vi.fn().mockResolvedValue({ items: [], total: 0 }) },
}));

it("renders Browse and Favorites in a navigation row displayed below the sm breakpoint", () => {
  const RootLayout = Route.options.component!;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RootLayout />
    </QueryClientProvider>,
  );

  const nav = within(screen.getByRole("navigation"));
  const browse = nav.getByRole("link", { name: "Browse" });
  const favorites = nav.getByRole("link", { name: "Favorites" });
  expect(browse).toHaveAttribute("href", "/");
  expect(favorites).toHaveAttribute("href", "/favorites");
  expect(browse.parentElement).toBe(favorites.parentElement);

  // jsdom does not evaluate Tailwind's responsive layout. Check the base display classes.
  expect(browse.parentElement).not.toHaveClass("hidden");
  expect(browse.parentElement).toHaveClass("flex");
});
