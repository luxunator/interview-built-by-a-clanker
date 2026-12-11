import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { api } from "~/lib/api";
import { Route } from "~/routes/index";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: object) => ({ options, useSearch: () => ({}) }),
  useNavigate: () => vi.fn(),
}));

vi.mock("~/lib/api", () => ({ api: { get: vi.fn() } }));

it("shows a load error and retries before showing a successful empty result", async () => {
  const get = vi.mocked(api.get);
  get.mockRejectedValueOnce(new Error("Service unavailable"));
  get.mockResolvedValueOnce([]);

  const BrowsePage = Route.options.component!;
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <BrowsePage />
    </QueryClientProvider>,
  );

  expect(await screen.findByText("Could not load personas.")).toBeVisible();
  expect(screen.queryByText(/no personas found/i)).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Retry" }));

  expect(await screen.findByText(/no personas found/i)).toBeVisible();
  expect(screen.queryByText("Could not load personas.")).toBeNull();
  expect(get).toHaveBeenCalledTimes(2);
});
