import { afterAll, beforeAll, expect, it } from "vitest";
import { buildApp, newUser, type App } from "./helpers.js";

let app: App;
beforeAll(async () => {
  app = await buildApp();
});
afterAll(() => app.close());

it("only lets the owner delete a cart item", async () => {
  const owner = await newUser(app);
  const otherUser = await newUser(app);

  const added = await app.inject({
    method: "POST",
    url: "/cart",
    headers: owner.headers,
    payload: { personaId: "p-001" },
  });
  expect(added.statusCode).toBe(200);
  const { id } = added.json().items[0];

  const denied = await app.inject({ method: "DELETE", url: `/cart/${id}`, headers: otherUser.headers });
  const preserved = await app.inject({ method: "GET", url: "/cart", headers: owner.headers });
  expect(denied.statusCode).toBe(404);
  expect(preserved.json().items).toMatchObject([{ id }]);

  const removed = await app.inject({ method: "DELETE", url: `/cart/${id}`, headers: owner.headers });
  expect(removed.statusCode).toBe(200);
  expect(removed.json()).toEqual({ items: [], total: 0 });
});
