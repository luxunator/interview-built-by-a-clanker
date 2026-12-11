import { afterAll, beforeAll, expect, it } from "vitest";
import { buildApp, type App } from "./helpers.js";

let app: App;
beforeAll(async () => {
  app = await buildApp();
});
afterAll(() => app.close());

it.each([
  "q=rex&q=sam",
  "minPrice=40&minPrice=60",
  "unknown=first&unknown=second",
  "minPrice=abc",
  "minPrice=",
  "maxPrice=Infinity",
  "tier=Gold",
])("rejects invalid query %s", async (query) => {
  const response = await app.inject({ method: "GET", url: `/personas?${query}` });

  expect(response.statusCode).toBe(400);
});

it("uses a valid price range and sort order", async () => {
  const response = await app.inject({
    method: "GET",
    url: "/personas?minPrice=80&maxPrice=100&sort=price-desc",
  });

  expect(response.statusCode).toBe(200);
  expect(response.json()).toMatchObject([{ price: 99.99 }, { price: 89.99 }]);
});
