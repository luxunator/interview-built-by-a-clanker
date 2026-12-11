import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp, newUser, type App } from "./helpers.js";

// B01: with default settings every signed-in route answered 500, because the
// auth hook was skipped unless ENFORCE_AUTH was exactly "true".
describe("B01 auth is enforced by default", () => {
  let app: App;
  beforeAll(async () => {
    app = await buildApp();
  });
  afterAll(() => app.close());

  it("rejects /cart without a token", async () => {
    const res = await app.inject({ method: "GET", url: "/cart" });
    expect(res.statusCode).toBe(401);
  });

  it("serves /cart and /auth/me with a token", async () => {
    const user = await newUser(app);
    const cart = await app.inject({ method: "GET", url: "/cart", headers: user.headers });
    expect(cart.statusCode).toBe(200);
    const me = await app.inject({ method: "GET", url: "/auth/me", headers: user.headers });
    expect(me.statusCode).toBe(200);
  });
});
