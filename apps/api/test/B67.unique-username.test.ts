import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp, newUser, type App } from "./helpers.js";

// B67: two accounts could share one username.
describe("B67 usernames are unique", () => {
  let app: App;
  beforeAll(async () => {
    app = await buildApp();
  });
  afterAll(() => app.close());

  it("answers 409 for a duplicate username, in any case", async () => {
    const name = `Taken${Date.now() % 100000}`;
    const first = await newUser(app, { username: name });
    expect(first.res.statusCode).toBe(201);
    const dup = await newUser(app, { username: name.toLowerCase() });
    expect(dup.res.statusCode).toBe(409);
    expect(dup.res.json().error).toBe("Username already taken");
  });
});
