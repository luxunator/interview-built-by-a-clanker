import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp, newUser, type App } from "./helpers.js";

// B34: the 32-bit toy hash let "AaAaAa" and "BBBBBB" sign in as each other.
describe("B34 password hashing", () => {
  let app: App;
  beforeAll(async () => {
    app = await buildApp();
  });
  afterAll(() => app.close());

  it("does not accept a colliding password", async () => {
    const user = await newUser(app, { password: "AaAaAa" });
    const ok = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: user.body.email, password: "AaAaAa" },
    });
    expect(ok.statusCode).toBe(200);
    const bad = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: user.body.email, password: "BBBBBB" },
    });
    expect(bad.statusCode).toBe(401);
  });
});
