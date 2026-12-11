import { afterAll, beforeAll, expect, it } from "vitest";
import { buildApp, newUser, type App } from "./helpers.js";

let app: App;
beforeAll(async () => {
  app = await buildApp();
});
afterAll(() => app.close());

async function placeOrder(user: Awaited<ReturnType<typeof newUser>>) {
  const added = await app.inject({
    method: "POST",
    url: "/cart",
    headers: user.headers,
    payload: { personaId: "p-001" },
  });
  expect(added.statusCode).toBe(200);

  const checkout = await app.inject({
    method: "POST",
    url: "/checkout",
    headers: user.headers,
    payload: { name: "Test Buyer", email: user.body.email },
  });
  expect(checkout.statusCode).toBe(201);
  return checkout.json();
}

it.each(["/orders", "/orders/order-1"])("requires authentication for %s", async (url) => {
  const response = await app.inject({ method: "GET", url });

  expect(response.statusCode).toBe(401);
});

it("lists only the caller's orders and starts with an empty list", async () => {
  const buyer = await newUser(app);
  const otherBuyer = await newUser(app);
  await placeOrder(otherBuyer);

  const listOrders = () => app.inject({ method: "GET", url: "/orders", headers: buyer.headers });
  const empty = await listOrders();
  expect(empty.statusCode).toBe(200);
  expect(empty.json()).toEqual([]);

  const firstOrder = await placeOrder(buyer);
  const secondOrder = await placeOrder(buyer);
  const orders = await listOrders();
  expect(orders.statusCode).toBe(200);
  expect(orders.json()).toHaveLength(2);
  expect(orders.json()).toEqual(expect.arrayContaining([firstOrder, secondOrder]));
});

it("returns the caller's order and answers 404 for missing or unrelated orders", async () => {
  const buyer = await newUser(app);
  const otherBuyer = await newUser(app);
  const order = await placeOrder(buyer);
  const url = `/orders/${order.id}`;

  const owned = await app.inject({ method: "GET", url, headers: buyer.headers });
  expect(owned.statusCode).toBe(200);
  expect(owned.json()).toEqual(order);

  const unrelated = await app.inject({ method: "GET", url, headers: otherBuyer.headers });
  const missing = await app.inject({ method: "GET", url: "/orders/missing", headers: buyer.headers });
  expect(missing.statusCode).toBe(404);
  expect(unrelated.statusCode).toBe(404);
  expect(unrelated.json()).toEqual(missing.json());
});
