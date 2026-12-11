import { afterAll, beforeAll, expect, it } from "vitest";
import { buildApp, newUser, type App } from "./helpers.js";

let app: App;
beforeAll(async () => {
  app = await buildApp();
});
afterAll(() => app.close());

it.each([100, 1e308])("rejects an add quantity of %s and keeps the total numeric", async (quantity) => {
  const user = await newUser(app);
  const rejected = await app.inject({
    method: "POST",
    url: "/cart",
    headers: user.headers,
    payload: { personaId: "p-001", quantity },
  });
  const cart = await app.inject({ method: "GET", url: "/cart", headers: user.headers });

  expect(rejected.statusCode).toBe(400);
  expect(cart.json()).toEqual({ items: [], total: 0 });
});

it("enforces the same limit on updates and accumulated adds", async () => {
  const user = await newUser(app);
  const add = (quantity: number) => app.inject({
    method: "POST",
    url: "/cart",
    headers: user.headers,
    payload: { personaId: "p-001", quantity },
  });

  const initial = await add(98);
  expect(initial.statusCode).toBe(200);
  const { id } = initial.json().items[0];
  const atLimit = await add(1);
  expect(atLimit.statusCode).toBe(200);
  expect(atLimit.json()).toMatchObject({ items: [{ id, quantity: 99 }], total: 4949.01 });

  const overLimit = await add(1);
  expect.soft(overLimit.statusCode).toBe(400);

  const update = await app.inject({
    method: "PUT",
    url: `/cart/${id}`,
    headers: user.headers,
    payload: { quantity: 100 },
  });
  expect.soft(update.statusCode).toBe(400);

  const cart = await app.inject({ method: "GET", url: "/cart", headers: user.headers });
  expect(cart.json()).toEqual(atLimit.json());
});
