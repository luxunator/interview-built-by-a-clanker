import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import type { Persona } from "@acme/shared";
import { expect, it, vi } from "vitest";
import { api } from "~/lib/api";
import { Route, type SearchParams } from "~/routes/index";

const router = vi.hoisted(() => ({
  useSearch: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: object) => ({ options, useSearch: router.useSearch }),
  useNavigate: () => router.navigate,
}));

vi.mock("~/lib/api", () => ({ api: { get: vi.fn() } }));

vi.mock("~/components/PersonaCard", () => ({
  PersonaCard: ({ persona }: { persona: Persona }) => <p>{persona.name}</p>,
}));

it("refetches when search parameters change and retains cards during the request", async () => {
  router.useSearch.mockReturnValue({});
  const get = vi.mocked(api.get);
  let finishSearch!: (results: Pick<Persona, "id" | "name">[]) => void;
  const pendingSearch = new Promise<Pick<Persona, "id" | "name">[]>((resolve) => {
    finishSearch = resolve;
  });
  get.mockResolvedValueOnce([{ id: "first", name: "First result" }]);
  get.mockReturnValueOnce(pendingSearch);

  const BrowsePage = Route.options.component!;
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } });
  const page = () => (
    <QueryClientProvider client={queryClient}>
      <BrowsePage />
    </QueryClientProvider>
  );
  const { rerender } = render(page());
  expect(await screen.findByText("First result")).toBeVisible();

  const search: SearchParams = {
    q: "code review",
    specialty: "Engineering",
    tier: "Pro",
    minPrice: 10,
    maxPrice: 50,
    sort: "price-asc",
  };
  router.useSearch.mockReturnValue(search);
  rerender(page());

  await waitFor(() => expect(get).toHaveBeenNthCalledWith(
    2,
    "/personas?q=code+review&specialty=Engineering&tier=Pro&minPrice=10&maxPrice=50&sort=price-asc",
  ));
  expect(screen.getByText("First result")).toBeVisible();

  finishSearch([{ id: "second", name: "Filtered result" }]);
  expect(await screen.findByText("Filtered result")).toBeVisible();
  expect(screen.queryByText("First result")).toBeNull();
});
