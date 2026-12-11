import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp, newUser, type App } from "./helpers.js";

// Major user path at the API: sign up, sign in, browse, cart, favorite, checkout, order lookup.
describe("main user path", () => {
  let app: App;
  beforeAll(async () => {
    app = await buildApp();
  });
  afterAll(() => app.close());

  it("runs from sign-up to a single order with an empty cart afterwards", async () => {
    const user = await newUser(app);
    expect(user.res.statusCode).toBe(201);

    const login = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: user.body.email, password: user.body.password },
    });
    expect(login.statusCode).toBe(200);
    expect(login.json().user.username).toBe(user.body.username);
    const headers = { authorization: `Bearer ${login.json().token}` };

    const all = await app.inject({ method: "GET", url: "/personas" });
    expect(all.json().personas ?? all.json()).toHaveLength(15);
    const none = await app.inject({ method: "GET", url: "/personas?q=zzzzqq" });
    expect(none.json().personas ?? none.json()).toHaveLength(0);

    const add = await app.inject({
      method: "POST",
      url: "/cart",
      headers,
      payload: { personaId: "p-001", quantity: 2 },
    });
    expect(add.statusCode).toBeLessThan(300);
    const cart = (await app.inject({ method: "GET", url: "/cart", headers })).json();
    expect(cart.items).toHaveLength(1);
    expect(cart.total).toBeCloseTo(99.98, 2);

    const fav = await app.inject({ method: "POST", url: "/favorites", headers, payload: { personaId: "p-002" } });
    expect(fav.statusCode).toBeLessThan(300);
    const favs = (await app.inject({ method: "GET", url: "/favorites", headers })).json();
    expect(favs.favorites.map((p: { id: string }) => p.id)).toEqual(["p-002"]);
    const unfav = await app.inject({ method: "DELETE", url: "/favorites/p-002", headers });
    expect(unfav.statusCode).toBeLessThan(300);

    const order = await app.inject({
      method: "POST",
      url: "/checkout",
      headers,
      payload: { name: "Test Buyer", email: user.body.email },
    });
    expect(order.statusCode).toBe(201);
    expect(order.json().total).toBeCloseTo(99.98, 2);

    const after = (await app.inject({ method: "GET", url: "/cart", headers })).json();
    expect(after.items).toHaveLength(0);
    const again = await app.inject({
      method: "POST",
      url: "/checkout",
      headers,
      payload: { name: "Test Buyer", email: user.body.email },
    });
    expect(again.statusCode).toBe(400);

    const found = await app.inject({ method: "GET", url: `/orders/${order.json().id}`, headers });
    expect(found.statusCode).toBe(200);
    const other = await newUser(app);
    const notTheirs = await app.inject({ method: "GET", url: `/orders/${order.json().id}`, headers: other.headers });
    expect(notTheirs.statusCode).toBe(404);
  });
});
