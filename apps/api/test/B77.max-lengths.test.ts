import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp, type App } from "./helpers.js";

// B77: email and password had no maximum length.
describe("B77 auth input max lengths", () => {
  let app: App;
  beforeAll(async () => {
    app = await buildApp();
  });
  afterAll(() => app.close());

  const post = (url: string, payload: object) => app.inject({ method: "POST", url, payload });

  it("rejects a password over 128 characters", async () => {
    const res = await post("/auth/register", {
      username: "longpass",
      email: `lp.${Date.now()}@example.com`,
      password: "x".repeat(129),
    });
    expect(res.statusCode).toBe(400);
  });

  it("rejects an email over 254 characters", async () => {
    const email = `${"a".repeat(64)}@${"b".repeat(60)}.${"c".repeat(63)}.${"d".repeat(63)}.com`;
    expect(email.length).toBeGreaterThan(254);
    const reg = await post("/auth/register", { username: "longmail", email, password: "secret123" });
    expect(reg.statusCode).toBe(400);
    const login = await post("/auth/login", { email, password: "secret123" });
    expect(login.statusCode).toBe(400);
  });

  it("rejects an over-long password at login", async () => {
    const res = await post("/auth/login", { email: "a@example.com", password: "x".repeat(129) });
    expect(res.statusCode).toBe(400);
  });
});
