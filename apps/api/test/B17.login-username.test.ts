import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp, newUser, type App } from "./helpers.js";

// B17: login response left out user.username.
describe("B17 login returns username", () => {
  let app: App;
  beforeAll(async () => {
    app = await buildApp();
  });
  afterAll(() => app.close());

  it("includes username like register does", async () => {
    const user = await newUser(app);
    const res = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: user.body.email, password: user.body.password },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().user.username).toBe(user.body.username);
  });
});
