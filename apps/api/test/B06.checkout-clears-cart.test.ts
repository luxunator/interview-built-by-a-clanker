import { afterAll, beforeAll, expect, it } from "vitest";
import { buildApp, newUser, type App } from "./helpers.js";

let app: App;
beforeAll(async () => {
  app = await buildApp();
});
afterAll(() => app.close());

it("clears the buyer's cart after creating an order", async () => {
  const buyer = await newUser(app);
  const otherUser = await newUser(app);
  for (const user of [buyer, otherUser]) {
    const added = await app.inject({
      method: "POST",
      url: "/cart",
      headers: user.headers,
      payload: { personaId: "p-001", quantity: 2 },
    });
    expect(added.statusCode).toBe(200);
  }

  const checkout = {
    method: "POST" as const,
    url: "/checkout",
    headers: buyer.headers,
    payload: { name: "Test Buyer", email: buyer.body.email },
  };
  const order = await app.inject(checkout);
  expect(order.statusCode).toBe(201);
  expect(order.json().items).toMatchObject([{ personaId: "p-001", quantity: 2 }]);

  const retry = await app.inject(checkout);
  expect(retry.statusCode).toBe(400);
  expect(retry.json()).toEqual({ error: "Cart is empty" });

  const buyerCart = await app.inject({ method: "GET", url: "/cart", headers: buyer.headers });
  expect(buyerCart.json()).toEqual({ items: [], total: 0 });
  const otherCart = await app.inject({ method: "GET", url: "/cart", headers: otherUser.headers });
  expect(otherCart.json().items).toMatchObject([{ personaId: "p-001", quantity: 2 }]);
});
