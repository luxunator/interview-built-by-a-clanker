import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp, newUser, type App } from "./helpers.js";

// B38: emails were case-sensitive, so one address could register twice.
describe("B38 emails are case-insensitive", () => {
  let app: App;
  beforeAll(async () => {
    app = await buildApp();
  });
  afterAll(() => app.close());

  it("rejects a duplicate in another case and logs in in any case", async () => {
    const stamp = Date.now();
    const user = await newUser(app, { email: `Mixed.${stamp}@Example.com` });
    expect(user.res.statusCode).toBe(201);
    const dup = await newUser(app, { email: `mixed.${stamp}@example.com` });
    expect(dup.res.statusCode).toBe(409);
    const login = await app.inject({
      method: "POST",
      url: "/auth/login",
      payload: { email: `MIXED.${stamp}@EXAMPLE.COM`, password: user.body.password },
    });
    expect(login.statusCode).toBe(200);
  });
});
