import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp, type App } from "./helpers.js";

// B26: a validly signed token for a user that does not exist was accepted.
describe("B26 token for unknown user", () => {
  let app: App;
  beforeAll(async () => {
    app = await buildApp();
  });
  afterAll(() => app.close());

  it("answers 401 on a protected route", async () => {
    const token = app.jwt.sign({ id: "user-does-not-exist", email: "ghost@example.com" });
    const res = await app.inject({
      method: "GET",
      url: "/cart",
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(401);
  });
});
